/**
 * Extras — Capítulo 0: Vila do Compasso e Prólogo.
 *  - Ladeira do Moinho → Alto do Moinho → Eira do Moinho: an optional hill climb left of the Cais (after the prologue),
 *    with Seu Fubá's windmill (enterable), a miniboss (Clipão Engrenado) and two quests: As Pás do Moinho (5 sails
 *    around the Vila) and O Moinho Emperrado.
 *  - Minigames: Grãos ao Vento (collect, Alto do Moinho), Cantiga da Mó (rhythm, inside the windmill; a faster verse
 *    after Cap. 4) and the Barraca do Carimbo in the castle yard (targets), whose rounds get harder as chapters end.
 */
import type { ExtraPack } from './types';
import type { RoomDef, Rect, PropDef } from '../rooms';
import type { Step } from '../script';

const V = 'scenery/vila/';
const MAIN: Rect = { x0: -12.4, x1: 12.4, z0: -1.1, z1: 4.4 };
const FLOOR: Rect = { x0: -7.4, x1: 7.4, z0: -1.1, z1: 4.4 };
const sky = { id: V + 'ceu', z: -9, w: 46, y: -1.2 };
const hidden = { id: 'scenery/castelo/fundo_salao', z: -8, w: 44, y: -0.4 };
const FUBA = 'Seu Fubá', QUERMESSE = 'Tia Quermesse', CLIPAO = 'Clipão Engrenado';
const PA = 'scenery/objetos/x0_pa_moinho';

const tree = (x: number, z: number, s = 1.2, flip = false): PropDef => ({ sprite: V + 'arvore', x, z, s, sway: 'folha', pop: 0.2, flip });
const pine = (x: number, z: number, s = 1.1): PropDef => ({ sprite: V + 'pinheiro', x, z, s, sway: 'folha', pop: 0.25 });
const pa = (id: string, x: number, z: number, y?: number) => ({ kind: 'pickup' as const, id, x, z, ...(y ? { y } : {}), item: 'pa_moinho', sprite: PA, cond: 'x0_pas_pedido' });

// ------------------------------------------------------------------ Barraca do Carimbo: rounds unlock as the chapters end
interface Round { name: string; label: string; intro: string; cond: string; time: number; need: number; spots: [number, number][]; first: Step[]; again: number }
const S_NEAR: [number, number][] = [[-9, 2.2], [-6.2, 1.0], [-6.6, 3.6], [-3.2, 2.4], [-1, 0.6], [1, 3.0], [3.4, 1.4], [-4.6, 0.2]];
const S_WIDE: [number, number][] = [...S_NEAR, [5.8, 2.8], [7.6, 0.4], [7.2, 3.8], [-11, 0.6], [10.6, 3.0], [0.2, 2.0]];
const ROUNDS: Round[] = [
  { name: 'Rodada da Vila', label: '“Rodada da Vila.”', intro: '*Rodada da Vila*! Carimbe *8 alvos* em 30 segundos. Eles saem do chão e somem rapidinho. Valendo!', cond: 'prologo_fim', time: 30, need: 8, spots: S_NEAR, again: 5, first: [{ give: 'bolinha', n: 3 }, { gain: 'folhas', n: 15 }] },
  { name: 'Rodada do Deserto', label: '“Rodada do Deserto.”', intro: '*Rodada do Deserto*! Agora são *11 alvos* em 30 segundos, e o pátio inteiro vale. Valendo!', cond: 'cap2_fim', time: 30, need: 11, spots: S_WIDE.slice(0, 11), again: 8, first: [{ give: 'tinta_dupla', n: 1 }, { gain: 'folhas', n: 20 }] },
  { name: 'Rodada do Teatro', label: '“Rodada do Teatro.”', intro: '*Rodada do Teatro*! *13 alvos* em 28 segundos. Os alvos não esperam aplauso. Valendo!', cond: 'cap4_fim', time: 28, need: 13, spots: S_WIDE.slice(0, 13), again: 10, first: [{ give: 'retalho_raro', n: 1 }] },
  { name: 'Rodada da Ferrovia', label: '“Rodada da Ferrovia.”', intro: '*Rodada da Ferrovia*! *14 alvos* em 26 segundos, rápido feito trem noturno. Valendo!', cond: 'cap6_fim', time: 26, need: 14, spots: S_WIDE, again: 12, first: [{ gain: 'tintaMax', n: 2 }, { toast: '+2 de Tinta máxima' }] },
  { name: 'Rodada do Mestre', label: '“Rodada do Mestre.”', intro: '*Rodada do Mestre*! *15 alvos* em 24 segundos. Ninguém nunca ganhou. Ninguém nunca tentou, aliás. Valendo!', cond: 'cap8_fim', time: 24, need: 15, spots: S_WIDE, again: 15, first: [{ give: 'cha_odila', n: 1 }, { gain: 'folhas', n: 50 }] },
];
function playRound(i: number): Step[] {
  const r = ROUNDS[i], won = 'x0_barraca_' + String(i + 1);
  return [
    { say: QUERMESSE, text: r.intro, expr: 'happy' },
    { minigame: 'alvo', title: r.name, time: r.time, need: r.need, spots: r.spots },
    {
      if: 'mg_ok',
      then: [{
        if: '!' + won,
        then: [{ set: won }, { say: QUERMESSE, text: 'Na mosca! Toca o sino, gente! Prêmio da casa pro cartógrafo!', expr: 'happy' }, { sfx: 'item_raro' }, ...r.first],
        else: [{ say: QUERMESSE, text: 'De novo?! Esse Carimbo é encantado. Toma umas Folhas, que prêmio grande só tem um.', expr: 'happy' }, { gain: 'folhas', n: r.again }],
      }],
      else: [{ say: QUERMESSE, text: 'Ahhh, quase! Dica da tia: fique *no meio* do pátio e corra pro alvo mais perto. Carimbe *de frente* pra ele.', expr: 'neutral' }],
    },
  ];
}
/** The booth menu: one entry per round unlocked so far (the last k rounds open when the k-th condition holds). */
function boothMenu(k: number): Step[] {
  const names = ROUNDS.slice(0, k).map((r) => r.label);
  return [{ choice: [...names, '“Agora não.”'], branches: [...ROUNDS.slice(0, k).map((_, i) => playRound(i)), [{ say: QUERMESSE, text: 'A barraca fica aberta até o último cartógrafo ir dormir!', expr: 'happy' }]] }];
}
const BOOTH: Step[] = ROUNDS.reduce<Step[]>((rest, r, i) => (i === 0 ? rest : [{ if: r.cond, then: boothMenu(i + 1), else: rest }]), boothMenu(1));

// ------------------------------------------------------------------ rooms
const ROOMS: Record<string, RoomDef> = {
  x0_ladeira: {
    id: 'x0_ladeira', name: 'Ladeira do Moinho', region: 'vila', music: 'vila', stage: 'vila',
    ground: 'scenery/bosque/chao_trilha', backdrop: sky,
    walk: [MAIN, { x0: -12.4, x1: -1.2, z0: -3.2, z1: -0.6 }, { x0: 7.6, x1: 12.4, z0: -3.2, z1: -1.1 }],
    platforms: [
      { x0: -3.8, x1: -1.2, z0: -3.2, z1: -1.1, h: 0.9 },
      { x0: -6.6, x1: -3.8, z0: -3.2, z1: -1.1, h: 1.8 },
      { x0: -12.4, x1: -6.6, z0: -3.2, z1: -1.1, h: 2.7 },
      { x0: 7.6, x1: 12.4, z0: -3.2, z1: -1.1, h: 1.3 },
    ],
    platformMat: 'rocha',
    props: [
      { sprite: '', model: 'x0_moinho_fora', x: -6, z: -9, s: 0.55, pop: 0.02 },
      tree(-9.6, -4.4, 1.15), pine(-4.6, -4.2, 1), pine(1.6, -3.6, 1.15), tree(4.2, -3.8, 1.2, true), pine(12.2, -4.6, 1.05),
      { sprite: V + 'arbusto', x: -12.2, z: 4.6, pop: 0.3 },
      { sprite: V + 'arbusto', x: 3.2, z: 4.7, pop: 0.35, flip: true },
      { sprite: V + 'cerca', x: 1.4, z: -1.6, s: 0.9, block: [2.8, 0.4], pop: 0.3 },
      { sprite: V + 'placa', x: 10.4, z: 4.1, pop: 0.35, flip: true },
      { sprite: V + 'barril', x: 4.4, z: -0.6, block: [0.8, 0.6], pop: 0.3 },
    ],
    npcs: [],
    enemies: [
      { id: 'x0_lad_tracas', party: ['traca', 'traca_farinha', 'traca_farinha'], x: 2.4, z: 2.4, patrol: [[0.4, 2], [4.6, 3.6]] },
      { id: 'x0_lad_misto', party: ['clipe', 'borrao'], x: -7, z: 2.6, patrol: [[-9, 2.2], [-5, 3.6]] },
    ],
    objects: [
      { kind: 'tear', id: 'x0_rasgo_ladeira', x: 6.4, z: -2.15, w: 2.4, d: 2.1, cost: 1, fix: 'escada', done: 'x0_escada_ladeira', ramp: { x0: 5.2, x1: 7.6, z0: -3.1, z1: -1.2, h0: 0, h1: 1.3 } },
      { kind: 'chest', id: 'x0_bau_ladeira', x: 10.6, z: -2.2, y: 1.3, item: 'tinta_dupla', n: 1 },
      pa('x0_pa_ladeira', 8.6, -2.4, 1.3),
      { kind: 'leaf', id: 'x0_lad_f1', x: -5.2, z: -2.2, y: 1.8, n: 2 },
      { kind: 'leaf', id: 'x0_lad_f2', x: -10.6, z: -2.0, y: 2.7, n: 3 },
      { kind: 'leaf', id: 'x0_lad_f3', x: 7.0, z: 3.9, n: 1 },
      { kind: 'ink', id: 'x0_lad_nanquim', x: 11.6, z: 3.8, n: 1 },
      { kind: 'crate', id: 'x0_lad_cx', x: -11.4, z: 3.8, leaves: 3 },
      { kind: 'inspect', id: 'x0_lad_placa', x: 10.4, z: 3.6, r: 1.1, script: 'x0_ladeira_placa' },
    ],
    exits: [
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'cais', spawn: [-11.0, 3.0], face: 1 },
      { x0: -12.4, x1: -10, z0: -3.8, z1: -3.0, to: 'x0_colina', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'x0_ladeira_chegada', cond: '!x0_ladeira_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!x0_escada_ladeira', text: 'A escadinha de pedra da direita rasgou. *Segure a Pena* perto do rasgo pra redesenhar.' },
      { text: 'Pedra por pedra: *pule* (A) até o alto, à *esquerda*. Lá em cima fica o moinho.' },
    ],
  },

  x0_colina: {
    id: 'x0_colina', name: 'Alto do Moinho', region: 'vila', music: 'vila', stage: 'vila',
    ground: 'scenery/bosque/chao_trilha', backdrop: sky,
    walk: [MAIN],
    props: [
      { sprite: '', model: 'x0_moinho_fora', id: 'x0_moinho_prop', x: 0, z: -3.5, pop: 0.02, block: [3.8, 1.4] },
      tree(-11.4, -2.6, 1.25), pine(-8.6, -3.2, 1.05), tree(10.8, -2.4, 1.2, true), pine(6.4, -3.4, 1),
      { sprite: '', model: 'x0_feno', x: -5.4, z: -2.0, pop: 0.2 },
      { sprite: '', model: 'x0_feno', x: 4.2, z: -2.3, s: 0.85, pop: 0.22 },
      { sprite: V + 'cerca', x: 8.6, z: -1.7, s: 1, block: [3.2, 0.4], pop: 0.3 },
      { sprite: V + 'placa', x: -9.4, z: 4.1, pop: 0.35 },
      { sprite: V + 'caixote', x: 11.6, z: 3.6, block: [0.95, 0.9], pop: 0.35 },
      { sprite: V + 'arbusto', x: 2.6, z: 4.7, pop: 0.35 },
    ],
    npcs: [],
    enemies: [{ id: 'x0_col_tracas', party: ['traca', 'traca_farinha', 'traca_farinha'], x: 6.4, z: 2.6, patrol: [[4.6, 1.6], [8.6, 3.6]] }],
    objects: [
      { kind: 'door', id: 'x0_moinho_porta', x: 0, z: -1.2, w: 1.2, to: 'x0_moinho', spawn: [0, 3.4] },
      { kind: 'inspect', id: 'x0_graos_placa', x: -9.4, z: 3.6, r: 1.2, script: 'x0_graos' },
      { kind: 'leaf', id: 'x0_col_f1', x: -11.6, z: 0.4, n: 2 },
      { kind: 'leaf', id: 'x0_col_f2', x: 6.2, z: -0.6, n: 1 },
      { kind: 'ink', id: 'x0_col_nanquim', x: -2.6, z: 4.0, n: 1 },
      { kind: 'crate', id: 'x0_col_cx', x: 10.4, z: 3.8, leaves: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'x0_ladeira', spawn: [-11, -2.2], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'x0_eira', spawn: [-7.5, 2.6], face: 1 },
    ],
    onEnter: { script: 'x0_colina_chegada', cond: '!x0_colina_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!x0_fuba_ola', text: 'A porta do moinho está aberta. Quem mora aí deve estar precisando de ajuda: as *pás* sumiram!' },
      { cond: '!x0_clipao_vencido', text: 'Atrás do moinho, à *direita*, fica a *Eira*. Tem um barulho de mola vindo de lá…' },
      { text: 'A placa ali na frente é a brincadeira dos *Grãos ao Vento*.' },
    ],
  },

  x0_eira: {
    id: 'x0_eira', name: 'Eira do Moinho', region: 'vila', music: 'vila', stage: 'vila',
    ground: 'scenery/bosque/chao_aldeia', backdrop: sky,
    walk: [{ x0: -9, x1: 9, z0: -1, z1: 4.4 }],
    props: [
      { sprite: '', model: 'x0_feno', x: -6.6, z: -2.2, pop: 0.1 },
      { sprite: '', model: 'x0_feno', x: -5.0, z: -2.6, s: 0.8, pop: 0.12 },
      { sprite: '', model: 'x0_feno', x: 6.2, z: -2.2, s: 0.9, pop: 0.14 },
      { sprite: V + 'cerca', x: 0, z: -2.2, s: 1.1, pop: 0.2 },
      { sprite: V + 'caixote', x: 8.4, z: -1.6, pop: 0.25 },
      { sprite: V + 'caixote', x: 8.4, z: -1.6, y: 0.94, pop: 0.3 },
      tree(-10.4, -2.6, 1.2), pine(10.6, -2.8, 1.1),
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'x0_eira_chefe', area: { x0: -5, x1: 9, z0: -1, z1: 4.4 }, script: 'x0_clipao', cond: '!x0_clipao_vencido', once: false },
      { kind: 'chest', id: 'x0_bau_eira', x: 7.4, z: 3.6, item: 'bolo_fuba', n: 2 },
      { kind: 'leaf', id: 'x0_eira_f1', x: -8, z: 3.8, n: 3 },
      { kind: 'ink', id: 'x0_eira_nanquim', x: 0, z: 4.0, n: 2 },
    ],
    exits: [{ x0: -14, x1: -9, z0: -1, z1: 4.5, to: 'x0_colina', spawn: [11.3, 2], face: -1 }],
    cam: [-3, 3],
    hints: [{ cond: '!x0_clipao_vencido', text: 'Esse barulho de mola… vem do eixo do moinho. Prepare a *defesa*.' }, { text: 'A eira é onde o Seu Fubá seca o milho. Agora só tem palha e silêncio.' }],
  },

  x0_moinho: {
    id: 'x0_moinho', name: 'Moinho do Seu Fubá', region: 'vila', music: 'vila', stage: 'vila',
    ground: 'scenery/casa/chao_madeira', backdrop: hidden,
    walk: [FLOOR],
    props: [{ sprite: '', model: 'x0_moinho_dentro', x: 0, z: -0.25, pop: 0.02 }],
    npcs: [{ id: FUBA, rig: 'saveiro', x: -2.6, z: 0.4, talk: 'x0_fuba', face: 1 }],
    enemies: [],
    objects: [
      { kind: 'inspect', id: 'x0_mo_alavanca', x: 3.2, z: -1.0, r: 1.1, script: 'x0_cantiga' },
      { kind: 'inspect', id: 'x0_mo_pedra', x: 0, z: -1.0, r: 1.2, script: 'x0_mo_pedra' },
      { kind: 'inspect', id: 'x0_mo_engrenagem', x: -3.8, z: -1.0, r: 1.0, script: 'x0_mo_engrenagem' },
      { kind: 'trigger', id: 'x0_mo_emboscada', area: { x0: 4.6, x1: 7.4, z0: -1.1, z1: 1.6 }, script: 'x0_mo_emboscada', cond: '!x0_emboscada_ok', once: true },
      { kind: 'chest', id: 'x0_bau_moinho', x: 6.4, z: 3.4, item: 'tinteiro', n: 2 },
      { kind: 'leaf', id: 'x0_mo_f1', x: -6.4, z: 3.6, n: 2 },
      { kind: 'crate', id: 'x0_mo_cx', x: -6.6, z: 1.2, leaves: 2 },
    ],
    exits: [{ x0: -1.4, x1: 1.4, z0: 4.5, z1: 6, to: 'x0_colina', spawn: [0, -0.3], face: 1 }],
    onEnter: { script: 'x0_moinho_chegada', cond: '!x0_moinho_entrou' },
    cam: [-1.2, 1.2],
    hints: [
      { cond: 'x0_pas_pedido && !x0_pas_ok', text: 'As *5 pás*: no Cais, na Praça, no Porão, na Torre do Castelo e no alto da Ladeira. Duas pedem a *Pena* pra subir.' },
      { cond: 'x0_pas_ok', text: 'Com as pás de volta, a *alavanca* ao lado da mó toca a *Cantiga da Mó*.' },
      { text: 'Cheiro de fubá e de papel velho. Um moinho de verdade.' },
    ],
  },
};

// ------------------------------------------------------------------ scripts
const CANTIGA_LENTA: Step[] = [
  { minigame: 'ritmo', title: 'Cantiga da Mó', notes: 12, bpm: 88, need: 9, seed: 5 },
  {
    if: 'mg_ok',
    then: [{
      if: '!x0_cantiga_1',
      then: [{ set: 'x0_cantiga_1' }, { say: FUBA, text: 'Fubá fininho que nem talco! Leva três *Bolos de Fubá* da fornada de agora, menino.', expr: 'happy' }, { give: 'bolo_fuba', n: 3 }],
      else: [{ say: FUBA, text: 'Que ritmo! Mais um saquinho moído. Toma umas Folhas pelo trabalho.', expr: 'happy' }, { gain: 'folhas', n: 6 }],
    }],
    else: [{ say: FUBA, text: 'Empelotou! Puxe *quando a bolinha passar pelo círculo*, nem antes nem depois. A mó tem paciência.', expr: 'neutral' }],
  },
];
const CANTIGA_RAPIDA: Step[] = [
  { minigame: 'ritmo', title: 'Cantiga Ligeira', notes: 16, bpm: 112, need: 12, seed: 9 },
  {
    if: 'mg_ok',
    then: [{
      if: '!x0_cantiga_2',
      then: [{ set: 'x0_cantiga_2' }, { say: FUBA, text: 'Nem eu canto tão ligeiro! Isso merece o meu estoque de viagem: dois *Tinteiros Duplos*. Não pergunta por que um moleiro tem tinteiro.', expr: 'happy' }, { give: 'tinta_dupla', n: 2 }, { gain: 'folhas', n: 30 }],
      else: [{ say: FUBA, text: 'Ligeira e certinha. Toma Folhas, que o fubá eu já vendi.', expr: 'happy' }, { gain: 'folhas', n: 10 }],
    }],
    else: [{ say: FUBA, text: 'A ligeira é traiçoeira! Respira e tenta de novo.', expr: 'neutral' }],
  },
];

const SCRIPTS: Record<string, Step[]> = {
  x0_ladeira_fechada: [{ say: 'rosinha', text: 'Uma ladeira subindo o morro… Depois a gente explora, Tomo. Primeiro a *Pena da Mestra* e o tal problema na biblioteca.', expr: 'neutral' }],

  x0_ladeira_chegada: [
    { set: 'x0_ladeira_chegou' },
    { say: 'rosinha', text: 'A Ladeira do Moinho! Lá no alto mora o *Seu Fubá*, o moleiro que faz o fubá do bolo da Dona Brochura.', expr: 'happy' },
    { say: 'rosinha', text: 'Ué… o moinho está *sem pás*. E o que é esse pozinho branco voando? Traça… de farinha?!', expr: 'worried' },
  ],
  x0_ladeira_placa: [{ say: 'rosinha', text: '"Moinho do Seu Fubá — fubá fino, fubá grosso, fubá de conversa. Suba pelas pedras ↖". Que propaganda honesta.', expr: 'happy' }],

  x0_colina_chegada: [
    { set: 'x0_colina_chegou' },
    { say: 'rosinha', text: 'Que vista! Dá pra ver a vila inteira daqui… e o mar, e o castelo. Mas o moinho está parado. Sem pás, nem um fiozinho de vento ajuda.', expr: 'neutral' },
  ],

  x0_moinho_chegada: [
    { set: 'x0_moinho_entrou' },
    { say: 'rosinha', text: 'Ó de casa! Hmm, cheiro de milho torrado… e a *mó* lá no fundo, parada que nem estátua.', expr: 'neutral' },
  ],
  x0_mo_pedra: [{
    if: 'x0_clipao_vencido',
    then: [{ say: 'rosinha', text: 'A mó roda leve agora. Dá pra ouvir o grão virando pó: *crrrsh, crrrsh*. Barulho de domingo.', expr: 'happy' }],
    else: [{ say: 'rosinha', text: 'A pedra da mó está travada. Tem marcas de dente no eixo, como se alguém estivesse *mastigando* as engrenagens… lá de fora.', expr: 'worried' }],
  }],
  x0_mo_engrenagem: [{ say: 'rosinha', text: 'Uma engrenagem de madeira do tamanho de uma roda de carroça. Faltam dois dentes. Alguém pintou carinhas nos que sobraram.', expr: 'happy' }],
  x0_mo_emboscada: [
    { sfx: 'asas' }, { shake: 0.12 },
    { vfx: 'poeira', at: [6.2, 1.0, -2.2], scale: 2 },
    { say: 'rosinha', text: 'Os sacos se mexeram! TRAÇAS-FARINHEIRAS! Estavam comendo o fubá do Seu Fubá!', expr: 'worried' },
    { battle: ['traca_farinha', 'traca_farinha', 'traca'], noFlee: true },
    { set: 'x0_emboscada_ok' },
    { say: 'rosinha', text: 'Fora, fora! Pronto. Agora só ficou farinha no seu nariz, Tomo.', expr: 'happy' },
  ],

  x0_fuba: [{
    if: '!x0_fuba_ola',
    then: [
      { say: FUBA, text: 'Ora, visita! Desculpe a bagunça, menino. Eu sou o *Fubá*, moleiro do Compasso. Primo do Saveiro? Todo pelicano diz isso. Eu nem conheço o mar.', expr: 'happy' },
      { say: FUBA, text: 'Aquele temporal da semana passada arrancou as *cinco pás* do meu moinho. Vi uma voar pro Cais, outra pra Praça… uma desceu até pela chaminé da biblioteca, acredita?', expr: 'neutral' },
      { say: FUBA, text: 'E tem mais: a *mó* travou. Lá atrás, na *Eira*, alguma coisa morde o eixo a noite inteira. *Nhec, nhec, plim!* Parece mola.', expr: 'worried' },
      { say: 'rosinha', text: 'Pás pela vila e um bicho de mola na eira. Deixa com a gente, Seu Fubá!', expr: 'happy' },
      { set: 'x0_fuba_ola' }, { set: 'x0_pas_pedido' },
      { quest: 'x0_pas', op: 'start' }, { quest: 'x0_eira', op: 'start' },
    ],
    else: [{
      if: 'item:pa_moinho>=5 && !x0_pas_ok',
      then: [
        { say: FUBA, text: 'As cinco! Remendadas, inteirinhas, até a do remendo vermelho! Vou pendurar já já.', expr: 'happy' },
        { take: 'pa_moinho', n: 5 }, { sfx: 'restaura' }, { set: 'x0_pas_ok' },
        { quest: 'x0_pas', op: 'done' },
        { say: FUBA, text: 'Toma também um bolinho de fubá da primeira fornada. Dá sustança pra subir ladeira. *Muita* ladeira.', expr: 'happy' },
        { gain: 'vigorMax', n: 1 }, { toast: '+1 de Vigor máximo' },
        { say: FUBA, text: 'Agora a *alavanca* da mó funciona de novo. Quando quiser, puxe e me ajude com a *Cantiga da Mó*: moer tem ritmo, sabia?', expr: 'happy' },
      ],
      else: [{
        if: 'x0_clipao_vencido && !x0_eira_ok',
        then: [
          { say: FUBA, text: 'Silêncio na eira! Nem um *plim*! Era um clipe gigante, você diz? Comendo o meu eixo? Que falta de educação de escritório.', expr: 'happy' },
          { set: 'x0_eira_ok' }, { quest: 'x0_eira', op: 'done' },
        ],
        else: [{
          if: '!x0_pas_ok',
          then: [{ say: FUBA, text: 'As pás voaram pelo *Cais*, pela *Praça*, pelo *Porão da Biblioteca*, pela *Torre do Castelo*… e uma ficou presa aqui mesmo, no alto da *Ladeira*.', expr: 'neutral' }],
          else: [{
            if: 'cap6_fim',
            then: [{ say: FUBA, text: 'Agora até o trem passa perto da vila. Vendo fubá pra Ferrovia inteira! O Seu Apito diz que o café do vagão fica melhor com bolo.', expr: 'happy' }],
            else: [{
              if: 'cap2_fim',
              then: [{ say: FUBA, text: 'Ouvi dizer que tem uma barraca de carimbo nova no *Pátio do Castelo*. A Tia Quermesse inventa uma rodada mais difícil a cada página que volta pro Atlas.', expr: 'neutral' }],
              else: [{ say: FUBA, text: 'O moinho roda, a vila come bolo, o mundo fica um pouquinho mais redondo. Obrigado, menino.', expr: 'happy' }],
            }],
          }],
        }],
      }],
    }],
  }],

  x0_cantiga: [{
    if: '!x0_pas_ok',
    then: [{ say: 'rosinha', text: 'Uma alavanca de ferro com uma bolota vermelha. Sem as *pás* no moinho, não adianta puxar: a mó nem se mexe.', expr: 'neutral' }],
    else: [
      { say: 'rosinha', text: 'A alavanca da mó! Tem uma partitura colada nela: "*Cantiga da Mó* — puxe no tempo certo, senão o fubá sai empelotado".', expr: 'happy' },
      {
        if: 'cap4_fim',
        then: [{ choice: ['“Cantiga devagar.”', '“Cantiga ligeira!”', '“Agora não.”'], branches: [CANTIGA_LENTA, CANTIGA_RAPIDA, []] }],
        else: [{ choice: ['“Puxar a alavanca.”', '“Agora não.”'], branches: [CANTIGA_LENTA, []] }],
      },
    ],
  }],

  x0_graos: [
    { say: 'rosinha', text: 'Uma placa do Seu Fubá: “*Grãos ao Vento!* Quando o vento sopra, o milho escapa do saco. Junte as *10 fichas de milho* antes que os pombos cheguem.”', expr: 'happy' },
    {
      choice: ['“Juntar os grãos!”', '“Agora não.”'],
      branches: [
        [
          { minigame: 'coleta', title: 'Grãos ao Vento', time: 20, spots: [[-11, 0.2], [-8.2, 3.6], [-5.6, 0.4], [-3.4, 2.8], [-1, 0.2], [1.6, 3.6], [3.6, 0.6], [6, 2.8], [8.6, 0.2], [10.8, 2.2]] },
          {
            if: 'mg_ok',
            then: [{
              if: '!x0_graos_ok',
              then: [{ set: 'x0_graos_ok' }, { say: 'rosinha', text: 'Nenhum grão pros pombos! Debaixo da placa tem um embrulho: dois *Chás de Cidreira* e umas Folhas.', expr: 'happy' }, { give: 'cha', n: 2 }, { gain: 'folhas', n: 20 }],
              else: [{ say: 'rosinha', text: 'Mais rápido que o vento! Toma umas Folhas de lembrança.', expr: 'happy' }, { gain: 'folhas', n: 5 }],
            }],
            else: [{ say: 'rosinha', text: 'Os pombos levaram o resto! Segure o botão de *correr* e pegue os grãos em zigue-zague.', expr: 'worried' }],
          },
        ],
        [{ say: 'rosinha', text: 'O vento espera. Os pombos, não.', expr: 'neutral' }],
      ],
    },
  ],

  x0_clipao: [
    { music: null },
    { cam: [0, 0], time: 1 },
    { sfx: 'grampeia' }, { shake: 0.25 },
    { spawn: CLIPAO, rig: 'clipe', at: [4.6, 0.4], clip: 'idle', face: -1 },
    { say: 'rosinha', text: '*Nhec, nhec, plim!* Tomo, olha o tamanho desse clipe! Ele está roendo o eixo do moinho!', expr: 'worried' },
    { say: CLIPAO, text: '^PLIM! Eixo bom! Engrenagem boa! Tudo que gira é MEU pra entortar!^', expr: 'angry' },
    { say: 'rosinha', text: 'É um *Clipão Engrenado*! Capacete de aço: *carimba* pra virar ele de ponta-cabeça. E cuidado, ele chama os clipinhos!', expr: 'worried' },
    { remove: CLIPAO },
    { battle: ['clipao'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'x0_clipao_vencido' },
    { music: 'vila' },
    { vfx: 'dourados', at: [4.6, 1.4, 0.4], scale: 1.6 }, { sfx: 'restaura' },
    { say: 'rosinha', text: 'Desentortou todinho! Virou um clipe normal de novo… e saiu pulando morro abaixo. Vai prender papel em outro lugar.', expr: 'happy' },
    { say: 'rosinha', text: 'Sinto a minha tinta mais forte, Tomo. Acho que aquele clipe guardava um pouco do Atlas.', expr: 'happy' },
    { gain: 'tintaMax', n: 1 }, { toast: '+1 de Tinta máxima' },
    { cam: null },
  ],

  x0_quermesse: [{
    if: '!x0_quermesse_ola',
    then: [
      { say: QUERMESSE, text: 'Chega mais, cartógrafo! Eu sou a *Tia Quermesse*, da *Barraca do Carimbo*. A Duquesa deixou eu armar a barraca no pátio dela!', expr: 'happy' },
      { say: QUERMESSE, text: 'É simples: os alvos de papelão pulam do chão, você corre e *carimba*. Cada página que volta pro Atlas, eu invento uma *rodada nova*, mais difícil e com prêmio melhor.', expr: 'happy' },
      { set: 'x0_quermesse_ola' },
      ...BOOTH,
    ],
    else: BOOTH,
  }],
};

export const PACK: ExtraPack = {
  rooms: ROOMS,

  patch(rooms) {
    // Cais: the hill path starts at the far left of the quay; flour moths drifted down from the windmill
    rooms.cais.exits.push({ x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'x0_ladeira', spawn: [11.3, 2], face: -1, cond: 'prologo_fim', locked: 'x0_ladeira_fechada' });
    rooms.cais.objects.push(pa('x0_pa_cais', 9.2, -2.6));
    rooms.cais.enemies.push({ id: 'x0_cais_tracas', party: ['traca', 'traca_farinha'], x: -6.6, z: 2.8, patrol: [[-8.6, 2.4], [-4.6, 3.8]], cond: 'prologo_fim' });
    rooms.cais.hints.splice(rooms.cais.hints.length - 1, 0, { cond: 'prologo_fim && !x0_ladeira_chegou', text: 'Na ponta *esquerda* do cais começa a *Ladeira do Moinho*. Lá no alto mora o Seu Fubá.' });
    // the other sails, scattered around the Vila (two of them past a torn staircase: Pena)
    rooms.praca.objects.push(pa('x0_pa_praca', -12.0, 4.0));
    rooms.porao_1.objects.push(pa('x0_pa_porao', 8.4, -2.6, 1.3));
    rooms.castelo_torre.objects.push(pa('x0_pa_torre', 8.6, -2.8, 1.3));
    // Rua: one more group once the village has calmed down
    rooms.rua.enemies.push({ id: 'x0_rua_misto', party: ['clipe', 'traca_farinha'], x: -7, z: 2.6, patrol: [[-9, 2], [-5.4, 3.8]], cond: 'prologo_fim' });
    // the fair booth in the castle yard
    rooms.castelo_patio.props.push({ sprite: '', model: 'x0_barraca', x: -8.6, z: -2.0, pop: 0.3 });
    rooms.castelo_patio.npcs.push({ id: QUERMESSE, rig: 'bitoca', x: -8.6, z: -0.5, talk: 'x0_quermesse', cond: 'prologo_fim' });
    rooms.castelo_patio.hints.unshift({ cond: 'prologo_fim && !x0_barraca_1', text: 'A *Barraca do Carimbo* da Tia Quermesse: alvos de papelão pra carimbar. A cada capítulo, uma rodada nova!' });
  },

  scripts: SCRIPTS,

  quests: {
    x0_pas: { id: 'x0_pas', talk: true, title: 'As Pás do Moinho', giver: FUBA, chapter: 1, desc: 'O temporal arrancou as *5 pás* do moinho do Seu Fubá: uma no *Cais*, uma na *Praça*, uma no mezanino do *Porão*, uma no alto da *Torre do Castelo* e uma na *Ladeira do Moinho*. As duas últimas pedem a *Pena* pra redesenhar a escada.', need: 'item:pa_moinho>=5', reward: { folhas: 40, items: { biscoito: 2 } } },
    x0_eira: { id: 'x0_eira', talk: true, title: 'O Moinho Emperrado', giver: FUBA, chapter: 1, desc: 'Alguma coisa morde o eixo do moinho todas as noites, lá na *Eira*, à direita do Alto do Moinho. *Nhec, nhec, plim!*', need: 'x0_clipao_vencido', reward: { folhas: 35, items: { tinteiro: 2 } } },
  },

  keyItems: {
    pa_moinho: { name: 'Pá de Moinho', desc: 'Uma vela de papel creme numa grade de varetas. O temporal arrancou do moinho do Seu Fubá.', icon: 'retalho' },
  },

  enemies: {
    traca_farinha: {
      id: 'traca_farinha', name: 'Traça-Farinheira', rig: 'traca', hp: 3, atk: 1, def: 0, flying: true, tier: 1,
      marcos: 4, folhas: 2, drops: [['cha', 0.15]],
      attacks: [{ id: 'po', name: 'Nuvem de Farinha', kind: 'po', dmg: 1, weight: 1 }, { id: 'mergulho', name: 'Mergulho Empoeirado', kind: 'mergulho', dmg: 1, weight: 1 }],
      card: 'Traça que trocou o papel pelo fubá do moinho. Anda sempre branquinha e espirra farinha em quem chega perto.',
      examine: 'Voa como as outras: *Pena* derruba. A *Nuvem de Farinha* atrapalha a vista; defenda no tempo e ela passa.',
    },
    clipao: {
      id: 'clipao', name: 'Clipão Engrenado', rig: 'clipe', hp: 15, atk: 2, def: 1, flippable: true, miniboss: true, tier: 1, scale: 1.8, minion: 'clipe',
      marcos: 28, folhas: 18, drops: [['tinteiro', 1]],
      attacks: [
        { id: 'bote', name: 'Mola Gigante', kind: 'bote', dmg: 2, weight: 2 },
        { id: 'pisao', name: 'Pisão de Arame', kind: 'pisao', dmg: 2, weight: 1 },
        { id: 'invocar', name: 'Chamar Clipinhos', kind: 'invocar', dmg: 0, weight: 1 },
      ],
      card: 'Um clipe de arquivo que caiu na engrenagem do moinho e saiu de lá do tamanho de uma porta, entortado e rabugento. Rói eixos por esporte.',
      examine: 'Capacete de aço: *Defesa 1*. Um *Carimbo* bem dado vira ele de ponta-cabeça, sem defesa! Derrube os clipinhos que ele chama antes que se acumulem.',
    },
  },

  hunts: [{ id: 'x0_farinha', title: 'Farinha nas Asas', chapter: 0, targets: ['traca_farinha'], count: 6, where: 'Cais, Ladeira e Alto do Moinho', marcos: 15, folhas: 12 }],

  models: ['x0_moinho_fora', 'x0_moinho_dentro', 'x0_feno', 'x0_barraca'],
};
