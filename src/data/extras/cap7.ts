/**
 * Extras — Capítulo 7: Montanha dos Espelhos.
 *  - Área opcional (pelo fundo do Sopé): Geleira das Facetas (escalada + cercas de gelo), Fenda do Vento Branco (vão: Pipa)
 *    e o Trono do Imperador Dobradura (minichefe).
 *  - Casas na Aldeia dos Reflexos: o Iglu do Vovô Iglu (Reflexos Fujões, alvo) e a Oficina de Lapidação da Dona Quartzo
 *    (cofre de dois prismas).
 *  - Pedidos: Fragmentos de Aurora (Mago Jabuti, 5 fragmentos pela montanha) e Pedágio de Gelo (Seu Castanho, minichefe).
 *  - Minijogos: Chuva de Estrelas (coleta, luneta do Jabuti), Reflexos Fujões (alvo, espelho do iglu), Valsa do Iéti (ritmo, Lago).
 */
import type { ExtraPack } from './types';
import type { PropDef, ObjDef, Rect, RoomDef } from '../rooms';
import type { Step } from '../script';

const E = 'scenery/espelhos/';
const MAIN: Rect = { x0: -12.4, x1: 12.4, z0: -1.1, z1: 4.4 };
const FLOOR: Rect = { x0: -7.4, x1: 7.4, z0: -1.1, z1: 4.4 };
const sky = { id: `${E}ceu_montanha`, z: -9, w: 46, y: -2.6 };
const hidden = { id: 'scenery/castelo/fundo_salao', z: -8, w: 44, y: -0.4 };
const ISLES: Rect[] = [{ x0: -12.4, x1: -1.5, z0: -1.1, z1: 4.4 }, { x0: 3.7, x1: 12.4, z0: -1.1, z1: 4.4 }];
const AURORA = 'scenery/objetos/x7_aurora';

/** Three ice blocks across the path, standing while `cond` holds (same look as the chapter's own fences). */
const fence = (id: string, x: number, cond: string, pop = 0.2): PropDef[] => [0, 1.6, 3.2].map((z, i) => ({
  sprite: `${E}parede_gelo`, id: `${id}_${i}`, x, z: z - 0.1, s: 0.62, pop: pop + i * 0.04, parts: ['main'], partIf: { main: cond }, block: [1.5, 1.6], blockIf: cond,
}));
const pine = (x: number, z: number, s = 0.9, pop = 0.1, flip = false): PropDef => ({ sprite: `${E}pinheiro_gelo`, x, z, s, pop, flip, block: [1.2 * s, 0.6] });
const prism = (id: string, x: number, z: number, flag: string): ObjDef => ({ kind: 'prism', id, x, z, flag });

/** Replayable minigame wrapper: the first win pays `first`, later wins a few Folhas. */
const replay = (game: Step, firstFlag: string, first: Step[], again: string, lose: string): Step[] => [
  game,
  {
    if: 'mg_ok',
    then: [{ if: `!${firstFlag}`, then: [{ set: firstFlag }, ...first], else: [{ say: 'rosinha', text: again, expr: 'happy' }, { gain: 'folhas', n: 8 }] }],
    else: [{ say: 'rosinha', text: lose, expr: 'worried' }],
  },
];

const rooms: Record<string, RoomDef> = {
  // ------------------------------------------------------------------ área opcional: a Geleira
  x7_geleira: {
    id: 'x7_geleira', name: 'Geleira das Facetas', region: 'espelhos', music: 'espelhos', stage: 'espelhos',
    ground: `${E}chao_neve`, backdrop: sky, platformMat: 'pedra',
    walk: [MAIN, { x0: 3, x1: 12.4, z0: -3.2, z1: -0.6 }],
    platforms: [
      { x0: 3, x1: 5.6, z0: -3.2, z1: -1.1, h: 0.9 },
      { x0: 5.6, x1: 8.2, z0: -3.2, z1: -1.1, h: 1.8 },
      { x0: 8.2, x1: 12.4, z0: -3.2, z1: -1.1, h: 2.7 },
    ],
    props: [
      { sprite: '', model: 'x7_luneta', x: -11, z: -2.0, pop: 0.05, block: [1.0, 0.8] },
      pine(-7.4, -3.0, 1.0, 0.08), pine(-2.6, -3.2, 0.8, 0.12, true), pine(1.6, -3.4, 0.9, 0.14),
      ...fence('x7g_a', -1.6, '!x7_giro_geleira', 0.15),
      ...fence('x7g_b', 1.8, 'x7_giro_geleira', 0.22),
      { sprite: `${E}parede_gelo`, x: 12.6, z: -3.6, y: 2.7, s: 0.55, pop: 0.3 },
      pine(-11.8, 4.5, 0.6, 0.3, true),
    ],
    npcs: [
      { id: 'jabuti', rig: 'jabuti', x: -9.2, z: 0.4, talk: 'x7_jabuti', face: 1 },
      { id: 'castanho', rig: 'castanho', x: -5.6, z: 0.0, talk: 'x7_castanho', face: -1 },
    ],
    enemies: [
      { id: 'x7g_guarda', party: ['pinguim', 'x7_pinguim_guarda'], x: 7, z: 2.4, patrol: [[5, 1.2], [9.4, 3.6]] },
    ],
    objects: [
      { kind: 'inspect', id: 'x7_luneta', x: -11, z: -1.1, r: 1.2, script: 'x7_luneta' },
      prism('x7g_p1', -4.2, 3.6, 'x7_giro_geleira'),
      prism('x7g_p2', 0.1, 3.6, 'x7_giro_geleira'),
      { kind: 'leaf', id: 'x7g_f1', x: 4.2, z: -2.2, y: 0.9, n: 2 },
      { kind: 'chest', id: 'bau_x7_geleira', x: 6.6, z: -2.75, y: 1.8, item: 'tinta_dupla', n: 1 },
      { kind: 'pickup', id: 'x7_aurora_geleira', x: 11.2, z: -2.2, y: 2.7, item: 'x7_aurora', sprite: AURORA },
      { kind: 'crate', id: 'x7g_cx', x: -11.6, z: 3.8, leaves: 3 },
      { kind: 'ink', id: 'x7g_n1', x: 11.6, z: 3.8, n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'sope', spawn: [-7.5, -1.6], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'x7_fenda', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'x7_geleira_chegada', cond: '!x7_geleira_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!x7_aurora_pedido', text: 'O Mago Jabuti subiu até aqui! E aquele esquilo de mochila vazia… é o *Seu Castanho*?' },
      { text: 'Duas cercas de gelo: gire a sala com a *Prisma* nos pedestais. Os blocos à direita sobem em degraus: *pule* de um para o outro.' },
    ],
  },

  x7_fenda: {
    id: 'x7_fenda', name: 'Fenda do Vento Branco', region: 'espelhos', music: 'espelhos', stage: 'espelhos',
    ground: `${E}chao_x7_fenda_chao_neve`, backdrop: sky,
    walk: ISLES,
    props: [
      pine(-10.6, -2.6, 1.0, 0.05), pine(-5.4, -3.0, 0.8, 0.1, true), pine(6.4, -2.8, 0.9, 0.15), pine(11, -2.4, 1.1, 0.2, true),
      { sprite: 'scenery/vila/placa', x: -3.0, z: -0.9, s: 0.8, pop: 0.25 },
      { sprite: `${E}parede_gelo`, x: 0.9, z: -3.8, s: 0.8, pop: 0.2 },
    ],
    npcs: [],
    enemies: [{ id: 'x7f_lascas', party: ['caco', 'x7_lasca', 'floco'], x: -7, z: 2, patrol: [[-9, 1], [-4.4, 3.4]] }],
    objects: [
      { kind: 'gap', id: 'x7_vao_fenda', x0: -1.4, x1: 3.6, z0: -1.1, z1: 4.4 },
      { kind: 'inspect', id: 'x7_fenda_placa', x: -3.0, z: -0.4, r: 1.1, script: 'x7_fenda_placa' },
      { kind: 'leaf', id: 'x7f_f1', x: -11.4, z: 3.8, n: 2 },
      { kind: 'chest', id: 'bau_x7_fenda', x: 6.2, z: 3.6, item: 'chocolate', n: 1 },
      { kind: 'pickup', id: 'x7_aurora_fenda', x: 10.8, z: 3.8, item: 'x7_aurora', sprite: AURORA },
      { kind: 'ink', id: 'x7f_n1', x: 11.6, z: 0.2, n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'x7_geleira', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'x7_trono_gelo', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'x7_fenda_chegada', cond: '!x7_fenda_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { text: 'Um vão sem fundo no meio da neve. Troque para a *Pipa* (menu, *Equipe*), fique na beirada olhando pro outro lado e chame.' },
      { text: 'Do outro lado, o caminho segue para o *Trono do Imperador*.' },
    ],
  },

  x7_trono_gelo: {
    id: 'x7_trono_gelo', name: 'Trono do Imperador', region: 'espelhos', music: 'salao', stage: 'espelhos',
    ground: `${E}chao_neve`, backdrop: sky,
    walk: [MAIN],
    props: [
      { sprite: '', model: 'x7_trono', x: 7.6, z: -3.0, pop: 0.05, block: [3.2, 1.2] },
      pine(-10.4, -2.6, 1.0, 0.05), pine(-4.6, -3.2, 0.8, 0.1, true), pine(1.8, -3.4, 0.9, 0.12),
      { sprite: `${E}parede_gelo`, x: 4.4, z: -2.6, s: 0.5, pop: 0.2 },
      { sprite: `${E}parede_gelo`, x: 10.8, z: -2.6, s: 0.5, pop: 0.2, flip: true },
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'x7_trono_chefe', area: { x0: -4, x1: 12.4, z0: -1.1, z1: 4.4 }, script: 'x7_imperador', cond: '!x7_imperador_vencido', once: true },
      { kind: 'chest', id: 'bau_x7_trono', x: 10.6, z: 2.6, item: 'retalho_raro', n: 1, script: 'x7_bau_trono' },
      { kind: 'leaf', id: 'x7t_f1', x: -11.4, z: 3.8, n: 3 },
      { kind: 'ink', id: 'x7t_n1', x: 4, z: 4, n: 2 },
    ],
    exits: [{ x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'x7_fenda', spawn: [11.3, 2], face: -1 }],
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!x7_imperador_vencido', text: 'Um trono de gelo… e um monte de pegadas de pinguim, todas em fila.' },
      { text: 'O trono ficou vazio. O Imperador foi aprender a escorregar sem empurrar ninguém.' },
    ],
  },

  // ------------------------------------------------------------------ casas da Aldeia dos Reflexos
  x7_casa_iglu: {
    id: 'x7_casa_iglu', name: 'Iglu do Vovô Iglu', region: 'espelhos', music: 'espelhos', stage: 'espelhos',
    ground: 'scenery/casa/chao_madeira', backdrop: hidden,
    walk: [FLOOR],
    props: [{ sprite: '', model: 'x7_iglu_casa', x: 0, z: 0, pop: 0.02 }],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'inspect', id: 'x7_espelho_familia', x: 0, z: -1.0, r: 1.3, script: 'x7_espelho_familia' },
      { kind: 'inspect', id: 'x7_iglu_fotos', x: -4.6, z: -1.0, r: 1.3, script: 'x7_iglu_fotos' },
      { kind: 'inspect', id: 'x7_iglu_treno', x: 5.4, z: -1.0, r: 1.3, script: 'x7_iglu_treno' },
      { kind: 'chest', id: 'bau_x7_iglu', x: 6.2, z: 3.4, item: 'bola_neve', n: 1 },
      { kind: 'crate', id: 'x7_iglu_cx', x: -6.6, z: 1.0, leaves: 3 },
      { kind: 'leaf', id: 'x7_iglu_f1', x: -5.8, z: 3.6, n: 2 },
      { kind: 'pickup', id: 'x7_iglu_cha', x: 3.6, z: 0.2, item: 'cha_mate', sprite: 'scenery/objetos/bule' },
    ],
    exits: [{ x0: -1.4, x1: 1.4, z0: 4.5, z1: 6, to: 'aldeia_espelho', spawn: [-10.4, -0.3], face: 1 }],
    onEnter: { script: 'x7_iglu_chegada', cond: '!x7_iglu_entrou' },
    cam: [-1.2, 1.2],
    hints: [
      { cond: '!x7_reflexos_ok', text: 'O espelho da família anda soltando reflexos pela casa. *Examine o espelho* e carimbe os fujões!' },
      { text: 'Casa de urso-polar: tudo grande, tudo quentinho, e um fogareiro que nunca apaga.' },
    ],
  },

  x7_lapidacao: {
    id: 'x7_lapidacao', name: 'Oficina de Lapidação', region: 'espelhos', music: 'espelhos', stage: 'espelhos',
    ground: `${E}chao_salao`, backdrop: hidden,
    walk: [FLOOR],
    props: [
      { sprite: '', model: 'x7_lapidacao', x: 0, z: 0, pop: 0.02 },
      ...fence('x7l_a', 2.0, '!x7_lap_a', 0.15),
      ...fence('x7l_b', 4.8, 'x7_lap_a && !x7_lap_b || !x7_lap_a && x7_lap_b', 0.22),
    ],
    npcs: [],
    enemies: [],
    objects: [
      prism('x7l_p1', -3.2, 3.6, 'x7_lap_a'),
      prism('x7l_p2', 3.4, 3.6, 'x7_lap_b'),
      { kind: 'inspect', id: 'x7_lap_bancada', x: -4.6, z: -1.0, r: 1.3, script: 'x7_lap_bancada' },
      { kind: 'inspect', id: 'x7_lap_roda', x: -1.2, z: -1.0, r: 1.1, script: 'x7_lap_roda' },
      { kind: 'chest', id: 'bau_x7_lapidacao', x: 6.4, z: 2.0, item: 'x7_aurora', n: 1, script: 'x7_lap_cofre' },
      { kind: 'leaf', id: 'x7_lap_f1', x: 6.6, z: 3.9, n: 3 },
      { kind: 'crate', id: 'x7_lap_cx', x: -6.6, z: 1.0, leaves: 2 },
    ],
    exits: [{ x0: -1.4, x1: 1.4, z0: 4.5, z1: 6, to: 'aldeia_espelho', spawn: [9.4, -0.3], face: -1 }],
    onEnter: { script: 'x7_lap_chegada', cond: '!x7_lap_entrou' },
    cam: [-1.2, 1.2],
    hints: [
      { cond: '!x7_lap_cofre_ok', text: 'Duas cercas de gelo guardam o cofre. Cada pedestal gira só uma delas… e as duas se *vigiam*. Leia o bilhete da roda de polir.' },
      { text: 'A oficina da Dona Quartzo: pedra bruta de um lado, joia do outro.' },
    ],
  },
};

const scripts: Record<string, Step[]> = {
  // ------------------------------------------------------------------ Geleira
  x7_geleira_chegada: [
    { set: 'x7_geleira_chegou' },
    { say: 'rosinha', text: 'Uma geleira inteira de facetas! Cada bloco reflete um pedacinho do céu. E… aquele ali com uma luneta é o *Mago Jabuti*?', expr: 'happy' },
    { say: 'prisma', text: 'E mais pedestais! Essa geleira foi a primeira coisa que eu aprendi a girar. Eu era pequenininho. Fiquei tonto uma semana.', expr: 'happy' },
  ],

  x7_jabuti: [{
    if: 'item:x7_aurora>=5 && !x7_aurora_ok',
    then: [
      { say: 'jabuti', text: 'Hmmm. Cinco fragmentos. Segure-os contra o céu, menino. Isso. Agora solte.', expr: 'neutral' },
      { take: 'x7_aurora', n: 5 },
      { sfx: 'restaura' }, { vfx: 'dourados', at: [-6, 4.2, -2], scale: 2.4 }, { vfx: 'brilho', at: [0, 4.6, -3], scale: 2.4 },
      { set: 'x7_aurora_ok' },
      { say: 'rosinha', text: 'A *Aurora de Papel*! Faixas verdes, rosas e azuis, dobrando e desdobrando no céu…', expr: 'happy' },
      { say: 'jabuti', text: 'Trinta anos esperando para ver uma dessas de perto. Valeu cada passo devagar. Tome: tinta da aurora, para as suas técnicas brilharem mais tempo.', expr: 'happy' },
      { gain: 'tintaMax', n: 2 },
      { quest: 'x7_aurora', op: 'done' },
    ],
    else: [{
      if: 'x7_aurora_ok',
      then: [{ say: 'jabuti', text: 'A aurora volta toda noite agora. Eu anoto as cores num caderno. Já são onze. A Rosinha disse que doze é mais bonito. Estou esperando a décima segunda.', expr: 'happy' }],
      else: [{
        if: 'x7_aurora_pedido',
        then: [
          { say: 'jabuti', text: 'Os fragmentos estão espalhados pela montanha: aqui no alto da Geleira, do outro lado da Fenda, no fundo da Caverna de Cristal, na margem do Lago… e um foi parar na oficina da Dona Quartzo.', expr: 'neutral' },
          { say: 'jabuti', text: 'E se cansar de procurar, olhe pela luneta. As estrelas daqui caem tão perto que dá pra pegar com a mão.', expr: 'happy' },
        ],
        else: [
          { say: 'jabuti', text: 'Ora, o pequeno cartógrafo. Desci da Serra devagarinho para ver a *Aurora de Papel* da Montanha dos Espelhos. Levei três semanas. Cheguei a tempo de ver o céu quebrar.', expr: 'neutral' },
          { say: 'jabuti', text: 'O Regente apontou o cetro pro alto e a aurora rachou em *cinco fragmentos*. Caíram pela montanha como caco de vidro colorido.', expr: 'neutral' },
          { say: 'rosinha', text: 'Cinco fragmentos de aurora? A gente acha! A Prisma conhece cada canto daqui.', expr: 'happy' },
          { say: 'jabuti', text: 'Sem pressa. Uma aurora esperou milhares de anos para existir; ela espera mais umas tardes.', expr: 'happy' },
          { set: 'x7_aurora_pedido' },
          { quest: 'x7_aurora', op: 'start' },
        ],
      }],
    }],
  }],

  x7_luneta: [
    { say: 'rosinha', text: 'A luneta do Mago Jabuti. Daqui de cima as estrelas de papel caem pertinho da geleira! Topa a *Chuva de Estrelas*? Nove estrelas, antes que derretam na neve.', expr: 'happy' },
    {
      choice: ['“Pegar as estrelas!”', '“Agora não.”'],
      branches: [
        replay(
          { minigame: 'coleta', title: 'Chuva de Estrelas', time: 16, spots: [[-11.8, 3.9], [-10.2, 2.0], [-8.2, 3.8], [-7.6, -0.6], [-5.2, 1.8], [-3.2, -0.6], [-3.0, 2.8], [-5.6, 4.1], [-9.0, -0.7]] },
          'x7_estrelas_ok',
          [
            { say: 'jabuti', text: 'Nove de nove! Com essa mão você podia ser astrônomo. Leve isto, de um velho que pega estrelas há muito tempo e quase nunca alcança.', expr: 'happy' },
            { give: 'cafe_trem', n: 2 }, { gain: 'folhas', n: 20 },
          ],
          'Mais nove estrelas no bolso! O Jabuti trocou umas por Folhas.',
          'Derreteram! *Corra* e pegue as estrelas mais distantes primeiro, aí volta pelas de perto.',
        ),
        [{ say: 'rosinha', text: 'As estrelas caem toda noite. A luneta fica aqui.', expr: 'neutral' }],
      ],
    },
  ],

  x7_castanho: [{
    if: 'x7_imperador_vencido && x7_pedagio_pedido && !x7_pedagio_ok',
    then: [
      { say: 'castanho', text: 'MINHA MOCHILA! Com a alça remendada e tudo! Freguês, você é o melhor freguês que um esquilo já teve.', expr: 'happy' },
      { say: 'castanho', text: 'Tem até um pouquinho de neve dentro. Fica de brinde. Não, pera, a neve eu cobro. Brincadeira! Toma, por conta da casa.', expr: 'happy' },
      { set: 'x7_pedagio_ok' },
      { quest: 'x7_pedagio', op: 'done' },
      { shop: 'castanho' },
    ],
    else: [{
      if: 'x7_pedagio_ok',
      then: [{ say: 'castanho', text: 'Loja reaberta no alto da geleira! O frete é caro, mas a vista é de graça.', expr: 'happy' }, { shop: 'castanho' }],
      else: [{
        if: 'x7_pedagio_pedido',
        then: [{ say: 'castanho', text: 'O trono do tal Imperador fica depois da Fenda do Vento Branco. Sem planar, nem tente. Eu tentei. Fiquei pendurado no rabo por uma tarde inteira.', expr: 'neutral' }],
        else: [
          { say: 'castanho', text: 'Freguês… sem mercadoria hoje. Subi a montanha pra vender cachecol e a *Guarda Real* me cobrou um “pedágio de gelo”. Levaram a mochila inteira.', expr: 'neutral' },
          { say: 'castanho', text: 'É coisa do *Imperador Dobradura*, um pinguim enorme que se coroou sozinho num trono de gelo, depois da Fenda. Diz que a montanha é dele porque ele escorrega mais rápido.', expr: 'neutral' },
          { say: 'rosinha', text: 'Pedágio pra esquilo? Que absurdo! Tomo, vamos lá conversar com esse Imperador. Com o Carimbo.', expr: 'worried' },
          { set: 'x7_pedagio_pedido' },
          { quest: 'x7_pedagio', op: 'start' },
        ],
      }],
    }],
  }],

  x7_fenda_chegada: [
    { set: 'x7_fenda_chegou' },
    { say: 'rosinha', text: 'Uma fenda no meio da geleira! Lá embaixo só tem vento branco. Isso é serviço pra *Pipa*: troque no menu, na aba *Equipe*.', expr: 'worried' },
  ],
  x7_fenda_placa: [
    { say: 'rosinha', text: 'A placa diz: “*TRONO DO IMPERADOR — passagem só para quem escorrega com elegância.* Assinado: a Guarda Real.”', expr: 'neutral' },
    { say: 'rosinha', text: 'Embaixo, alguém riscou: “ou pra quem plana.” Gostei dessa pessoa.', expr: 'happy' },
  ],

  x7_imperador: [
    { music: null },
    { sfx: 'baque' }, { shake: 0.2 },
    { cam: [5, 0], time: 0.8 },
    { spawn: 'Imperador', rig: 'pinguim', at: [6, 1.2], clip: 'idle', face: -1 },
    { spawn: 'x7_g1', rig: 'pinguim', at: [8.4, 2.6], clip: 'idle', face: -1 },
    { say: 'Imperador', text: '^Quem ousa pisar na MINHA geleira sem escorregar? Ajoelhe-se! Ou melhor: deite de barriga, que é como se cumprimenta um Imperador.^', expr: 'neutral' },
    { say: 'rosinha', text: 'Foi você que tomou a mochila do Seu Castanho? Pedágio de gelo não existe!', expr: 'worried' },
    { say: 'Imperador', text: '^Agora existe. Eu inventei hoje de manhã. GUARDA! Formação de tobogã!^', expr: 'neutral' },
    { say: 'prisma', text: 'Ele é grandão e tem *Defesa 2*, mas é pinguim de dobradura: um *Carimbo* bem dado deixa ele de barriga pra cima. E cuidado: ele chama a guarda!', expr: 'worried' },
    { remove: 'Imperador' }, { remove: 'x7_g1' },
    { battle: ['x7_imperador', 'x7_pinguim_guarda'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'x7_imperador_vencido' },
    { spawn: 'Imperador', rig: 'pinguim', at: [6, 1.2], clip: 'idle', face: -1 },
    { expr: 'Imperador', e: 'hurt' },
    { say: 'Imperador', text: '…está bem, está bem. Eu só queria que alguém me achasse importante. O meu reflexo no gelo vivia dizendo que eu era o pinguim mais majestoso do mundo.', expr: 'hurt' },
    { say: 'rosinha', text: 'Reflexo de espelho fala cada coisa… Devolve a mochila do Seu Castanho e a gente esquece o pedágio.', expr: 'neutral' },
    { say: 'Imperador', text: 'A mochila está atrás do trono. E… tem um baú também. Era o tesouro da coroa. Leve. Coroa pesa.', expr: 'neutral' },
    { remove: 'Imperador' },
    { cam: null },
    { music: 'salao' },
  ],
  x7_bau_trono: [
    { say: 'prisma', text: 'Um *Retalho Raro* no tesouro do Imperador! E a mochila do Seu Castanho, amassadinha. Vamos devolver!', expr: 'happy' },
  ],

  // ------------------------------------------------------------------ Lago: a Valsa do Iéti
  x7_valsa: [{
    if: '!x7_valsa_conheceu',
    then: [
      { set: 'x7_valsa_conheceu' },
      { say: 'ieti_fim', text: 'Oi… pequeno. Desculpa a patada de antes. Agora eu treino patinação. Lago liso, céu liso, Iéti feliz.', expr: 'neutral' },
      { say: 'ieti_fim', text: 'Só que valsa… precisa de par. Ninguém quer dançar com Iéti. Dizem que eu piso no pé. Eu piso no pé.', expr: 'neutral' },
      { say: 'rosinha', text: 'Tomo, ele precisa de alguém que marque o *compasso*! Se você acertar o ritmo, ele não pisa em ninguém.', expr: 'happy' },
      ...VALSA(),
    ],
    else: VALSA(),
  }],

  // ------------------------------------------------------------------ Iglu do Vovô Iglu
  x7_iglu_chegada: [
    { set: 'x7_iglu_entrou' },
    { say: 'rosinha', text: 'Que quentinho! O Vovô Iglu disse que a porta fica sempre aberta, “pra sombra de quem passar poder se esquentar”.', expr: 'happy' },
    { say: 'prisma', text: 'Olha o espelho grandão da família… ele está *piscando*. Espelho não devia piscar.', expr: 'worried' },
  ],
  x7_espelho_familia: [
    { say: 'rosinha', text: 'O espelho da família Iglu. Desde que o Regente bagunçou a montanha, ele solta *reflexos fujões*: de bule, de cachecol, de ursinho… e eles se escondem pela casa.', expr: 'neutral' },
    { say: 'prisma', text: 'Reflexo solto não faz mal, mas também não volta sozinho. Um *Carimbo* em cada um e eles voltam pro vidro!', expr: 'happy' },
    {
      choice: ['“Carimbar os reflexos!”', '“Deixar pra depois.”'],
      branches: [
        replay(
          { minigame: 'alvo', title: 'Reflexos Fujões', time: 25, need: 9, sprite: 'scenery/objetos/alvo', spots: [[-5.6, 0.4], [-3, 2.8], [-0.6, 0.4], [1.8, 3.0], [4.4, 0.8], [5.4, 2.4], [-5.2, 3.4], [2.8, 1.4], [-2.2, 0.6]] },
          'x7_reflexos_ok',
          [
            { sfx: 'restaura' },
            { say: 'rosinha', text: 'Todos de volta no vidro! O espelho parou de piscar… e, olha, ele refletiu uma gaveta que a gente nem tinha visto. Tem *Chocolate Quente* lá dentro!', expr: 'happy' },
            { give: 'chocolate', n: 2 },
          ],
          'Mais uma fuga de reflexos, mais uma captura. O espelho agradece com umas Folhas.',
          'Escapuliram! Fique no *meio da sala* e corra para cada reflexo assim que ele aparecer.',
        ),
        [{ say: 'rosinha', text: 'Eles não vão a lugar nenhum. Literalmente: são reflexos.', expr: 'neutral' }],
      ],
    },
  ],
  x7_iglu_fotos: [
    { say: 'rosinha', text: 'Retratos da família: o Vovô Iglu jovem, de bigode preto, ao lado de uma ursa com chapéu de flores. E um filhotinho segurando um peixe de papel maior que ele.', expr: 'happy' },
    { say: 'rosinha', text: 'Em todos eles tem a sombra de cada um, desenhada com carinho a lápis. Aqui, sombra é coisa de família.', expr: 'neutral' },
  ],
  x7_iglu_treno: [
    { say: 'rosinha', text: 'Um trenó de papelão com o nome “*Relâmpago*” pintado. Tem marcas de dente no assento. Acho que o Relâmpago já perdeu uma corrida pra um pinguim.', expr: 'happy' },
  ],

  // ------------------------------------------------------------------ Oficina de Lapidação
  x7_lap_chegada: [
    { set: 'x7_lap_entrou' },
    { say: 'rosinha', text: 'A oficina da Dona Quartzo! Ela disse que a gente pode olhar à vontade. “Só não lambam as pedras”, ela disse. Por que alguém lamberia as pedras?', expr: 'happy' },
    { say: 'prisma', text: 'Tem dois pedestais aqui dentro! Eu giro a oficina inteirinha, com bancada e tudo. Prometo não derrubar nada. Quase nada.', expr: 'happy' },
  ],
  x7_lap_bancada: [
    { say: 'rosinha', text: 'A bancada de lapidar: lixas, pinças, uma lupa enorme e uma pedra pela metade, metade bruta, metade espelho.', expr: 'neutral' },
    { say: 'rosinha', text: 'Do lado, uma caixinha com um fragmento colorido brilhando lá no fundo, atrás das cercas. Parece um *Fragmento de Aurora*!', expr: 'happy' },
  ],
  x7_lap_roda: [
    { say: 'rosinha', text: 'Um bilhete preso na roda de polir, na letra da Dona Quartzo:', expr: 'neutral' },
    { say: 'rosinha', text: '“O cofre tem duas cercas. A primeira obedece ao *primeiro prisma*. A segunda é ciumenta: ela fica de pé sempre que os dois prismas *discordam*.”', expr: 'neutral' },
    { say: 'prisma', text: 'Discordar é quando um está girado e o outro não. Então… gira um, passa, e gira o outro pra eles *concordarem* de novo!', expr: 'happy' },
  ],
  x7_lap_cofre: [
    { set: 'x7_lap_cofre_ok' },
    { say: 'rosinha', text: 'Um *Fragmento de Aurora*! A Dona Quartzo deve ter achado no chão e guardado no cofre pra polir. Ainda está quente de céu.', expr: 'happy' },
  ],
};

/** The Iéti's waltz: a rhythm game on the frozen lake. */
function VALSA(): Step[] {
  return [
    { say: 'ieti_fim', text: 'Valsa do Iéti? Um, dois, três… *um*, dois, três…', expr: 'neutral' },
    {
      choice: ['“Vamos dançar!”', '“Hoje não.”'],
      branches: [
        replay(
          { minigame: 'ritmo', title: 'Valsa do Iéti', notes: 16, bpm: 88, need: 12, seed: 7 },
          'x7_valsa_ok',
          [
            { say: 'ieti_fim', text: 'Ninguém… pisou… em ninguém! Iéti dançou! Toma, pequeno. Calor de abraço de Iéti. Dura pra sempre.', expr: 'neutral' },
            { gain: 'vigorMax', n: 2 },
          ],
          'Mais uma valsa sem pisão! O Iéti achou umas Folhas no gelo pra você.',
          'Ai, o pé! Aperte *quando a bolinha cruza o círculo*. Valsa é um, dois, três: sem pressa.',
        ),
        [{ say: 'ieti_fim', text: 'Tudo bem. Iéti treina sozinho. Com a sombra. A sombra também pisa no pé.', expr: 'neutral' }],
      ],
    },
  ];
}

export const PACK: ExtraPack = {
  rooms,

  patch(r) {
    // Sopé: a trilha de neve pelo fundo leva à Geleira das Facetas
    r.sope.walk.push({ x0: -8.4, x1: -6.6, z0: -2.6, z1: -1 });
    r.sope.exits.push({ x0: -8.4, x1: -6.6, z0: -3.2, z1: -2.6, to: 'x7_geleira', spawn: [-11.3, 2], face: 1 });
    r.sope.props.push({ sprite: 'scenery/vila/placa', x: -5.9, z: -1.5, s: 0.8, pop: 0.3 });
    r.sope.hints.unshift({ cond: '!x7_geleira_chegou', text: 'Uma trilha sobe pelo *fundo*, à esquerda, até uma geleira cheia de facetas.' });

    // Aldeia: os dois iglus agora têm porta
    r.aldeia_espelho.objects.push(
      { kind: 'door', id: 'x7_porta_iglu', x: -10.4, z: -1.2, w: 1.2, to: 'x7_casa_iglu', spawn: [0, 3.4] },
      { kind: 'door', id: 'x7_porta_lapidacao', x: 9.4, z: -1.2, w: 1.2, to: 'x7_lapidacao', spawn: [0, 3.4] },
    );

    // Lago: o Iéti fica para treinar valsa, um grupo de guardas e um fragmento na margem
    r.lago.npcs.push({ id: 'ieti_fim', rig: 'ieti', x: 2.6, z: 0.2, talk: 'x7_valsa', face: -1, cond: 'ieti_vencido' });
    r.lago.enemies.push({ id: 'x7_lago_guarda', party: ['pinguim', 'x7_pinguim_guarda', 'floco'], x: -7, z: 2.6, patrol: [[-9.6, 1.4], [-5, 3.6]], cond: 'ieti_vencido' });
    r.lago.objects.push({ kind: 'pickup', id: 'x7_aurora_lago', x: 11.6, z: 3.9, item: 'x7_aurora', sprite: AURORA });

    // Caverna: um fragmento atrás da cerca de gelo
    r.caverna.objects.push({ kind: 'pickup', id: 'x7_aurora_caverna', x: 6.2, z: 3.9, item: 'x7_aurora', sprite: AURORA });

    // Salão: depois do Espelho Falante, os cacos voltam a rondar
    r.salao_2.enemies.push({ id: 'x7_salao_cacos', party: ['caco', 'x7_lasca', 'estalactite'], x: 8, z: 2.4, patrol: [[6.6, 1.2], [10.4, 3.6]], cond: 'espelho_vencido' });
  },

  scripts,

  quests: {
    x7_aurora: { id: 'x7_aurora', talk: true, title: 'Fragmentos de Aurora', giver: 'jabuti', chapter: 7, desc: 'O Regente estilhaçou a *Aurora de Papel* que o Mago Jabuti subiu para ver. Ache os *5 Fragmentos de Aurora*: no alto da Geleira das Facetas, além da Fenda, no fundo da Caverna de Cristal, na margem do Lago Espelhado e na oficina da Dona Quartzo.', need: 'item:x7_aurora>=5', reward: { folhas: 70, items: { chocolate: 2 } } },
    x7_pedagio: { id: 'x7_pedagio', talk: true, title: 'Pedágio de Gelo', giver: 'castanho', chapter: 7, desc: 'A Guarda Real do *Imperador Dobradura* tomou a mochila do Seu Castanho como “pedágio”. O trono fica depois da *Fenda do Vento Branco*, no fim da Geleira.', need: 'x7_imperador_vencido', reward: { folhas: 60, items: { bola_neve: 2 } } },
  },

  keyItems: {
    x7_aurora: { name: 'Fragmento de Aurora', desc: 'Um caco de céu colorido, morno e dobrável. O Mago Jabuti quer cinco para remendar a Aurora de Papel.', icon: 'atlas' },
  },

  enemies: {
    x7_pinguim_guarda: {
      id: 'x7_pinguim_guarda', name: 'Pinguim da Guarda Real', rig: 'pinguim', hp: 14, atk: 3, def: 2, flippable: true, tier: 8, scale: 1.1,
      marcos: 20, folhas: 12, drops: [['cha_mate', 0.2]],
      attacks: [{ id: 'rolar', name: 'Tobogã em Formação', kind: 'rolar', dmg: 4, weight: 2 }, { id: 'bote', name: 'Bicada Oficial', kind: 'bote', dmg: 3, weight: 1 }],
      card: 'Soldado de dobradura do Imperador Dobradura. Usa um chapeuzinho de papel-alumínio e cobra pedágio de quem não escorrega direito.',
      examine: '*Defesa 2*, mas é dobradura: o *Carimbo* deixa ele de barriga pra cima, sem defesa nenhuma.',
    },
    x7_lasca: {
      id: 'x7_lasca', name: 'Lasca Prismática', rig: 'caco', hp: 11, atk: 3, def: 0, flying: true, tier: 8, scale: 0.85,
      marcos: 19, folhas: 10, drops: [['bolinha', 0.3]],
      attacks: [{ id: 'clarao', name: 'Arco-Íris Ofuscante', kind: 'clarao', dmg: 2, weight: 1 }, { id: 'leque', name: 'Farpas Coloridas', kind: 'leque', dmg: 1, hits: 2, weight: 1 }],
      card: 'Um caquinho da Aurora de Papel que caiu do céu e ficou mal-humorado. Brilha em sete cores e ofusca em todas.',
      examine: 'Voa e *ofusca*: depois do clarão a defesa fica mais curta. Pena derruba, Carimbo termina.',
    },
    x7_imperador: {
      id: 'x7_imperador', name: 'Imperador Dobradura', rig: 'pinguim', hp: 40, atk: 4, def: 2, flippable: true, tier: 8, miniboss: true, scale: 2.0, minion: 'x7_pinguim_guarda',
      marcos: 90, folhas: 60, drops: [['chocolate', 1]],
      attacks: [
        { id: 'rolar', name: 'Tobogã Imperial', kind: 'rolar', dmg: 5, weight: 2 },
        { id: 'pisao', name: 'Barrigada Real', kind: 'pisao', dmg: 3, weight: 1 },
        { id: 'invocar', name: 'Chamar a Guarda', kind: 'invocar', dmg: 0, weight: 1 },
        { id: 'inflar', name: 'Ajeitar a Gravata', kind: 'inflar', dmg: 0, weight: 1 },
      ],
      card: 'Pinguim de dobradura que se coroou sozinho num trono de gelo. Cobra pedágio, distribui títulos e escorrega de barriga com toda a pompa.',
      examine: '*Defesa 2* e muito peso. Mas é dobradura: um *Carimbo* deixa Sua Majestade de barriga pra cima, sem defesa. A *Barrigada* acerta o grupo todo. E ele chama a guarda!',
    },
  },

  hunts: [{ id: 'x7_c_guarda', title: 'Guarda Real da Geleira', chapter: 7, targets: ['x7_pinguim_guarda', 'x7_lasca'], count: 8, where: 'Geleira das Facetas, Fenda do Vento Branco, Lago e Salão', marcos: 15 + 7 * 3, folhas: 12 + 7 * 6 }],

  models: ['x7_luneta', 'x7_trono', 'x7_iglu_casa', 'x7_lapidacao'],
};
