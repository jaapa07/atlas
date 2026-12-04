/**
 * Merges the English translations (i18n/en-short.json + i18n/en-long-*.json) into src/data/i18n_en.json,
 * checking that every translation keeps the same placeholders and markup tokens as its Portuguese key.
 * Run: npx tsx tools/i18n-build.ts
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const ROOT = join(import.meta.dirname, '..');
const dir = join(ROOT, 'i18n');
const parts = readdirSync(dir).filter((f) => /^en-(short|long-[A-Z]|extra-[\w-]+)\.json$/.test(f)).sort();
const out: Record<string, string> = {};
const problems: string[] = [];
const tokens = (s: string): string => [...(s.match(/\{\w+\}|\[\[ic:\w+\]\]/g) ?? [])].sort().join(' ') + ` *${(s.match(/\*/g) ?? []).length} ~${(s.match(/~/g) ?? []).length} ^${(s.match(/\^/g) ?? []).length}`;
for (const f of parts) {
  const m = JSON.parse(readFileSync(join(dir, f), 'utf8')) as Record<string, string>;
  for (const [pt, en] of Object.entries(m)) {
    if (typeof en !== 'string' || !en.trim()) { problems.push(`${f}: vazio: ${pt.slice(0, 60)}`); continue; }
    if (tokens(pt) !== tokens(en)) problems.push(`${f}: marcadores diferentes: "${pt.slice(0, 50)}" → "${en.slice(0, 50)}"`);
    out[pt] = en;
  }
}
const src = existsSync(join(dir, 'pt-strings.json')) ? (JSON.parse(readFileSync(join(dir, 'pt-strings.json'), 'utf8')) as { pt: string }[]).map((x) => x.pt) : [];
const missing = src.filter((s) => !(s in out));
writeFileSync(join(ROOT, 'src/data/i18n_en.json'), JSON.stringify(out));
console.log(`[i18n] ${Object.keys(out).length} traduções (${parts.join(', ')}); faltando ${missing.length}; problemas ${problems.length}`);
for (const p of problems.slice(0, 40)) console.log('  ' + p);
