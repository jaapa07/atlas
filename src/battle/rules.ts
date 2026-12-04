/** Pure battle rules (unit-tested): damage, defense, rewards, level-ups. */
import type { Grade } from './commands';
import type { Stats } from '../core/state';

/** Damage a foe takes from an attack of `base`, after its defense. */
export function damageToFoe(base: number, foeDef: number, armor: number, o: { pierce?: boolean; flipped?: boolean }): number {
  let def = o.pierce ? 0 : foeDef + armor;
  if (o.flipped) def = Math.max(0, def - foeDef);
  return Math.max(0, base - def);
}

/** Damage Tomo takes given the defense grade and the Defender stance. */
export function damageToTomo(base: number, grade: Grade, defending: boolean): number {
  if (grade === 'exato') return 0;
  let d = base - (defending ? 1 : 0) - (grade === 'ok' ? 1 : 0);
  return Math.max(0, d);
}

/** Pena: grades map to 1/2/2 damage; Rascunho: one per correct stamp; Sanfona/Rumo by grade. */
export const penaDamage = (g: Grade): number => (g === 'falha' ? 1 : 2);
export const rascunhoDamage = (hits: number): number => Math.max(1, Math.min(4, hits));
export const sanfonaDamage = (g: Grade): number => (g === 'exato' ? 3 : g === 'ok' ? 2 : 1);
export const rumoDamage = (g: Grade): number => (g === 'exato' ? 4 : g === 'ok' ? 3 : 1);
export const chuvaDamage = (hits: number): number => Math.max(1, hits + (hits === 5 ? 1 : 0));

/** Anti-grind: Marcos shrink as Tomo outlevels an enemy tier, down to zero. */
export function marcosFor(base: number, level: number, tier: number): number {
  const k = Math.max(0, Math.min(1, 1 - (level - tier) * 0.34));
  return Math.round(base * k);
}

/** Marcos needed per level (110: about 10% more battles than the original 100). */
export const LEVEL_MARCOS = 110;

/** Apply one level-up choice; returns false if not enough Marcos. */
export function levelUp(st: Stats, choice: 'vigor' | 'tinta' | 'selos'): boolean {
  if (st.marcos < LEVEL_MARCOS) return false;
  st.marcos -= LEVEL_MARCOS;
  st.nivel++;
  if (choice === 'vigor') st.vigorMax += 5;
  else if (choice === 'tinta') st.tintaMax += 5;
  else st.selos += 3;
  st.vigor = st.vigorMax; st.tinta = st.tintaMax;
  return true;
}

/** Margin meter gain per grade. */
export const meterGain = { exato: 14, ok: 5, defesaPerfeita: 9, defesaOk: 3 } as const;
