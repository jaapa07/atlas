/** Capítulo 7 — Montanha dos Espelhos: sopé, aldeia, trilha de gelo, dois ramos (lago e caverna), o Salão de Espelhos e o Pico do Regente. */
import type { RoomDef, Rect, PropDef, ObjDef } from './rooms';

const E = 'scenery/espelhos/';
const MAIN: Rect = { x0: -12.4, x1: 12.4, z0: -1.1, z1: 4.4 };
const sky = { id: `${E}ceu_montanha`, z: -9, w: 46, y: -2.6 };
const hall = { id: `${E}parede_salao`, z: -5.4, w: 44, y: -0.8 };

/** A fence of three ice blocks across the whole path, present while `cond` holds. */
const fence = (id: string, x: number, cond: string, pop = 0.2): PropDef[] => [0, 1.6, 3.2].map((z, i) => ({
  sprite: `${E}parede_gelo`, id: `${id}_${i}`, x, z: z - 0.1, s: 0.62, pop: pop + i * 0.04, parts: ['main'], partIf: { main: cond }, block: [1.5, 1.6], blockIf: cond,
}));
const prism = (id: string, x: number, z: number, flag: string): ObjDef => ({ kind: 'prism', id, x, z, flag });
const pine = (x: number, z: number, s = 0.9, pop = 0.1, flip = false): PropDef => ({ sprite: `${E}pinheiro_gelo`, x, z, s, pop, flip, block: [1.2 * s, 0.6] });

export const ROOMS_ESPELHOS: Record<string, RoomDef> = {
  sope: {
    id: 'sope', name: 'Sopé Gelado', region: 'espelhos', music: 'espelhos', stage: 'espelhos',
    ground: `${E}chao_neve`, backdrop: sky,
    walk: [MAIN],
    props: [pine(-10, -2.6, 1.1, 0.05), pine(-4.4, -3, 0.9, 0.1, true), pine(5, -2.8, 1.0, 0.15), pine(11, -2.4, 1.1, 0.2, true), pine(-11.6, 4.4, 0.6, 0.25), { sprite: `${E}prisma_pedestal`, x: 1, z: -3.4, s: 0.7, pop: 0.2 }],
    npcs: [],
    enemies: [{ id: 'sop_flocos', party: ['floco', 'pinguim'], x: 7, z: 2, patrol: [[5, 1], [9, 3.4]], cond: 'prisma' }],
    objects: [{ kind: 'leaf', id: 'sop_f1', x: -6, z: 3.8, n: 2 }],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'praca', spawn: [0, 1.4], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'aldeia_espelho', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'prisma_encontro', cond: '!prisma' },
    cam: [-5.2, 5.2],
    hints: [{ text: 'A Aldeia dos Reflexos fica à direita. Repare nas *sombras* de quem você encontrar.' }],
  },

  aldeia_espelho: {
    id: 'aldeia_espelho', name: 'Aldeia dos Reflexos', region: 'espelhos', music: 'espelhos', stage: 'espelhos',
    ground: `${E}chao_neve`, backdrop: sky,
    walk: [MAIN, { x0: -8.6, x1: -6.4, z0: -2.6, z1: -1 }],
    props: [
      { sprite: `${E}casa_iglu`, x: -10.4, z: -3.4, s: 1.0, block: [3.6, 1.4], pop: 0.05 },
      { sprite: `${E}casa_iglu`, x: 9.4, z: -3.4, s: 0.9, block: [3.2, 1.4], pop: 0.1, flip: true },
      { sprite: `${E}prisma_pedestal`, x: 1.6, z: -3.6, s: 0.8, pop: 0.15 },
      pine(-3.4, -3, 0.9, 0.2), pine(12, 4.4, 0.6, 0.25, true),
    ],
    npcs: [
      { id: 'iglu', rig: 'iglu', x: -2.4, z: 0.6, talk: 'iglu' },
      { id: 'gelinha', rig: 'gelinha', x: 4.4, z: 2.6, talk: 'gelinha', face: -1 },
      { id: 'quartzo', rig: 'quartzo', x: 7.6, z: 0.4, talk: 'quartzo', face: -1 },
    ],
    enemies: [],
    objects: [
      { kind: 'bookmark', id: 'marcador_aldeia_gelo', x: -9.6, z: 3.4 },
      { kind: 'leaf', id: 'ald_f1', x: 11, z: 0.2, n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'sope', spawn: [11.3, 2], face: -1 },
      { x0: -8.6, x1: -6.4, z0: -3.2, z1: -2.6, to: 'caverna', spawn: [-11, 2], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'trilha_gelo', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'aldeia_gelo_chegada', cond: '!aldeia_gelo_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!sombra_ok', text: 'A Gelinha não tem sombra… quem está aqui é o reflexo dela. A *Caverna de Cristal*, no fundo à esquerda, guarda sombras perdidas.' },
      { text: 'A trilha para o Salão de Espelhos sai pela direita.' },
    ],
  },

  trilha_gelo: {
    id: 'trilha_gelo', name: 'Trilha das Paredes de Gelo', region: 'espelhos', music: 'espelhos', stage: 'espelhos',
    ground: `${E}chao_neve`, backdrop: sky,
    walk: [MAIN, { x0: 9.2, x1: 11.4, z0: -2.6, z1: -1 }],
    props: [
      ...fence('tg_a', -4.4, '!giro_trilha', 0.1),
      ...fence('tg_b', 4.4, 'giro_trilha', 0.2),
      pine(-10.4, -2.6, 1.0, 0.05), pine(0, -3, 0.9, 0.1, true), pine(8, -3.2, 0.8, 0.15),
    ],
    npcs: [],
    enemies: [
      { id: 'tg_pinguins', party: ['pinguim', 'boneco_neve', 'floco'], x: -8, z: 2, patrol: [[-10, 1.2], [-6.4, 3.4]] },
      { id: 'tg_estal', party: ['estalactite', 'caco'], x: 8, z: 2, patrol: [[6.4, 1], [10, 3.4]] },
    ],
    objects: [
      prism('tg_p1', -6.4, 3.6, 'giro_trilha'),
      prism('tg_p2', 2.4, 3.6, 'giro_trilha'),
      { kind: 'ink', id: 'tg_nanquim', x: -11, z: 4, n: 1 },
      { kind: 'leaf', id: 'tg_f1', x: 0, z: -0.6, n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'aldeia_espelho', spawn: [11.3, 2], face: -1 },
      { x0: 9.2, x1: 11.4, z0: -3.2, z1: -2.6, to: 'lago', spawn: [-10.6, 2], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'salao_1', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'trilha_gelo_dica', cond: '!trilha_gelo_dica' },
    cam: [-5.2, 5.2],
    hints: [
      { text: 'Duas cercas de gelo, uma de cada lado. Quando uma está de pé, a outra some. *Prisma* no pedestal gira a sala.' },
      { text: 'No fundo à direita, uma trilha desce até o Lago Espelhado.' },
    ],
  },

  lago: {
    id: 'lago', name: 'Lago Espelhado', region: 'espelhos', music: 'espelhos', stage: 'espelhos',
    ground: `${E}chao_neve`, backdrop: sky,
    walk: [MAIN],
    props: [pine(-11, -2.4, 1.1, 0.05), pine(-6, -3, 0.9, 0.1), pine(10.6, -2.6, 1.0, 0.15, true), { sprite: `${E}casa_iglu`, x: 4, z: -3.8, s: 0.7, pop: 0.2 }],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'lag_ieti', area: { x0: -3, x1: 6, z0: -1.1, z1: 4.4 }, script: 'ieti', cond: '!ieti_vencido', once: true },
      { kind: 'chest', id: 'bau_lente', x: 10, z: 2.6, item: 'lente_prisma', n: 1 },
      { kind: 'chest', id: 'bau_retalho_lago', x: 10.6, z: 0.4, item: 'retalho_raro', n: 1, script: 'bau_retalho_lago' },
    ],
    exits: [{ x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'trilha_gelo', spawn: [10.2, -1.6], face: -1 }],
    cam: [-5.2, 5.2],
    hints: [{ text: 'O lago é tão liso que reflete o céu. Alguém grande dorme na margem.' }],
  },

  caverna: {
    id: 'caverna', name: 'Caverna de Cristal', region: 'espelhos', music: 'salao', stage: 'salao', dark: true,
    ground: `${E}chao_salao`, backdrop: hall,
    walk: [MAIN],
    props: [
      ...fence('cv_a', 3, '!giro_caverna', 0.1),
      { sprite: `${E}prisma_pedestal`, x: -10, z: -3.2, s: 0.8, pop: 0.05 },
      pine(-6, -3.2, 0.8, 0.15, true),
      { sprite: 'scenery/ferrovia/cristal', x: 8, z: -2.6, s: 1.0, pop: 0.2 },
      { sprite: 'scenery/ferrovia/cristal', x: 11.6, z: 4.2, s: 0.7, pop: 0.25, flip: true },
      { sprite: 'scenery/porao/vela', x: -2, z: -1.2, sway: 'chama', pop: 0.25 },
    ],
    npcs: [],
    enemies: [{ id: 'cav_cacos', party: ['caco', 'caco', 'floco'], x: -4, z: 2, patrol: [[-6, 1], [-1, 3.4]] }],
    objects: [
      prism('cv_p1', 0.8, 3.6, 'giro_caverna'),
      { kind: 'chest', id: 'bau_sombra', x: 9, z: 2, item: 'sombra_gelinha', n: 1 },
      { kind: 'chest', id: 'bau_caverna', x: 11, z: 0, badge: 'sombra_fiel' },
      { kind: 'ink', id: 'cav_nanquim', x: -11, z: 4, n: 2 },
    ],
    exits: [{ x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'aldeia_espelho', spawn: [-7.5, -1.6], face: 1 }],
    cam: [-5.2, 5.2],
    hints: [{ text: 'Uma cerca de gelo guarda o fundo da caverna. Gire a sala com a *Prisma*.' }],
  },

  salao_1: {
    id: 'salao_1', name: 'Salão de Espelhos — Galeria', region: 'espelhos', music: 'salao', stage: 'salao', dark: true,
    ground: `${E}chao_salao`, backdrop: hall,
    walk: [MAIN],
    props: [
      ...fence('s1_a', -5, '!giro_salao', 0.1),
      ...fence('s1_b', 0, 'giro_salao', 0.18),
      ...fence('s1_c', 5, '!giro_salao', 0.26),
      { sprite: 'scenery/porao/vela', x: -9, z: -1.2, sway: 'chama', pop: 0.3 },
      { sprite: 'scenery/porao/vela', x: 9, z: -1.2, sway: 'chama', pop: 0.3 },
    ],
    npcs: [],
    enemies: [{ id: 's1_cacos', party: ['caco', 'estalactite'], x: -9, z: 2, patrol: [[-11, 1.2], [-7, 3.4]] }],
    objects: [
      prism('s1_p1', -7.4, 3.6, 'giro_salao'),
      prism('s1_p2', -2.4, 3.6, 'giro_salao'),
      prism('s1_p3', 2.6, 3.6, 'giro_salao'),
      { kind: 'leaf', id: 's1_f1', x: 7.6, z: 0, n: 3 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'trilha_gelo', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'salao_2', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'salao_entrada', cond: '!salao_entrou' },
    cam: [-5.2, 5.2],
    hints: [{ text: 'Três cercas: duas giram juntas e a do meio gira ao contrário. Um prisma antes de cada uma.' }],
  },

  salao_2: {
    id: 'salao_2', name: 'Salão de Espelhos — Trono Vazio', region: 'espelhos', music: 'salao', stage: 'salao', dark: true,
    ground: `${E}chao_salao`, backdrop: hall,
    walk: [MAIN],
    props: [
      { sprite: `${E}prisma_pedestal`, x: -6, z: -3.4, s: 0.8, pop: 0.05 },
      { sprite: `${E}prisma_pedestal`, x: 6, z: -3.4, s: 0.8, pop: 0.05 },
      { sprite: 'scenery/porao/vela', x: -2, z: -1.2, sway: 'chama', pop: 0.2 },
      { sprite: 'scenery/porao/vela', x: 2, z: -1.2, sway: 'chama', pop: 0.2 },
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'bookmark', id: 'marcador_salao', x: -10, z: 3.2 },
      { kind: 'trigger', id: 's2_espelho', area: { x0: -2, x1: 6, z0: -1.1, z1: 4.4 }, script: 'espelho_falante', cond: '!espelho_vencido', once: true },
      { kind: 'ink', id: 's2_nanquim', x: -8, z: 0, n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'salao_1', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'pico', spawn: [-7.5, 2.6], face: 1, cond: 'espelho_vencido' },
    ],
    cam: [-5.2, 5.2],
    hints: [{ text: 'Salve no Marcador. Lá em cima, no Pico, o Regente espera com os reflexos.' }],
  },

  pico: {
    id: 'pico', name: 'Pico do Regente', region: 'espelhos', music: 'salao', stage: 'salao',
    ground: `${E}chao_neve`, backdrop: sky,
    walk: [{ x0: -9, x1: 9, z0: -1, z1: 4.4 }],
    props: [pine(-8, -2.4, 1.0, 0.05), pine(8, -2.4, 1.0, 0.05, true), { sprite: `${E}prisma_pedestal`, x: 0, z: -3.6, s: 1.0, pop: 0.1 }],
    npcs: [],
    enemies: [],
    objects: [{ kind: 'trigger', id: 'pico_chefe', area: { x0: -9, x1: 9, z0: -1, z1: 3 }, script: 'chefe_espelhos', cond: '!regente_vencido', once: true }],
    exits: [{ x0: -14, x1: -9, z0: -1, z1: 4.5, to: 'salao_2', spawn: [11.3, 2], face: -1 }],
    cam: [-3, 3],
    hints: [{ text: 'Só o Regente verdadeiro tem *sombra* no livro. O Arco-Íris da Prisma quebra os reflexos.' }],
  },
};
