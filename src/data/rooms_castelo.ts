/** Castelo do Compasso: on the hill behind the Largo da Biblioteca. Pátio → Salão do Trono → Torre. */
import type { RoomDef, Rect } from './rooms';

const V = 'scenery/vila/', C = 'scenery/castelo/', P = 'scenery/porao/';
const MAIN: Rect = { x0: -12.4, x1: 12.4, z0: -1.1, z1: 4.4 };
const salaoWall = { id: `${C}fundo_salao`, z: -5, w: 44, y: -0.4 };

export const ROOMS_CASTELO: Record<string, RoomDef> = {
  castelo_patio: {
    id: 'castelo_patio', name: 'Pátio do Castelo', region: 'vila', music: 'vila', stage: 'vila',
    ground: `${V}chao_praca`, backdrop: { id: `${V}ceu`, z: -9, w: 46, y: -1.2 },
    walk: [MAIN, { x0: -1, x1: 1, z0: -2.6, z1: -0.4 }],
    props: [
      { sprite: `${C}fachada`, x: 0, z: -2.4, s: 1, pop: 0.05 }, // 3D (models.ts)
      { sprite: `${C}armadura`, x: -2.3, z: -1.5, s: 1, block: [0.9, 0.5], pop: 0.2 },
      { sprite: `${C}armadura`, x: 2.3, z: -1.5, s: 1, block: [0.9, 0.5], pop: 0.22, flip: true },
      { sprite: `${V}arvore`, x: -11.8, z: -1.9, s: 1.15, sway: 'folha', pop: 0.25 },
      { sprite: `${V}arvore_b`, x: -5.5, z: -1.9, s: 1, sway: 'folha', pop: 0.27 },
      { sprite: `${V}arvore_b`, x: 5.5, z: -1.9, s: 1, sway: 'folha', pop: 0.29, flip: true },
      { sprite: `${V}pinheiro`, x: 11.8, z: -1.9, s: 1.1, sway: 'folha', pop: 0.31 },
      { sprite: `${V}banco`, x: -4.4, z: 4.1, pop: 0.35 },
      { sprite: `${V}vaso`, x: 4.6, z: -1.3, pop: 0.35 },
      { sprite: `${V}vaso`, x: -4.6, z: -1.3, pop: 0.35 },
      { sprite: `${V}placa`, x: 3.4, z: 4.1, pop: 0.4 },
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'inspect', id: 'castelo_placa', x: 3.4, z: 4.1, r: 1.1, script: 'castelo_placa' },
      { kind: 'bookmark', id: 'marcador_castelo', x: 9, z: 1.4 },
      { kind: 'chest', id: 'bau_patio', x: -11.2, z: 3.6, item: 'bolo_fuba', n: 2 },
      { kind: 'leaf', id: 'patio_f1', x: 6.2, z: 3.6, n: 2 },
      { kind: 'leaf', id: 'patio_f2', x: -8, z: 0.6, n: 1 },
    ],
    exits: [
      { x0: -1.4, x1: 1.4, z0: 4.5, z1: 6, to: 'largo', spawn: [-6.4, -0.3], face: 1 },
      { x0: -1, x1: 1, z0: -3.2, z1: -2.6, to: 'castelo_salao', spawn: [0, 3.4], face: 1 },
    ],
    onEnter: { script: 'castelo_chegada', cond: '!castelo_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { text: 'O portão do castelo está aberto. A Duquesa recebe visitas no *Salão do Trono*.' },
      { text: 'Árvores que balançam soltam *Folhas*. Chegue perto e aperte *interagir* pra sacudir!' },
    ],
  },

  castelo_salao: {
    id: 'castelo_salao', name: 'Salão do Trono', region: 'vila', music: 'salao', stage: 'arquivo',
    ground: `${C}chao_castelo`, backdrop: salaoWall,
    walk: [MAIN],
    props: [
      { sprite: '', model: 'salao_castelo', x: 0, z: 0, pop: 0.02 },
      { sprite: `${C}trono`, x: 0, z: -2.6, s: 1.1, block: [2.6, 1.2], pop: 0.05 },
      { sprite: `${C}armadura`, x: -5.2, z: -2.2, s: 1.1, block: [0.9, 0.6], pop: 0.15 },
      { sprite: `${C}armadura`, x: 5.2, z: -2.2, s: 1.1, block: [0.9, 0.6], pop: 0.17, flip: true },
      { sprite: 'scenery/arquivo/estante', id: 'estante_cronicas_prop', x: 7.6, z: -2.1, s: 0.75, block: [2, 0.6], pop: 0.18 },
      { sprite: `${C}armadura`, x: -9.6, z: -2.2, s: 1.1, block: [0.9, 0.6], pop: 0.19 },
      { sprite: `${C}armadura`, x: 9.6, z: -2.2, s: 1.1, block: [0.9, 0.6], pop: 0.21, flip: true },
      { sprite: `${P}vela`, x: -2.8, z: -1.3, sway: 'chama', pop: 0.3 },
      { sprite: `${P}vela`, x: 2.8, z: -1.3, sway: 'chama', pop: 0.3 },
      { sprite: `${V}vaso`, x: -11.6, z: 4.2, pop: 0.35 },
      { sprite: `${V}vaso`, x: 11.6, z: 4.2, pop: 0.35 },
    ],
    npcs: [
      { id: 'capivara', rig: 'capivara', x: 0, z: -0.5, talk: 'capivara' },
      { id: 'colofon', rig: 'encadernador', x: -3.4, z: 1.2, talk: 'colofon', face: 1, cond: 'cap8_fim' },
      { id: 'odila_castelo', rig: 'odila', x: 3.4, z: 1.2, talk: 'odila_castelo', face: -1, cond: 'cap8_fim' },
    ],
    enemies: [],
    objects: [
      { kind: 'chest', id: 'bau_salao', x: -11, z: 0.2, item: 'tinta_dupla', n: 1 },
      { kind: 'inspect', id: 'estante_cronicas', x: 7.6, z: -1, r: 1.3, script: 'estante_cronicas', cond: 'capivara_presente' },
      { kind: 'leaf', id: 'salao_f1', x: 7.4, z: 3.4, n: 2 },
    ],
    exits: [
      { x0: -1.4, x1: 1.4, z0: 4.5, z1: 6, to: 'castelo_patio', spawn: [0, -0.5], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'castelo_torre', spawn: [-11.3, 2], face: 1 },
    ],
    cam: [-5.2, 5.2],
    hints: [
      { cond: 'capivara_presente', text: 'Cada Selo que volta ao Atlas solta uma página das *Crônicas*. Fale com a Duquesa ou examine a estante.' },
      { text: 'A porta da direita sobe para a *Torre*. Dizem que o baú lá de cima guarda o chá da Mestra Odila.' },
    ],
  },

  castelo_torre: {
    id: 'castelo_torre', name: 'Torre do Castelo', region: 'vila', music: 'torre', stage: 'arquivo',
    ground: `${C}chao_castelo`, backdrop: { id: `${C}fundo_torre`, z: -5, w: 44, y: -0.4 },
    walk: [MAIN, { x0: 7.6, x1: 12.4, z0: -3.2, z1: -1.1 }],
    platforms: [{ x0: 7.6, x1: 12.4, z0: -3.2, z1: -1.1, h: 1.3 }],
    platformMat: 'pedra',
    props: [
      { sprite: '', model: 'torre_castelo', x: 0, z: 0, pop: 0.02 },
      { sprite: `${C}armadura`, x: -10.6, z: -2.2, s: 1.05, block: [0.9, 0.6], pop: 0.1 },
      { sprite: `${P}vela`, x: -6.4, z: -1.3, sway: 'chama', pop: 0.25 },
      { sprite: `${P}vela`, x: 3.4, z: -1.3, sway: 'chama', pop: 0.25 },
      { sprite: `${P}livros`, x: -2.6, z: -1.4, block: [1.3, 0.6], pop: 0.3 },
      { sprite: `${C}armadura`, x: 11.2, z: -3.4, s: 0.95, y: 1.3, pop: 0.35, flip: true },
    ],
    npcs: [],
    enemies: [
      { id: 'torre_c_tracas', party: ['traca', 'traca'], x: -3, z: 2.4, patrol: [[-5, 2.4], [-1, 3.6]] },
      { id: 'torre_c_borrao', party: ['borrao', 'traca'], x: 3.6, z: 1.4, patrol: [[2.6, 1.2], [5.4, 3.2]] },
    ],
    objects: [
      { kind: 'tear', id: 'rasgo_torre_castelo', x: 6.4, z: -2.15, w: 2.4, d: 2.1, cost: 1, fix: 'escada', done: 'escada_castelo', ramp: { x0: 5.2, x1: 7.6, z0: -3.1, z1: -1.2, h0: 0, h1: 1.3 } },
      { kind: 'chest', id: 'bau_torre_castelo', x: 10.2, z: -2.2, y: 1.3, item: 'cha_odila', n: 1, script: 'bau_torre_castelo' },
      { kind: 'leaf', id: 'torre_c_f1', x: 11.6, z: -1.6, y: 1.3, n: 3 },
      { kind: 'ink', id: 'torre_c_n1', x: -9.4, z: 3.6, n: 2 },
    ],
    exits: [{ x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'castelo_salao', spawn: [11.3, 2], face: -1 }],
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!escada_castelo', text: 'A escada da torre rasgou. *Segure a Pena* perto do rasgo pra redesenhar.' },
      { text: 'O baú fica no alto do mezanino.' },
    ],
  },
};
