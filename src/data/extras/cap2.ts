/**
 * Extras — Capítulo 2: Deserto dos Relógios.
 *  - Cânion das Engrenagens (front exit of the Dunas, needs Fennec): sandstone ledges, quicksand, a hidden glyph,
 *    Arenita the explorer (the hourglass collect minigame "Areia Escorrendo" and the Despertador quest).
 *  - Relojoaria do Seu Pêndulo (tent-workshop in the canyon): the cuckoo "alvo" minigame, a clock plate puzzle
 *    and the collect quest "Ponteiros Perdidos" (5 golden clock hands around the desert, two read by Fennec).
 *  - Poço da Ampulheta (top ledge of the canyon): miniboss Escaravelho-Despertador.
 *  - Hunt "Areia nas Dobradiças", a new sand beetle and extra groups in the Dunas and the Acampamento.
 */
import type { ExtraPack } from './types';
import type { RoomDef, Rect, PropDef } from '../rooms';
import type { Step } from '../script';

const D = 'scenery/deserto/';
const MAIN: Rect = { x0: -12.4, x1: 12.4, z0: -1.1, z1: 4.4 };
const FLOOR: Rect = { x0: -7.4, x1: 7.4, z0: -1.1, z1: 4.4 };
const sky = { id: `${D}ceu_deserto`, z: -9, w: 46, y: -2.4 };
const hidden = { id: 'scenery/castelo/fundo_salao', z: -8, w: 44, y: -0.4 };
const PONTEIRO = 'scenery/objetos/x2_ponteiro';
const PENDULO = 'Seu Pêndulo';
const ARENITA = 'Arenita';

/** Quicksand strip across the floor at `x` (same look as the chapter's): slabs appear once the glyph `done` is read. */
const quicksand = (x: number, done: string): PropDef[] => [
  ...[4.4, 2.4, 0.4].map((z, i) => ({ sprite: `${D}areia_movedica`, x, z, s: 0.8, lie: true, pop: 0.1 + i * 0.05, block: [2.4, 2.1], blockIf: `!${done}` } as PropDef)),
  ...[4.4, 2.4, 0.4].map((z, i) => ({ sprite: `${D}laje`, id: `${done}_laje${i}`, x, y: 0.02, z, s: 0.8, lie: true, parts: ['main'], partIf: { main: done }, pop: 0.15 } as PropDef)),
  { sprite: `${D}duna`, x, z: -1.4, s: 0.5, block: [3.2, 5.8], blockIf: `!${done}`, pop: 0.2 },
];

/** Replayable minigame wrapper: first win runs `first` (guarded by `flag`), later wins run `again`, a loss runs `lose`. */
const replay = (game: Step, flag: string, first: Step[], again: Step[], lose: Step[]): Step[] => [
  game,
  { if: 'mg_ok', then: [{ if: `!${flag}`, then: [{ set: flag }, ...first], else: again }], else: lose },
];

const rooms: Record<string, RoomDef> = {
  x2_canion: {
    id: 'x2_canion', name: 'Cânion das Engrenagens', region: 'deserto', music: 'deserto', stage: 'deserto',
    ground: `${D}chao_dunas`, backdrop: sky, platformMat: 'rocha',
    walk: [MAIN, { x0: 4.0, x1: 12.4, z0: -3.2, z1: -1.1 }, { x0: -5.8, x1: -3.2, z0: -2.6, z1: -1 }],
    platforms: [
      { x0: 4.0, x1: 6.6, z0: -3.2, z1: -1.1, h: 0.9 },
      { x0: 6.6, x1: 9.2, z0: -3.2, z1: -1.1, h: 1.8 },
      { x0: 9.2, x1: 12.4, z0: -3.2, z1: -1.1, h: 2.7 },
    ],
    props: [
      { sprite: `${D}tenda`, x: -10.6, z: -3.0, s: 0.8, block: [3.4, 1.1], pop: 0.05 },
      { sprite: `${D}coluna`, x: -6.6, z: -2.4, s: 0.9, block: [0.9, 0.5], pop: 0.1 },
      { sprite: `${D}coluna`, x: -2.4, z: -2.4, s: 0.9, block: [0.9, 0.5], pop: 0.1, flip: true },
      { sprite: `${D}duna`, x: 0.6, z: -3.6, s: 1.3, pop: 0.12 },
      { sprite: `${D}relogio_sol`, x: 1.8, z: -1.0, s: 0.8, parts: ['base', 'stuck', 'moving'], partIf: { stuck: '!cap2_fim', moving: 'cap2_fim' }, block: [1.4, 0.5], pop: 0.2 },
      { sprite: `${D}palmeira`, x: -12.8, z: 4.4, s: 0.9, sway: 'folha', pop: 0.25 },
      { sprite: `${D}coluna`, x: 12.9, z: 4.4, s: 0.7, pop: 0.3 },
      ...quicksand(-7.2, 'x2_glifo_canion'),
    ],
    npcs: [{ id: ARENITA, rig: 'castanho', x: -2.6, z: 0.2, talk: 'x2_arenita' }],
    enemies: [
      { id: 'x2_can_g1', party: ['cacto', 'x2_besouro_areia'], x: 1.6, z: 2.8, patrol: [[0.2, 2.2], [3.4, 3.8]] },
      { id: 'x2_can_g2', party: ['esqueleto_ladino', 'x2_besouro_areia'], x: 8.4, z: 2.4, patrol: [[6.8, 1.4], [10.8, 3.6]] },
    ],
    objects: [
      { kind: 'glyph', id: 'x2_glifo_c1', x: -5.0, z: 2.8, done: 'x2_glifo_canion', script: 'glifo_ponte' },
      { kind: 'glyph', id: 'x2_glifo_c2', x: 4.4, z: 3.8, done: 'x2_glifo_ponteiro_c', script: 'x2_glifo_ponteiro' },
      { kind: 'door', id: 'x2_relojoaria_porta', x: -10.6, z: -1.2, w: 1.2, to: 'x2_relojoaria', spawn: [0, 3.4] },
      { kind: 'chest', id: 'x2_bau_canion', x: 8.4, z: -2.7, y: 1.8, item: 'cha_mate', n: 2 },
      { kind: 'leaf', id: 'x2_can_f1', x: 11.6, z: -1.7, y: 2.7, n: 4 },
      { kind: 'leaf', id: 'x2_can_f2', x: 11.8, z: 4.0, n: 2 },
      { kind: 'ink', id: 'x2_can_n1', x: -11.6, z: 3.8, n: 2 },
      { kind: 'crate', id: 'x2_can_cx', x: -11.6, z: 1.0, leaves: 3 },
    ],
    exits: [
      { x0: -5.8, x1: -3.2, z0: -3.2, z1: -2.6, to: 'dunas', spawn: [-4.5, 3.4], face: 1 },
      { x0: 10, x1: 12.4, z0: -3.8, z1: -3.0, to: 'x2_poco', spawn: [-10.6, 2], face: 1 },
    ],
    onEnter: { script: 'x2_canion_chegada', cond: '!x2_canion_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!x2_glifo_canion', text: 'Areia movediça na frente da tenda. Tem uma *marca* na areia perto da entrada: *Fennec*!' },
      { cond: '!x2_despertador_vencido', text: 'Os ressaltos de pedra à direita sobem até o *Poço da Ampulheta*. *Pule* de um no outro.' },
      { text: 'A tenda à esquerda é a *Relojoaria do Seu Pêndulo*. A Arenita tem uma ampulheta e um desafio.' },
    ],
  },

  x2_poco: {
    id: 'x2_poco', name: 'Poço da Ampulheta', region: 'deserto', music: 'piramide', stage: 'deserto',
    ground: `${D}chao_piramide`, backdrop: sky,
    walk: [MAIN],
    props: [
      { sprite: `${D}coluna`, x: -8.6, z: -3.0, s: 1.2, pop: 0.05 },
      { sprite: `${D}coluna`, x: 8.6, z: -3.0, s: 1.2, pop: 0.05, flip: true },
      { sprite: `${D}duna`, x: 0, z: -4.0, s: 1.5, pop: 0.1 },
      { sprite: `${D}relogio_sol`, x: -3.4, z: -1.2, s: 0.9, parts: ['base', 'stuck', 'moving'], partIf: { stuck: '!x2_despertador_vencido', moving: 'x2_despertador_vencido' }, block: [1.5, 0.5], pop: 0.15 },
      { sprite: `${D}relogio_sol`, x: 3.4, z: -1.2, s: 0.9, parts: ['base', 'stuck', 'moving'], partIf: { stuck: '!x2_despertador_vencido', moving: 'x2_despertador_vencido' }, block: [1.5, 0.5], pop: 0.2 },
      { sprite: `${D}palmeira`, x: 12.6, z: -2.0, s: 0.9, sway: 'folha', pop: 0.25, flip: true },
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'x2_poco_chefe', area: { x0: -6, x1: 12.4, z0: -1.1, z1: 4.4 }, script: 'x2_despertador_chefe', cond: '!x2_despertador_vencido', once: true },
      { kind: 'chest', id: 'x2_bau_poco', x: 10.4, z: 2.6, item: 'retalho_raro', script: 'x2_bau_poco' },
      { kind: 'leaf', id: 'x2_poco_f1', x: 4.6, z: 3.8, n: 4 },
      { kind: 'ink', id: 'x2_poco_n1', x: -11, z: 3.8, n: 2 },
    ],
    exits: [{ x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'x2_canion', spawn: [11, -2.2], face: -1 }],
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!x2_despertador_vencido', text: 'Tique-taque, tique-taque… e um *TRRRIM* lá no fundo do poço. Salve antes, se der.' },
      { text: 'Os relógios de sol do poço voltaram a andar. Que silêncio gostoso.' },
    ],
  },

  x2_relojoaria: {
    id: 'x2_relojoaria', name: 'Relojoaria do Seu Pêndulo', region: 'deserto', music: 'deserto', stage: 'deserto',
    ground: 'scenery/casa/chao_madeira', backdrop: hidden,
    walk: [FLOOR],
    props: [{ sprite: '', model: 'x2_relojoaria', x: 0, z: 0, pop: 0.02 }],
    npcs: [{ id: PENDULO, rig: 'folio', x: 1.6, z: -0.5, talk: 'x2_pendulo', face: -1 }],
    enemies: [],
    objects: [
      { kind: 'inspect', id: 'x2_parede_cucos', x: -4.8, z: -1.0, r: 1.3, script: 'x2_cucos' },
      { kind: 'inspect', id: 'x2_bancada', x: -1.4, z: -1.0, r: 1.0, script: 'x2_bancada' },
      { kind: 'inspect', id: 'x2_agenda', x: 5.6, z: -1.0, r: 1.2, script: 'x2_agenda_cuco' },
      { kind: 'plate', id: 'x2_pl_n', x: 4.2, z: 1.2, arrow: 'n' },
      { kind: 'plate', id: 'x2_pl_s', x: 4.2, z: 4.0, arrow: 's' },
      { kind: 'plate', id: 'x2_pl_e', x: 6.4, z: 2.6, arrow: 'e' },
      { kind: 'plate', id: 'x2_pl_w', x: 2.0, z: 2.6, arrow: 'w' },
      { kind: 'chest', id: 'x2_bau_relojoaria', x: -6.4, z: 3.4, item: 'tinteiro', n: 2 },
      { kind: 'crate', id: 'x2_relojoaria_cx', x: -6.6, z: 1.2, leaves: 2 },
      { kind: 'leaf', id: 'x2_relojoaria_f1', x: -4.2, z: 3.9, n: 2 },
    ],
    exits: [{ x0: -1.4, x1: 1.4, z0: 4.5, z1: 6, to: 'x2_canion', spawn: [-10.6, -0.3], face: 1 }],
    onEnter: { script: 'x2_relojoaria_chegada', cond: '!x2_relojoaria_entrou' },
    puzzle: { order: ['x2_pl_w', 'x2_pl_n', 'x2_pl_e', 'x2_pl_s'], solved: 'x2_relojoaria_ok', script: 'x2_relojoaria_abre' },
    cam: [-1.2, 1.2],
    hints: [
      { cond: '!x2_relojoaria_ok', text: 'Quatro placas em forma de mostrador. A *agenda do cuco*, na parede da direita, diz a ordem das horas.' },
      { cond: 'x2_ponteiros_pedido && !x2_ponteiros_ok', text: 'Ponteiros: um nas *Dunas*, um no *Acampamento*, um no alto da *Pirâmide*… e dois enterrados, que só a *Fennec* lê (Ruínas e Cânion).' },
      { text: 'A parede de cucos à esquerda guarda um treino de *Carimbo*. Seu Pêndulo jura que é relaxante.' },
    ],
  },
};

const scripts: Record<string, Step[]> = {
  x2_placa_canion: [{ say: 'rosinha', text: 'Uma placa torta: “*Cânion das Engrenagens* — relojoaria, poço e sombra fresca. Cuidado com a areia que anda.”', expr: 'neutral' }],

  x2_canion_chegada: [
    { set: 'x2_canion_chegou' },
    { say: 'fennec', text: 'Um cânion de arenito… e as paredes têm *dentes*, como engrenagens. Isso aqui já foi a oficina de um relógio do tamanho do deserto.', expr: 'neutral' },
    { say: 'rosinha', text: 'Olha, Tomo: ressaltos de pedra subindo pela direita, uma tenda lá na esquerda… e uma moça com uma ampulheta enorme!', expr: 'happy' },
  ],

  x2_glifo_ponteiro: [
    { say: 'fennec', text: '"Aqui jaz o que aponta." Hm. Leio *dourado* debaixo da areia… cavando…', expr: 'neutral' },
    { sfx: 'item_raro' },
    { give: 'x2_ponteiro' },
    { say: 'rosinha', text: 'Um *Ponteiro Dourado*! Ponteiro de relógio de verdade. Alguém por aqui deve estar contando os minutos sem ele.', expr: 'happy' },
  ],

  // ---- Arenita: hourglass collect minigame + the alarm beetle quest
  x2_arenita: [{
    if: 'x2_despertador_vencido && !x2_despertador_premio',
    then: [
      { say: ARENITA, text: 'Silêncio no poço! Você calou o *Despertador*! Agora dá pra ouvir a areia escorrendo de novo. Que música!', expr: 'happy' },
      { set: 'x2_despertador_premio' }, { quest: 'x2_despertador', op: 'done' },
      { say: ARENITA, text: 'Fica com isso: é o kit de emergência de toda exploradora. E volta pra brincar com a ampulheta quando quiser.', expr: 'happy' },
    ],
    else: [
      {
        if: '!x2_arenita_conheceu',
        then: [
          { set: 'x2_arenita_conheceu' },
          { say: ARENITA, text: 'Opa! Gente nova no cânion! Arenita, exploradora de mapas que ninguém desenhou. Ainda.', expr: 'happy' },
          { say: ARENITA, text: 'Lá no alto dos ressaltos tem o *Poço da Ampulheta*. Um *escaravelho-despertador* gigante dorme lá dentro e toca o alarme a cada cinco minutos. TRRRIM!', expr: 'neutral' },
          { say: 'fennec', text: 'Por isso o cânion é cheio de besouros acordados. Leio rastro de sono interrompido pra todo lado.', expr: 'worried' },
          { say: ARENITA, text: 'Se alguém desligasse aquele alarme… eu agradeceria muito. Com prêmio, claro!', expr: 'happy' },
          { quest: 'x2_despertador', op: 'start' },
        ],
      },
      { say: ARENITA, text: 'Enquanto isso: topa o desafio da *Areia Escorrendo*? Eu viro a ampulheta, você pega as *8 fichas* espalhadas pelo cânion antes da areia acabar. Até lá em cima dos ressaltos!', expr: 'happy' },
      {
        choice: ['“Vira a ampulheta!”', '“Agora não.”'],
        branches: [
          replay(
            { minigame: 'coleta', title: 'Areia Escorrendo', time: 18, spots: [[-1.4, 3.8], [0.8, 0.2], [3.2, 2.0], [5.8, 4.0], [5.2, -2.2, 0.9], [7.8, -1.6, 1.8], [10.8, -2.4, 2.7], [11.8, 0.6]] },
            'x2_areia_ok',
            [
              { say: ARENITA, text: 'Antes do último grão! Você é mais rápido que vento de duna. Prêmio de estreia: dois *Chás-Mate* e um segredo de exploradora.', expr: 'happy' },
              { give: 'cha_mate', n: 2 },
              { gain: 'tintaMax', n: 1 },
              { toast: '+1 de Tinta máxima' },
              { say: ARENITA, text: 'O segredo: correr gasta menos tinta do que se preocupar. Toma, mais um pouquinho de fôlego pra Pena.', expr: 'neutral' },
            ],
            [{ say: ARENITA, text: 'De novo dentro do tempo! Toma umas Folhas pelo espetáculo.', expr: 'happy' }, { gain: 'folhas', n: 8 }],
            [{ say: ARENITA, text: 'A areia acabou! Dica: *segure correr* e pegue as fichas do chão primeiro; os ressaltos ficam pro fim, subindo de um em um.', expr: 'neutral' }],
          ),
          [{ say: ARENITA, text: 'A ampulheta fica aqui, esperando. Ela é ótima nisso.', expr: 'neutral' }],
        ],
      },
    ],
  }],

  x2_despertador_chefe: [
    { music: null },
    { sfx: 'baque' }, { shake: 0.25 },
    { spawn: 'x2_desp', rig: 'escaravelho', at: [4, 1.0], clip: 'idle', face: -1 },
    { say: 'rosinha', text: 'TRRRRIIIIM! Que barulho! É um escaravelho do tamanho de uma carroça, com um despertador no casco!', expr: 'worried' },
    { say: 'fennec', text: 'O *Escaravelho-Despertador*. Leio as marcas: quando ele *dá corda*, o próximo golpe vem dobrado. E o alarme chama besouros.', expr: 'worried' },
    { say: 'rosinha', text: 'Casco duro: *Defesa 2*. Mas besouro é besouro: um *Carimbo* bem dado vira ele de barriga pra cima!', expr: 'neutral' },
    { remove: 'x2_desp' },
    { battle: ['x2_despertador'], boss: true, music: 'minichefe' },
    { set: 'x2_despertador_vencido' },
    { music: 'piramide' },
    { sfx: 'restaura' },
    { say: 'rosinha', text: 'Desligou! Ele rolou pra dentro da areia e dormiu de vez. Ouve isso? Os relógios de sol do poço voltaram a andar.', expr: 'happy' },
    { say: 'fennec', text: 'E tem um baú no fundo do poço. A Arenita vai querer saber disso também.', expr: 'happy' },
  ],
  x2_bau_poco: [{ say: 'fennec', text: 'Um *Retalho Raro*, guardado debaixo do alarme. Na Oficina, vira força pra um de nós.', expr: 'happy' }],

  // ---- Seu Pêndulo's workshop
  x2_relojoaria_chegada: [
    { set: 'x2_relojoaria_entrou' },
    { say: 'rosinha', text: 'Tique, taque, tique, taque… é uma relojoaria dentro da tenda! Cada parede tem uns trinta relógios, e nenhum concorda com o vizinho.', expr: 'happy' },
  ],

  x2_pendulo: [{
    if: 'x2_ponteiros_ok',
    then: [{ say: PENDULO, text: 'Todos os relógios apontando, menino. Até os que mentem, mentem na hora certa. Volte sempre para o treino dos cucos!', expr: 'happy' }],
    else: [{
      if: 'item:x2_ponteiro>=5',
      then: [
        { say: PENDULO, text: 'Um, dois, três, quatro… CINCO! Meus Ponteiros Dourados! Tique… taque! Olha só: o relógio-mestre da tenda voltou a andar.', expr: 'happy' },
        { take: 'x2_ponteiro', n: 5 }, { set: 'x2_ponteiros_ok' },
        { sfx: 'restaura' }, { vfx: 'dourados', at: [0, 2.6, -2.6], scale: 1.6 },
        { quest: 'x2_ponteiros', op: 'done' },
        { gain: 'vigorMax', n: 2 },
        { toast: '+2 de Vigor máximo' },
        { say: PENDULO, text: 'E um relógio andando dá corda em quem está por perto. Sente o coração batendo mais firme? Tique-taque, menino. Tique-taque.', expr: 'happy' },
      ],
      else: [{
        if: '!x2_ponteiros_pedido',
        then: [
          { say: PENDULO, text: 'Hu-hu! Cliente! Ou visita? Tanto faz: Seu Pêndulo, relojoeiro. Conserto qualquer hora, menos meio-dia, que essa ninguém tira do lugar.', expr: 'happy' },
          { say: PENDULO, text: 'Quando o tempo parou, o susto foi tanto que o *relógio-mestre* da tenda cuspiu os *cinco Ponteiros Dourados* pra longe.', expr: 'neutral' },
          { say: PENDULO, text: 'Um caiu nas *Dunas*, outro no *Acampamento*, outro subiu na *Pirâmide*… e dois a areia engoliu: nas *Ruínas* e aqui no *Cânion*.', expr: 'neutral' },
          { say: 'fennec', text: 'Areia que engole, eu leio. Ponteiro enterrado deixa marca. Deixa comigo.', expr: 'happy' },
          { quest: 'x2_ponteiros', op: 'start' }, { set: 'x2_ponteiros_pedido' },
        ],
        else: [
          { say: PENDULO, text: 'Ponteiros, ponteiros… Dunas, Acampamento, alto da Pirâmide, e os dois enterrados: Ruínas e Cânion. Sem pressa! Quer dizer… com um pouco de pressa.', expr: 'neutral' },
        ],
      }],
    }],
  }],

  x2_cucos: [
    { say: 'rosinha', text: 'Uma parede inteira de relógios-cuco! Tem um bilhete: “*Treino dos Cucos Fujões*. Quando o cuco pular pra fora, carimbe antes que ele volte. 10 cucos e você é um relojoeiro honorário.”', expr: 'happy' },
    {
      choice: ['“Dar corda nos cucos.”', '“Agora não.”'],
      branches: [
        replay(
          { minigame: 'alvo', title: 'Cucos Fujões', time: 22, need: 10, spots: [[-5.4, 0.2], [-3.2, 1.6], [-1.0, 0.4], [0.6, 2.2], [-4.6, 3.6], [-2.0, 3.8], [-6.2, 2.2]] },
          'x2_cucos_ok',
          [
            { say: PENDULO, text: 'Dez cucos de volta pra casinha! Relojoeiro honorário, sim senhor. Tome: tinta de ponteiro, da boa.', expr: 'happy' },
            { give: 'tinta_dupla' }, { gain: 'folhas', n: 15 },
          ],
          [{ say: PENDULO, text: 'Cucos domados de novo! Umas Folhas pelo trabalho.', expr: 'happy' }, { gain: 'folhas', n: 6 }],
          [{ say: 'rosinha', text: 'Os cucos fugiram! Fica *no meio da sala*: assim nenhum cuco fica longe demais. Carimba *de frente* pra ele.', expr: 'worried' }],
        ),
        [{ say: 'rosinha', text: 'Os cucos agradecem o descanso.', expr: 'neutral' }],
      ],
    },
  ],

  x2_bancada: [{ say: 'rosinha', text: 'A bancada do relojoeiro: lupas, pinças, molinhas… e um sanduíche pela metade. Ele parou de comer quando o tempo parou, coitado.', expr: 'neutral' }],

  x2_agenda_cuco: [
    { say: 'rosinha', text: 'A agenda do cuco-mestre, presa na parede:', expr: 'neutral' },
    { say: 'rosinha', text: '“Acordo às *nove*. Almoço ao *meio-dia*. Cochilo às *três*. Janto às *seis*.” Embaixo, desenhado a lápis: um mostrador com o *meio-dia lá em cima*.', expr: 'neutral' },
    { say: 'rosinha', text: 'Num mostrador, o meio-dia fica no *Norte*, o três no *Leste*, o seis no *Sul*, o nove no *Oeste*… As placas do chão devem seguir o dia do cuco!', expr: 'happy' },
  ],

  x2_relojoaria_abre: [
    { sfx: 'portao' }, { shake: 0.1 },
    { vfx: 'dourados', at: [4.2, 1.2, 2.6], scale: 1.5 },
    { say: 'rosinha', text: 'Nove, meio-dia, três, seis! Todos os cucos cantaram juntos… e uma gavetinha secreta abriu no assoalho!', expr: 'happy' },
    { give: 'cha_mate' },
    { gain: 'folhas', n: 25 },
  ],
};

export const PACK: ExtraPack = {
  rooms,
  scripts,
  models: ['x2_relojoaria'],
  keyItems: {
    x2_ponteiro: { name: 'Ponteiro Dourado', desc: 'Um ponteiro de latão dourado, do relógio-mestre do Seu Pêndulo. Ainda aponta pra algum lugar, teimoso.', icon: 'bussola' },
  },
  quests: {
    x2_ponteiros: { id: 'x2_ponteiros', talk: true, title: 'Ponteiros Perdidos', giver: PENDULO, chapter: 2, desc: 'O relógio-mestre do *Seu Pêndulo* cuspiu *5 Ponteiros Dourados* pelo deserto: nas Dunas, no Acampamento, no alto da Pirâmide e dois enterrados (Ruínas e Cânion), que só a *Fennec* lê.', need: 'item:x2_ponteiro>=5', reward: { folhas: 60, items: { tinta_dupla: 1 } } },
    x2_despertador: { id: 'x2_despertador', talk: true, title: 'O Despertador do Cânion', giver: ARENITA, chapter: 2, desc: 'Um *Escaravelho-Despertador* gigante toca o alarme no *Poço da Ampulheta*, no alto dos ressaltos do Cânion das Engrenagens. Desligue ele de vez.', need: 'x2_despertador_vencido', reward: { folhas: 40, items: { bolo_fuba: 2 } } },
  },
  enemies: {
    x2_besouro_areia: {
      id: 'x2_besouro_areia', name: 'Besouro-Areião', rig: 'escaravelho', hp: 7, atk: 2, def: 1, flippable: true, tier: 3,
      marcos: 10, folhas: 6, drops: [['cha_mate', 0.12]],
      attacks: [{ id: 'po', name: 'Jato de Areia', kind: 'po', dmg: 2, weight: 1 }, { id: 'rolar', name: 'Cambalhota de Duna', kind: 'rolar', dmg: 2, weight: 1 }],
      card: 'Primo do Escaravelho-Relógio que trocou o mostrador por uma pá. Cava, rola e cospe areia em quem passa.',
      examine: '*Defesa 1*, e o *Jato de Areia* pega o grupo todo. Um *Carimbo* vira ele de pernas pro ar.',
    },
    x2_despertador: {
      id: 'x2_despertador', name: 'Escaravelho-Despertador', rig: 'escaravelho', hp: 22, atk: 3, def: 2, flippable: true, tier: 3, miniboss: true, scale: 1.8, minion: 'x2_besouro_areia',
      marcos: 40, folhas: 32, drops: [['tinta_dupla', 1]],
      attacks: [
        { id: 'rolar', name: 'Rolo Compressor', kind: 'rolar', dmg: 3, weight: 2 },
        { id: 'adiantar', name: 'Dar Corda', kind: 'adiantar', dmg: 0, weight: 1 },
        { id: 'invocar', name: 'Alarme Geral', kind: 'invocar', dmg: 0, weight: 1 },
      ],
      card: 'Escaravelho gigante com um despertador de latão no casco. Dormia no Poço da Ampulheta; desde que o tempo parou, toca o alarme sem parar.',
      examine: '*Defesa 2!* Um *Carimbo* vira ele de barriga pra cima. Quando ele *dá corda*, o próximo golpe dobra: defesa no instante!',
    },
  },
  hunts: [{ id: 'x2_c_canion', title: 'Areia nas Dobradiças', chapter: 2, targets: ['x2_besouro_areia', 'esqueleto_ladino'], count: 6, where: 'Cânion das Engrenagens, Dunas e Acampamento', marcos: 21, folhas: 24 }],
  patch(r) {
    // the canyon opens from the front of the Dunas (needs Fennec, like the rest of the desert)
    r.dunas.exits.push({ x0: -6, x1: -3, z0: 4.4, z1: 6, to: 'x2_canion', spawn: [-4.5, -0.6], face: 1, cond: 'fennec', locked: 'dunas_sozinho' });
    r.dunas.props.push({ sprite: 'scenery/vila/placa', x: -6.8, z: 4.1, s: 0.9, pop: 0.3 });
    r.dunas.objects.push(
      { kind: 'inspect', id: 'x2_placa_canion', x: -6.8, z: 3.6, r: 1.1, script: 'x2_placa_canion' },
      { kind: 'pickup', id: 'x2_ponteiro_dunas', x: -11.2, z: 0.8, item: 'x2_ponteiro', sprite: PONTEIRO, cond: 'x2_ponteiros_pedido' },
    );
    r.dunas.enemies.push({ id: 'x2_dunas_grupo', party: ['cacto', 'ampulheta'], x: -1.4, z: 2.4, patrol: [[-3.2, 1.6], [0.6, 3.4]], cond: 'fennec' });
    r.dunas.hints.unshift({ cond: 'fennec && !x2_canion_chegou', text: 'Uma trilha desce *pela frente*, à esquerda: o *Cânion das Engrenagens*.' });
    // golden clock hands for the Ponteiros quest
    r.ruinas.objects.push({ kind: 'glyph', id: 'x2_glifo_r2', x: -11, z: 1.2, done: 'x2_glifo_ponteiro_r', script: 'x2_glifo_ponteiro' });
    r.acampamento.objects.push({ kind: 'pickup', id: 'x2_ponteiro_acamp', x: 11.6, z: 0.4, item: 'x2_ponteiro', sprite: PONTEIRO, cond: 'x2_ponteiros_pedido' });
    r.acampamento.enemies.push({ id: 'x2_acamp_grupo', party: ['escaravelho', 'x2_besouro_areia'], x: 8.2, z: 1.4, patrol: [[6.4, 1.0], [10.6, 2.0]] });
    r.piramide_1.objects.push({ kind: 'pickup', id: 'x2_ponteiro_pir', x: 8.4, z: -2.4, y: 1.3, item: 'x2_ponteiro', sprite: PONTEIRO, cond: 'x2_ponteiros_pedido' });
  },
};
