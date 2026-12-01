/** Evaluates the tiny condition language used by data: "a && !b && c>=2 && item:cha || d" (|| binds looser than &&, no parentheses). */
import { game } from './state';

export function test(cond: string | undefined): boolean {
  if (!cond) return true;
  if (cond.includes('||')) return cond.split('||').some((alt) => test(alt));
  return cond.split('&&').every((raw) => {
    let t = raw.trim();
    let neg = false;
    while (t.startsWith('!')) { neg = !neg; t = t.slice(1).trim(); }
    let v: boolean;
    const m = t.match(/^([\w:]+)\s*(>=|<=|==|>|<)\s*(\d+)$/);
    const val = (name: string): number => name === 'bestiario' ? game.state.bestiary.length : name === 'selos_atlas' ? [1, 2, 3, 4, 5, 6, 7, 8].filter((i) => game.state.flags[`selo_${i}`]).length : name.startsWith('item:') ? (game.state.items[name.slice(5)] ?? 0) : name.startsWith('tec:') ? (game.state.techniques.includes(name.slice(4)) ? 1 : 0) : (game.state.flags[name] ?? 0);
    if (m) {
      const a = val(m[1]), b = Number(m[3]);
      v = m[2] === '>=' ? a >= b : m[2] === '<=' ? a <= b : m[2] === '==' ? a === b : m[2] === '>' ? a > b : a < b;
    } else v = val(t) > 0;
    return neg ? !v : v;
  });
}
