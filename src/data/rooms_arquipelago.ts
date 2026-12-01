/** Capítulo 5 — Arquipélago de Tinta: porto, praia, recife, dois ramos (farol e naufrágio), a Gruta do Tinteiro e o poço do Leviatã. */
import type { RoomDef, Rect, PropDef, ObjDef } from './rooms';

const A = 'scenery/arquipelago/';
const MAIN: Rect = { x0: -12.4, x1: 12.4, z0: -1.1, z1: 4.4 };
const SEA = `${A}mar_nanquim`;
const sky = { id: `${A}ceu_arquipelago`, z: -10, w: 48, y: -2.8 };
const cave = { id: `${A}parede_gruta`, z: -6, w: 46, y: -1.2 };
/** chao_ilhas_tinta: channel between svg x≈1700..2500 → world ≈ −2.4..2.6. */
const TWO: Rect[] = [{ x0: -12.4, x1: -2.9, z0: -1.1, z1: 4.4 }, { x0: 3.3, x1: 12.4, z0: -1.1, z1: 4.4 }];
/** chao_tres: islets at world ≈ −13..−5, −2.4..2.5, 5.1..13. */
const THREE_ISLES: Rect[] = [{ x0: -12.4, x1: -5.4, z0: -1.1, z1: 4.4 }, { x0: -1.9, x1: 2.0, z0: -1.1, z1: 4.4 }, { x0: 5.6, x1: 12.4, z0: -1.1, z1: 4.4 }];
const ferry = (id: string, x: number, z: number, to: [number, number], cond?: string): ObjDef => ({ kind: 'ferry', id, x, z, to, cond });
const rock = (x: number, z: number, s = 0.8, pop = 0.2, flip = false): PropDef => ({ sprite: `${A}rocha_tinta`, x, z, s, pop, flip, block: [2.2 * s, 0.8] });

export const ROOMS_ARQUIPELAGO: Record<string, RoomDef> = {
  porto: {
    id: 'porto', name: 'Porto da Tinta', region: 'arquipelago', music: 'arquipelago', stage: 'arquipelago', sea: SEA,
    ground: `${A}chao_porto`, backdrop: sky,
    walk: [MAIN],
    props: [
      { sprite: `${A}palafita`, x: -8.4, z: -3.4, s: 1.0, block: [3.6, 1.2], pop: 0.05 },
      { sprite: `${A}palafita`, x: 8.8, z: -3.6, s: 0.9, block: [3.2, 1.2], pop: 0.1, flip: true },
      { sprite: 'scenery/vila/barco', x: -1.6, z: -5.6, s: 1.3, sway: 'barco', pop: 0.15 },
      { sprite: `${A}coral_prop`, x: 12, z: 4.4, s: 0.9, pop: 0.2 },
      { sprite: `${A}poste_cais`, x: -12, z: 4.2, s: 0.6, pop: 0.25 },
      { sprite: 'scenery/vila/barril', x: 4.6, z: -1.6, pop: 0.3 },
      rock(-11.6, -1.4, 0.6, 0.3),
    ],
    npcs: [
      { id: 'coral', rig: 'coral', x: -4.2, z: 0.4, talk: 'coral' },
      { id: 'saveiro', rig: 'saveiro', x: 3.2, z: 0.6, talk: 'saveiro', face: -1 },
    ],
    enemies: [],
    objects: [
      { kind: 'bookmark', id: 'marcador_porto', x: -7, z: 3.4 },
      { kind: 'leaf', id: 'por_f1', x: 11, z: 0.2, n: 2 },
      { kind: 'inspect', id: 'concha_porto', x: 6.8, z: 3.6, r: 1.1, script: 'concha_porto' },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'cais', spawn: [8.5, -3.6], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'praia', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'porto_chegada', cond: '!porto_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!pinca', text: 'A *Praia* fica à direita. A Capitã Coral falou de alguém preso numa pedra.' },
      { text: 'O Seu Saveiro vende de tudo no papo. O Marcador salva o jogo; o barco à esquerda volta para a Vila.' },
    ],
  },

  praia: {
    id: 'praia', name: 'Praia do Mata-Borrão', region: 'arquipelago', music: 'arquipelago', stage: 'arquipelago', sea: SEA,
    ground: `${A}chao_ilhas_tinta`, backdrop: sky,
    walk: [...TWO, { x0: 8.6, x1: 11, z0: -2.6, z1: -1 }],
    props: [
      { sprite: `${A}rocha_tinta`, id: 'rocha_pinca', x: -6.4, z: -1.6, s: 1.0, pop: 0.05, parts: ['main'], partIf: { main: '!pinca' } },
      rock(-10.6, -1.8, 0.7, 0.1),
      { sprite: `${A}coral_prop`, x: 6.4, z: -2.8, s: 1.0, pop: 0.15 },
      { sprite: `${A}palafita`, x: 10, z: -3.6, s: 0.7, pop: 0.2, flip: true },
      { sprite: `${A}coral_prop`, x: -11.6, z: 4.4, s: 0.8, pop: 0.25, flip: true },
      rock(11.6, 4.0, 0.6, 0.3, true),
    ],
    npcs: [],
    enemies: [{ id: 'pra_gotas', party: ['gota', 'cavalo_marinho'], x: 8, z: 2, patrol: [[6.4, 1.2], [9.6, 3.4]], cond: 'pinca' }],
    objects: [
      ferry('pra_d1', -3.5, 1.6, [4.0, 1.6]),
      ferry('pra_d2', 3.9, 3.6, [-3.6, 3.6]),
      { kind: 'leaf', id: 'pra_f1', x: -9, z: 3.6, n: 2 },
      { kind: 'ink', id: 'pra_nanquim', x: 11.4, z: 0.6, n: 1 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'porto', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'recife', spawn: [-11.3, 2], face: 1 },
      { x0: 8.6, x1: 11, z0: -3.2, z1: -2.6, to: 'farol', spawn: [-9, 2.6], face: 1 },
    ],
    onEnter: { script: 'pinca_encontro', cond: '!pinca' },
    cam: [-5.2, 5.2],
    hints: [
      { text: 'Um canal de nanquim! Fique ao lado do *poste de atracação* e chame a *Pinça*.' },
      { text: 'Na outra ilha, o caminho do *fundo* leva à Ilha do Farol.' },
    ],
  },

  farol: {
    id: 'farol', name: 'Ilha do Farol', region: 'arquipelago', music: 'arquipelago', stage: 'arquipelago', sea: SEA,
    ground: `${A}chao_ilhas_tinta`, backdrop: sky,
    walk: TWO,
    props: [
      { sprite: `${A}farol_prop`, id: 'farol', x: 8.6, z: -2.8, s: 1.2, block: [2.4, 1.2], pop: 0.05, parts: ['main', 'luz'], partIf: { luz: 'farol_aceso' } },
      { sprite: `${A}palafita`, x: -9.4, z: -3.4, s: 0.8, pop: 0.1 },
      rock(-4.4, -1.6, 0.6, 0.15),
      { sprite: `${A}coral_prop`, x: 4.6, z: 4.4, s: 0.8, pop: 0.2 },
      { sprite: `${A}coral_prop`, x: -12, z: 4.4, s: 0.7, pop: 0.25, flip: true },
      rock(11.8, 4.0, 0.6, 0.3),
    ],
    npcs: [{ id: 'faroleiro', rig: 'faroleiro', x: 5.8, z: 0.6, talk: 'faroleiro', face: -1 }],
    enemies: [{ id: 'far_peixes', party: ['peixe_voador', 'peixe_voador'], x: -7, z: 2, patrol: [[-9, 1.4], [-5, 3.4]] }],
    objects: [
      ferry('far_d1', -3.5, 2.2, [4.0, 2.2]),
      ferry('far_d2', 3.9, 3.8, [-3.6, 3.8]),
      { kind: 'chest', id: 'bau_farol', x: 11.4, z: 2.6, item: 'agua_coco', n: 2 },
      { kind: 'leaf', id: 'far_f1', x: -11, z: 0.4, n: 3 },
    ],
    exits: [{ x0: -11, x1: -7, z0: 4.4, z1: 6, to: 'praia', spawn: [9.8, -1.6], face: -1 }],
    cam: [-5.2, 5.2],
    hints: [{ cond: '!farol_aceso', text: 'O farol está apagado. A faroleira mora na ilha da direita: atravesse com a *Pinça*.' }, { text: 'O caminho da *frente*, à esquerda, volta para a Praia.' }],
  },

  recife: {
    id: 'recife', name: 'Recife de Coral', region: 'arquipelago', music: 'arquipelago', stage: 'arquipelago', sea: SEA,
    ground: `${A}chao_tres`, backdrop: sky,
    walk: [...THREE_ISLES, { x0: -1.4, x1: 1.4, z0: -2.6, z1: -1 }],
    props: [
      { sprite: `${A}coral_prop`, x: -9, z: -2.6, s: 1.1, pop: 0.05 },
      { sprite: `${A}coral_prop`, x: 9.4, z: -2.6, s: 1.2, pop: 0.1, flip: true },
      rock(-11.6, 4.2, 0.6, 0.15),
      { sprite: `${A}coral_prop`, x: 0, z: 4.6, s: 0.7, pop: 0.2 },
      rock(11.8, 0.0, 0.6, 0.25, true),
      { sprite: `${A}naufragio`, x: 0.6, z: -4.4, s: 0.7, pop: 0.3 },
    ],
    npcs: [],
    enemies: [
      { id: 'rec_agua', party: ['agua_viva', 'peixe_voador'], x: 0, z: 2, patrol: [[-1, 1], [1, 3.4]] },
      { id: 'rec_concha', party: ['concha', 'gota'], x: 9, z: 2, patrol: [[7, 1.2], [11, 3.4]] },
    ],
    objects: [
      ferry('rec_a1', -5.8, 1.2, [-1.5, 1.2]),
      ferry('rec_a2', -1.6, 3.6, [-6.0, 3.6]),
      ferry('rec_b1', 1.8, 1.2, [6.1, 1.2]),
      ferry('rec_b2', 5.9, 3.6, [1.5, 3.6]),
      { kind: 'pickup', id: 'concha_mapa', x: 11.4, z: 3.8, item: 'concha_mapa', sprite: 'scenery/arquipelago/coral_prop', cond: 'concha_pedido' },
      { kind: 'leaf', id: 'rec_f1', x: -9, z: 0.4, n: 2 },
      { kind: 'ink', id: 'rec_nanquim', x: 0.4, z: 0, n: 1 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'praia', spawn: [11.3, 2], face: -1 },
      { x0: -1.4, x1: 1.4, z0: -3.2, z1: -2.6, to: 'naufragio', spawn: [-10.6, 2], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'gruta_1', spawn: [-11.3, 2], face: 1 },
    ],
    cam: [-5.2, 5.2],
    hints: [
      { text: 'Três ilhotas, dois canais. A *Pinça* atravessa de poste em poste.' },
      { text: 'Na ilhota do meio, um caminho pelo *fundo* leva ao navio naufragado. A Gruta do Tinteiro fica à direita.' },
    ],
  },

  naufragio: {
    id: 'naufragio', name: 'Baía do Naufrágio', region: 'arquipelago', music: 'arquipelago', stage: 'arquipelago', sea: SEA,
    ground: `${A}chao_porto`, backdrop: sky,
    walk: [MAIN],
    props: [
      { sprite: `${A}naufragio`, x: 4.4, z: -3.4, s: 1.4, block: [8, 1.6], pop: 0.05 },
      rock(-9.6, -1.6, 0.8, 0.1),
      { sprite: `${A}coral_prop`, x: -5, z: -2.8, s: 0.9, pop: 0.15 },
      { sprite: 'scenery/vila/barril', x: 10.6, z: 0.4, block: [0.8, 0.6], pop: 0.2 },
      { sprite: 'scenery/vila/barril', x: 11.4, z: 1.2, pop: 0.22 },
      { sprite: 'scenery/vila/caixote', x: -11.4, z: 4.2, pop: 0.25 },
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'nau_capitao', area: { x0: -2, x1: 8, z0: -1.1, z1: 4.4 }, script: 'mata_borrao', cond: '!mata_borrao_vencido', once: true },
      { kind: 'chest', id: 'bau_rede', x: 9.6, z: 3.4, item: 'rede_farol', n: 1 },
      { kind: 'chest', id: 'bau_retalho_nau', x: -8, z: 3.6, item: 'retalho_raro', n: 1, script: 'bau_retalho_nau' },
      { kind: 'crate', id: 'nau_cx', x: -11.4, z: 0.6, leaves: 6 },
    ],
    exits: [{ x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'recife', spawn: [0, -1.6], face: 1 }],
    cam: [-5.2, 5.2],
    hints: [{ text: 'Um navio de jornal encalhado. Quem será o capitão?' }],
  },

  gruta_1: {
    id: 'gruta_1', name: 'Gruta do Tinteiro — Canais', region: 'arquipelago', music: 'gruta', stage: 'gruta', dark: true, sea: SEA,
    ground: `${A}chao_tres`, backdrop: cave,
    walk: THREE_ISLES,
    props: [
      rock(-9.6, -1.6, 0.9, 0.05),
      rock(0, -1.6, 0.7, 0.1, true),
      rock(9.4, -1.6, 0.9, 0.15),
      { sprite: `${A}coral_prop`, x: -11.8, z: 4.4, s: 0.7, pop: 0.2 },
      { sprite: `${A}coral_prop`, x: 11.8, z: 4.4, s: 0.7, pop: 0.25, flip: true },
      { sprite: 'scenery/porao/vela', x: -7, z: -1.2, sway: 'chama', pop: 0.3 },
      { sprite: 'scenery/porao/vela', x: 7.4, z: -1.2, sway: 'chama', pop: 0.3 },
    ],
    npcs: [],
    enemies: [
      { id: 'gr1_gotas', party: ['gota', 'gota', 'agua_viva'], x: 0, z: 2.4, patrol: [[-1, 1.2], [1, 3.6]] },
      { id: 'gr1_concha', party: ['concha', 'cavalo_marinho'], x: 9, z: 2, patrol: [[7, 1.4], [11, 3.4]] },
    ],
    objects: [
      ferry('gr1_a1', -5.8, 1.0, [-1.5, 1.0]),
      ferry('gr1_a2', -1.6, 3.8, [-6.0, 3.8]),
      ferry('gr1_b1', 1.8, 1.0, [6.1, 1.0]),
      ferry('gr1_b2', 5.9, 3.8, [1.5, 3.8]),
      { kind: 'chest', id: 'bau_gruta', x: 0, z: -0.6, badge: 'mata_borrao' },
      { kind: 'ink', id: 'gr1_nanquim', x: -11, z: 4, n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'recife', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'gruta_2', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'gruta_entrada', cond: '!gruta_entrou' },
    cam: [-5.2, 5.2],
    hints: [{ text: 'Dois canais de nanquim na gruta. *Pinça*, de poste em poste.' }],
  },

  gruta_2: {
    id: 'gruta_2', name: 'Gruta do Tinteiro — Câmara dos Carimbos', region: 'arquipelago', music: 'gruta', stage: 'gruta', dark: true, sea: SEA,
    ground: `${A}chao_ilhas_tinta`, backdrop: cave,
    walk: TWO,
    props: [
      rock(-9.6, -1.6, 0.9, 0.05),
      rock(9.6, -1.6, 0.9, 0.1, true),
      { sprite: 'scenery/porao/vela', x: -6, z: -1.2, sway: 'chama', pop: 0.2 },
      { sprite: 'scenery/porao/vela', x: 6.4, z: -1.2, sway: 'chama', pop: 0.2 },
      { sprite: `${A}coral_prop`, x: 11.8, z: 4.4, s: 0.7, pop: 0.25 },
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'bookmark', id: 'marcador_gruta', x: -10, z: 3.2 },
      ferry('gr2_d1', -3.5, 2.0, [4.0, 2.0]),
      ferry('gr2_d2', 3.9, 3.8, [-3.6, 3.8]),
      { kind: 'trigger', id: 'gr2_polvo', area: { x0: 3.4, x1: 9, z0: -1.1, z1: 4.4 }, script: 'polvo', cond: '!polvo_vencido', once: true },
      { kind: 'ink', id: 'gr2_nanquim', x: -8, z: 0, n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'gruta_1', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'poco', spawn: [-7.5, 2.6], face: 1, cond: 'polvo_vencido' },
    ],
    cam: [-5.2, 5.2],
    hints: [{ text: 'Salve no Marcador. Do outro lado do canal, alguém carimba sem parar.' }],
  },

  poco: {
    id: 'poco', name: 'Poço do Tinteiro', region: 'arquipelago', music: 'gruta', stage: 'arquipelago', dark: true, sea: SEA,
    ground: `${A}chao_gruta`, backdrop: cave,
    walk: [{ x0: -9, x1: 9, z0: -1, z1: 4.4 }],
    props: [
      { sprite: `${A}tinteiro_gigante`, id: 'tinteiro', x: 0, z: -3.6, s: 1.3, pop: 0.05, parts: ['main', 'cheio', 'tampa'], partIf: { cheio: '!leviata_vencido', tampa: '!leviata_vencido' } },
      rock(-7.6, -1.6, 0.8, 0.1),
      rock(7.6, -1.6, 0.8, 0.1, true),
      { sprite: 'scenery/porao/vela', x: -4.4, z: -1.2, sway: 'chama', pop: 0.2 },
      { sprite: 'scenery/porao/vela', x: 4.4, z: -1.2, sway: 'chama', pop: 0.2 },
    ],
    npcs: [],
    enemies: [],
    objects: [{ kind: 'trigger', id: 'poco_chefe', area: { x0: -9, x1: 9, z0: -1, z1: 3 }, script: 'chefe_arquipelago', cond: '!leviata_vencido', once: true }],
    exits: [{ x0: -14, x1: -9, z0: -1, z1: 4.5, to: 'gruta_2', spawn: [11.3, 2], face: -1 }],
    cam: [-3, 3],
    hints: [{ text: 'A maré de nanquim troca de lado a cada duas rodadas. A *Bolha* da Pinça segura.' }],
  },
};
