/**
 * Extras — Capítulo 5: Arquipélago de Tinta.
 *  - Optional area past the Ilha do Farol (right exit): Baixio das Ostras → Rochedo das Gaivotas (climb + Fennec glyph)
 *    → Ninho da Madrepérola (miniboss). Dona Ostra lives on the shoal: pearl hunt, the queen's quest and "Pérolas na Maré".
 *  - Two interiors: the lighthouse of Vovó Luzia (plate puzzle from the logbook + "Sinais do Farol" rhythm game) and the
 *    Capitã Coral's stilt house in the Porto (an ink-drop ambush).
 */
import type { ExtraPack } from './types';
import type { RoomDef, Rect, PropDef, ObjDef } from '../rooms';
import type { Step } from '../script';

const A = 'scenery/arquipelago/';
const SEA = `${A}mar_nanquim`;
const sky = { id: `${A}ceu_arquipelago`, z: -10, w: 48, y: -2.8 };
const hidden = { id: 'scenery/castelo/fundo_salao', z: -8, w: 44, y: -0.4 };
const FLOOR: Rect = { x0: -7.4, x1: 7.4, z0: -1.1, z1: 4.4 };
const MAIN: Rect = { x0: -12.4, x1: 12.4, z0: -1.1, z1: 4.4 };
/** chao_ilhas_tinta: two islands split by an ink channel. */
const TWO: Rect[] = [{ x0: -12.4, x1: -2.9, z0: -1.1, z1: 4.4 }, { x0: 3.3, x1: 12.4, z0: -1.1, z1: 4.4 }];
/** chao_tres: three islets. */
const THREE_ISLES: Rect[] = [{ x0: -12.4, x1: -5.4, z0: -1.1, z1: 4.4 }, { x0: -1.9, x1: 2.0, z0: -1.1, z1: 4.4 }, { x0: 5.6, x1: 12.4, z0: -1.1, z1: 4.4 }];

const ferry = (id: string, x: number, z: number, to: [number, number], cond?: string): ObjDef => ({ kind: 'ferry', id, x, z, to, cond });
const rock = (x: number, z: number, s = 0.8, pop = 0.2, flip = false): PropDef => ({ sprite: `${A}rocha_tinta`, x, z, s, pop, flip, block: [2.2 * s, 0.8] });
const coral = (x: number, z: number, s = 0.8, pop = 0.2, flip = false): PropDef => ({ sprite: `${A}coral_prop`, x, z, s, pop, flip });
const perola = (id: string, x: number, z: number, y?: number): ObjDef => ({ kind: 'pickup', id, x, z, y, item: 'x5_perola', sprite: 'scenery/objetos/x5_perola' });

/** Replayable minigame wrapper: big prize on the first win (guarded by `flagFirst`), a few Folhas afterwards. */
const replay = (game: Step, flagFirst: string, first: Step[], again: Step[], lose: Step[]): Step[] => [
  game,
  { if: 'mg_ok', then: [{ if: `!${flagFirst}`, then: [{ set: flagFirst }, ...first], else: again }], else: lose },
];

const rooms: Record<string, RoomDef> = {
  x5_baixio: {
    id: 'x5_baixio', name: 'Baixio das Ostras', region: 'arquipelago', music: 'arquipelago', stage: 'arquipelago', sea: SEA,
    ground: `${A}chao_tres`, backdrop: sky,
    walk: [...THREE_ISLES, { x0: 8.6, x1: 11.2, z0: -2.6, z1: -1 }],
    props: [
      { sprite: `${A}palafita`, x: -9.6, z: -3.6, s: 0.75, pop: 0.05 },
      rock(-6.2, -1.6, 0.6, 0.1),
      coral(-12, 4.4, 0.7, 0.15, true),
      rock(0.2, -1.8, 0.55, 0.15, true),
      coral(0.4, 4.6, 0.6, 0.2),
      coral(7, -2.8, 1.0, 0.2),
      rock(12, 4.0, 0.6, 0.25),
      { sprite: 'scenery/vila/barril', x: 11.8, z: 1.0, block: [0.8, 0.6], pop: 0.3 },
    ],
    npcs: [{ id: 'Dona Ostra', rig: 'concha', x: -8.2, z: 0.4, talk: 'x5_ostra', face: 1 }],
    enemies: [
      { id: 'x5_bai_meio', party: ['peixe_voador', 'x5_ostra'], x: 0, z: 2.6, patrol: [[-0.8, 1.8], [0.8, 3.4]] },
      { id: 'x5_bai_dir', party: ['agua_viva', 'x5_ostra', 'gota'], x: 9, z: 2.2, patrol: [[7.4, 1.4], [10.8, 3.4]] },
    ],
    objects: [
      ferry('x5_bai_a1', -5.8, 1.0, [-1.5, 1.0]),
      ferry('x5_bai_a2', -1.6, 3.8, [-6.0, 3.8]),
      ferry('x5_bai_b1', 1.8, 1.0, [6.1, 1.0]),
      ferry('x5_bai_b2', 5.9, 3.8, [1.5, 3.8]),
      perola('x5_perola_baixio', 0.6, -0.5),
      { kind: 'leaf', id: 'x5_bai_f1', x: -11.4, z: 3.8, n: 2 },
      { kind: 'ink', id: 'x5_bai_n1', x: 11.4, z: 3.6, n: 2 },
      { kind: 'crate', id: 'x5_bai_cx', x: -0.9, z: 4.0, leaves: 4 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'farol', spawn: [11.0, 1.0], face: -1 },
      { x0: 8.6, x1: 11.2, z0: -3.2, z1: -2.6, to: 'x5_rochedo', spawn: [-9, 2.6], face: 1 },
    ],
    onEnter: { script: 'x5_baixio_chegada', cond: '!x5_baixio_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!x5_perolas_pedido', text: 'Uma concha enorme está *suspirando* na ilhota da esquerda. Vamos conversar com ela.' },
      { text: 'Três ilhotas. A *Pinça* atravessa de poste em poste. Na da direita, um caminho pelo *fundo* sobe para o Rochedo.' },
    ],
  },

  x5_rochedo: {
    id: 'x5_rochedo', name: 'Rochedo das Gaivotas', region: 'arquipelago', music: 'arquipelago', stage: 'arquipelago', sea: SEA, platformMat: 'rocha',
    ground: `${A}chao_ilhas_tinta`, backdrop: sky,
    walk: [...TWO, { x0: -12.4, x1: -4.4, z0: -3.2, z1: -0.6 }, { x0: 8.6, x1: 11, z0: -2.6, z1: -1 }],
    platforms: [
      { x0: -7, x1: -4.4, z0: -3.2, z1: -1.1, h: 0.9 },
      { x0: -9.6, x1: -7, z0: -3.2, z1: -1.1, h: 1.8 },
      { x0: -12.4, x1: -9.6, z0: -3.2, z1: -1.1, h: 2.7 },
    ],
    props: [
      coral(-12.2, 4.4, 0.7, 0.1, true),
      rock(-3.6, 4.2, 0.5, 0.15),
      { sprite: `${A}palafita`, x: 7, z: -3.8, s: 0.7, pop: 0.1, flip: true },
      coral(12, 0.2, 0.8, 0.2, true),
      rock(4.4, -1.6, 0.6, 0.2),
      coral(6.6, 4.5, 0.6, 0.25),
    ],
    npcs: [],
    enemies: [
      { id: 'x5_roc_esq', party: ['peixe_voador', 'peixe_voador'], x: -7.4, z: 2.6, patrol: [[-10, 2.2], [-5, 3.6]] },
      { id: 'x5_roc_dir', party: ['cavalo_marinho', 'x5_ostra'], x: 7.2, z: 2.4, patrol: [[5.4, 1.6], [9.4, 3.4]] },
    ],
    objects: [
      ferry('x5_roc_d1', -3.5, 1.6, [4.0, 1.6]),
      ferry('x5_roc_d2', 3.9, 3.6, [-3.6, 3.6]),
      { kind: 'glyph', id: 'x5_glifo', x: -9.6, z: 2.4, done: 'x5_glifo_lido', script: 'x5_glifo_rochedo' },
      { kind: 'chest', id: 'x5_bau_rochedo', x: -11, z: -2.2, y: 2.7, item: 'ancora', n: 1 },
      { kind: 'leaf', id: 'x5_roc_f1', x: -8.3, z: -2.2, y: 1.8, n: 3 },
      { kind: 'ink', id: 'x5_roc_n1', x: 11.6, z: 3.8, n: 1 },
      { kind: 'bookmark', id: 'x5_marcador_rochedo', x: 5.4, z: 0.2 },
    ],
    exits: [
      { x0: -11, x1: -7, z0: 4.4, z1: 6, to: 'x5_baixio', spawn: [9.9, -1.6], face: -1 },
      { x0: 8.6, x1: 11, z0: -3.2, z1: -2.6, to: 'x5_ninho', spawn: [-10.6, 2], face: 1 },
    ],
    onEnter: { script: 'x5_rochedo_chegada', cond: '!x5_rochedo_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!x5_glifo_lido', text: 'Tem um *desenho apagado* gravado na areia da esquerda. Quem lê inscrições é a *Fennec*.' },
      { cond: '!x5_bau_rochedo', text: 'Lá no alto das pedras, à esquerda, tem um baú. *Pule* de pedra em pedra.' },
      { text: 'Do outro lado do canal, o caminho do *fundo* leva ao ninho. Salve no Marcador antes!' },
    ],
  },

  x5_ninho: {
    id: 'x5_ninho', name: 'Ninho da Madrepérola', region: 'arquipelago', music: 'arquipelago', stage: 'arquipelago', sea: SEA,
    ground: `${A}chao_porto`, backdrop: sky,
    walk: [MAIN],
    props: [
      { sprite: `${A}naufragio`, x: 6, z: -4.2, s: 0.8, pop: 0.05, flip: true },
      rock(-9.6, -1.6, 0.9, 0.1),
      rock(10.6, -1.6, 0.7, 0.12, true),
      coral(-3, -2.6, 1.1, 0.15),
      coral(2.6, -2.8, 0.9, 0.18, true),
      coral(-12, 4.4, 0.7, 0.2),
      coral(12, 4.4, 0.7, 0.2, true),
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'x5_nin_rainha', area: { x0: -6, x1: 12.4, z0: -1.1, z1: 4.4 }, script: 'x5_madreperola', cond: '!x5_madreperola_vencida', once: true },
      { kind: 'chest', id: 'x5_bau_ninho', x: 10.4, z: 2.8, item: 'agua_coco', n: 2 },
      { kind: 'leaf', id: 'x5_nin_f1', x: 3, z: 3.8, n: 4 },
      { kind: 'ink', id: 'x5_nin_n1', x: -11, z: 3.8, n: 2 },
    ],
    exits: [{ x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'x5_rochedo', spawn: [9.8, -1.6], face: -1 }],
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!x5_madreperola_vencida', text: 'Conchas quebradas, pérolas espalhadas… e uma concha *enorme* lá no fundo.' },
      { text: 'O ninho ficou quietinho. Só sobrou o barulho das ondas de nanquim.' },
    ],
  },

  x5_farol_casa: {
    id: 'x5_farol_casa', name: 'Farol da Vovó Luzia', region: 'arquipelago', music: 'arquipelago', stage: 'arquipelago',
    ground: 'scenery/casa/chao_madeira', backdrop: hidden,
    walk: [FLOOR],
    props: [{ sprite: '', model: 'x5_farol_interior', x: 0, z: 0, pop: 0.02 }],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'inspect', id: 'x5_farol_diario', x: -4.6, z: -1.0, r: 1.2, script: 'x5_farol_diario' },
      { kind: 'inspect', id: 'x5_farol_lente', x: 0, z: -1.0, r: 1.3, script: 'x5_farol_lente' },
      { kind: 'inspect', id: 'x5_farol_garrafas', x: 6.4, z: -1.0, r: 1.1, script: 'x5_farol_garrafas' },
      { kind: 'inspect', id: 'x5_farol_escada', x: -6.8, z: -0.8, r: 0.9, script: 'x5_farol_escada' },
      { kind: 'plate', id: 'x5_far_n', x: 3.6, z: 0.5, arrow: 'n' },
      { kind: 'plate', id: 'x5_far_s', x: 3.6, z: 3.7, arrow: 's' },
      { kind: 'plate', id: 'x5_far_e', x: 5.9, z: 2.1, arrow: 'e' },
      { kind: 'plate', id: 'x5_far_w', x: 1.3, z: 2.1, arrow: 'w' },
      { kind: 'chest', id: 'x5_bau_farol_casa', x: -6.4, z: 3.4, item: 'cha_mate', n: 2 },
      { kind: 'crate', id: 'x5_farol_cx', x: -6.6, z: 1.2, leaves: 3 },
      { kind: 'leaf', id: 'x5_farol_f1', x: 6.4, z: 3.8, n: 2 },
    ],
    exits: [{ x0: -1.4, x1: 1.4, z0: 4.5, z1: 6, to: 'farol', spawn: [8.6, -0.3], face: 1 }],
    onEnter: { script: 'x5_farol_casa_chegada', cond: '!x5_farol_casa_entrou' },
    puzzle: { order: ['x5_far_e', 'x5_far_n', 'x5_far_w', 'x5_far_s'], solved: 'x5_farol_rosa_ok', script: 'x5_farol_abre' },
    cam: [-1.2, 1.2],
    hints: [
      { cond: '!x5_farol_rosa_ok', text: 'Uma *rosa dos ventos* pintada no assoalho. O *diário de bordo* na escrivaninha conta a ordem em que os barcos voltam.' },
      { text: 'A *manivela da lente*, no meio da sala, manda sinais para os barcos. Quer tentar?' },
    ],
  },

  x5_palafita: {
    id: 'x5_palafita', name: 'Palafita da Capitã Coral', region: 'arquipelago', music: 'arquipelago', stage: 'arquipelago',
    ground: 'scenery/casa/chao_madeira', backdrop: hidden,
    walk: [FLOOR],
    props: [
      { sprite: '', model: 'x5_palafita_interior', x: 0, z: 0, pop: 0.02 },
      { sprite: 'scenery/vila/barril', x: 6.9, z: 3.8, pop: 0.3 },
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'x5_pal_invasao', area: { x0: 1.8, x1: 7.4, z0: -1.1, z1: 4.4 }, script: 'x5_palafita_invasao', cond: '!x5_palafita_ok', once: true },
      { kind: 'inspect', id: 'x5_pal_mapas', x: -1.8, z: -1.0, r: 1.3, script: 'x5_palafita_mapas' },
      { kind: 'inspect', id: 'x5_pal_rede', x: -5.6, z: -1.0, r: 1.3, script: 'x5_palafita_rede' },
      { kind: 'inspect', id: 'x5_pal_ancora', x: 3.4, z: -1.0, r: 1.1, script: 'x5_palafita_ancora' },
      perola('x5_perola_palafita', 5.6, 1.0),
      { kind: 'chest', id: 'x5_bau_palafita', x: 6.2, z: -0.2, item: 'bolo_fuba', n: 1 },
      { kind: 'leaf', id: 'x5_pal_f1', x: -6.2, z: 3.6, n: 2 },
      { kind: 'crate', id: 'x5_pal_cx', x: -6.6, z: 1.4, leaves: 2 },
    ],
    exits: [{ x0: -1.4, x1: 1.4, z0: 4.5, z1: 6, to: 'porto', spawn: [-8.4, -0.3], face: 1 }],
    cam: [-1.2, 1.2],
    hints: [
      { cond: '!x5_palafita_ok', text: 'Tem um *plic-ploc* vindo do lado direito da casa… nanquim pingando onde não devia.' },
      { text: 'A casa da Capitã Coral: mapas, redes e cheiro de maresia.' },
    ],
  },
};

const ostraJogo: Step[] = [
  { say: 'Dona Ostra', text: '*Pérolas na Maré*! Eu solto as fichas douradas na minha ilhota e você pega todas antes que a maré cubra. Doze segundos!', expr: 'neutral' },
  ...replay(
    { minigame: 'coleta', title: 'Pérolas na Maré', time: 12, spots: [[-11.6, -0.6], [-10.4, 2.0], [-11.6, 3.9], [-9.0, 3.6], [-6.2, 3.8], [-6.0, 1.6], [-6.4, -0.6], [-9.8, -0.6]] },
    'x5_mare_recorde',
    [
      { say: 'Dona Ostra', text: 'Todas antes da maré! Nem as gaivotas são tão rápidas. Toma, uma *Âncora de Bolso* que a maré me trouxe.', expr: 'neutral' },
      { give: 'ancora' }, { gain: 'folhas', n: 15 },
    ],
    [{ say: 'Dona Ostra', text: 'De novo, e sem molhar o pé! Umas Folhas pra você.', expr: 'neutral' }, { gain: 'folhas', n: 8 }],
    [{ say: 'Dona Ostra', text: 'A maré ganhou essa. Corra *segurando o botão de correr* e faça a volta da ilhota sem parar.', expr: 'neutral' }],
  ),
];

const scripts: Record<string, Step[]> = {
  // ------------------------------------------------------------------ the shoal
  x5_baixio_chegada: [
    { set: 'x5_baixio_chegou' },
    { say: 'pinca', text: 'O Baixio das Ostras! Aqui a água é rasinha… quer dizer, era. Agora é nanquim até o joelho.', expr: 'neutral' },
    { say: 'rosinha', text: 'Olha ali na ilhota: uma concha gigante… *chorando*?', expr: 'worried' },
  ],

  x5_ostra: [
    {
      if: 'item:x5_perola>=5 && !x5_perolas_ok',
      then: [
        { say: 'Dona Ostra', text: 'Cinco! Minhas cinco pérolas! Uma de cada maré da minha vida. Ai, que eu vou fechar de emoção.', expr: 'neutral' },
        { take: 'x5_perola', n: 5 }, { set: 'x5_perolas_ok' }, { quest: 'x5_perolas', op: 'done' },
        { say: 'Dona Ostra', text: 'Leva esse retalho velho de vela de barco. Sua caranguejinha vai ficar ainda mais forte.', expr: 'neutral' },
      ],
      else: [{
        if: 'x5_madreperola_vencida && !x5_rainha_ok',
        then: [
          { say: 'Dona Ostra', text: 'A Madrepérola foi embora do ninho? Então o baixio é nosso de novo! As ostrinhas vão poder abrir a casca em paz.', expr: 'neutral' },
          { set: 'x5_rainha_ok' }, { quest: 'x5_rainha', op: 'done' },
        ],
        else: [{
          if: '!x5_perolas_pedido',
          then: [
            { say: 'Dona Ostra', text: '*Snif.* Ah, visitas. Desculpem a casca molhada. Dona Ostra, moradora mais antiga do baixio. Quarenta marés, nenhuma rachadura.', expr: 'neutral' },
            { say: 'Dona Ostra', text: 'Quando o nanquim subiu, a *Madrepérola*, uma concha-rainha metida, juntou as ostras dentuças e tomou o ninho lá em cima do Rochedo.', expr: 'neutral' },
            { say: 'Dona Ostra', text: 'E na confusão, minhas *cinco pérolas* rolaram pelo arquipélago inteiro. Umas caíram onde só se chega de jangada.', expr: 'neutral' },
            { say: 'pinca', text: 'Jangada? Sou eu! A gente acha, Dona Ostra.', expr: 'happy' },
            { say: 'rosinha', text: 'Pérolas pelo arquipélago e uma rainha no ninho. Anotado, Tomo: dois pedidos!', expr: 'happy' },
            { set: 'x5_perolas_pedido' }, { quest: 'x5_perolas', op: 'start' },
            { if: '!x5_madreperola_vencida', then: [{ quest: 'x5_rainha', op: 'start' }] },
          ],
          else: [
            { if: '!x5_perolas_ok', then: [{ say: 'Dona Ostra', text: 'Pérolas brilham mesmo no nanquim. Procure no *Recife*, na *Gruta*, aqui no *Baixio*… e dizem que tem uma *escrita* na areia do Rochedo que fala de uma.', expr: 'neutral' }] },
            { if: '!x5_madreperola_vencida', then: [{ say: 'Dona Ostra', text: 'O ninho da Madrepérola fica depois do *Rochedo*, subindo pelo fundo da ilhota da direita.', expr: 'neutral' }] },
          ],
        }],
      }],
    },
    {
      choice: ['“Brincar de Pérolas na Maré.”', '“Até mais, Dona Ostra.”'],
      branches: [ostraJogo, [{ say: 'Dona Ostra', text: 'Vá com a maré, menino.', expr: 'neutral' }]],
    },
  ],

  x5_rochedo_chegada: [
    { set: 'x5_rochedo_chegou' },
    { say: 'rosinha', text: 'O Rochedo das Gaivotas. Pedra em cima de pedra… e um baú lá no topo!', expr: 'happy' },
    { say: 'pinca', text: 'Pra cima é com as suas pernas, chefe. Pro outro lado do canal, é comigo.', expr: 'happy' },
  ],

  x5_glifo_rochedo: [
    { say: 'rosinha', text: 'A Fennec leu a areia: “*Debaixo do desenho da concha, guardei a mais redonda.* — O.”', expr: 'neutral' },
    { vfx: 'brilho', at: [-9.6, 0.6, 2.4], scale: 1.4 }, { sfx: 'item_raro' },
    { give: 'x5_perola' },
    { say: 'rosinha', text: 'Uma pérola enterrada! “O.”… de Ostra, claro. Ela escondeu essa antes da confusão.', expr: 'happy' },
  ],

  x5_madreperola: [
    { music: null },
    { sfx: 'respingo' }, { shake: 0.2 },
    { spawn: 'Madrepérola', rig: 'concha', at: [6.4, 1.2], clip: 'idle', face: -1 },
    { say: 'Madrepérola', text: '^Visitas no MEU ninho? Ninguém entra sem trazer pérola. E vocês trouxeram… nada?^', expr: 'angry' },
    { say: 'pinca', text: 'Foi ela que tomou o baixio da Dona Ostra! Olha o tamanho dessa casca!', expr: 'worried' },
    { say: 'Madrepérola', text: '^Toda pérola do arquipélago é minha. Toda ostra me obedece. E o nanquim? O nanquim deixa tudo mais… brilhante.^', expr: 'angry' },
    { say: 'rosinha', text: 'Casca dura, *Defesa 2*. Mas é uma concha: um *Carimbo* bem dado deixa ela de barriga pra cima! E cuidado, ela *chama ostras*.', expr: 'worried' },
    { remove: 'Madrepérola' },
    { battle: ['x5_madreperola'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'x5_madreperola_vencida' },
    { spawn: 'Madrepérola', rig: 'concha', at: [6.4, 1.2], clip: 'idle', face: -1 },
    { expr: 'Madrepérola', e: 'hurt' },
    { say: 'Madrepérola', text: '^…blurp.^ Tá bom, tá bom. Eu só queria brilhar mais que todo mundo. Fico com uma pérola só. A minha.', expr: 'hurt' },
    { remove: 'Madrepérola' },
    { sfx: 'item_raro' }, { vfx: 'dourados', at: [6.4, 1.6, 1.2], scale: 1.6 },
    { gain: 'tintaMax', n: 1 },
    { toast: '+1 de Tinta máxima' },
    { say: 'rosinha', text: 'O ninho está livre! A Dona Ostra vai querer saber. E tem um baú ali no canto.', expr: 'happy' },
    { music: 'arquipelago' },
  ],

  // ------------------------------------------------------------------ the lighthouse
  x5_farol_casa_chegada: [
    { set: 'x5_farol_casa_entrou' },
    { say: 'rosinha', text: 'Por dentro do farol! Uma escada em caracol, uma lente do tamanho de uma mesa… e uma *rosa dos ventos* no chão.', expr: 'happy' },
    { if: '!farol_aceso', then: [{ say: 'rosinha', text: 'A lente está escura. Sem a lente nova, o farol não acende. Mas a manivela ainda gira.', expr: 'neutral' }] },
  ],
  x5_farol_diario: [
    { say: 'rosinha', text: '“Diário de bordo da Vovó Luzia. Os quatro barcos da vila sempre voltam na mesma ordem:”', expr: 'neutral' },
    { say: 'rosinha', text: '“Primeiro o *Sardinha*, que pesca do lado onde o *sol nasce*. Depois o *Albatroz*, do mar gelado lá de *cima*.”', expr: 'neutral' },
    { say: 'rosinha', text: '“Então o *Mexilhão*, que vem de onde o *sol se põe*. E por último o *Baleia*, preguiçoso, que volta do *sul*.”', expr: 'neutral' },
    { say: 'rosinha', text: 'Nascente, norte, poente, sul… Aposto que é a ordem das placas da rosa dos ventos!', expr: 'happy' },
  ],
  x5_farol_abre: [
    { sfx: 'portao' }, { shake: 0.12 },
    { vfx: 'dourados', at: [3.6, 1.2, 2.1], scale: 1.6 },
    { say: 'rosinha', text: 'Leste, Norte, Oeste, Sul! Uma tábua do assoalho saltou: o cofrinho secreto da Vovó Luzia!', expr: 'happy' },
    { gain: 'folhas', n: 30 }, { give: 'tinta_dupla' },
    { say: 'rosinha', text: 'Tem um bilhete: “Para o próximo faroleiro. Não gaste tudo em bala de goma.”', expr: 'happy' },
  ],
  x5_farol_lente: [
    { say: 'rosinha', text: 'A manivela da lente. Girando no compasso certo, a luz pisca o *código do farol*: é assim que a Vovó chama os barcos.', expr: 'neutral' },
    {
      choice: ['“Mandar os sinais.”', '“Deixar quieto.”'],
      branches: [
        replay(
          { minigame: 'ritmo', title: 'Sinais do Farol', notes: 12, bpm: 92, need: 9, seed: 5 },
          'x5_sinais_ok',
          [
            { sfx: 'restaura' },
            { say: 'rosinha', text: 'Lá longe… um barquinho piscou de volta! Ele respondeu ao nosso sinal!', expr: 'happy' },
            { say: 'rosinha', text: 'Girar essa manivela pesada deixou você mais forte, Tomo. E olha: tinha uma água de coco esquecida no suporte.', expr: 'happy' },
            { gain: 'vigorMax', n: 1 }, { give: 'agua_coco' },
            { toast: '+1 de Vigor máximo' },
          ],
          [{ say: 'rosinha', text: 'Mais um barco respondeu! Os pescadores deixaram umas Folhas na janela.', expr: 'happy' }, { gain: 'folhas', n: 8 }],
          [{ say: 'rosinha', text: 'A luz piscou fora do compasso e nenhum barco entendeu. Aperte *no instante* em que a bolinha passa no círculo.', expr: 'worried' }],
        ),
        [{ say: 'rosinha', text: 'Melhor não cegar as gaivotas.', expr: 'neutral' }],
      ],
    },
  ],
  x5_farol_garrafas: [{ say: 'rosinha', text: 'Barcos dentro de garrafas! Um tem até velinha de papel de seda. Como será que entram aí? Dobrando bem pequenininho?', expr: 'happy' }],
  x5_farol_escada: [{ say: 'rosinha', text: 'A escada em caracol sobe até a lanterna. Cento e doze degraus. A Vovó Luzia sobe todo dia. Respeito.', expr: 'neutral' }],

  // ------------------------------------------------------------------ Capitã Coral's stilt house
  x5_palafita_invasao: [
    { sfx: 'respingo' }, { shake: 0.15 },
    { say: 'rosinha', text: 'Plic… ploc… GOTAS DE NANQUIM! Entraram pela janela da Capitã Coral!', expr: 'worried' },
    { battle: ['gota', 'gota', 'peixe_voador'], noFlee: true },
    { set: 'x5_palafita_ok' },
    { say: 'rosinha', text: 'Casa seca de novo! Bom, seca do jeito que dá pra ser uma casa em cima do mar.', expr: 'happy' },
  ],
  x5_palafita_mapas: [{ say: 'rosinha', text: 'Mapas do arquipélago, um por cima do outro. Num deles, alguém circulou um *baixio* depois do Farol: “cuidado, ostras dentuças”.', expr: 'neutral' }],
  x5_palafita_rede: [
    { say: 'rosinha', text: 'Uma rede de dormir feita de rede de pesca. Tem até uma estrela-do-mar de travesseiro.', expr: 'happy' },
    { if: '!x5_rede_folhas', then: [{ say: 'rosinha', text: 'Opa, caíram umas Folhas do bolso da rede. A Capitã guarda troco em todo canto!', expr: 'happy' }, { gain: 'folhas', n: 6 }, { set: 'x5_rede_folhas' }] },
  ],
  x5_palafita_ancora: [{ say: 'rosinha', text: 'Uma âncora de verdade pendurada na parede, com um bilhete: “Do vovô. Nunca soltar em nanquim.”', expr: 'neutral' }],
};

export const PACK: ExtraPack = {
  rooms,
  scripts,
  models: ['x5_farol_interior', 'x5_palafita_interior'],
  patch(R) {
    // Ilha do Farol: the way to the shoal (right) and the lighthouse door
    R.farol.exits.push({ x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'x5_baixio', spawn: [-11.3, 2], face: 1 });
    R.farol.objects.push({ kind: 'door', id: 'x5_farol_porta', x: 8.6, z: -1.2, w: 1.2, to: 'x5_farol_casa', spawn: [0, 3.4] });
    R.farol.enemies.push({ id: 'x5_far_ostras', party: ['gota', 'x5_ostra'], x: 8.6, z: 3.6, patrol: [[7.2, 3.6], [10.2, 3.2]], cond: 'pinca' });
    R.farol.hints.unshift({ cond: 'pinca && !x5_baixio_chegou', text: 'Na ilha da Vovó Luzia, a borda da *direita* leva a um baixio cheio de ostras. E a porta do farol fica aberta.' });
    // Porto: Capitã Coral's stilt house
    R.porto.objects.push({ kind: 'door', id: 'x5_palafita_porta', x: -8.4, z: -1.2, w: 1.2, to: 'x5_palafita', spawn: [0, 3.4] });
    // pearls around the chapter (Pinça needed to reach them)
    R.recife.objects.push(perola('x5_perola_recife', 7.4, -0.6));
    R.gruta_1.objects.push(perola('x5_perola_gruta', -1.0, 4.0));
    // the shipwreck bay felt empty
    R.naufragio.enemies.push({ id: 'x5_nau_bando', party: ['peixe_voador', 'x5_ostra'], x: -4, z: 2.4, patrol: [[-6, 1.4], [-2, 3.6]], cond: 'mata_borrao_vencido' });
  },
  quests: {
    x5_perolas: { id: 'x5_perolas', talk: true, title: 'Pérolas da Dona Ostra', giver: 'Dona Ostra', chapter: 5, desc: 'As *5 pérolas* da Dona Ostra rolaram pelo arquipélago: no *Recife*, na *Gruta do Tinteiro*, no *Baixio*, na *Palafita da Capitã Coral* e uma enterrada no *Rochedo* (a Fennec lê o aviso). Várias só a *Pinça* alcança.', need: 'item:x5_perola>=5', reward: { folhas: 50, items: { retalho_raro: 1 } } },
    x5_rainha: { id: 'x5_rainha', talk: true, title: 'A Rainha do Baixio', giver: 'Dona Ostra', chapter: 5, desc: 'A *Madrepérola* tomou o ninho no alto do Baixio das Ostras. Atravesse o *Rochedo das Gaivotas* (saída do fundo, à direita) e devolva o baixio às ostras.', need: 'x5_madreperola_vencida', reward: { folhas: 50, items: { bolo_fuba: 2 } } },
  },
  keyItems: {
    x5_perola: { name: 'Pérola da Dona Ostra', desc: 'Uma pérola de papel nacarado, redondinha. Brilha até no nanquim. A Dona Ostra, no Baixio, quer as cinco de volta.', icon: 'bolinha' },
  },
  enemies: {
    x5_ostra: {
      id: 'x5_ostra', name: 'Ostra Dentuça', rig: 'concha', hp: 13, atk: 3, def: 1, flippable: true, tier: 6,
      marcos: 16, folhas: 11, drops: [['agua_coco', 0.1]],
      attacks: [{ id: 'bote', name: 'Mordida Nacarada', kind: 'bote', dmg: 3, weight: 2 }, { id: 'respingo', name: 'Cuspe de Areia', kind: 'respingo', dmg: 2, weight: 1 }],
      card: 'Ostra de papelão pregueado que trocou a pérola por uma fileira de dentes de grampo. Serve à Madrepérola.',
      examine: '*Defesa 1* e morde forte. É concha: um *Carimbo* deixa ela de barriga pra cima, sem defesa.',
    },
    x5_madreperola: {
      id: 'x5_madreperola', name: 'Madrepérola', rig: 'concha', hp: 38, atk: 3, def: 2, flippable: true, tier: 6, miniboss: true, scale: 1.9, minion: 'x5_ostra',
      marcos: 70, folhas: 55, drops: [['agua_coco', 1]],
      attacks: [
        { id: 'rolar', name: 'Rolo de Maré', kind: 'rolar', dmg: 4, weight: 2 },
        { id: 'leque', name: 'Chuva de Pérolas', kind: 'leque', dmg: 1, hits: 3, weight: 2 },
        { id: 'roubar', name: 'Brilho Nacarado', kind: 'roubar', dmg: 2, weight: 1 },
        { id: 'invocar', name: 'Chamar as Ostras', kind: 'invocar', dmg: 0, weight: 1 },
      ],
      card: 'Concha-rainha do Baixio das Ostras. Juntou todas as pérolas que achou e decidiu que o nanquim combinava com o brilho dela.',
      examine: '*Defesa 2*. *Carimbe* para virar a casca: de barriga pra cima, sem defesa! Ela *chama Ostras Dentuças* e solta *pérolas em leque*: três defesas.',
    },
  },
  hunts: [
    { id: 'x5_c_ostras', title: 'Ostras Dentuças', chapter: 5, targets: ['x5_ostra'], count: 6, where: 'Baixio das Ostras, Rochedo, Ilha do Farol e Naufrágio', marcos: 30, folhas: 42 },
  ],
};
