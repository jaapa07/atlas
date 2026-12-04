/** Elite variants: a rare golden version of an ordinary creature, with one extra rule and a much better reward. */
import * as THREE from 'three';

export type EliteTrait = 'blindado' | 'veloz' | 'regenera' | 'furioso';
export const ELITE_TRAITS: EliteTrait[] = ['blindado', 'veloz', 'regenera', 'furioso'];
export const ELITE_INFO: Record<EliteTrait, { name: string; desc: string }> = {
  blindado: { name: 'Blindado', desc: 'Armadura 1' },
  veloz: { name: 'Veloz', desc: 'Ataca duas vezes' },
  regenera: { name: 'Regenera', desc: '+1 Vigor por turno' },
  furioso: { name: 'Furioso', desc: '+1 de dano' },
};
/** Chance that a roaming group on the map is led by an elite. */
export const ELITE_CHANCE = 0.1;
export const ELITE_REWARD = 3;

export const rollElite = (rnd = Math.random, mult = 1): EliteTrait | undefined =>
  rnd() < ELITE_CHANCE * mult ? ELITE_TRAITS[Math.floor(rnd() * ELITE_TRAITS.length)] : undefined;

/** Tints a puppet gold (materials are cloned so ordinary copies keep their colours). Safe to call again. */
export function goldify(root: THREE.Object3D): void {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || m.userData.gold) return;
    const mat = m.material as THREE.MeshBasicMaterial;
    if (!mat || !('color' in mat) || mat.side === THREE.BackSide) return; // leave ink outlines alone
    m.material = mat.clone();
    (m.material as THREE.MeshBasicMaterial).color.multiply(new THREE.Color('#ffd76a'));
    m.userData.gold = true;
  });
}
