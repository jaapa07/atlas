/** Serra das Dobras: an optional climb above the Trilha das Lanternas, up to the Mago Jabuti's observatory. */
import type { RoomDef, Rect, PropDef } from './rooms';

const B = 'scenery/bosque/', V = 'scenery/vila/';
const MAIN: Rect = { x0: -12.4, x1: 12.4, z0: -1.1, z1: 4.4 };
const sky = { id: 'scenery/espelhos/ceu_montanha', z: -9, w: 46, y: -2.6 };
const ground = `${B}chao_trilha`;
const pine = (x: number, z: number, s = 1, y?: number): PropDef => ({ sprite: `${V}pinheiro`, x, z, s, sway: 'folha', pop: 0.2, ...(y ? { y } : {}) });
const rock = (x: number, z: number, s = 1): PropDef => ({ sprite: '', model: 'pedregulho', x, z, s, pop: 0.15, block: [1.6 * s, 1.0 * s] });

export const ROOMS_SERRA: Record<string, RoomDef> = {
  serra_1: {
    id: 'serra_1', name: 'Sopé da Serra', region: 'bosque', music: 'cidade', stage: 'bosque',
    ground, backdrop: sky,
    walk: [MAIN, { x0: 2, x1: 12.4, z0: -3.2, z1: -0.6 }],
    platforms: [
      { x0: 2, x1: 5, z0: -3.2, z1: -1.1, h: 0.9 },
      { x0: 5, x1: 8, z0: -3.2, z1: -1.1, h: 1.8 },
      { x0: 8, x1: 12.4, z0: -3.2, z1: -1.1, h: 2.7 },
    ],
    platformMat: 'rocha',
    props: [
      { sprite: '', model: 'montanha', x: -4, z: -8.5, s: 1.1, pop: 0.02 },
      pine(-10.6, -2.2, 1.1), pine(-6.4, -2.6, 0.95), pine(0.2, -2.4, 1),
      rock(-2.6, 4.0, 0.8), rock(7.6, 3.9, 0.7),
      { sprite: `${V}placa`, x: -8.6, z: 4.0, pop: 0.3 },
    ],
    npcs: [],
    enemies: [{ id: 'serra1_vagalume', party: ['vagalume', 'vagalume'], x: -4, z: 2, patrol: [[-6, 1.6], [-2, 3.4]] }],
    objects: [
      { kind: 'inspect', id: 'serra_placa', x: -8.6, z: 4.0, r: 1.1, script: 'serra_placa' },
      { kind: 'leaf', id: 'serra1_f1', x: 3.4, z: -2.0, y: 0.9, n: 2 },
      { kind: 'leaf', id: 'serra1_f2', x: 6.4, z: -2.4, y: 1.8, n: 3 },
      { kind: 'crate', id: 'serra1_cx', x: -11.4, z: 3.8, leaves: 3 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'trilha', spawn: [3.4, -0.2], face: 1 },
      { x0: 9.4, x1: 11.6, z0: -3.8, z1: -3.0, to: 'serra_2', spawn: [-11, 2], face: 1 },
    ],
    onEnter: { script: 'serra_chegada', cond: '!serra_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { text: 'As pedras sobem em degraus. *Pule* (A) de uma para a outra até o alto à direita.' },
      { text: 'Lá no topo da última pedra começa a trilha do Paredão.' },
    ],
  },

  serra_2: {
    id: 'serra_2', name: 'Paredão das Constelações', region: 'bosque', music: 'cidade', stage: 'bosque',
    ground, backdrop: sky,
    walk: [MAIN, { x0: 2, x1: 12.4, z0: -3.2, z1: -0.6 }],
    platforms: [
      { x0: 2, x1: 4.4, z0: -3.2, z1: -1.1, h: 0.9 },
      { x0: 4.4, x1: 6.4, z0: -3.2, z1: -1.1, h: 1.8 },
      { x0: 7.6, x1: 9.8, z0: -3.2, z1: -1.1, h: 2.7 },
      { x0: 9.8, x1: 12.4, z0: -3.2, z1: -1.1, h: 3.6 },
    ],
    platformMat: 'rocha',
    props: [
      { sprite: '', model: 'montanha', x: -6, z: -8.6, s: 1.25, pop: 0.02 },
      { sprite: `${B}portao_galhos`, id: 'serra_portao', x: 3.2, z: -0.85, s: 0.9, pop: 0.2, parts: ['arch', 'bars'], partIf: { bars: '!serra_portao' }, block: [2.8, 0.4], blockIf: '!serra_portao' },
      pine(-11, -2.2, 1.1), pine(-1.2, -2.4, 0.9),
      { sprite: 'scenery/deserto/inscricao', x: -8.2, z: -1.6, s: 0.8, pop: 0.2, parts: ['shown'] },
      rock(11.2, 3.9, 0.7),
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'inspect', id: 'serra_constelacao', x: -8.2, z: -0.9, r: 1.2, script: 'serra_constelacao' },
      { kind: 'plate', id: 'serra_p_n', x: -4.6, z: 1.0, arrow: 'n' },
      { kind: 'plate', id: 'serra_p_w', x: -6.6, z: 2.6, arrow: 'w' },
      { kind: 'plate', id: 'serra_p_e', x: -2.6, z: 2.6, arrow: 'e' },
      { kind: 'plate', id: 'serra_p_s', x: -4.6, z: 4.0, arrow: 's' },
      { kind: 'leaf', id: 'serra2_f1', x: 5.4, z: -2.4, y: 1.8, n: 3 },
      { kind: 'ink', id: 'serra2_n1', x: 11.4, z: -2.2, y: 3.6, n: 2 },
      { kind: 'pickup', id: 'pipa_pipoca', x: 10.4, z: -1.6, y: 3.6, item: 'pipa_pipoca', sprite: 'scenery/cidade/pipa', cond: 'pipa_pedido' },
    ],
    puzzle: { order: ['serra_p_s', 'serra_p_w', 'serra_p_n', 'serra_p_e'], solved: 'serra_portao', script: 'serra_portao_abre' },
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'serra_1', spawn: [10.6, -2.2], face: -1 },
      { x0: 10.2, x1: 12, z0: -3.8, z1: -3.0, to: 'serra_3', spawn: [-11, 2], face: 1 },
    ],
    onEnter: { script: 'serra2_chegada', cond: '!serra2_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!serra_portao', text: 'A *pedra das constelações* conta em que ordem as estrelas acordam. Carimbe as placas nessa ordem.' },
      { text: 'Entre a segunda e a terceira pedra tem um vão: corra (segure correr) e pule!' },
    ],
  },

  serra_3: {
    id: 'serra_3', name: 'Cume do Observatório', region: 'bosque', music: 'salao', stage: 'bosque',
    ground, backdrop: sky,
    walk: [MAIN, { x0: -11.4, x1: -7.8, z0: -3.2, z1: -0.6 }],
    platforms: [{ x0: -11.4, x1: -7.8, z0: -3.2, z1: -1.1, h: 0.9 }],
    platformMat: 'rocha',
    props: [
      { sprite: '', model: 'observatorio', x: 2.4, z: -4.6, s: 1, pop: 0.05 },
      pine(9.8, -2.2, 1.1), pine(12, -2.4, 0.9), pine(-4.6, -2.6, 0.9),
      rock(10.8, 3.8, 0.8),
    ],
    npcs: [{ id: 'jabuti', rig: 'jabuti', x: 2.4, z: -0.4, talk: 'jabuti' }],
    enemies: [],
    objects: [
      { kind: 'bookmark', id: 'marcador_serra', x: 7.4, z: 1.4 },
      { kind: 'inspect', id: 'serra_luneta', x: -2.4, z: -0.8, r: 1.2, script: 'serra_luneta' },
      { kind: 'chest', id: 'bau_serra', x: -10.4, z: -2.0, y: 0.9, item: 'tinta_dupla', n: 2 },
    ],
    exits: [{ x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'serra_2', spawn: [11, -2.2], face: -1 }],
    onEnter: { script: 'serra3_chegada', cond: '!serra3_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { text: 'O *Mago Jabuti* troca Estrelas de Papel por memórias da Rosinha. São 30 pelo mundo: no chão, em cantos difíceis e escondidas em barris, caixotes e estantes.' },
    ],
  },
};
