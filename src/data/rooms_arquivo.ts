/** Capítulo 8 — Arquivo do Mundo: portal, saguão, as Estantes Vivas (cada uma pede os verbos de parceiros diferentes), a Sala de Costura, a cela da Mestra Odila e o trono do Encadernador. */
import type { RoomDef, Rect, PropDef, ObjDef } from './rooms';

const R = 'scenery/arquivo/';
const MAIN: Rect = { x0: -12.4, x1: 12.4, z0: -1.1, z1: 4.4 };
const stacks = { id: `${R}fundo_arquivo`, z: -6, w: 46, y: -1.2 };
const SEA = 'scenery/arquipelago/mar_nanquim';
const TWO: Rect[] = [{ x0: -12.4, x1: -1.5, z0: -1.1, z1: 4.4 }, { x0: 3.7, x1: 12.4, z0: -1.1, z1: 4.4 }];
const THREE_ISLES: Rect[] = [{ x0: -12.4, x1: -5.4, z0: -1.1, z1: 4.4 }, { x0: -1.9, x1: 2.0, z0: -1.1, z1: 4.4 }, { x0: 5.6, x1: 12.4, z0: -1.1, z1: 4.4 }];

const shelf = (x: number, z: number, s = 0.8, pop = 0.1, flip = false): PropDef => ({ sprite: `${R}estante`, x, z, s, pop, flip, block: [2.6 * s, 0.8] });
const pile = (x: number, z: number, s = 0.7, pop = 0.2, flip = false): PropDef => ({ sprite: `${R}pilha_livros`, x, z, s, pop, flip });
/** A column of living shelves across the path that slides away while `open` holds. */
const shelfGate = (id: string, x: number, open: string, pop = 0.2): PropDef[] => [0, 1.6, 3.2].map((z, i) => ({
  sprite: `${R}estante`, id: `${id}_${i}`, x, z: z - 0.1, s: 0.42, pop: pop + i * 0.04, parts: ['main'], partIf: { main: `!${open}` }, block: [1.4, 1.6], blockIf: `!${open}`,
}));
const fence = (id: string, x: number, cond: string, pop = 0.2): PropDef[] => [0, 1.6, 3.2].map((z, i) => ({
  sprite: 'scenery/espelhos/parede_gelo', id: `${id}_${i}`, x, z: z - 0.1, s: 0.62, pop: pop + i * 0.04, parts: ['main'], partIf: { main: cond }, block: [1.5, 1.6], blockIf: cond,
}));
const ferry = (id: string, x: number, z: number, to: [number, number]): ObjDef => ({ kind: 'ferry', id, x, z, to });

export const ROOMS_ARQUIVO: Record<string, RoomDef> = {
  portal: {
    id: 'portal', name: 'Portal do Arquivo', region: 'arquivo', music: 'arquivo', stage: 'arquivo', dark: true,
    ground: `${R}chao_arquivo`, backdrop: stacks,
    walk: [MAIN],
    props: [shelf(-10, -2.6, 1.0, 0.05), shelf(-5.4, -2.8, 0.9, 0.08, true), shelf(5, -2.8, 0.9, 0.1), shelf(10, -2.6, 1.0, 0.12, true), pile(-11.4, 4.2), pile(11.6, 4.2, 0.6, 0.25, true), { sprite: 'scenery/porao/vela', x: 0, z: -1.2, sway: 'chama', pop: 0.3 }],
    npcs: [],
    enemies: [{ id: 'por_grampos', party: ['grampo_vivo', 'etiqueta'], x: 6, z: 2, patrol: [[4, 1], [8, 3.4]] }],
    objects: [{ kind: 'leaf', id: 'portal_f1', x: -6, z: 3.8, n: 3 }],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'praca', spawn: [0, 1.4], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'saguao_arquivo', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'arquivo_chegada', cond: '!arquivo_chegou' },
    cam: [-5.2, 5.2],
    hints: [{ text: 'O Saguão do Arquivo fica à direita. Dá para ouvir alguém costurando lá dentro, sem parar.' }],
  },

  saguao_arquivo: {
    id: 'saguao_arquivo', name: 'Saguão do Arquivo', region: 'arquivo', music: 'arquivo', stage: 'arquivo', dark: true,
    ground: `${R}chao_arquivo`, backdrop: stacks,
    walk: [MAIN, { x0: -9.2, x1: -6.8, z0: -2.6, z1: -1 }],
    props: [shelf(-11.4, -2.6, 0.9, 0.05), shelf(-3, -2.8, 0.9, 0.08), shelf(3, -2.8, 0.9, 0.1, true), shelf(9.6, -2.6, 1.0, 0.12, true), pile(6, 4.2, 0.7, 0.2), { sprite: 'scenery/porao/vela', x: 0, z: -1.2, sway: 'chama', pop: 0.3 }],
    npcs: [{ id: 'folio', rig: 'folio', x: 5.4, z: 0.6, talk: 'folio', face: -1 }],
    enemies: [],
    objects: [{ kind: 'bookmark', id: 'marcador_arquivo', x: -4, z: 3.2 }],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'portal', spawn: [11.3, 2], face: -1 },
      { x0: -9.2, x1: -6.8, z0: -3.2, z1: -2.6, to: 'cela', spawn: [-11.3, 2], face: 1, cond: 'item:chave_arquivo>=1 || odila_livre', locked: 'cela_trancada' },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'estantes_1', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'reencontro', cond: '!reencontro' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!odila_livre', text: 'A porta do *fundo*, à esquerda, é a cela da Mestra Odila. Precisa da *Chave do Arquivo*, que está na Sala de Costura, depois das Estantes Vivas.' },
      { text: 'Nas Estantes Vivas cada sala pede parceiros diferentes. Troque de parceiro no menu (*Equipe*).' },
    ],
  },

  estantes_1: {
    id: 'estantes_1', name: 'Estantes Vivas — Corredor das Lombadas', region: 'arquivo', music: 'estantes', stage: 'estantes', dark: true,
    ground: `${R}chao_arquivo`, backdrop: stacks,
    walk: [MAIN, { x0: 9.2, x1: 11.6, z0: -2.6, z1: -1 }],
    props: [
      ...shelfGate('e1_g', 4, 'est1_portao', 0.1),
      shelf(-10, -2.6, 0.9, 0.05), shelf(-3, -2.8, 0.8, 0.08, true),
      { sprite: `${R}estante`, id: 'e1_porta', x: 10.4, z: -2.0, s: 0.6, pop: 0.15, parts: ['main'], partIf: { main: '!est1_runa' }, block: [2.4, 0.5], blockIf: '!est1_runa' },
      pile(12, 4.2, 0.6, 0.25, true),
    ],
    npcs: [],
    enemies: [{ id: 'e1_cola', party: ['cola', 'grampo_vivo'], x: -8, z: 1.6, patrol: [[-10, 1], [-6, 2.4]] }],
    objects: [
      { kind: 'block', id: 'bloco_arquivo', x: -6, z: 3.2 },
      { kind: 'weight', id: 'placa_arquivo', x: -2, z: 3.2, done: 'est1_portao', script: 'estantes_portao' },
      { kind: 'glyph', id: 'runa_arquivo', x: 8, z: 1.2, done: 'est1_runa', script: 'estantes_runa' },
      { kind: 'ink', id: 'e1_nanquim', x: -11, z: 4, n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'saguao_arquivo', spawn: [11.3, 2], face: -1 },
      { x0: 9.2, x1: 11.6, z0: -3.2, z1: -2.6, to: 'estantes_2', spawn: [-11, 2], face: 1, cond: 'est1_runa' },
    ],
    onEnter: { script: 'estantes1_dica', cond: '!estantes1_dica' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!est1_portao', text: 'Um bloco de livros e uma placa de pressão. Isso é serviço para o *Ferrolho*.' },
      { cond: '!est1_runa', text: 'Uma inscrição escondida no chão, atrás das estantes. A *Fennec* lê.' },
    ],
  },

  estantes_2: {
    id: 'estantes_2', name: 'Estantes Vivas — Mar de Rasuras', region: 'arquivo', music: 'estantes', stage: 'estantes', dark: true, sea: SEA,
    ground: `${R}chao_arquivo3`, backdrop: stacks,
    walk: THREE_ISLES,
    props: [shelf(-9.6, -2.6, 0.9, 0.05), shelf(0, -2.8, 0.7, 0.1, true), shelf(9.6, -2.6, 0.9, 0.15, true), pile(-11.6, 4.2, 0.6, 0.2)],
    npcs: [],
    enemies: [{ id: 'e2_agulhas', party: ['agulha', 'etiqueta'], x: 9, z: 2, patrol: [[7, 1], [11, 3.4]] }],
    objects: [
      ferry('e2_a1', -5.8, 1.0, [-1.5, 1.0]),
      ferry('e2_a2', -1.6, 3.8, [-6.0, 3.8]),
      ferry('e2_b1', 1.8, 1.0, [6.1, 1.0]),
      ferry('e2_b2', 5.9, 3.8, [1.5, 3.8]),
      { kind: 'spot', id: 'e2_s1', x: 0, z: 1.6, w: 1.6, dz: 1.6, speed: 1.4, r: 1.5, reset: [-1.4, 1.0] },
      { kind: 'spot', id: 'e2_s2', x: 0, z: 2.4, w: 1.6, dz: 1.4, speed: 1.1, r: 1.5, phase: 2.4, reset: [-1.4, 1.0] },
      { kind: 'chest', id: 'bau_rasuras', x: 11.4, z: 3.6, item: 'marcapagina', n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'estantes_1', spawn: [10.4, -1.6], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'estantes_3', spawn: [-11.3, 2], face: 1 },
    ],
    cam: [-5.2, 5.2],
    hints: [
      { text: 'Canais de nanquim: *Pinça* de poste em poste.' },
      { text: 'Na ilha do meio, lanternas de leitura procuram intrusos. *Véu*!' },
    ],
  },

  estantes_3: {
    id: 'estantes_3', name: 'Estantes Vivas — Vão da Página em Branco', region: 'arquivo', music: 'estantes', stage: 'estantes', dark: true,
    ground: `${R}chao_arquivo_vao`, backdrop: stacks,
    walk: [...TWO, { x0: 9.2, x1: 11.6, z0: -2.6, z1: -1 }],
    props: [shelf(-9.6, -2.6, 0.9, 0.05), shelf(-4.4, -2.8, 0.8, 0.08, true), shelf(6, -2.8, 0.8, 0.12), pile(-11.6, 4.2, 0.6, 0.2), pile(12, 4.2, 0.6, 0.25, true)],
    npcs: [],
    enemies: [{ id: 'e3_borrachas', party: ['borracha_viva', 'cola'], x: -7, z: 2, patrol: [[-9, 1], [-5, 3.4]] }],
    objects: [
      { kind: 'gap', id: 'vao_branco', x0: -1.4, x1: 3.6, z0: -1.1, z1: 4.4 },
      { kind: 'dig', id: 'parede_arquivo', x: 10.4, z: -1.4, done: 'est3_furo', w: 2.8 },
      { kind: 'ink', id: 'e3_nanquim', x: 6, z: 3.8, n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'estantes_2', spawn: [11.3, 2], face: -1 },
      { x0: 9.2, x1: 11.6, z0: -3.2, z1: -2.6, to: 'sala_costura', spawn: [-11.3, 2], face: 1 },
    ],
    cam: [-5.2, 5.2],
    hints: [
      { text: 'Um vão de página em branco. Só planando: *Pipa*, na beirada.' },
      { text: 'Do outro lado, uma parede de papelão lacra a Sala de Costura. *Turfa*!' },
    ],
  },

  sala_costura: {
    id: 'sala_costura', name: 'Sala de Costura', region: 'arquivo', music: 'estantes', stage: 'estantes', dark: true,
    ground: `${R}chao_arquivo`, backdrop: stacks,
    walk: [MAIN],
    props: [
      ...fence('sc_a', 0, '!giro_costura', 0.1),
      ...fence('sc_b', 6, 'giro_costura', 0.18),
      { sprite: `${R}mesa_costura`, x: -7, z: -2.8, s: 1.0, pop: 0.05 },
      shelf(10.6, -2.6, 0.9, 0.1, true),
      { sprite: 'scenery/porao/vela', x: -3, z: -1.2, sway: 'chama', pop: 0.25 },
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'sc_tesourao', area: { x0: -9, x1: -3, z0: -1.1, z1: 4.4 }, script: 'tesourao', cond: '!tesourao_vencido', once: true },
      { kind: 'prism', id: 'sc_p1', x: -2.2, z: 3.6, flag: 'giro_costura' },
      { kind: 'prism', id: 'sc_p2', x: 3.4, z: 3.6, flag: 'giro_costura' },
      { kind: 'chest', id: 'bau_chave', x: 10.4, z: 2.2, item: 'chave_arquivo', n: 1, script: 'chave_achada' },
      { kind: 'chest', id: 'bau_retalho_costura', x: 11.4, z: 0.2, item: 'retalho_raro', n: 1 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'saguao_arquivo', spawn: [11.3, 2], face: -1 },
    ],
    cam: [-5.2, 5.2],
    hints: [{ text: 'Duas cercas de gelo do Espelho guardam a chave. *Prisma* nos pedestais. A saída da esquerda é um atalho para o Saguão.' }],
  },

  cela: {
    id: 'cela', name: 'Cela das Margens', region: 'arquivo', music: 'estantes', stage: 'estantes', dark: true,
    ground: `${R}chao_arquivo`, backdrop: stacks,
    walk: [MAIN],
    props: [shelf(-10, -2.6, 0.9, 0.05), pile(-6, -2.0, 0.8, 0.1), shelf(9.6, -2.6, 0.9, 0.12, true), { sprite: `${R}mesa_costura`, x: 3, z: -3, s: 0.8, pop: 0.15 }],
    npcs: [{ id: 'odila', rig: 'odila', x: 6, z: 0.4, talk: 'odila', face: -1, props: { presa: '!odila_livre' } }],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'cela_carimbo', area: { x0: -6, x1: 2, z0: -1.1, z1: 4.4 }, script: 'carimbo_mor', cond: '!carimbo_mor_vencido', once: true },
      { kind: 'bookmark', id: 'marcador_cela', x: -10, z: 3.2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'saguao_arquivo', spawn: [-8, -1.6], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'trono', spawn: [-7.5, 2.6], face: 1, cond: 'odila_livre', locked: 'trono_fechado' },
    ],
    cam: [-5.2, 5.2],
    hints: [{ text: 'A Mestra Odila está amarrada com linha dourada. O trono do Encadernador fica à direita.' }],
  },

  trono: {
    id: 'trono', name: 'Trono da Encadernação', region: 'arquivo', music: 'estantes', stage: 'arquivo', dark: true,
    ground: `${R}chao_arquivo`, backdrop: stacks,
    walk: [{ x0: -9, x1: 9, z0: -1, z1: 4.4 }],
    props: [shelf(-8, -2.4, 1.1, 0.05), shelf(8, -2.4, 1.1, 0.05, true), { sprite: `${R}mesa_costura`, x: 0, z: -3.6, s: 1.2, pop: 0.1 }],
    npcs: [],
    enemies: [],
    objects: [{ kind: 'trigger', id: 'trono_chefe', area: { x0: -9, x1: 9, z0: -1, z1: 3 }, script: 'chefe_final', cond: '!encadernador_vencido', once: true }],
    exits: [{ x0: -14, x1: -9, z0: -1, z1: 4.5, to: 'cela', spawn: [11.3, 2], face: -1 }],
    cam: [-3, 3],
    hints: [{ text: 'Capa, costura, página em branco. Na última fase, a plateia enche a Margem: *Atlas das Dobras*!' }],
  },

  torre_paginas: {
    id: 'torre_paginas', name: 'Torre das 50 Páginas', region: 'arquivo', music: 'torre_paginas', stage: 'arquivo', dark: true,
    ground: `${R}chao_arquivo`, backdrop: stacks,
    walk: [MAIN],
    props: [
      { sprite: `${R}escada_paginas`, x: 2, z: -3.2, s: 1.3, block: [5, 1.4], pop: 0.05 },
      shelf(-9.6, -2.6, 0.9, 0.1), shelf(11, -2.6, 0.9, 0.12, true),
      pile(-6, -2.0, 0.8, 0.15), pile(8, 4.2, 0.6, 0.2, true),
      { sprite: 'scenery/porao/vela', x: -2.6, z: -1.2, sway: 'chama', pop: 0.25 },
      { sprite: 'scenery/porao/vela', x: 6.4, z: -1.2, sway: 'chama', pop: 0.25 },
    ],
    npcs: [{ id: 'odila', rig: 'odila', x: -4, z: 1.2, talk: 'odila_torre' }],
    enemies: [],
    objects: [
      { kind: 'inspect', id: 'torre_escada', x: 2, z: -1.6, r: 1.6, script: 'torre_subir' },
      { kind: 'bookmark', id: 'marcador_torre', x: -10, z: 3.2 },
    ],
    exits: [{ x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'cais', spawn: [8.5, -3.6], face: 1 }],
    cam: [-5.2, 5.2],
    hints: [{ text: 'Examine a escada para subir. A cada 10 páginas o progresso fica salvo e vem um prêmio.' }],
  },
};
