/**
 * Language: Portuguese is the source text everywhere; English comes from src/data/i18n_en.json, keyed by the
 * Portuguese string. tr() looks up an exact match first, then a pattern ("Obteve *{0}*!" → "Got *{0}*!",
 * translating what fills each {n} too). Applied in markup() and, for text built straight into the DOM, by a
 * MutationObserver on the UI layer.
 */
import EN from '../data/i18n_en.json';

export type Lang = 'pt' | 'en';
let lang: Lang = 'pt';

const exact = new Map<string, string>(Object.entries(EN as Record<string, string>));
// a {n} slot at the very start/end of a template is often an icon (an element, not text): the DOM then holds
// only the words, so also index "{1} Tinta" → "Tinta" (when the translation keeps the slot at the same edge)
for (const [k, v] of [...exact]) {
  const lk = /^\{\d+\}\s+/.exec(k), lv = /^\{\d+\}\s+/.exec(v), rk = /\s+\{\d+\}$/.exec(k), rv = /\s+\{\d+\}$/.exec(v);
  let k2 = k, v2 = v;
  if (lk && lv) { k2 = k2.slice(lk[0].length); v2 = v2.slice(lv[0].length); }
  if (rk && rv) { k2 = k2.slice(0, k2.length - rk[0].length); v2 = v2.slice(0, v2.length - rv[0].length); }
  if (k2 !== k && k2.trim() && !exact.has(k2)) exact.set(k2, v2);
}
interface Pat { re: RegExp; order: number[]; out: string; weight: number }
const patterns: Pat[] = [];
for (const [k, v] of exact) {
  if (!/\{\d+\}/.test(k)) continue;
  const order: number[] = [];
  const src = k.split(/(\{\d+\})/).map((part) => { const m = /^\{(\d+)\}$/.exec(part); if (m) { order.push(Number(m[1])); return '([\\s\\S]+?)'; } return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('');
  patterns.push({ re: new RegExp(`^${src}$`), order, out: v, weight: k.replace(/\{\d+\}/g, '').length });
}
patterns.sort((a, b) => b.weight - a.weight); // the most specific pattern wins

const memo = new Map<string, string>();
export function tr(s: string): string {
  if (lang === 'pt' || !s) return s;
  const m0 = memo.get(s); if (m0 !== undefined) return m0;
  const res = translate(s);
  if (memo.size > 8000) memo.clear();
  memo.set(s, res);
  return res;
}
function translate(s: string): string {
  const lead = /^\s*/.exec(s)![0], trail = /\s*$/.exec(s)![0];
  const core = s.slice(lead.length, s.length - trail.length);
  if (!core) return s;
  const hit = exact.get(core);
  if (hit !== undefined) return lead + hit + trail;
  for (const p of patterns) {
    const m = p.re.exec(core);
    if (!m) continue;
    const vals = new Map<number, string>();
    p.order.forEach((n, i) => vals.set(n, m[i + 1]));
    return lead + p.out.replace(/\{(\d+)\}/g, (_, n: string) => { const v = vals.get(Number(n)) ?? ''; return /^[\d\s+−×.,%/-]*$/.test(v) ? v : tr(v); }) + trail;
  }
  const keys = /^(?:\[[^\]]+\]\s*)+/.exec(core); // "[Space] usar um item…": key labels, then words
  if (keys && keys[0].length < core.length) { const rest = translate(core.slice(keys[0].length)); if (rest !== core.slice(keys[0].length)) return lead + keys[0].replace(/Espaço/g, 'Space') + rest + trail; }
  return s;
}

export function getLang(): Lang { return lang; }
export function setLang(l: Lang): void { lang = l; memo.clear(); document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR'; document.title = l === 'en' ? 'Atlas of Folds' : 'Atlas das Dobras'; }
/** First visit: the device language decides. */
export function defaultLang(): Lang { try { return /^pt/i.test(navigator.language) ? 'pt' : 'en'; } catch { return 'pt'; } }

/** Translates text that reaches the DOM without passing through markup() (HTML panels, HUD labels…). */
export function watchDom(root: HTMLElement): void {
  const fix = (n: Node): void => {
    if (lang === 'pt') return;
    if (n.nodeType === Node.TEXT_NODE) { const v = n.nodeValue ?? ''; if (/[A-Za-zÀ-ú]/.test(v)) { const t = tr(v); if (t !== v) n.nodeValue = t; } return; }
    if (n.nodeType === Node.ELEMENT_NODE && !(n as Element).closest('.balloon-text')) n.childNodes.forEach(fix);
  };
  new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'characterData') { if (!(m.target.parentElement?.closest('.balloon-text'))) fix(m.target); }
      else m.addedNodes.forEach(fix);
    }
  }).observe(root, { childList: true, subtree: true, characterData: true });
}
