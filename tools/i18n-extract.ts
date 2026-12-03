/**
 * Collects every player-facing Portuguese string in src/ into i18n/pt-strings.json (the translation source).
 * Template literals become patterns: `Obteve *${name}*!` → "Obteve *{0}*!". HTML templates also yield their
 * text fragments (what the DOM translator sees). Run: npx tsx tools/i18n-extract.ts
 */
import ts from 'typescript';
import { readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const SKIP_FILES = /(model_ids|anims|vfx|music|rigs)\.ts$|\/render\/(paper|view|models|puppet)\.ts$|\/core\/(input|tween|cond)\.ts$/;
const files: string[] = [];
const walk = (d: string): void => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.ts') && !SKIP_FILES.test(p)) files.push(p); } };
walk(join(ROOT, 'src'));

const out = new Map<string, Set<string>>(); // string -> files
const add = (s: string, file: string): void => {
  s = s.trim();
  if (!looksVisible(s)) return;
  if (!out.has(s)) out.set(s, new Set());
  out.get(s)!.add(relative(ROOT, file));
};
function looksVisible(s: string): boolean {
  if (s.length < 2) return false;
  if (!/[A-Za-zÀ-ú]/.test(s)) return false;
  if (/^[a-z0-9_:./#@%-]+$/.test(s)) return false;              // ids, keys, paths, classes
  if (/^[!a-z0-9_:<>=&|\s]+$/.test(s)) return false;           // conditions (cond.ts)
  if (/^(#|rgba?\(|var\(|url\(|https?:|\.\/|M\d|data:)/.test(s)) return false;
  if (/^[\w-]+(\s[\w-]+)*$/.test(s) && /^[a-z]/.test(s) && !/[À-ú]/.test(s) && !/\s(de|da|do|e|o|a|com|para|que|não)\s/.test(` ${s} `)) return false; // css class lists / lowercase tokens
  if (/^(scenery|characters|enemies|batalha|ui|vfx|textures)\//.test(s)) return false;
  if (/^[\w.-]+\.(svg|png|webp|ogg|json|js|css)$/.test(s)) return false;
  if (/^(px|em|rem|vh|vw)$/.test(s) || /^\d/.test(s) && !/\s/.test(s)) return false;
  return true;
}
/** Visible text fragments of an HTML-ish template (between tags), plus the whole thing as a pattern. */
function fragments(t: string): string[] {
  const noTags = t.replace(/<[^>]*>/g, '\u0000');
  return noTags.split('\u0000').map((x) => x.replace(/\{\d+\}/g, (m) => m).trim()).filter(Boolean);
}
for (const file of files) {
  const src = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const visit = (n: ts.Node): void => {
    // skip imports, type positions and property keys
    if (ts.isImportDeclaration(n) || ts.isTypeNode(n)) return;
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      const p = n.parent;
      const isKey = p && (ts.isPropertyAssignment(p) && p.name === n);
      const isIndex = p && ts.isElementAccessExpression(p) && p.argumentExpression === n;
      const isCall = p && ts.isCallExpression(p) && /^(querySelector|querySelectorAll|closest|getItem|setItem|removeItem|el|sfx|icon|play|part|paperSprite|asset|hasAsset|test|flag|setFlag|addEventListener|toggle|add|remove|contains|setProperty|getObjectByName)$/.test(p.expression.getText(src).split('.').pop()!) && p.arguments[0] === n;
      if (!isKey && !isIndex && !isCall) { const t = n.text; if (/</.test(t)) fragments(t).forEach((f) => add(f, file)); else add(t, file); }
    } else if (ts.isTemplateExpression(n)) {
      let i = 0;
      let pattern = n.head.text;
      for (const span of n.templateSpans) pattern += `{${i++}}` + span.literal.text;
      if (/</.test(pattern)) fragments(pattern).forEach((f) => add(f, file));
      else add(pattern, file);
    }
    ts.forEachChild(n, visit);
  };
  visit(src);
}
mkdirSync(join(ROOT, 'i18n'), { recursive: true });
const list = [...out.entries()].sort((a, b) => a[0].localeCompare(b[0], 'pt')).map(([s, f]) => ({ pt: s, files: [...f] }));
writeFileSync(join(ROOT, 'i18n/pt-strings.json'), JSON.stringify(list, null, 1));
const words = list.reduce((n, x) => n + x.pt.split(/\s+/).length, 0);
console.log(`[i18n] ${list.length} textos, ~${words} palavras → i18n/pt-strings.json`);
