/**
 * Extras — Capítulo 6: Ferrovia de Cristal.
 *  - Optional area behind a new cardboard wall in the Túnel dos Cristais (Turfa digs it): Mina de Cristal — Galeria
 *    (Dona Lamparina, climb, a dug niche) → Trilho dos Vagonetes (climb, save point, another wall) → Veio-Mãe (miniboss Brasão).
 *  - Interior: the Vagão-Correio parked in the Pátio de Manobras (a ticket ambush and the "Carimbo Expresso" stamping game).
 *  - Quests: Dona Lamparina's five signal crystals (around the whole railway) and the coal king of the mother vein.
 */
import type { ExtraPack } from './types';
import type { RoomDef, Rect, PropDef, ObjDef } from '../rooms';
import type { Step } from '../script';

const F = 'scenery/ferrovia/';
const MAIN: Rect = { x0: -12.4, x1: 12.4, z0: -1.1, z1: 4.4 };
const FLOOR: Rect = { x0: -7.4, x1: 7.4, z0: -1.1, z1: 4.4 };
const tunnel = { id: `${F}fundo_tunel`, z: -5.6, w: 46, y: -1.0 };
const hidden = { id: 'scenery/castelo/fundo_salao', z: -8, w: 44, y: -0.4 };

const crystal = (x: number, z: number, s = 0.8, pop = 0.2, flip = false): PropDef => ({ sprite: `${F}cristal`, x, z, s, pop, flip, block: [1.6 * s, 0.6] });
const lamp = (x: number, z: number, pop = 0.25): PropDef => ({ sprite: 'scenery/porao/vela', x, z, sway: 'chama', pop });
const cristalSinal = (id: string, x: number, z: number, y?: number): ObjDef => ({ kind: 'pickup', id, x, z, y, item: 'x6_cristal', sprite: 'scenery/objetos/x6_cristal_sinal' });
/** Climb of three rock ledges against the back wall, from x0 (low) towards x0 + 3·step (high). */
const ledges = (x0: number, step: number): { x0: number; x1: number; z0: number; z1: number; h: number }[] =>
  [0.9, 1.8, 2.7].map((h, i) => { const a = x0 + step * i, b = a + step; return { x0: Math.min(a, b), x1: Math.max(a, b), z0: -3.2, z1: -1.1, h }; });

/** Replayable minigame wrapper: big prize on the first win (guarded by `flagFirst`), a few Folhas afterwards. */
const replay = (game: Step, flagFirst: string, first: Step[], again: Step[], lose: Step[]): Step[] => [
  game,
  { if: 'mg_ok', then: [{ if: `!${flagFirst}`, then: [{ set: flagFirst }, ...first], else: again }], else: lose },
];

const rooms: Record<string, RoomDef> = {
  x6_mina_1: {
    id: 'x6_mina_1', name: 'Mina de Cristal — Galeria', region: 'ferrovia', music: 'vagao', stage: 'vagao', dark: true, platformMat: 'pedra',
    ground: `${F}chao_tunel`, backdrop: tunnel,
    walk: [MAIN, { x0: -3.8, x1: -1.4, z0: -2.6, z1: -1 }, { x0: 4.4, x1: 12.4, z0: -3.2, z1: -0.6 }],
    platforms: ledges(4.4, 2.666),
    props: [
      crystal(-10.4, -1.7, 1.0, 0.05), crystal(-6.2, -1.9, 0.7, 0.1, true), crystal(0.8, -1.8, 0.8, 0.12),
      crystal(-11.8, 4.2, 0.6, 0.15, true), crystal(2.6, 4.3, 0.5, 0.2),
      lamp(-8.4, -1.2), lamp(2.8, -1.2),
      { sprite: `${F}mala`, x: -12, z: 1.0, s: 0.55, block: [1.4, 0.5], pop: 0.2 },
    ],
    npcs: [{ id: 'Dona Lamparina', rig: 'lanterna_sinal', x: -6.4, z: 0.6, talk: 'x6_lamparina', face: 1 }],
    enemies: [
      { id: 'x6_m1_carvao', party: ['carvao', 'x6_parafuso_ouro'], x: 1.6, z: 2.6, patrol: [[-0.4, 1.6], [3.4, 3.6]] },
      { id: 'x6_m1_faisca', party: ['faisca_trilho', 'x6_parafuso_ouro'], x: 8.4, z: 2.8, patrol: [[6.4, 1.8], [10.6, 3.6]] },
    ],
    objects: [
      { kind: 'dig', id: 'x6_parede_nicho', x: -2.6, z: -1.4, done: 'x6_nicho_mina', w: 2.6 },
      cristalSinal('x6_cristal_nicho', -2.6, -2.2),
      { kind: 'chest', id: 'x6_bau_galeria', x: 11, z: -2.2, y: 2.7, item: 'cafe_trem', n: 1 },
      { kind: 'leaf', id: 'x6_m1_f1', x: 8.3, z: -2.2, y: 1.8, n: 3 },
      { kind: 'ink', id: 'x6_m1_n1', x: -11, z: 3.8, n: 2 },
      { kind: 'crate', id: 'x6_m1_cx', x: -0.4, z: 4.0, leaves: 4 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'tunel', spawn: [3.8, -1.6], face: -1 },
      { x0: 12.4, x1: 14, z0: -0.4, z1: 4.5, to: 'x6_mina_2', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'x6_mina_chegada', cond: '!x6_mina_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!x6_cristais_pedido', text: 'Tem uma lanterna velha *piscando* perto da entrada. Parece que quer conversar.' },
      { cond: '!x6_nicho_mina', text: 'Papelão no fundo, à esquerda. Atrás dele, alguma coisa brilha verde. *Turfa*!' },
      { text: 'As pedras da direita sobem até um baú. Depois delas, a mina continua.' },
    ],
  },

  x6_mina_2: {
    id: 'x6_mina_2', name: 'Mina de Cristal — Trilho dos Vagonetes', region: 'ferrovia', music: 'vagao', stage: 'vagao', dark: true, platformMat: 'pedra',
    ground: `${F}chao_tunel`, backdrop: tunnel,
    walk: [MAIN, { x0: -12.4, x1: -4.4, z0: -3.2, z1: -0.6 }, { x0: 9.2, x1: 11.6, z0: -2.6, z1: -1 }],
    platforms: ledges(-4.4, -2.666),
    props: [
      { sprite: `${F}trem`, x: 0, z: -4.7, s: 0.45, pop: 0.3, drive: { x0: -30, x1: 30, speed: 4, stop: 0.5, wait: 4 } },
      crystal(-1.4, -1.8, 0.9, 0.05, true), crystal(6.4, -1.8, 0.8, 0.1),
      crystal(12, 2.0, 1.1, 0.12), crystal(-11.8, 4.2, 0.6, 0.15),
      lamp(1.6, -1.2), lamp(8, -1.2),
    ],
    npcs: [],
    enemies: [
      { id: 'x6_m2_brasas', party: ['carvao', 'carvao', 'faisca_trilho'], x: 2.4, z: 2.4, patrol: [[0.4, 1.4], [4.4, 3.6]] },
      { id: 'x6_m2_ouro', party: ['bilhete', 'x6_parafuso_ouro'], x: 7.4, z: 3, patrol: [[6, 2], [10, 3.8]] },
    ],
    objects: [
      cristalSinal('x6_cristal_topo', -11, -2.2, 2.7),
      { kind: 'leaf', id: 'x6_m2_f1', x: -8.3, z: -2.2, y: 1.8, n: 3 },
      { kind: 'bookmark', id: 'x6_marcador_mina', x: -2.2, z: 3.4 },
      { kind: 'dig', id: 'x6_parede_veio', x: 10.4, z: -1.4, done: 'x6_veio_aberto', w: 2.6 },
      { kind: 'ink', id: 'x6_m2_n1', x: 11.4, z: 4.0, n: 2 },
      { kind: 'crate', id: 'x6_m2_cx', x: 4.6, z: -0.6, leaves: 4 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -0.4, z1: 4.5, to: 'x6_mina_1', spawn: [11.3, 2], face: -1 },
      { x0: 9.2, x1: 11.6, z0: -3.2, z1: -2.6, to: 'x6_veio', spawn: [-10.6, 2], face: 1 },
    ],
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!x6_veio_aberto', text: 'O calor vem de trás do papelão do *fundo*, à direita. É ali o Veio-Mãe. Salve antes!' },
      { text: 'Um vagonete passa lá atrás de vez em quando. Pule nas pedras da esquerda para ver o que tem lá no alto.' },
    ],
  },

  x6_veio: {
    id: 'x6_veio', name: 'Veio-Mãe', region: 'ferrovia', music: 'vagao', stage: 'vagao', dark: true,
    ground: `${F}chao_tunel`, backdrop: tunnel,
    walk: [MAIN],
    props: [
      crystal(-9.4, -1.8, 1.3, 0.05), crystal(-4.6, -2.0, 0.9, 0.1, true), crystal(3, -2.0, 1.1, 0.1), crystal(9.4, -1.8, 1.3, 0.15, true),
      crystal(-12, 4.2, 0.7, 0.2), crystal(12, 4.2, 0.7, 0.2, true),
      lamp(-1, -1.2), lamp(6.4, -1.2),
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'x6_veio_rei', area: { x0: -6, x1: 12.4, z0: -1.1, z1: 4.4 }, script: 'x6_brasao', cond: '!x6_brasao_vencido', once: true },
      { kind: 'chest', id: 'x6_bau_veio', x: 10.4, z: 2.8, item: 'tinta_dupla', n: 1 },
      { kind: 'leaf', id: 'x6_veio_f1', x: 3, z: 3.8, n: 4 },
      { kind: 'ink', id: 'x6_veio_n1', x: -11, z: 3.8, n: 2 },
    ],
    exits: [{ x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'x6_mina_2', spawn: [10.4, -1.6], face: -1 }],
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!x6_brasao_vencido', text: 'Quente aqui… muito quente. Os cristais estão todos *pretos de fuligem*.' },
      { text: 'O Veio-Mãe brilha verde de novo. A mina inteira vai acordar com essa luz.' },
    ],
  },

  x6_vagao_correio: {
    id: 'x6_vagao_correio', name: 'Vagão-Correio', region: 'ferrovia', music: 'vagao', stage: 'vagao', dark: true,
    ground: 'scenery/casa/chao_madeira', backdrop: hidden,
    walk: [FLOOR],
    props: [
      { sprite: '', model: 'x6_correio_interior', x: 0, z: 0, pop: 0.02 },
      { sprite: `${F}mala`, x: -6.8, z: 4.0, s: 0.5, pop: 0.3 },
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'x6_cor_bilhetes', area: { x0: 1.8, x1: 7.4, z0: -1.1, z1: 4.4 }, script: 'x6_correio_bilhetes', cond: '!x6_correio_ok', once: true },
      { kind: 'inspect', id: 'x6_cor_mesa', x: 0, z: -1.0, r: 1.3, script: 'x6_correio_mesa' },
      { kind: 'inspect', id: 'x6_cor_escaninhos', x: -5.2, z: -1.0, r: 1.3, script: 'x6_correio_escaninhos' },
      { kind: 'inspect', id: 'x6_cor_sacos', x: 5.4, z: -1.0, r: 1.2, script: 'x6_correio_sacos' },
      { kind: 'chest', id: 'x6_bau_correio', x: 6.4, z: 3.4, item: 'tinta_dupla', n: 1 },
      { kind: 'leaf', id: 'x6_cor_f1', x: -6.2, z: 2.4, n: 2 },
      { kind: 'crate', id: 'x6_cor_cx', x: -3.4, z: 3.8, leaves: 3 },
    ],
    exits: [{ x0: -1.4, x1: 1.4, z0: 4.5, z1: 6, to: 'patio', spawn: [-1.6, -0.3], face: 1 }],
    onEnter: { script: 'x6_correio_chegada', cond: '!x6_correio_entrou' },
    cam: [-1.2, 1.2],
    hints: [
      { cond: '!x6_correio_ok', text: 'Tem papel *farfalhando* do lado direito do vagão. Bilhetes soltos?' },
      { text: 'A *mesa de triagem* no meio do vagão: cartas pulando dos escaninhos, prontas para o carimbo.' },
    ],
  },
};

const scripts: Record<string, Step[]> = {
  x6_tunel_mina: [{ say: 'turfa', text: 'Ouviu isso? Tem *eco* atrás desse papelão. Aí atrás é a minha mina! A Mina de Cristal!', expr: 'happy' }],

  x6_mina_chegada: [
    { set: 'x6_mina_chegou' },
    { say: 'turfa', text: 'A Mina de Cristal! Fui eu que cavei metade dessas galerias. Mas… cadê a luz? Os cristais sempre brilharam verde aqui.', expr: 'worried' },
    { say: 'rosinha', text: 'Só tem uma luzinha piscando ali perto. Uma lanterna… *falando sozinha*?', expr: 'neutral' },
  ],

  x6_lamparina: [
    {
      if: 'item:x6_cristal>=5 && !x6_cristais_ok',
      then: [
        { say: 'Dona Lamparina', text: 'Os cinco cristais de sinal! Olha como eles pegam a minha chama e jogam pelo túnel inteiro. Verde, verde, verde!', expr: 'neutral' },
        { take: 'x6_cristal', n: 5 }, { set: 'x6_cristais_ok' }, { quest: 'x6_cristais', op: 'done' },
        { say: 'turfa', text: 'A mina tá brilhando de novo! Obrigada, chefe. Do fundo do meu capacete.', expr: 'happy' },
      ],
      else: [{
        if: 'x6_brasao_vencido && !x6_brasao_ok',
        then: [
          { say: 'Dona Lamparina', text: 'O Brasão apagou? Então o calor vai embora, a fuligem assenta e os cristais respiram. Você é um ferroviário de verdade, menino.', expr: 'neutral' },
          { set: 'x6_brasao_ok' }, { quest: 'x6_brasao', op: 'done' },
        ],
        else: [{
          if: '!x6_cristais_pedido',
          then: [
            { say: 'Dona Lamparina', text: 'Psiu! Não carimba, não carimba! Sou do bem. *Dona Lamparina*, lanterna-guia da Mina de Cristal. Quarenta anos sem mandar ninguém parar.', expr: 'neutral' },
            { say: 'Dona Lamparina', text: 'Eu iluminava a mina com cinco *Cristais de Sinal*: eles pegam a minha chama e espalham pelos túneis. Quando o trem enlouqueceu, o tremor espalhou os cinco pela ferrovia toda.', expr: 'neutral' },
            { say: 'Dona Lamparina', text: 'E lá no fundo, no *Veio-Mãe*, um carvão acordou com fome de luz. Se chama *Brasão* e se acha rei. Cobre os cristais de fuligem.', expr: 'neutral' },
            { say: 'turfa', text: 'Cristais perdidos e um carvão metido? Chefe, essa é a minha mina. Bora!', expr: 'happy' },
            { set: 'x6_cristais_pedido' }, { quest: 'x6_cristais', op: 'start' },
            { if: '!x6_brasao_vencido', then: [{ quest: 'x6_brasao', op: 'start' }] },
          ],
          else: [
            { if: '!x6_cristais_ok', then: [{ say: 'Dona Lamparina', text: 'Cristal de sinal brilha verde. Procure na *Estação*, no *Vagão-Restaurante*, no *Pátio*, atrás do papelão da galeria e no alto do Trilho dos Vagonetes.', expr: 'neutral' }] },
            { if: '!x6_brasao_vencido', then: [{ say: 'Dona Lamparina', text: 'O Veio-Mãe fica depois do *Trilho dos Vagonetes*, atrás de mais papelão. A Turfa sabe.', expr: 'neutral' }] },
          ],
        }],
      }],
    },
    {
      choice: ['“Cantar a Cantiga da Mina.”', '“Até mais, Dona Lamparina.”'],
      branches: [
        [
          { say: 'Dona Lamparina', text: 'A *Cantiga da Mina*! Os mineiros batiam a picareta no compasso da minha luz. Eu pisco, você bate. Pronto?', expr: 'neutral' },
          ...replay(
            { minigame: 'ritmo', title: 'Cantiga da Mina', notes: 14, bpm: 104, need: 11, seed: 9 },
            'x6_cantiga_ok',
            [
              { sfx: 'restaura' },
              { say: 'Dona Lamparina', text: 'Que braço firme! Nem o Seu Apito marca o tempo assim. Toma, guardei esse café quente pra quem cantasse direitinho.', expr: 'neutral' },
              { give: 'cafe_trem' }, { gain: 'tintaMax', n: 1 }, { toast: '+1 de Tinta máxima' },
            ],
            [{ say: 'Dona Lamparina', text: 'Bis! A mina inteira ecoou. Umas Folhas pra você.', expr: 'neutral' }, { gain: 'folhas', n: 8 }],
            [{ say: 'Dona Lamparina', text: 'Picareta fora do compasso dá dor nas costas. Bata *quando a bolinha passar no círculo*.', expr: 'neutral' }],
          ),
        ],
        [{ say: 'Dona Lamparina', text: 'Boa viagem, e olho no trilho!', expr: 'neutral' }],
      ],
    },
  ],

  x6_brasao: [
    { music: null },
    { sfx: 'baque' }, { shake: 0.3 },
    { spawn: 'Brasão', rig: 'carvao', at: [6, 1.2], clip: 'idle', face: -1 },
    { say: 'Brasão', text: '^QUEM ACENDEU ESSA LUZINHA NO MEU VEIO? Aqui só brilha uma coisa: EU. O Brasão, rei da fornalha!^', expr: 'angry' },
    { say: 'turfa', text: 'Rei nada! Você é um carvãozinho que comeu fuligem demais!', expr: 'worried' },
    { say: 'Brasão', text: '^Fuligem é coroa! E vocês vão virar cinza de cartão.^', expr: 'angry' },
    { say: 'rosinha', text: '*Defesa 2*. Quando ele *atiçar as brasas*, o golpe seguinte vem *dobrado*: defesa perfeita! E a fuligem pega o grupo todo.', expr: 'worried' },
    { remove: 'Brasão' },
    { battle: ['x6_brasao'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'x6_brasao_vencido' },
    { spawn: 'Brasão', rig: 'carvao', at: [6, 1.2], clip: 'idle', face: -1 },
    { expr: 'Brasão', e: 'hurt' },
    { say: 'Brasão', text: '^…fsss.^ Apagou. Sabe que é bom ser pequeno de novo? Eu estava com calor até nas ideias.', expr: 'hurt' },
    { remove: 'Brasão' },
    { sfx: 'restaura' }, { vfx: 'dourados', at: [6, 1.6, 1.2], scale: 1.6 },
    { gain: 'vigorMax', n: 1 }, { toast: '+1 de Vigor máximo' },
    { say: 'turfa', text: 'Os cristais do Veio-Mãe tão brilhando! Dona Lamparina precisa ver isso. E ó, um baú!', expr: 'happy' },
    { music: 'vagao' },
  ],

  // ------------------------------------------------------------------ the mail car
  x6_correio_trancado: [{ say: 'rosinha', text: 'Um vagão-correio! Mas o Fiscal está bem na frente da porta. Primeiro ele.', expr: 'worried' }],
  x6_correio_chegada: [
    { set: 'x6_correio_entrou' },
    { say: 'rosinha', text: 'O Vagão-Correio do trem noturno! Escaninhos, sacos de carta… e tudo bagunçado depois do tremor.', expr: 'neutral' },
  ],
  x6_correio_bilhetes: [
    { sfx: 'assobio' }, { shake: 0.15 },
    { say: 'rosinha', text: 'Os sacos estão se mexendo… BILHETES PICOTADOS! Fizeram ninho nas cartas!', expr: 'worried' },
    { battle: ['bilhete', 'bilhete', 'bilhete'], noFlee: true },
    { set: 'x6_correio_ok' },
    { say: 'rosinha', text: 'Correio a salvo! Agora dá pra arrumar essa bagunça.', expr: 'happy' },
  ],
  x6_correio_mesa: [
    { say: 'rosinha', text: 'A mesa de triagem. Tem um aviso: “*Carimbo Expresso!* Carimbe 10 cartas antes do trem partir. Recorde do Seu Apito: 10 em 20 segundos.”', expr: 'neutral' },
    {
      choice: ['“Carimbar as cartas!”', '“Agora não.”'],
      branches: [
        replay(
          { minigame: 'alvo', title: 'Carimbo Expresso', time: 20, need: 10, spots: [[-5.6, 0.2], [-3.4, 1.8], [-5.2, 3.4], [-1.6, 0.0], [-0.6, 2.8], [1.8, 1.0], [2.6, 3.4], [4.4, 0.4], [5.6, 2.2], [3.8, 2.0]] },
          'x6_carimbo_ok',
          [
            { say: 'rosinha', text: 'Dez cartas carimbadas! Empatou com o recorde do Seu Apito. Na gaveta tinha um prêmio pra quem conseguisse:', expr: 'happy' },
            { give: 'apito_lata', n: 2 }, { gain: 'folhas', n: 20 },
          ],
          [{ say: 'rosinha', text: 'Mais um malote prontinho! O correio pagou umas Folhas pelo serviço.', expr: 'happy' }, { gain: 'folhas', n: 8 }],
          [{ say: 'rosinha', text: 'O trem apitou antes! As cartas *pulam e somem rápido*: chegue perto e *Carimbe* logo que aparecerem.', expr: 'worried' }],
        ),
        [{ say: 'rosinha', text: 'As cartas esperam. Cartas sempre esperam.', expr: 'neutral' }],
      ],
    },
  ],
  x6_correio_escaninhos: [{ say: 'rosinha', text: 'Escaninhos com o nome de cada estação: Compasso, Cristal, Espelhos… e um sem nome, só um *ponto preto*. Igual ao mapa do guardanapo.', expr: 'worried' }],
  x6_correio_sacos: [
    { say: 'rosinha', text: 'Sacos de carta de lona. Um deles diz “*Extraviadas*”.', expr: 'neutral' },
    { if: '!x6_sacos_folhas', then: [{ say: 'rosinha', text: 'Dentro tinha um envelope sem endereço… com Folhas dentro! Sem remetente, sem dono. Ficam com a gente.', expr: 'happy' }, { gain: 'folhas', n: 10 }, { set: 'x6_sacos_folhas' }] },
  ],
};

export const PACK: ExtraPack = {
  rooms,
  scripts,
  models: ['x6_correio_interior'],
  patch(R) {
    // Túnel dos Cristais: a new cardboard wall (Turfa) and the way down to the mine
    R.tunel.walk.push({ x0: 2.6, x1: 5.0, z0: -2.6, z1: -1 });
    R.tunel.objects.push({ kind: 'dig', id: 'x6_parede_mina', x: 3.8, z: -1.4, done: 'x6_mina_aberta', w: 2.6, script: 'x6_tunel_mina' });
    R.tunel.exits.push({ x0: 2.6, x1: 5.0, z0: -3.2, z1: -2.6, to: 'x6_mina_1', spawn: [-11.3, 2], face: 1 });
    R.tunel.hints.unshift({ cond: 'turfa && !x6_mina_aberta', text: 'No meio do túnel, no *fundo*, tem mais um muro de papelão. A Turfa jura que a mina dela fica atrás.' });
    // Pátio de Manobras: the parked mail car opens after the Fiscal, and a new group
    R.patio.objects.push({ kind: 'door', id: 'x6_porta_correio', x: -1.6, z: -1.2, w: 1.4, to: 'x6_vagao_correio', spawn: [0, 3.4], cond: 'fiscal_vencido', locked: 'x6_correio_trancado' });
    R.patio.objects.push(cristalSinal('x6_cristal_patio', 9.9, -2.3));
    R.patio.enemies.push({ id: 'x6_pat_bando', party: ['faisca_trilho', 'x6_parafuso_ouro'], x: -7, z: 2.8, patrol: [[-9.6, 2.2], [-5.4, 3.8]], cond: 'fiscal_vencido' });
    // Plataforma 6: one more group on the empty left side
    R.plataforma.enemies.push({ id: 'x6_pla_sinais', party: ['lanterna_sinal', 'bilhete'], x: -5, z: 2.8, patrol: [[-7, 2], [-3, 3.8]], cond: 'turfa' });
    // signal crystals that need no digging
    R.estacao.objects.push(cristalSinal('x6_cristal_estacao', -11.2, 0.6));
    R.vagao_2.objects.push(cristalSinal('x6_cristal_restaurante', -10.6, 3.0));
  },
  quests: {
    x6_cristais: { id: 'x6_cristais', talk: true, title: 'Cristais de Sinal', giver: 'Dona Lamparina', chapter: 6, desc: 'Os *5 Cristais de Sinal* da Dona Lamparina se espalharam pela ferrovia: na *Estação*, no *Vagão-Restaurante*, no fundo do *Pátio de Manobras* e na *Mina de Cristal* (atrás do papelão da Galeria e no alto do Trilho dos Vagonetes). Alguns só a *Turfa* alcança.', need: 'item:x6_cristal>=5', reward: { folhas: 50, items: { retalho_raro: 1 } } },
    x6_brasao: { id: 'x6_brasao', talk: true, title: 'O Rei da Fornalha', giver: 'Dona Lamparina', chapter: 6, desc: 'Um carvão chamado *Brasão* se coroou rei no *Veio-Mãe*, no fundo da Mina de Cristal, e cobre os cristais de fuligem. Cave até lá com a Turfa e apague a coroa dele.', need: 'x6_brasao_vencido', reward: { folhas: 60, items: { cafe_trem: 2 } } },
  },
  keyItems: {
    x6_cristal: { name: 'Cristal de Sinal', desc: 'Lasca de cristal verde com etiqueta da ferrovia. Pega qualquer chama e espalha pelo túnel. A Dona Lamparina, na Mina de Cristal, quer os cinco.', icon: 'selos' },
  },
  enemies: {
    x6_parafuso_ouro: {
      id: 'x6_parafuso_ouro', name: 'Parafuso de Ouro', rig: 'parafuso', hp: 13, atk: 3, def: 3, flippable: true, tier: 7,
      marcos: 18, folhas: 14, drops: [['tinta_dupla', 0.1]],
      attacks: [{ id: 'rolar', name: 'Rosca Dourada', kind: 'rolar', dmg: 4, weight: 1 }, { id: 'bote', name: 'Cabeçada de Rosca', kind: 'bote', dmg: 3, weight: 1 }],
      card: 'Parafuso pintado de dourado que se acha a peça mais importante da mina. Gira, brilha e não segura nada.',
      examine: '*Defesa 3*! A Pena quase não arranha. *Carimbe* para deitar ele: deitado, a rosca fica sem defesa nenhuma.',
    },
    x6_brasao: {
      id: 'x6_brasao', name: 'Brasão, o Carvão-Rei', rig: 'carvao', hp: 40, atk: 3, def: 2, tier: 7, miniboss: true, scale: 2.0, minion: 'carvao',
      marcos: 75, folhas: 60, drops: [['cafe_trem', 1]],
      attacks: [
        { id: 'po', name: 'Nuvem de Fuligem', kind: 'po', dmg: 2, weight: 2 },
        { id: 'acender', name: 'Atiçar Brasas', kind: 'acender', dmg: 0, weight: 1 },
        { id: 'clava', name: 'Pancada Incandescente', kind: 'clava', dmg: 4, weight: 2 },
        { id: 'invocar', name: 'Chamar Carvõezinhos', kind: 'invocar', dmg: 0, weight: 1 },
      ],
      card: 'Um carvãozinho do Veio-Mãe que comeu fuligem até virar rei da fornalha. Usa uma coroa de brasa e cobre os cristais de preto.',
      examine: '*Defesa 2*. Depois de *Atiçar Brasas*, o próximo golpe vem *dobrado*: defesa perfeita! A *fuligem* pega o grupo todo, e ele *chama carvõezinhos*.',
    },
  },
  hunts: [
    { id: 'x6_c_ouro', title: 'Ouro de Tolo', chapter: 6, targets: ['x6_parafuso_ouro'], count: 6, where: 'Mina de Cristal e Pátio de Manobras', marcos: 33, folhas: 48 },
  ],
};
