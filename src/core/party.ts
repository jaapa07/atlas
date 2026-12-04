/** Party helpers: badges, partner state and level, effective maxima. */
import { game } from './state';
import { PARTNERS, type PartnerDef } from '../data/partners';
import { BADGES } from '../data/badges';

export const hasBadge = (id: string): boolean => game.state.equipped.includes(id);

export function selosUsed(): number {
  return game.state.equipped.reduce((s, b) => s + (BADGES[b]?.cost ?? 0), 0);
}

/** Equip/unequip; stat badges adjust maxima immediately. Returns false if not enough Selos. */
export function toggleBadge(id: string): boolean {
  const st = game.state.stats;
  const eq = game.state.equipped;
  if (eq.includes(id)) {
    game.state.equipped = eq.filter((b) => b !== id);
    if (id === 'coracao_extra') { st.vigorMax -= 5; st.vigor = Math.min(st.vigor, st.vigorMax); }
    if (id === 'lombada') { st.vigorMax -= 10; st.vigor = Math.min(st.vigor, st.vigorMax); }
    if (id === 'tinteiro_extra') { st.tintaMax -= 3; st.tinta = Math.min(st.tinta, st.tintaMax); }
    if (id === 'ampulheta_cheia') { st.vigorMax -= 3; st.tintaMax -= 3; st.vigor = Math.min(st.vigor, st.vigorMax); st.tinta = Math.min(st.tinta, st.tintaMax); }
    return true;
  }
  if (selosUsed() + (BADGES[id]?.cost ?? 99) > st.selos) return false;
  eq.push(id);
  if (id === 'coracao_extra') { st.vigorMax += 5; st.vigor += 5; }
  if (id === 'lombada') { st.vigorMax += 10; st.vigor += 10; }
  if (id === 'tinteiro_extra') { st.tintaMax += 3; st.tinta += 3; }
  if (id === 'ampulheta_cheia') { st.vigorMax += 3; st.tintaMax += 3; st.vigor += 3; st.tinta += 3; }
  return true;
}

export interface ActivePartner { def: PartnerDef; level: number; hp: number; max: number }

export function partner(): ActivePartner | null {
  const id = game.state.activePartner;
  if (!id || !PARTNERS[id]) return null;
  const def = PARTNERS[id];
  const d = game.state.partnerData[id] ?? (game.state.partnerData[id] = { level: 1, hp: def.hp[0] });
  return { def, level: d.level, hp: d.hp, max: def.hp[d.level - 1] };
}

export function setPartnerHp(hp: number): void {
  const p = partner();
  if (!p) return;
  game.state.partnerData[p.def.id].hp = Math.max(0, Math.min(p.max, hp));
}

export function joinPartner(id: string): void {
  if (!game.state.partners.includes(id)) game.state.partners.push(id);
  game.state.activePartner = id;
  if (!game.state.partnerData[id]) game.state.partnerData[id] = { level: 1, hp: PARTNERS[id].hp[0] };
}

export function levelUpPartner(id: string): boolean {
  const d = game.state.partnerData[id];
  if (!d || d.level >= 3) return false;
  d.level++;
  d.hp = PARTNERS[id].hp[d.level - 1];
  return true;
}

export function healParty(): void {
  const st = game.state.stats;
  st.vigor = st.vigorMax; st.tinta = st.tintaMax;
  for (const [id, d] of Object.entries(game.state.partnerData)) d.hp = PARTNERS[id]?.hp[d.level - 1] ?? d.hp;
}

/** Technique cost after badges. */
export const techCost = (c: number): number => (hasBadge('tinta_sangue') ? 0 : hasBadge('lupa_cobre') ? Math.max(1, c - 1) : c);
/** Vigor a technique costs (Tinta de Sangue). */
export const techVigor = (): number => (hasBadge('tinta_sangue') ? 2 : 0);

/** Atlas Seals sharpen Tomo's tools: Pena +1 at 2, 4 and 6 seals; Carimbo +1 per stomp at 3 and 6. */
export function sealCount(): number { let n = 0; for (let i = 1; i <= 8; i++) if (game.state.flags[`selo_${i}`]) n++; return n; }
export function tomoPower(seals = sealCount()): { pena: number; carimbo: number } {
  return { pena: (seals >= 2 ? 1 : 0) + (seals >= 4 ? 1 : 0) + (seals >= 6 ? 1 : 0), carimbo: (seals >= 3 ? 1 : 0) + (seals >= 6 ? 1 : 0) };
}
