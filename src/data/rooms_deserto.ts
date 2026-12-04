/** Capítulo 2 — Deserto dos Relógios: dunas, oásis parado, ruínas, dois ramos e a Pirâmide de Ampulhetas. */
import type { RoomDef, Rect, PropDef } from './rooms';

const D = 'scenery/deserto/';
const MAIN: Rect = { x0: -12.4, x1: 12.4, z0: -1.1, z1: 4.4 };
const sky = { id: `${D}ceu_deserto`, z: -9, w: 46, y: -2.4 };
const wall = { id: `${D}parede_piramide`, z: -5, w: 44, y: -0.4 };

/** A strip of quicksand across the path at `x`; Fennec's reading lays slabs over it (flag `done`). */
const quicksand = (x: number, done: string): PropDef[] => [
  // the sand swallows anyone until the glyph is read (all the way across, not just at the back)
  ...[4.4, 2.4, 0.4].map((z, i) => ({ sprite: `${D}areia_movedica`, x, z, s: 0.8, lie: true, pop: 0.1 + i * 0.05, block: [2.4, 2.1], blockIf: `!${done}` } as PropDef)),
  ...[4.4, 2.4, 0.4].map((z, i) => ({ sprite: `${D}laje`, id: `${done}_laje${i}`, x, y: 0.02, z, s: 0.8, lie: true, parts: ['main'], partIf: { main: done }, pop: 0.15 } as PropDef)),
  { sprite: `${D}duna`, x, z: -1.4, s: 0.5, block: [3.2, 5.8], blockIf: `!${done}`, pop: 0.2 },
];

export const ROOMS_DESERTO: Record<string, RoomDef> = {
  dunas: {
    id: 'dunas', name: 'Dunas do Desembarque', region: 'deserto', music: 'deserto', stage: 'deserto',
    ground: `${D}chao_dunas`, backdrop: sky,
    walk: [MAIN],
    props: [
      { sprite: 'scenery/vila/barco', x: -10.6, z: -2.6, s: 1.1, pop: 0.05 },
      { sprite: `${D}duna`, x: -4, z: -3.2, s: 1.4, pop: 0.1 },
      { sprite: `${D}duna`, x: 6, z: -3.4, s: 1.6, pop: 0.15, flip: true },
      { sprite: `${D}palmeira`, x: 1, z: -2.6, s: 1.1, sway: 'folha', pop: 0.2 },
      { sprite: `${D}palmeira`, x: 11.6, z: -2.2, s: 1.0, sway: 'folha', pop: 0.25, flip: true },
      { sprite: `${D}coluna`, x: -7.4, z: -1.2, s: 0.8, block: [0.9, 0.5], pop: 0.3 },
      { sprite: `${D}relogio_sol`, x: 4.6, z: -0.8, s: 0.9, parts: ['base', 'stuck', 'moving'], partIf: { stuck: '!cap2_fim', moving: 'cap2_fim' }, block: [1.6, 0.6], pop: 0.3 },
    ],
    npcs: [],
    enemies: [{ id: 'dunas_ampulheta', party: ['ampulheta'], x: 8.6, z: 2.6, patrol: [[9.6, 2], [7, 3.6]], cond: 'fennec' }],
    objects: [
      { kind: 'leaf', id: 'dunas_f1', x: -2.4, z: 4, n: 3 },
      { kind: 'ink', id: 'dunas_nanquim', x: 11.4, z: 4, n: 1 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'cais', spawn: [8.5, -3.6], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'oasis', spawn: [-11.3, 2], face: 1, cond: 'fennec', locked: 'dunas_sozinho' },
    ],
    onEnter: { script: 'fennec_encontro', cond: '!fennec' },
    cam: [-5.2, 5.2],
    hints: [{ text: 'Até o vento parou aqui. Olha o grão de areia flutuando… parado no ar.' }],
  },

  oasis: {
    id: 'oasis', name: 'Oásis Parado', region: 'deserto', music: 'deserto', stage: 'deserto',
    ground: `${D}chao_oasis`, backdrop: sky,
    walk: [{ x0: -12.4, x1: 12.4, z0: 0.6, z1: 4.4 }, { x0: -12.4, x1: -6.2, z0: -1.1, z1: 0.6 }, { x0: 9.6, x1: 12.4, z0: -1.1, z1: 0.6 }],
    props: [
      { sprite: `${D}tenda`, x: -9.4, z: -3.0, s: 0.95, block: [4, 1.2], pop: 0.05 },
      { sprite: `${D}palmeira`, x: -4.6, z: -3.8, s: 1.2, sway: 'folha', pop: 0.1 },
      { sprite: `${D}palmeira`, x: 8.6, z: -3.6, s: 1.1, sway: 'folha', pop: 0.15, flip: true },
      { sprite: `${D}relogio_sol`, id: 'sol_oasis', x: 11, z: -0.8, s: 1.1, parts: ['base', 'stuck', 'moving'], partIf: { stuck: '!cap2_fim', moving: 'cap2_fim' }, block: [1.8, 0.7], pop: 0.2 },
      { sprite: `${D}coluna`, x: 12.8, z: 4.2, s: 0.7, pop: 0.3 },
      { sprite: 'scenery/bosque/vitoria_regia', x: 2, z: -2.4, lie: true, pop: 0.3 },
    ],
    npcs: [
      { id: 'clepsidra', rig: 'clepsidra', x: -7.6, z: 1.2, talk: 'clepsidra' },
      { id: 'tique', rig: 'tique', x: 4.2, z: 3.4, talk: 'tique', cond: '!cap2_fim' },
      { id: 'dromo', rig: 'dromo', x: 9.2, z: 1.8, talk: 'dromo' },
    ],
    enemies: [],
    objects: [
      { kind: 'bookmark', id: 'marcador_oasis', x: -3.2, z: 1.2 },
      { kind: 'leaf', id: 'oasis_f1', x: 12, z: 0.2, n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'dunas', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'ruinas', spawn: [-11.3, 2], face: 1 },
      { x0: -11, x1: -7, z0: -1.8, z1: -1.1, to: 'torre_cuco', spawn: [0, 3.4], face: 1 },
    ],
    onEnter: { script: 'oasis_chegada', cond: '!oasis_chegou' },
    cam: [-5.2, 5.2],
    hints: [{ cond: '!colosso_vencido', text: 'A Pirâmide de Ampulhetas fica depois das Ruínas, à *direita*. Atrás da tenda tem uma trilha pra uma torre com um relógio-cuco.' }, { text: 'O Seu Dromo vende emblemas que o Castanho não tem.' }],
  },

  ruinas: {
    id: 'ruinas', name: 'Ruínas dos Ponteiros', region: 'deserto', music: 'deserto', stage: 'deserto',
    ground: `${D}chao_dunas`, backdrop: sky,
    walk: [MAIN, { x0: -9, x1: -6.4, z0: -2.6, z1: -1 }],
    props: [
      { sprite: `${D}coluna`, x: -11, z: -2.8, s: 1.0, pop: 0.05 },
      { sprite: `${D}coluna`, x: -3, z: -3.2, s: 1.2, pop: 0.1 },
      { sprite: `${D}coluna`, x: 9.4, z: -2.8, s: 1.1, pop: 0.15 },
      { sprite: `${D}duna`, x: 2.4, z: -3.4, s: 1.2, pop: 0.15 },
      { sprite: `${D}palmeira`, x: 12.6, z: -2.4, s: 0.9, sway: 'folha', pop: 0.2 },
      ...quicksand(5.4, 'glifo_ruinas'),
    ],
    npcs: [],
    enemies: [
      { id: 'ruinas_cacto', party: ['cacto'], x: -4, z: 2.4, patrol: [[-5, 2], [-2.6, 3.6]] },
      { id: 'ruinas_escara', party: ['escaravelho', 'ampulheta'], x: 9.4, z: 2, patrol: [[8.4, 1.4], [10.6, 3.4]] },
      { id: 'ruinas_ladino', party: ['esqueleto_ladino'], x: 4.8, z: 3.6, patrol: [[3.8, 3.8], [6.4, 1.4]] },
    ],
    objects: [
      { kind: 'glyph', id: 'glifo_r1', x: 2.2, z: 2.0, done: 'glifo_ruinas', script: 'glifo_ponte' },
      { kind: 'leaf', id: 'ruinas_f1', x: 11.6, z: 4, n: 3 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'oasis', spawn: [11.3, 2], face: -1 },
      { x0: -9, x1: -6.4, z0: -3.2, z1: -2.6, to: 'acampamento', spawn: [0, 3.4], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'piramide_1', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'ruinas_dica', cond: '!ruinas_dica' },
    cam: [-5.2, 5.2],
    hints: [{ cond: '!glifo_ruinas', text: 'Areia movediça! Mas tem uma *marca* na areia antes dela… a Fennec sabe ler isso.' }, { text: 'No fundo à esquerda fica um acampamento de tendas.' }],
  },

  acampamento: {
    id: 'acampamento', name: 'Acampamento das Tendas', region: 'deserto', music: 'deserto', stage: 'deserto',
    ground: `${D}chao_dunas`, backdrop: sky,
    walk: [MAIN],
    props: [
      { sprite: `${D}tenda`, x: -8, z: -3.2, s: 0.9, block: [3.8, 1.2], pop: 0.05 },
      { sprite: `${D}tenda`, x: 8.8, z: -3.0, s: 0.8, block: [3.4, 1.1], pop: 0.1, flip: true },
      { sprite: `${D}palmeira`, x: -1, z: -3.6, s: 1.1, sway: 'folha', pop: 0.15 },
      ...quicksand(3.6, 'glifo_acamp'),
      { sprite: 'scenery/vila/caixote', x: -11.6, z: 0, block: [0.95, 0.9], pop: 0.3 },
    ],
    npcs: [],
    enemies: [{ id: 'acamp_cobras', party: ['cobra_fita', 'cobra_fita'], x: -4, z: 2.6, patrol: [[-6, 2.6], [-2, 3.6]] }],
    objects: [
      { kind: 'glyph', id: 'glifo_a1', x: 0.6, z: 1.6, done: 'glifo_acamp', script: 'glifo_ponte' },
      { kind: 'chest', id: 'bau_engrenagem', x: 9.6, z: 2.8, item: 'engrenagem' },
      { kind: 'chest', id: 'bau_dromo_emblema', x: 7.0, z: 4.0, badge: 'pe_de_areia' },
      { kind: 'ink', id: 'acamp_nanquim', x: -10.6, z: 3.8, n: 1 },
    ],
    exits: [{ x0: -3, x1: 3, z0: 4.4, z1: 6, to: 'ruinas', spawn: [-7.7, -0.8], face: 1 }],
    cam: [-5.2, 5.2],
    hints: [{ cond: '!glifo_acamp', text: 'Mais areia movediça. Procura a marca!' }],
  },

  torre_cuco: {
    id: 'torre_cuco', name: 'Torre do Cuco', region: 'deserto', music: 'deserto', stage: 'deserto',
    ground: `${D}chao_oasis`, backdrop: sky,
    walk: [{ x0: -9, x1: 9, z0: 0.6, z1: 4.4 }],
    props: [
      { sprite: `${D}coluna`, x: -7, z: -0.4, s: 1.2, pop: 0.05 },
      { sprite: `${D}coluna`, x: 7, z: -0.4, s: 1.2, pop: 0.05, flip: true },
      { sprite: `${D}palmeira`, x: -10.6, z: -1.6, s: 1.0, sway: 'folha', pop: 0.15 },
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'torre_cuco_t', area: { x0: -9, x1: 9, z0: 0.6, z1: 2.8 }, script: 'cuco_chefe', cond: '!cuco_vencido', once: true },
      { kind: 'chest', id: 'bau_retalho_deserto', x: 0, z: 1.2, item: 'retalho_raro', script: 'bau_retalho_cuco' },
    ],
    exits: [{ x0: -3, x1: 3, z0: 4.4, z1: 6, to: 'oasis', spawn: [-9, 0.3], face: 1 }],
    cam: [-3, 3],
    hints: [{ text: 'Escuta… tique-taque fora de compasso. Tem um relógio-cuco furioso aqui.' }],
  },

  piramide_1: {
    id: 'piramide_1', name: 'Pirâmide — Galeria das Ampulhetas', region: 'deserto', music: 'piramide', stage: 'deserto', dark: true,
    ground: `${D}chao_piramide`, backdrop: wall,
    walk: [MAIN, { x0: 7.6, x1: 12.4, z0: -3.2, z1: -1.1 }],
    platforms: [{ x0: 7.6, x1: 12.4, z0: -3.2, z1: -1.1, h: 1.3 }],
    props: [
      { sprite: `${D}coluna`, x: -10, z: -3.4, s: 1.1, pop: 0.05 },
      { sprite: `${D}coluna`, x: -4, z: -3.4, s: 1.1, pop: 0.1 },
      { sprite: `${D}coluna`, x: 2, z: -3.4, s: 1.1, pop: 0.15 },
      ...quicksand(-1.2, 'glifo_pir'),
      { sprite: 'scenery/porao/vela', x: -7, z: -1.2, sway: 'chama', pop: 0.3 },
      { sprite: 'scenery/porao/vela', x: 5, z: -1.2, sway: 'chama', pop: 0.3 },
    ],
    npcs: [],
    enemies: [
      { id: 'pir_morcegos', party: ['morcego', 'morcego'], x: -6, z: 2.8, patrol: [[-8, 2.8], [-4, 3.6]] },
      { id: 'pir_misto', party: ['escaravelho', 'cobra_fita'], x: 4.6, z: 2, patrol: [[3.6, 1.2], [6, 3.4]] },
      { id: 'pir_ossos', party: ['esqueleto_guarda', 'esqueleto_papiro'], x: 9.6, z: 3.6, patrol: [[8.8, 3.8], [10.8, 2.2]] },
    ],
    objects: [
      { kind: 'glyph', id: 'glifo_p1', x: -4.2, z: 2.2, done: 'glifo_pir', script: 'glifo_ponte' },
      { kind: 'tear', id: 'rasgo_pir', x: 6.4, z: -2.15, w: 2.4, d: 2.1, cost: 1, fix: 'escada', done: 'escada_pir', ramp: { x0: 5.2, x1: 7.6, z0: -3.1, z1: -1.2, h0: 0, h1: 1.3 } },
      { kind: 'chest', id: 'bau_relogio_parado', x: 10.6, z: -2.2, y: 1.3, badge: 'relogio_parado' },
      { kind: 'ink', id: 'pir_nanquim', x: -11.4, z: 3.8, n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'ruinas', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'piramide_2', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'piramide_entrada', cond: '!piramide_entrou' },
    cam: [-5.2, 5.2],
    hints: [{ cond: '!glifo_pir', text: 'Areia até aqui dentro! A marca deve estar perto.' }, { cond: '!escada_pir', text: 'Lá no alto tem um baú. Escada apagada: *Pena*.' }],
  },

  piramide_2: {
    id: 'piramide_2', name: 'Pirâmide — Câmara da Régua', region: 'deserto', music: 'piramide', stage: 'deserto', dark: true,
    ground: `${D}chao_piramide`, backdrop: wall,
    walk: [MAIN],
    props: [
      { sprite: `${D}coluna`, x: -8, z: -3.4, s: 1.2, pop: 0.05 },
      { sprite: `${D}coluna`, x: 8, z: -3.4, s: 1.2, pop: 0.1, flip: true },
      { sprite: 'scenery/porao/vela', x: -3, z: -1.2, sway: 'chama', pop: 0.3 },
      { sprite: 'scenery/porao/vela', x: 3, z: -1.2, sway: 'chama', pop: 0.3 },
    ],
    npcs: [],
    enemies: [{ id: 'p2_escribas', party: ['esqueleto_escriba', 'esqueleto_papiro'], x: 9.4, z: 3.2, patrol: [[8.2, 1.2], [10.8, 3.8]], cond: 'guilhotina2_vencido' }],
    objects: [
      { kind: 'trigger', id: 'p2_guilhotina', area: { x0: -6, x1: 6, z0: -1.1, z1: 4.4 }, script: 'guilhotina2', cond: '!guilhotina2_vencido', once: true },
      { kind: 'bookmark', id: 'marcador_piramide', x: -9.6, z: 3.2 },
      { kind: 'ink', id: 'p2_nanquim', x: 11, z: 0.6, n: 1 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'piramide_1', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'topo', spawn: [-7.5, 2.6], face: 1, cond: 'guilhotina2_vencido' },
    ],
    cam: [-5.2, 5.2],
    hints: [{ text: 'Salve antes de subir ao topo. O Colosso está lá.' }],
  },

  topo: {
    id: 'topo', name: 'Topo da Pirâmide', region: 'deserto', music: 'deserto', stage: 'deserto',
    ground: `${D}chao_piramide`, backdrop: sky,
    walk: [{ x0: -9, x1: 9, z0: -1, z1: 4.4 }],
    props: [
      { sprite: `${D}relogio_sol`, x: -7, z: -1.0, s: 1.2, parts: ['base', 'stuck', 'moving'], partIf: { stuck: '!colosso_vencido', moving: 'colosso_vencido' }, pop: 0.1 },
      { sprite: `${D}relogio_sol`, x: 7, z: -1.0, s: 1.2, parts: ['base', 'stuck', 'moving'], partIf: { stuck: '!colosso_vencido', moving: 'colosso_vencido' }, pop: 0.15 },
      { sprite: `${D}coluna`, x: 0, z: -3.6, s: 1.4, pop: 0.05 },
    ],
    npcs: [],
    enemies: [],
    objects: [{ kind: 'trigger', id: 'topo_chefe', area: { x0: -9, x1: 9, z0: -1, z1: 3 }, script: 'chefe_deserto', cond: '!colosso_vencido', once: true }],
    exits: [{ x0: -14, x1: -9, z0: -1, z1: 4.5, to: 'piramide_2', spawn: [11.3, 2], face: -1 }],
    cam: [-3, 3],
    hints: [{ text: 'Três relógios de sol… e todos parados na mesma hora.' }],
  },
};
