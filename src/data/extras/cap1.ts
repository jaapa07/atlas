/**
 * Extras — Capítulo 1: Bosque das Lanternas.
 *  - Vale dos Cogumelos → Chapéus Altos → Toca da Comilona: an optional mushroom grove past the bridge of the
 *    Clareira das Samambaias (exit at the far right). A colour riddle opens the bramble gate; mushroom-topped rock
 *    ledges and a torn staircase lead up to the burrow of the Lagartona Comilona (miniboss).
 *  - Casa do Seu Morel: a mushroom house in the Vale (Ferrolho pushes a block onto the cellar trapdoor; music box).
 *  - Quests: Chapeuzinhos de Luz (5 glowing sprouts around the Bosque, two need Ferrolho, two the Pena or a climb)
 *    and A Lagartona Comilona.
 *  - Minigames: Vaga-lumes Fujões (collect, Lumi), Bate-Cogumelo (targets, Vale) and Ciranda dos Esporos (rhythm, house).
 */
import type { ExtraPack } from './types';
import type { RoomDef, Rect, PropDef } from '../rooms';
import type { Step } from '../script';

const B = 'scenery/bosque/';
const MAIN: Rect = { x0: -12.4, x1: 12.4, z0: -1.1, z1: 4.4 };
const FLOOR: Rect = { x0: -7.4, x1: 7.4, z0: -1.1, z1: 4.4 };
const sky = { id: B + 'ceu_bosque', z: -9, w: 46, y: -2.2 };
const wall = { id: B + 'parede_raiz', z: -5, w: 44, y: -0.4 };
const hidden = { id: 'scenery/castelo/fundo_salao', z: -8, w: 44, y: -0.4 };
const MOREL = 'Seu Morel', LUMI = 'Lumi', COMILONA = 'Lagartona Comilona';

const model = (m: string, x: number, z: number, s = 1, extra: Partial<PropDef> = {}): PropDef => ({ sprite: '', model: m, x, z, s, pop: 0.2, ...extra });
const mossTree = (x: number, z: number, s = 1.2, flip = false): PropDef => ({ sprite: B + 'arvore_musgo', x, z, s, sway: 'folha', pop: 0.1, flip });
/** Bramble gate segment that blocks while `closed` holds (same as the Trilha do Musgo). */
const gate = (id: string, x: number, z: number, closed: string, pop = 0.3): PropDef => ({
  sprite: B + 'portao_galhos', id, x, z, s: 0.85, pop, parts: ['arch', 'bars'], partIf: { bars: closed }, block: [0.5, 2.2], blockIf: closed,
});
const broto = (id: string, x: number, z: number, y?: number) => ({ kind: 'pickup' as const, id, x, z, ...(y ? { y } : {}), item: 'broto_luz', sprite: 'scenery/objetos/x1_broto', cond: 'x1_brotos_pedido' });

// ------------------------------------------------------------------ rooms
const ROOMS: Record<string, RoomDef> = {
  x1_vale: {
    id: 'x1_vale', name: 'Vale dos Cogumelos', region: 'bosque', music: 'bosque', stage: 'bosque',
    ground: B + 'chao_trilha', backdrop: sky,
    walk: [MAIN],
    props: [
      model('x1_casa_fora', -6.2, -3.7, 1, { block: [3.8, 1.6], pop: 0.05 }),
      model('x1_cog_gigante', -11.2, -2.8, 1, { pop: 0.1 }),
      mossTree(2.4, -4.4, 1.3), mossTree(11.6, -3.4, 1.2, true), mossTree(-1.4, -4.6, 1.1, true),
      model('x1_cog_amarelo', -2.4, -1.8, 1, { pop: 0.25 }),
      model('x1_cog_branco', 0.2, -1.9, 1.1, { pop: 0.27 }),
      model('x1_cog_vermelho', 2.8, -1.8, 1, { pop: 0.29 }),
      model('x1_cog_azul', 5.4, -1.9, 1.05, { pop: 0.31 }),
      gate('x1_g1', 8.4, -0.6, '!x1_portao', 0.3),
      gate('x1_g2', 8.4, 1.4, '!x1_portao', 0.32),
      gate('x1_g3', 8.4, 3.4, '!x1_portao', 0.34),
      model('x1_cog_moita', -9.6, 4.6, 0.9, { pop: 0.35 }),
      model('x1_cog_moita', 10.6, -1.6, 1.1, { pop: 0.35 }),
      { sprite: 'scenery/vila/placa', x: 6.8, z: 4.1, pop: 0.35, flip: true },
      { sprite: B + 'samambaia', x: 12, z: 4.6, pop: 0.3 },
    ],
    npcs: [{ id: LUMI, rig: 'lume', x: -2.8, z: 2.4, talk: 'x1_lumi', face: 1 }],
    enemies: [
      { id: 'x1_vale_piri', party: ['vagalume', 'pirilampo', 'pirilampo'], x: 3, z: 2.8, patrol: [[1, 2.2], [5.4, 3.8]] },
      { id: 'x1_vale_tatu', party: ['tatu', 'tatu_cogumelo'], x: 10.6, z: 2.4, patrol: [[9.6, 1.2], [11.6, 3.6]] },
    ],
    objects: [
      { kind: 'door', id: 'x1_casa_porta', x: -6.2, z: -1.2, w: 1.2, to: 'x1_casa', spawn: [0, 3.4] },
      { kind: 'plate', id: 'x1_p_amar', x: -2.4, z: 0.4, arrow: 'n' },
      { kind: 'plate', id: 'x1_p_bran', x: 0.2, z: 0.4, arrow: 'e' },
      { kind: 'plate', id: 'x1_p_verm', x: 2.8, z: 0.4, arrow: 's' },
      { kind: 'plate', id: 'x1_p_azul', x: 5.4, z: 0.4, arrow: 'w' },
      { kind: 'latch', id: 'x1_trinco_gigante', x: -10.9, z: -0.7, done: 'x1_gigante_ok', script: 'x1_gigante' },
      { kind: 'inspect', id: 'x1_gigante_insp', x: -11.2, z: -0.6, r: 1.3, script: 'x1_gigante_olhar', cond: '!x1_gigante_ok' },
      { kind: 'inspect', id: 'x1_bate_placa', x: 6.8, z: 3.6, r: 1.2, script: 'x1_bate_cogumelo' },
      { kind: 'leaf', id: 'x1_vale_f1', x: -11.6, z: 3.6, n: 2 },
      { kind: 'leaf', id: 'x1_vale_f2', x: 11.4, z: 0.2, n: 3 },
      { kind: 'ink', id: 'x1_vale_nanquim', x: 4.2, z: 4.0, n: 1 },
      { kind: 'crate', id: 'x1_vale_cx', x: 11.6, z: 3.8, leaves: 3 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'clareira', spawn: [11.4, 1.6], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'x1_chapeus', spawn: [-11.3, 2], face: 1, cond: 'x1_portao', locked: 'x1_portao_fechado' },
    ],
    onEnter: { script: 'x1_vale_chegada', cond: '!x1_vale_chegou' },
    puzzle: { order: ['x1_p_amar', 'x1_p_bran', 'x1_p_verm', 'x1_p_azul'], solved: 'x1_portao', script: 'x1_portao_abre' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!x1_portao && !x1_morel_ola', text: 'O portão de galhos não abre na força. Quem mora na *casa-cogumelo* deve saber o segredo.' },
      { cond: '!x1_portao', text: 'A *Ciranda do Vale*: o *amarelo* acorda primeiro, depois o *branco*, então o *vermelho*, e o *azul* por último. Carimbe as placas na frente de cada cogumelo.' },
      { cond: '!x1_gigante_ok', text: 'O cogumelo gigante tem um *trinco de casca* no pé. De frente pra ele, chame o *Ferrolho*!' },
      { text: 'Depois do portão, os *Chapéus Altos* sobem até a toca da Comilona.' },
    ],
  },

  x1_chapeus: {
    id: 'x1_chapeus', name: 'Chapéus Altos', region: 'bosque', music: 'bosque', stage: 'bosque',
    ground: B + 'chao_trilha', backdrop: sky,
    walk: [MAIN, { x0: -6, x1: 2, z0: -3.2, z1: -0.6 }, { x0: 7.6, x1: 12.4, z0: -3.2, z1: -1.1 }],
    platforms: [
      { x0: -6, x1: -3.4, z0: -3.2, z1: -1.1, h: 0.9 },
      { x0: -3.4, x1: -0.8, z0: -3.2, z1: -1.1, h: 1.8 },
      { x0: -0.8, x1: 2, z0: -3.2, z1: -1.1, h: 2.7 },
      { x0: 7.6, x1: 12.4, z0: -3.2, z1: -1.1, h: 1.3 },
    ],
    platformMat: 'rocha',
    props: [
      model('x1_cog_moita', -5.4, -3.0, 0.8, { y: 0.9 }),
      model('x1_cog_vermelho', -1.6, -3.4, 0.8, { y: 1.8 }),
      model('x1_cog_gigante', 1.0, -5.4, 0.9, { pop: 0.05 }),
      model('x1_cog_azul', 4.0, -2.6, 1.3, { pop: 0.25 }),
      model('x1_cog_moita', 12.0, -3.0, 0.8, { y: 1.3 }),
      mossTree(-10.6, -3.2, 1.25), mossTree(-7.6, -4.0, 1.1, true), mossTree(6.4, -4.6, 1.2),
      { sprite: B + 'samambaia', x: -12, z: 4.6, pop: 0.3 },
      { sprite: B + 'pedra_musgo', x: 6.2, z: 4.3, pop: 0.35 },
      { sprite: B + 'toco', x: -9.6, z: -1.0, block: [1.3, 0.6], pop: 0.3 },
    ],
    npcs: [],
    enemies: [
      { id: 'x1_ch_tatus', party: ['tatu', 'tatu_cogumelo', 'tatu_cogumelo'], x: 4, z: 2.4, patrol: [[2.4, 1.4], [6, 3.6]] },
      { id: 'x1_ch_misto', party: ['lagarta', 'pirilampo'], x: -6, z: 2.6, patrol: [[-8, 2], [-4, 3.6]] },
    ],
    objects: [
      { kind: 'tear', id: 'x1_rasgo_chapeus', x: 6.4, z: -2.15, w: 2.4, d: 2.1, cost: 1, fix: 'escada', done: 'x1_escada_chapeus', ramp: { x0: 5.2, x1: 7.6, z0: -3.1, z1: -1.2, h0: 0, h1: 1.3 } },
      broto('x1_broto_chapeus', 0.6, -2.2, 2.7),
      { kind: 'leaf', id: 'x1_ch_f1', x: -2.2, z: -2.0, y: 1.8, n: 2 },
      { kind: 'leaf', id: 'x1_ch_f2', x: 1.4, z: -1.6, y: 2.7, n: 3 },
      { kind: 'chest', id: 'x1_bau_chapeus', x: 11.0, z: -2.2, y: 1.3, item: 'cha_mate', n: 2 },
      { kind: 'ink', id: 'x1_ch_nanquim', x: 11.6, z: 3.8, n: 2 },
      { kind: 'crate', id: 'x1_ch_cx', x: -11.4, z: 3.8, leaves: 3 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'x1_vale', spawn: [11.3, 2], face: -1 },
      { x0: 9.4, x1: 11.6, z0: -3.8, z1: -3.0, to: 'x1_toca', spawn: [0, 3.6], face: 1 },
    ],
    onEnter: { script: 'x1_chapeus_chegada', cond: '!x1_chapeus_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!x1_escada_chapeus', text: 'Escada rasgada à direita: *Pena*! Lá em cima fica a entrada da toca.' },
      { text: 'As pedras da esquerda sobem em degraus: *pule* de uma pra outra até a mais alta. Tem coisa brilhando lá em cima.' },
    ],
  },

  x1_toca: {
    id: 'x1_toca', name: 'Toca da Comilona', region: 'bosque', music: 'raiz', stage: 'raiz', dark: true,
    ground: B + 'chao_raiz', backdrop: wall,
    walk: [{ x0: -9, x1: 9, z0: -1, z1: 4.4 }],
    props: [
      { sprite: B + 'raiz', x: 0, z: -3.8, s: 1.2, pop: 0.05 },
      { sprite: B + 'raiz', x: -7.4, z: -3.6, s: 0.8, pop: 0.08, flip: true },
      model('x1_cog_luz', -6.6, -1.7, 1.1, { pop: 0.15 }),
      model('x1_cog_luz', 6.8, -1.6, 1, { pop: 0.18 }),
      model('x1_cog_luz', -8.4, 4.2, 0.8, { pop: 0.2 }),
      { sprite: B + 'pedra_musgo', x: 8.6, z: 4.3, pop: 0.3 },
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'x1_toca_chefe', area: { x0: -9, x1: 9, z0: -1, z1: 2.6 }, script: 'x1_comilona', cond: '!x1_comilona_vencida', once: false },
      { kind: 'chest', id: 'x1_bau_toca', x: 7.2, z: 3.4, item: 'tinta_dupla', n: 2 },
      { kind: 'leaf', id: 'x1_toca_f1', x: -7.4, z: 2.8, n: 4 },
      { kind: 'ink', id: 'x1_toca_nanquim', x: 4.4, z: 4.0, n: 2 },
    ],
    exits: [{ x0: -3, x1: 3, z0: 4.4, z1: 6, to: 'x1_chapeus', spawn: [10.4, -2.2], face: -1 }],
    cam: [-3, 3],
    hints: [{ cond: '!x1_comilona_vencida', text: 'Cheiro de cogumelo mastigado… e um ronco enorme lá no fundo.' }, { text: 'A toca agora brilha de novo. Os cogumelos-luz voltaram a crescer.' }],
  },

  x1_casa: {
    id: 'x1_casa', name: 'Casa do Seu Morel', region: 'bosque', music: 'bosque', stage: 'vila',
    ground: 'scenery/casa/chao_madeira', backdrop: hidden,
    walk: [FLOOR],
    props: [{ sprite: '', model: 'x1_casa_dentro', x: 0, z: 0, pop: 0.02 }],
    npcs: [{ id: MOREL, rig: 'ponto', x: -3.4, z: 0.6, talk: 'x1_morel', face: 1 }],
    enemies: [],
    objects: [
      { kind: 'inspect', id: 'x1_caixinha', x: 1.8, z: -1.0, r: 1.1, script: 'x1_ciranda' },
      { kind: 'inspect', id: 'x1_potes', x: -6.6, z: -1.0, r: 1.1, script: 'x1_potes' },
      { kind: 'inspect', id: 'x1_cama', x: 5.6, z: -1.0, r: 1.3, script: 'x1_cama' },
      { kind: 'block', id: 'x1_bloco_casa', x: 3.4, z: 2.6 },
      { kind: 'weight', id: 'x1_alcapao', x: 5.4, z: 2.6, done: 'x1_alcapao_ok', script: 'x1_alcapao' },
      { kind: 'leaf', id: 'x1_casa_f1', x: -6.4, z: 3.6, n: 2 },
      { kind: 'crate', id: 'x1_casa_cx', x: -6.6, z: 1.4, leaves: 2 },
    ],
    exits: [{ x0: -1.4, x1: 1.4, z0: 4.5, z1: 6, to: 'x1_vale', spawn: [-6.2, -0.3], face: 1 }],
    onEnter: { script: 'x1_casa_chegada', cond: '!x1_casa_entrou' },
    cam: [-1.2, 1.2],
    hints: [
      { cond: '!x1_alcapao_ok', text: 'O *alçapão* do porão só abre com peso em cima. Fique atrás do *bloco* e chame o *Ferrolho* pra empurrar.' },
      { text: 'A *caixinha de música* toca a Ciranda dos Esporos. Examine!' },
    ],
  },
};

// ------------------------------------------------------------------ minigame scripts
const COLETA: Step[] = [
  { minigame: 'coleta', title: 'Vaga-lumes Fujões', time: 18, spots: [[-11.2, 0.2], [-9, 3.8], [-6.8, 1.2], [-4.6, 3.6], [-1.2, 1.6], [0.8, 3.8], [3.6, 2.0], [6.0, 3.8], [6.6, 0.4]] },
  {
    if: 'mg_ok',
    then: [{
      if: '!x1_vagalumes_ok',
      then: [{ set: 'x1_vagalumes_ok' }, { say: LUMI, text: 'Todos de volta no pote! Toma, você merece: dois *Potes de Vaga-luz*. Com cuidado, que eles mordem de brincadeira.', expr: 'happy' }, { give: 'vaga_luz', n: 2 }],
      else: [{ say: LUMI, text: 'Pegou todos de novo! Aqui, umas Folhas que eles trouxeram de brinde.', expr: 'happy' }, { gain: 'folhas', n: 6 }],
    }],
    else: [{ say: LUMI, text: 'Fugiram! Tem que *correr* e ir pelo caminho mais curto, de um pro outro.', expr: 'neutral' }],
  },
];

const BATE: Step[] = [
  { minigame: 'alvo', title: 'Bate-Cogumelo', time: 25, need: 10, sprite: 'scenery/objetos/x1_cogumelo', spots: [[-10.4, 1.2], [-8, 3.4], [-5.4, 0.6], [-4.6, 3.8], [-1, 3.6], [1.2, 2.2], [3.6, 3.6], [6, 2], [5.8, 0], [-8.8, -0.2]] },
  {
    if: 'mg_ok',
    then: [{
      if: '!x1_bate_ok',
      then: [{ set: 'x1_bate_ok' }, { say: 'rosinha', text: 'Canteiro em ordem! Os cogumelos-pula-pula foram dormir… e deixaram dois *Chás-Mate* no meio da terra. Presente do Seu Morel?', expr: 'happy' }, { give: 'cha_mate', n: 2 }, { gain: 'folhas', n: 10 }],
      else: [{ say: 'rosinha', text: 'Bate-bate-bate! Mais uma rodada limpinha. Umas Folhas caíram dos chapéus.', expr: 'happy' }, { gain: 'folhas', n: 6 }],
    }],
    else: [{ say: 'rosinha', text: 'Eles são rápidos! Fique *perto do meio* do canteiro e carimbe *de frente* pro cogumelo.', expr: 'worried' }],
  },
];

const CIRANDA: Step[] = [
  { minigame: 'ritmo', title: 'Ciranda dos Esporos', notes: 14, bpm: 100, need: 11, seed: 13 },
  {
    if: 'mg_ok',
    then: [{
      if: '!x1_ciranda_ok',
      then: [{ set: 'x1_ciranda_ok' }, { say: 'rosinha', text: 'Os potes de esporos acenderam no compasso! E a gaveta da caixinha abriu: um *Tinteiro Duplo* e umas Folhas.', expr: 'happy' }, { give: 'tinta_dupla', n: 1 }, { gain: 'folhas', n: 15 }],
      else: [{ say: 'rosinha', text: 'Que ciranda bonita. A gaveta ainda tinha umas Folhas.', expr: 'happy' }, { gain: 'folhas', n: 6 }],
    }],
    else: [{ say: 'rosinha', text: 'Desafinou! Aperte quando a bolinha *passar pelo círculo*. A ciranda é paciente.', expr: 'neutral' }],
  },
];

// ------------------------------------------------------------------ scripts
const SCRIPTS: Record<string, Step[]> = {
  x1_vale_chegada: [
    { set: 'x1_vale_chegou' },
    { say: 'rosinha', text: 'Olha, Tomo! Um vale inteiro de *cogumelos de papel*! Vermelho, amarelo, azul… e uma casa-cogumelo com fumacinha na chaminé!', expr: 'happy' },
    { say: 'ferrolho', text: 'O Vale dos Cogumelos. Antigamente os chapéus daqui brilhavam de noite mais que as lanternas. Agora estão apagadinhos. Coisa estranha.', expr: 'worried' },
  ],
  x1_portao_fechado: [{ say: 'rosinha', text: 'O portão de galhos está fechado. Tem quatro placas na frente dos cogumelos coloridos… é um enigma!', expr: 'neutral' }],
  x1_portao_abre: [
    { set: 'x1_portao' }, { sfx: 'portao' }, { shake: 0.12 },
    { vfx: 'dourados', at: [8.4, 1.2, 1.4], scale: 1.6 },
    { say: 'rosinha', text: 'Amarelo, branco, vermelho, azul! Os galhos se desenrolaram como quem acorda. Caminho aberto!', expr: 'happy' },
    { gain: 'folhas', n: 10 },
  ],
  x1_gigante_olhar: [{ say: 'rosinha', text: 'No pé do cogumelo gigante tem um *trinco de casca*. E lá no alto do chapéu… alguma coisa brilha, presa entre as lamelas.', expr: 'neutral' }],
  x1_gigante: [
    { shake: 0.2 }, { sfx: 'baque' },
    { vfx: 'poeira', at: [-11.2, 2.8, -2.4], scale: 1.8 },
    { say: 'ferrolho', text: 'Toc, toc! Esse trinco segurava o chapéu fechado como um guarda-chuva. Olha o que caiu!', expr: 'happy' },
    { give: 'broto_luz' },
    { say: 'rosinha', text: 'Um *Chapeuzinho-de-Luz*! Um broto de cogumelo que brilha sozinho. Alguém deve estar procurando por ele.', expr: 'happy' },
  ],

  x1_chapeus_chegada: [
    { set: 'x1_chapeus_chegou' },
    { say: 'rosinha', text: 'Pedras com cogumelos brotando por cima, subindo como escada! E lá no fundo, à direita, um buraco escuro no barranco.', expr: 'neutral' },
    { say: 'ferrolho', text: 'Daquele buraco vem um ronco… e cheiro de chapéu mastigado.', expr: 'worried' },
  ],

  x1_comilona: [
    { music: null },
    { cam: [0, 0], time: 1 },
    { sfx: 'casulo' }, { shake: 0.25 },
    { spawn: COMILONA, rig: 'lagarta', at: [3.6, 0.2], clip: 'idle', face: -1 },
    { say: COMILONA, text: 'Nham. Nham-nham. Mais um chapeuzinho brilhante? Não? É… um *menino de papel-cartão*? Também serve.', expr: 'neutral' },
    { say: 'rosinha', text: 'Foi ela que comeu o brilho do vale! Olha a barriga dela, acesa feito lampião!', expr: 'worried' },
    { say: COMILONA, text: '^Quem come luz, cresce! Quem cresce, come MAIS! Saiam da frente do meu jantar!^', expr: 'angry' },
    { say: 'ferrolho', text: 'Ela morde em *três tempos* e choca larvas. Defende cada gomo, garoto, e derruba as larvas antes que virem um time de futebol.', expr: 'worried' },
    { remove: COMILONA },
    { battle: ['lagartona'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'x1_comilona_vencida' },
    { music: 'raiz' },
    { spawn: 'x1_comilona_fim', rig: 'lagarta', at: [3.6, 0.2], clip: 'idle', face: -1 },
    { vfx: 'brilho', at: [3.6, 1.2, 0.2], scale: 2 }, { sfx: 'restaura' },
    { say: 'rosinha', text: 'Ela soltou todo o brilho que tinha comido! Olha os esporos voando de volta pro vale!', expr: 'happy' },
    { say: 'ferrolho', text: 'E encolheu um tanto. Vai, Comilona, vai comer folha de couve como uma lagarta decente.', expr: 'happy' },
    { remove: 'x1_comilona_fim' },
    { say: 'rosinha', text: 'Ufa. Senti um calorzinho de lanterna no peito, Tomo. Acho que um pouco daquele brilho ficou com a gente.', expr: 'happy' },
    { gain: 'vigorMax', n: 2 }, { toast: '+2 de Vigor máximo' },
    { cam: null },
  ],

  x1_lumi: [{
    if: '!x1_lumi_ola',
    then: [
      { say: LUMI, text: 'Oi! Eu sou a *Lumi*, irmã gêmea do Lume. Ele é o que fala mais. Eu sou a que pisca mais rápido.', expr: 'happy' },
      { say: LUMI, text: 'Eu cuido dos *vaga-lumes bebês* do vale, mas toda vez que eu abro o pote eles fogem! Me ajuda a pegar de volta?', expr: 'neutral' },
      { set: 'x1_lumi_ola' },
      { choice: ['“Bora pegar!”', '“Agora não.”'], branches: [COLETA, [{ say: LUMI, text: 'Tá bom. Eu seguro a tampa bem forte enquanto isso.', expr: 'neutral' }]] },
    ],
    else: [
      { say: LUMI, text: 'Abri o pote de novo sem querer! Pega os *vaga-lumes fujões*?', expr: 'happy' },
      { choice: ['“Bora pegar!”', '“Agora não.”'], branches: [COLETA, [{ say: LUMI, text: 'Eles vão ficar piscando por aí, então.', expr: 'neutral' }]] },
    ],
  }],

  x1_bate_cogumelo: [
    { say: 'rosinha', text: 'Placa do canteiro: “*Bate-Cogumelo!* Os cogumelos-pula-pula invadiram a horta. Carimbe *10* antes que o sol mude de lugar. — Seu Morel”', expr: 'happy' },
    { choice: ['“Carimbar cogumelos!”', '“Agora não.”'], branches: [BATE, [{ say: 'rosinha', text: 'Eles vão continuar pulando.', expr: 'neutral' }]] },
  ],

  x1_casa_chegada: [
    { set: 'x1_casa_entrou' },
    { say: 'rosinha', text: 'Por dentro de um cogumelo! As paredes parecem as lamelas de baixo do chapéu. E tem uma *caixinha de música* ali!', expr: 'happy' },
  ],
  x1_potes: [{ say: 'rosinha', text: '"Esporos de Luz — safra do outono". Os potes ainda brilham um pouquinho. Tem um rótulo escrito: *não abrir perto da Comilona*.', expr: 'neutral' }],
  x1_cama: [{ say: 'rosinha', text: 'Uma cama com cabeceira de chapéu de cogumelo e uma colcha de retalhos. O travesseiro tem cheiro de terra molhada. Do bom.', expr: 'happy' }],
  x1_ciranda: [
    { say: 'rosinha', text: 'A caixinha de música do Seu Morel. Na tampa: "*Ciranda dos Esporos* — dê corda e acompanhe, que os potes acendem no compasso".', expr: 'neutral' },
    { choice: ['“Dar corda.”', '“Deixar quieta.”'], branches: [CIRANDA, [{ say: 'rosinha', text: 'Fica pra depois.', expr: 'neutral' }]] },
  ],
  x1_alcapao: [
    { sfx: 'portao' }, { shake: 0.1 },
    { vfx: 'poeira', at: [5.4, 0.4, 2.6], scale: 1.6 },
    { say: 'rosinha', text: 'O peso abriu o alçapão do porãozinho! Tem uma caixa velha lá embaixo, com a etiqueta "*guardado pra quem empurra bem*".', expr: 'happy' },
    { give: 'retalho_raro' },
    { say: 'ferrolho', text: 'Um *Retalho Raro*! Leva pra Oficina, garoto. Meu casco agradece.', expr: 'happy' },
  ],

  x1_morel: [{
    if: '!x1_morel_ola',
    then: [
      { say: MOREL, text: 'Visita! E com o Ferrolho! Entra, entra. Eu sou o *Morel*, camundongo de cogumelo. Primo do Seu Ponto do teatro… eu acho. Todo camundongo de vela diz isso.', expr: 'happy' },
      { say: MOREL, text: 'Uma desgraça, menino: uma *lagarta enorme* se mudou pra toca lá dos *Chapéus Altos* e anda comendo o brilho dos cogumelos. A *Lagartona Comilona*.', expr: 'worried' },
      { say: MOREL, text: 'E os meus *Chapeuzinhos-de-Luz*, os brotos que eu cultivo, fugiram de medo! Cinco! Um eu vi rolar pra *Lagoa*, outro pra *Raiz Oca*, outro passou pelos galhos da *Trilha do Musgo*…', expr: 'neutral' },
      { say: MOREL, text: 'Um subiu nos *Chapéus Altos* e outro, aposto, se escondeu no chapéu do *cogumelo gigante* aqui fora. Só um besouro com chifre abre aquele trinco.', expr: 'neutral' },
      { say: MOREL, text: 'Ah, e o portão de galhos? Ele obedece à *Ciranda do Vale*: o *amarelo* acorda primeiro, depois o *branco*, que é o mais velho, o *vermelho* dorminhoco e o *azul*, que só acorda de noite.', expr: 'happy' },
      { set: 'x1_morel_ola' }, { set: 'x1_brotos_pedido' },
      { quest: 'x1_brotos', op: 'start' }, { quest: 'x1_comilona', op: 'start' },
    ],
    else: [{
      if: 'item:broto_luz>=5 && !x1_brotos_ok',
      then: [
        { say: MOREL, text: 'Os cinco! Brilhando e com frio de tanto susto. Vou plantar todos no canteiro do lado da porta.', expr: 'happy' },
        { take: 'broto_luz', n: 5 }, { sfx: 'restaura' }, { set: 'x1_brotos_ok' },
        { quest: 'x1_brotos', op: 'done' },
        { say: MOREL, text: 'Esse vale vai brilhar de novo. E você, menino, leva o meu chá de reserva. Faz bem pra quem anda no escuro.', expr: 'happy' },
      ],
      else: [{
        if: 'x1_comilona_vencida && !x1_comilona_ok',
        then: [
          { say: MOREL, text: 'Eu senti daqui! O brilho voltou pros chapéus e a toca parou de roncar. A Comilona virou lagarta de couve? Ha! Bem feito, com todo o carinho.', expr: 'happy' },
          { set: 'x1_comilona_ok' }, { quest: 'x1_comilona', op: 'done' },
        ],
        else: [{
          if: '!x1_brotos_ok',
          then: [{ say: MOREL, text: 'Os brotos: na *Lagoa*, na *Raiz Oca*, atrás dos galhos da *Trilha do Musgo*, no alto dos *Chapéus Altos* e no *cogumelo gigante* aqui fora. Ferrolho sabe o caminho.', expr: 'neutral' }],
          else: [{
            if: 'cap3_fim',
            then: [{ say: MOREL, text: 'Dizem que lá na Cidade Suspensa os cogumelos crescem nas nuvens. Mentira. Cogumelo gosta é de pé no chão.', expr: 'neutral' }],
            else: [{ say: MOREL, text: 'Os Chapeuzinhos já estão do tamanho de um dedal. Quando você voltar, vão estar brilhando que nem lua.', expr: 'happy' }],
          }],
        }],
      }],
    }],
  }],
};

export const PACK: ExtraPack = {
  rooms: ROOMS,

  patch(rooms) {
    // Clareira: past the bridge, a path on the right goes down into the Vale dos Cogumelos
    rooms.clareira.exits.push({ x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'x1_vale', spawn: [-11.3, 2], face: 1 });
    rooms.clareira.hints.unshift({ cond: 'ponte_clareira && !x1_vale_chegou', text: 'Depois da ponte, à *direita*, uma trilha desce para o *Vale dos Cogumelos*.' });
    // the glowing sprouts that fled around the Bosque
    rooms.musgo.objects.push(broto('x1_broto_musgo', 11.2, 1.0));
    rooms.raiz_1.objects.push(broto('x1_broto_raiz', 9.4, -2.9, 1.3));
    rooms.lagoa.objects.push(broto('x1_broto_lagoa', -11.8, 3.8));
    // more company on the way
    rooms.trilha.enemies.push({ id: 'x1_tri_misto', party: ['galho', 'lagarta'], x: -5.4, z: 2.8, patrol: [[-7.4, 2.4], [-3.4, 3.8]], cond: 'ferrolho' });
    rooms.lagoa.enemies.push({ id: 'x1_lagoa_coruja', party: ['coruja', 'pirilampo'], x: -9, z: 2.6, patrol: [[-10.6, 1.4], [-7, 3.6]] });
  },

  scripts: SCRIPTS,

  quests: {
    x1_brotos: { id: 'x1_brotos', talk: true, title: 'Chapeuzinhos de Luz', giver: MOREL, chapter: 1, desc: 'Os *5 Chapeuzinhos-de-Luz* do Seu Morel fugiram pelo Bosque: na *Lagoa*, na *Raiz Oca*, atrás dos galhos da *Trilha do Musgo*, no alto dos *Chapéus Altos* e no chapéu do *cogumelo gigante* do Vale (só o *Ferrolho* abre o trinco).', need: 'item:broto_luz>=5', reward: { folhas: 50, items: { cha_mate: 2 } } },
    x1_comilona: { id: 'x1_comilona', talk: true, title: 'A Lagartona Comilona', giver: MOREL, chapter: 1, desc: 'Uma lagarta enorme come o brilho dos cogumelos numa *toca* no alto dos *Chapéus Altos*, depois do portão de galhos do Vale dos Cogumelos.', need: 'x1_comilona_vencida', reward: { folhas: 45, items: { tinta_dupla: 1 } } },
  },

  keyItems: {
    broto_luz: { name: 'Chapeuzinho-de-Luz', desc: 'Um broto de cogumelo de papel vegetal que brilha sozinho, morno como uma lanterna. É do Seu Morel, no Vale dos Cogumelos.', icon: 'retalho' },
  },

  enemies: {
    pirilampo: {
      id: 'pirilampo', name: 'Pirilampo Azul', rig: 'vagalume', hp: 4, atk: 1, def: 0, flying: true, tier: 2,
      marcos: 7, folhas: 3, drops: [['cha', 0.15]],
      attacks: [{ id: 'clarao', name: 'Clarão Azul', kind: 'clarao', dmg: 1, weight: 1 }, { id: 'mergulho', name: 'Rasante Frio', kind: 'mergulho', dmg: 1, weight: 1 }],
      card: 'Primo do vaga-lume que mora no Vale dos Cogumelos. A luz é azul e gelada, e ele adora acender bem na cara de quem passa.',
      examine: 'Voa: *Pena* derruba. Depois do *clarão*, a defesa fica mais difícil por um turno. Paciência.',
    },
    tatu_cogumelo: {
      id: 'tatu_cogumelo', name: 'Tatu-Cogumelo', rig: 'tatu', hp: 6, atk: 2, def: 1, flippable: true, tier: 2,
      marcos: 9, folhas: 5, drops: [['cha_mate', 0.1]],
      attacks: [{ id: 'rolar', name: 'Rolada Esporenta', kind: 'rolar', dmg: 2, weight: 2 }, { id: 'po', name: 'Nuvem de Esporos', kind: 'po', dmg: 1, weight: 1 }],
      card: 'Tatuzinho que dormiu tanto embaixo de um cogumelo que ganhou um chapéu de presente. Espirra esporos quando fica nervoso.',
      examine: 'Carapaça de *Defesa 1*. Um *Carimbo* bem dado vira ele de barriga pra cima. Os esporos coçam, mas não doem muito.',
    },
    larva: {
      id: 'larva', name: 'Larvinha de Crepom', rig: 'lagarta', hp: 2, atk: 1, def: 0, tier: 2, scale: 0.6,
      marcos: 2, folhas: 1,
      attacks: [{ id: 'bote', name: 'Mordidinha', kind: 'bote', dmg: 1, weight: 1 }],
      card: 'Filhote da Lagartona Comilona, do tamanho de um polegar. Já nasce com fome.',
      examine: 'Pequenininha: um golpe só e ela volta pro casulo.',
    },
    lagartona: {
      id: 'lagartona', name: 'Lagartona Comilona', rig: 'lagarta', hp: 18, atk: 2, def: 1, miniboss: true, tier: 2, scale: 1.9, minion: 'larva',
      marcos: 32, folhas: 20, drops: [['cha_mate', 1]],
      attacks: [
        { id: 'dois_tempos', name: 'Sanfonada Tripla', kind: 'dois_tempos', dmg: 1, hits: 3, weight: 2 },
        { id: 'pisao', name: 'Barrigada', kind: 'pisao', dmg: 3, weight: 1 },
        { id: 'invocar', name: 'Chocar Larvas', kind: 'invocar', dmg: 0, weight: 1 },
      ],
      card: 'Uma lagarta de papel crepom que comeu tanto brilho de cogumelo que ficou do tamanho de um vagão. Ronca, choca larvas e nunca divide.',
      examine: '*Defesa 1*. A *Sanfonada Tripla* bate três vezes: uma defesa pra cada gomo! A *Barrigada* dói 3. Derrube as larvas logo.',
    },
  },

  hunts: [{ id: 'x1_esporos', title: 'Esporos Soltos', chapter: 1, targets: ['pirilampo', 'tatu_cogumelo'], count: 8, where: 'Vale dos Cogumelos, Chapéus Altos e Lagoa', marcos: 18, folhas: 18 }],

  models: ['x1_cog_vermelho', 'x1_cog_amarelo', 'x1_cog_azul', 'x1_cog_branco', 'x1_cog_moita', 'x1_cog_gigante', 'x1_cog_luz', 'x1_casa_fora', 'x1_casa_dentro'],
};
