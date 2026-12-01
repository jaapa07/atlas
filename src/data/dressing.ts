/**
 * Extra set dressing laid over the hand-placed rooms: background trees, the castle on the hill, passing trains,
 * stairways and the village world-map board. Everything here sits behind the walkable floor (or blocks its own
 * footprint), so room layouts and puzzles stay as authored.
 */
import type { ObjDef, PropDef } from './rooms';
import type { Step } from './script';

const V = 'scenery/vila/', F = 'scenery/ferrovia/';
const TREM = (x: number, z: number, s: number, drive?: PropDef['drive']): PropDef => ({ sprite: `${F}trem`, x, z, s, pop: 0.3, ...(drive ? { drive } : {}) });

export const DRESSING: Record<string, { props: PropDef[]; objects?: ObjDef[] }> = {
  cais: { props: [{ sprite: `${V}castelo`, x: 9, z: -24, s: 2.2, pop: 0.05 }] },
  praca: {
    props: [
      { sprite: `${V}castelo`, x: 0.4, z: -8.4, s: 1.25, pop: 0.02 },
      { sprite: `${V}arvore_b`, x: -4.6, z: -5.6, s: 1.1, sway: 'folha', pop: 0.12 },
      { sprite: `${V}pinheiro`, x: 4.8, z: -5.8, s: 1.05, sway: 'folha', pop: 0.14 },
      { sprite: `${V}mapa_mundo`, x: -6.1, z: -1.35, s: 0.8, block: [1.9, 0.4], pop: 0.4 },
    ],
    objects: [{ kind: 'inspect', id: 'praca_mapa', x: -6.1, z: -0.8, r: 1.3, script: 'mapa_mundo' }],
  },
  rua: {
    props: [
      { sprite: `${V}pinheiro`, x: -9.4, z: -5.2, s: 1, sway: 'folha', pop: 0.15 },
      { sprite: `${V}arvore_b`, x: 8.4, z: -5.6, s: 1.1, sway: 'folha', pop: 0.15 },
    ],
  },
  largo: {
    props: [
      { sprite: `${V}castelo`, x: -6.4, z: -8.6, s: 0.9, pop: 0.02 },
      { sprite: `${V}escadaria`, x: -11.2, z: -4.2, s: 1.05, pop: 0.12 },
      { sprite: `${V}arvore_b`, x: -5.8, z: -5.4, s: 1.05, sway: 'folha', pop: 0.15 },
      { sprite: `${V}pinheiro`, x: 6.2, z: -5.6, s: 1, sway: 'folha', pop: 0.16 },
    ],
  },
  trilha: { props: [{ sprite: `${V}pinheiro`, x: -7.4, z: -5.8, s: 1.2, sway: 'folha', pop: 0.1 }, { sprite: `${V}arvore_b`, x: 1, z: -6, s: 1.2, sway: 'folha', pop: 0.1 }, { sprite: `${V}pinheiro`, x: 8.6, z: -6.2, s: 1.1, sway: 'folha', pop: 0.1 }] },
  aldeia: { props: [{ sprite: `${V}escadaria`, x: 4.4, z: -5.2, s: 1, pop: 0.12 }, { sprite: `${V}arvore_b`, x: -5.4, z: -6, s: 1.15, sway: 'folha', pop: 0.1 }] },
  musgo: { props: [{ sprite: `${V}pinheiro`, x: -2, z: -6, s: 1.2, sway: 'folha', pop: 0.1 }, { sprite: `${V}arvore_b`, x: 6.4, z: -6.2, s: 1.1, sway: 'folha', pop: 0.1 }] },
  estacao: {
    props: [
      TREM(0, -2.35, 0.72, { x0: -28, x1: 28, speed: 6, stop: 2, wait: 5 }),
    ],
  },
  plataforma: { props: [TREM(0, -2.35, 0.72, { x0: 28, x1: -28, speed: 6, stop: 1, wait: 7 })] },
  patio: { props: [TREM(-1.6, -2.35, 0.72)] },
  sope: { props: [{ sprite: `${V}castelo`, x: 7.4, z: -8.6, s: 0.8, pop: 0.02 }] },
  portal: { props: [{ sprite: `${V}castelo`, x: 0, z: -5.7, s: 0.78, pop: 0.02 }] },
};

export const DRESS_SCRIPTS: Record<string, Step[]> = {
  mapa_mundo: [
    { say: 'rosinha', text: 'O *mapa da vila*! A Vila do Compasso no meio, e as trilhas pontilhadas para cada região do Atlas.', expr: 'happy' },
    { say: 'rosinha', text: 'Bosque a oeste, Deserto ao sul, Cidade das Pipas no céu, as Ilhas de Tinta, a Ferrovia, a Montanha dos Espelhos… e lá no alto, o *Arquivo do Mundo*.', expr: 'neutral' },
    { say: 'rosinha', text: 'As páginas do Monumento na praça abrem o caminho. E as setas no chão mostram as saídas de cada lugar.', expr: 'happy' },
  ],
};
