/**
 * Extras — Capítulo 4: Teatro dos Ecos.
 *  - Depósito de Cenários (right exit of the Fosso da Orquestra): stage lift shaft to glide over (Pipa), stacked
 *    scenery crates to climb, a sweeping spotlight (Véu), Seu Sarrafo the set builder and his trapdoor "alvo" test.
 *  - Sala de Ensaio (curtained door in the depot): Maestro Bemol, the rehearsal "ritmo" minigame (and the full
 *    symphony once his score is complete) and the collect quest "Partituras ao Vento" (5 sheets around the theatre).
 *  - Palco Giratório (top of the crates): miniboss Sinetão do Terceiro Sinal, quest "O Terceiro Sinal".
 *  - Hunt "Bastidores Lotados", a new ventriloquist dummy and extra groups in the Fosso and the Coxias.
 */
import type { ExtraPack } from './types';
import type { RoomDef, Rect, PropDef, ObjDef } from '../rooms';
import type { Step } from '../script';

const T = 'scenery/teatro/';
const FLOOR: Rect = { x0: -7.4, x1: 7.4, z0: -1.1, z1: 4.4 };
const wall = { id: `${T}fundo_teatro`, z: -6, w: 46, y: -1.2 };
const hidden = { id: 'scenery/castelo/fundo_salao', z: -8, w: 44, y: -0.4 };
const PARTITURA = 'scenery/objetos/x4_partitura';
const BEMOL = 'Maestro Bemol';
const SARRAFO = 'Seu Sarrafo';

const lamp = (id: string, x: number, z: number, lit: string, pop = 0.2, flip = false): PropDef => ({
  sprite: `${T}refletor`, id, x, z, s: 0.7, pop, flip, parts: ['main', 'lit'], partIf: { lit }, block: [0.8, 0.4],
});
const spot = (id: string, x: number, z: number, w: number, reset: [number, number], o: Partial<Extract<ObjDef, { kind: 'spot' }>> = {}): ObjDef => ({ kind: 'spot', id, x, z, w, reset, ...o });
const partitura = (id: string, x: number, z: number, y?: number): ObjDef => ({ kind: 'pickup', id, x, z, ...(y ? { y } : {}), item: 'x4_partitura', sprite: PARTITURA, cond: 'x4_partituras_pedido' });

/** Replayable minigame wrapper: first win runs `first` (guarded by `flag`), later wins run `again`, a loss runs `lose`. */
const replay = (game: Step, flag: string, first: Step[], again: Step[], lose: Step[]): Step[] => [
  game,
  { if: 'mg_ok', then: [{ if: `!${flag}`, then: [{ set: flag }, ...first], else: again }], else: lose },
];

const rooms: Record<string, RoomDef> = {
  x4_deposito: {
    id: 'x4_deposito', name: 'Depósito de Cenários', region: 'teatro', music: 'coxias', stage: 'coxias', dark: true,
    ground: `${T}chao_teatro`, backdrop: wall,
    walk: [{ x0: -12.4, x1: -1.5, z0: -1.1, z1: 4.4 }, { x0: 3.7, x1: 12.4, z0: -1.1, z1: 4.4 }, { x0: 4.0, x1: 12.4, z0: -3.2, z1: -1.1 }],
    platforms: [
      { x0: 4.0, x1: 6.6, z0: -3.2, z1: -1.1, h: 0.9 },
      { x0: 6.6, x1: 9.2, z0: -3.2, z1: -1.1, h: 1.8 },
      { x0: 9.2, x1: 12.4, z0: -3.2, z1: -1.1, h: 2.7 },
    ],
    props: [
      { sprite: 'scenery/teatro/x4_vao', x: 1.1, y: 0.03, z: 4.8, s: 1.0, lie: true, pop: 0.05 },
      { sprite: `${T}cortina_prop`, x: -4.0, z: -2.8, s: 0.95, pop: 0.08 },
      { sprite: `${T}painel`, x: -9.2, z: -3.0, s: 0.75, parts: ['frame', 'flat'], pop: 0.1 },
      { sprite: `${T}lua_cenario`, x: -6.8, z: -4.0, s: 0.7, sway: 'barco', pop: 0.12 },
      { sprite: `${T}arara`, x: -11.6, z: -2.8, s: 0.8, pop: 0.15 },
      { sprite: `${T}caixa_ponto`, x: -1.9, z: -2.6, s: 0.7, pop: 0.18 },
      { sprite: 'scenery/vila/placa', x: -2.4, z: 4.2, s: 0.85, pop: 0.2 },
      lamp('x4_dep_l1', 12.4, 4.6, '!never', 0.25, true),
      { sprite: `${T}espelho`, x: 4.4, z: 4.8, s: 0.55, pop: 0.3 },
    ],
    npcs: [{ id: SARRAFO, rig: 'bitoca', x: -7.6, z: 0.4, talk: 'x4_sarrafo' }],
    enemies: [
      { id: 'x4_dep_g1', party: ['fantoche', 'x4_boneco'], x: -5.0, z: 3.0, patrol: [[-6.6, 2.4], [-3.0, 3.8]] },
      { id: 'x4_dep_g2', party: ['leque', 'holofote'], x: 8.4, z: 2.6, patrol: [[6.6, 1.6], [10.8, 3.6]] },
    ],
    objects: [
      { kind: 'gap', id: 'x4_vao_dep', x0: -1.4, x1: 3.6, z0: -1.1, z1: 4.4 },
      spot('x4_dep_s1', 8.2, 1.6, 3.0, [5, 2], { speed: 1.0, dz: 1.4, r: 1.5 }),
      { kind: 'door', id: 'x4_ensaio_porta', x: -4.0, z: -1.2, w: 1.4, to: 'x4_ensaio', spawn: [0, 3.4] },
      { kind: 'inspect', id: 'x4_placa_vao', x: -2.4, z: 3.6, r: 1.0, script: 'x4_placa_vao' },
      { kind: 'chest', id: 'x4_bau_deposito', x: 8.4, z: -2.7, y: 1.8, item: 'bala_goma', n: 2 },
      partitura('x4_part_dep', 11.2, -2.2, 2.7),
      { kind: 'leaf', id: 'x4_dep_f1', x: 9.9, z: -1.6, y: 2.7, n: 4 },
      { kind: 'leaf', id: 'x4_dep_f2', x: 11.8, z: 3.9, n: 2 },
      { kind: 'ink', id: 'x4_dep_n1', x: -11.6, z: 3.8, n: 2 },
      { kind: 'crate', id: 'x4_dep_cx', x: -11.6, z: 1.0, leaves: 3 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'fosso', spawn: [11.3, 2], face: -1 },
      { x0: 10, x1: 12.4, z0: -3.8, z1: -3.0, to: 'x4_giratorio', spawn: [-7.5, 2.6], face: 1 },
    ],
    onEnter: { script: 'x4_deposito_chegada', cond: '!x4_deposito_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!x4_sinetao_vencido', text: 'O *vão do elevador de cena*: chame a *Pipa* na beirada. Do outro lado, os caixotes sobem até o *Palco Giratório*. Cuidado com o holofote: *Véu*!' },
      { text: 'A cortina no fundo é a porta da *Sala de Ensaio*. O Seu Sarrafo testa alçapões, se você tiver um Carimbo rápido.' },
    ],
  },

  x4_giratorio: {
    id: 'x4_giratorio', name: 'Palco Giratório', region: 'teatro', music: 'coxias', stage: 'teatro', dark: true,
    ground: `${T}chao_teatro`, backdrop: wall,
    walk: [{ x0: -9, x1: 9, z0: -1, z1: 4.4 }],
    props: [
      { sprite: `${T}cortina_prop`, x: -8.4, z: -2.6, s: 1.2, pop: 0.05 },
      { sprite: `${T}cortina_prop`, x: 8.4, z: -2.6, s: 1.2, pop: 0.05, flip: true },
      { sprite: `${T}lua_cenario`, x: -2.6, z: -4.4, s: 0.9, sway: 'barco', pop: 0.1 },
      { sprite: `${T}painel`, x: 3.0, z: -3.4, s: 0.8, parts: ['frame', 'flat'], pop: 0.12 },
      lamp('x4_gir_l1', -5.4, -2.6, 'x4_sinetao_vencido', 0.15), lamp('x4_gir_l2', 5.4, -2.6, 'x4_sinetao_vencido', 0.15, true),
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'x4_gir_chefe', area: { x0: -6, x1: 9, z0: -1, z1: 4.4 }, script: 'x4_sinetao_chefe', cond: '!x4_sinetao_vencido', once: true },
      { kind: 'chest', id: 'x4_bau_giratorio', x: 7.0, z: 3.4, item: 'retalho_raro', script: 'x4_bau_giratorio' },
      { kind: 'leaf', id: 'x4_gir_f1', x: 0, z: 4.0, n: 4 },
    ],
    exits: [{ x0: -14, x1: -9, z0: -1, z1: 4.5, to: 'x4_deposito', spawn: [11, -2.2], face: -1 }],
    cam: [-3, 3],
    hints: [
      { cond: '!x4_sinetao_vencido', text: 'Um palco que gira sozinho… e um sino de bronze do tamanho de um armário pendurado no meio.' },
      { text: 'O palco parou de girar. Os refletores agora iluminam só o que devem.' },
    ],
  },

  x4_ensaio: {
    id: 'x4_ensaio', name: 'Sala de Ensaio', region: 'teatro', music: 'teatro', stage: 'teatro',
    ground: 'scenery/casa/chao_madeira', backdrop: hidden,
    walk: [FLOOR],
    props: [{ sprite: '', model: 'x4_ensaio', x: 0, z: 0, pop: 0.02 }],
    npcs: [{ id: BEMOL, rig: 'prata', x: 0.6, z: -0.3, talk: 'x4_bemol', face: 1 }],
    enemies: [],
    objects: [
      { kind: 'inspect', id: 'x4_piano', x: -5.0, z: -1.0, r: 1.4, script: 'x4_piano' },
      { kind: 'inspect', id: 'x4_tambor', x: 5.4, z: -1.0, r: 1.3, script: 'x4_tambor' },
      { kind: 'inspect', id: 'x4_mural_ensaio', x: 2.8, z: -1.0, r: 1.0, script: 'x4_mural_ensaio' },
      { kind: 'chest', id: 'x4_bau_ensaio', x: 6.4, z: 3.4, item: 'po_arroz', n: 1 },
      { kind: 'crate', id: 'x4_ensaio_cx', x: -6.6, z: 1.4, leaves: 3 },
      { kind: 'leaf', id: 'x4_ensaio_f1', x: -4.4, z: 3.8, n: 2 },
      { kind: 'leaf', id: 'x4_ensaio_f2', x: 4.2, z: 3.6, n: 2 },
    ],
    exits: [{ x0: -1.4, x1: 1.4, z0: 4.5, z1: 6, to: 'x4_deposito', spawn: [-4.0, -0.3], face: 1 }],
    onEnter: { script: 'x4_ensaio_chegada', cond: '!x4_ensaio_entrou' },
    cam: [-1.2, 1.2],
    hints: [
      { cond: 'x4_partituras_pedido && !x4_partituras_ok', text: 'Partituras: na *Bilheteria*, na *Plateia* (debaixo dos holofotes), nos *Camarins*, nas *Coxias* e no alto do *Depósito*.' },
      { text: 'Fale com o Maestro Bemol para *ensaiar*: aperte no compasso, como ele rege.' },
    ],
  },
};

const scripts: Record<string, Step[]> = {
  x4_placa_fosso: [{ say: 'rosinha', text: 'Uma plaquinha pregada na coxia: “*Depósito de Cenários* → Proibido entrar sem capacete. Ou sem asas.”', expr: 'neutral' }],
  x4_placa_vao: [{ say: 'rosinha', text: '“*Vão do elevador de cena*. O elevador quebrou na estreia de 1890.” Do outro lado tem caixotes até o teto… A *Pipa* atravessa isso fácil!', expr: 'neutral' }],

  x4_deposito_chegada: [
    { set: 'x4_deposito_chegou' },
    { say: 'veu', text: 'O Depósito de Cenários… eu vinha aqui buscar luas e castelos de papelão. O elevador de cena despencou faz tempo, olha o buraco.', expr: 'neutral' },
    { say: 'rosinha', text: 'E do outro lado os caixotes de cenário formam uma escadaria! Lá no alto tem uma porta… e um *sino* badalando sem parar.', expr: 'worried' },
  ],

  // ---- Seu Sarrafo: trapdoor target test + the bell quest
  x4_sarrafo: [{
    if: 'x4_sinetao_vencido && !x4_sinetao_premio',
    then: [
      { say: SARRAFO, text: 'Silêncio! Ouviu isso? É o som de um teatro que pode começar a peça na hora! Você calou o *Terceiro Sinal*!', expr: 'happy' },
      { set: 'x4_sinetao_premio' }, { quest: 'x4_terceiro_sinal', op: 'done' },
      { say: SARRAFO, text: 'Pega isso aí, que eu achei atrás de uma lua velha. E volta pro teste dos alçapões quando quiser!', expr: 'happy' },
    ],
    else: [
      {
        if: '!x4_sarrafo_conheceu',
        then: [
          { set: 'x4_sarrafo_conheceu' },
          { say: SARRAFO, text: 'Ei, cuidado com o vão! Seu Sarrafo, cenógrafo. Pinto lua, serro castelo, prego floresta. Tudo de papelão.', expr: 'happy' },
          { say: SARRAFO, text: 'Ouve essa badalada? É o *Sinetão do Terceiro Sinal*. Ele fica no *Palco Giratório*, lá no alto dos caixotes, e desde que a Máscara pegou o Selo ele não para de tocar.', expr: 'neutral' },
          { say: SARRAFO, text: 'O terceiro sinal quer dizer "a peça vai começar". Tocando sem parar, a peça nunca começa! Dá pra subir lá e calar ele?', expr: 'neutral' },
          { quest: 'x4_terceiro_sinal', op: 'start' },
        ],
      },
      { say: SARRAFO, text: 'E enquanto isso: me ajuda a testar os *alçapões* novos? Os bonecos de treino pulam de baixo do palco. Carimba *12* antes do tempo acabar!', expr: 'happy' },
      {
        choice: ['“Abrir os alçapões!”', '“Agora não.”'],
        branches: [
          replay(
            { minigame: 'alvo', title: 'Teste dos Alçapões', time: 24, need: 12, spots: [[-10.4, 0.6], [-8.2, 2.4], [-6.0, 0.8], [-4.0, 2.4], [-9.6, 3.8], [-5.4, 3.9], [-2.8, 1.0]] },
            'x4_alcapoes_ok',
            [
              { say: SARRAFO, text: 'Doze! Os alçapões estão aprovados, e você também. Toma: pó-de-arroz do camarim e umas Folhas pelo serviço.', expr: 'happy' },
              { give: 'po_arroz' }, { gain: 'folhas', n: 20 },
            ],
            [{ say: SARRAFO, text: 'Testado e aprovado de novo! Umas Folhas pela mão de obra.', expr: 'happy' }, { gain: 'folhas', n: 8 }],
            [{ say: SARRAFO, text: 'Os bonecos foram mais rápidos! Dica de cenógrafo: fica *no meio*, que nenhum alçapão fica longe. E carimba *de frente* pro boneco.', expr: 'neutral' }],
          ),
          [{ say: SARRAFO, text: 'Tudo bem. Os bonecos não vão a lugar nenhum. Literalmente, eles são pregados.', expr: 'neutral' }],
        ],
      },
    ],
  }],

  x4_sinetao_chefe: [
    { music: null },
    { sfx: 'plateia' }, { shake: 0.25 },
    { spawn: 'x4_sino', rig: 'sineta', at: [3.4, 1.0], clip: 'idle', face: -1 },
    { say: 'narrador', text: '^DLEM! DLEM! DLEEEM!^' },
    { say: 'rosinha', text: 'O *Sinetão do Terceiro Sinal*! O palco está girando com a badalada dele!', expr: 'worried' },
    { say: 'veu', text: 'A *badalada* pega a gente junto, e o *Badalo* bate forte, quatro de uma vez. E ele chama as sinetinhas do camarim: essas *espetam*, nada de Carimbo nelas.', expr: 'worried' },
    { remove: 'x4_sino' },
    { battle: ['x4_sinetao'], boss: true, music: 'minichefe' },
    { set: 'x4_sinetao_vencido' },
    { music: 'coxias' },
    { sfx: 'restaura' },
    { say: 'rosinha', text: 'Silêncio… O palco parou de girar e os refletores acenderam sozinhos, como se a peça fosse começar.', expr: 'happy' },
    { say: 'veu', text: 'Olha lá um baú no canto do palco. O Seu Sarrafo vai querer saber que acabou a barulheira.', expr: 'happy' },
  ],
  x4_bau_giratorio: [{ say: 'veu', text: 'Um *Retalho Raro*! Leva pra Oficina. Asas mais firmes, Tomo, por favor.', expr: 'happy' }],

  // ---- Maestro Bemol: the rehearsal and the full symphony
  x4_ensaio_chegada: [
    { set: 'x4_ensaio_entrou' },
    { say: 'rosinha', text: 'Uma sala de ensaio! Piano, tambores, estantes de partitura… e um gato regendo uma orquestra que não está aqui.', expr: 'happy' },
  ],

  x4_bemol: [{
    if: 'item:x4_partitura>=5 && !x4_partituras_ok',
    then: [
      { say: BEMOL, text: 'As cinco folhas! A *Sinfonia das Cortinas* inteira, de novo em ordem! Ah… o primeiro violino vai chorar de alegria.', expr: 'happy' },
      { take: 'x4_partitura', n: 5 }, { set: 'x4_partituras_ok' },
      { sfx: 'restaura' }, { vfx: 'dourados', at: [0.6, 2.4, -2.2], scale: 1.5 },
      { quest: 'x4_partituras', op: 'done' },
      { gain: 'tintaMax', n: 2 },
      { toast: '+2 de Tinta máxima' },
      { say: BEMOL, text: 'Agora sim podemos ensaiar a *Sinfonia Completa*. É mais longa e mais rápida. Só para quem tem ouvido. E coragem.', expr: 'happy' },
    ],
    else: [
      {
        if: '!x4_partituras_pedido',
        then: [
          { say: BEMOL, text: 'Psiu! Silêncio na sala! Ah, visitas. Maestro Bemol, regente da orquestra dos Ecos. A orquestra fugiu. Mas o maestro, nunca.', expr: 'neutral' },
          { say: BEMOL, text: 'Quando a Máscara passou correndo, a *Sinfonia das Cortinas* voou da minha estante: *cinco folhas* espalhadas pelo teatro.', expr: 'neutral' },
          { say: BEMOL, text: 'Uma na *Bilheteria*, uma na *Plateia*, uma nos *Camarins*, uma nas *Coxias*… e uma subiu nos caixotes do *Depósito*. Folha de partitura adora um lugar alto.', expr: 'neutral' },
          { say: 'veu', text: 'Na Plateia e nas Coxias tem holofote. Eu cubro vocês.', expr: 'happy' },
          { quest: 'x4_partituras', op: 'start' }, { set: 'x4_partituras_pedido' },
        ],
      },
      { say: BEMOL, text: 'Vamos ensaiar? Eu rejo, você bate no tempo: aperte quando a bolinha passar no círculo. Nem antes, nem depois. *No* tempo.', expr: 'happy' },
      {
        choice: ['“Ensaio da Abertura.”', '“Sinfonia Completa.”', '“Agora não.”'],
        branches: [
          replay(
            { minigame: 'ritmo', title: 'Abertura das Cortinas', notes: 16, bpm: 100, need: 12, seed: 4 },
            'x4_abertura_ok',
            [
              { say: BEMOL, text: 'Bravo! Bravíssimo! Nem a orquestra inteira tocava tão no tempo. Tome, dois *Tinteiros Duplos* do meu estojo.', expr: 'happy' },
              { give: 'tinta_dupla', n: 2 },
            ],
            [{ say: BEMOL, text: 'Bis! Afinadíssimo. Umas Folhas para o músico.', expr: 'happy' }, { gain: 'folhas', n: 10 }],
            [{ say: BEMOL, text: 'Atravessou o compasso! Escute a música, não só os olhos: aperte *quando a bolinha encostar* no círculo.', expr: 'neutral' }],
          ),
          [{
            if: 'x4_partituras_ok',
            then: replay(
              { minigame: 'ritmo', title: 'Sinfonia das Cortinas', notes: 24, bpm: 112, need: 18, seed: 9 },
              'x4_sinfonia_ok',
              [
                { say: BEMOL, text: 'A Sinfonia inteira! Sem errar o grande final! O teatro inteiro ouviu, até o eco aplaudiu.', expr: 'happy' },
                { gain: 'vigorMax', n: 2 }, { gain: 'folhas', n: 30 },
                { toast: '+2 de Vigor máximo' },
              ],
              [{ say: BEMOL, text: 'De novo, e com mais sentimento! Folhas para o solista.', expr: 'happy' }, { gain: 'folhas', n: 12 }],
              [{ say: BEMOL, text: 'Quase! A Sinfonia é longa: respire nas pausas e não corra no final.', expr: 'neutral' }],
            ),
            else: [{ say: BEMOL, text: 'A Sinfonia Completa? Sem as *cinco folhas* da partitura? Impossível! Primeiro, ache a música.', expr: 'neutral' }],
          }],
          [{ say: BEMOL, text: 'Pausa de semínima. Volte quando quiser.', expr: 'neutral' }],
        ],
      },
    ],
  }],

  x4_piano: [{ say: 'rosinha', text: 'Um piano de cauda de papelão. As teclas pretas são de cartolina e as brancas de papel-cartão. Uma delas desafina de propósito: o Maestro diz que é "personalidade".', expr: 'happy' }],
  x4_tambor: [
    { say: 'rosinha', text: 'Um tambor enorme com a pele de papel-manteiga. Tomo, não bate! …Bateu.', expr: 'worried' },
    { sfx: 'baque' },
    { if: '!x4_tambor_folhas', then: [{ say: 'rosinha', text: 'Caiu um punhado de Folhas de dentro! Alguém escondeu o troco do bilhete aí.', expr: 'happy' }, { gain: 'folhas', n: 6 }, { set: 'x4_tambor_folhas' }] },
  ],
  x4_mural_ensaio: [{ say: 'rosinha', text: 'O quadro de avisos da orquestra: “Ensaio todo dia às sete. Quem atrasar toca triângulo.” Embaixo, em letra miúda: “Quem tocar triângulo bem vira solista.”', expr: 'happy' }],
};

export const PACK: ExtraPack = {
  rooms,
  scripts,
  models: ['x4_ensaio'],
  keyItems: {
    x4_partitura: { name: 'Folha de Partitura', desc: 'Uma folha da *Sinfonia das Cortinas*, do Maestro Bemol. As notas ainda tremem um pouquinho no papel.', icon: 'pagina' },
  },
  quests: {
    x4_partituras: { id: 'x4_partituras', talk: true, title: 'Partituras ao Vento', giver: BEMOL, chapter: 4, desc: 'A *Sinfonia das Cortinas* do Maestro Bemol se espalhou: *5 folhas* na Bilheteria, na Plateia, nos Camarins, nas Coxias e no alto do *Depósito de Cenários*.', need: 'item:x4_partitura>=5', reward: { folhas: 70, items: { bala_goma: 2 } } },
    x4_terceiro_sinal: { id: 'x4_terceiro_sinal', talk: true, title: 'O Terceiro Sinal', giver: SARRAFO, chapter: 4, desc: 'O *Sinetão do Terceiro Sinal* não para de tocar no *Palco Giratório*, no alto dos caixotes do Depósito de Cenários. Cale o sino para a peça poder começar.', need: 'x4_sinetao_vencido', reward: { folhas: 50, items: { tinta_dupla: 1, bala_goma: 1 } } },
  },
  enemies: {
    x4_boneco: {
      id: 'x4_boneco', name: 'Boneco de Ventríloquo', rig: 'fantoche', hp: 9, atk: 2, def: 1, flippable: true, tier: 5,
      marcos: 13, folhas: 8, drops: [['bala_goma', 0.12]],
      attacks: [{ id: 'dois_tempos', name: 'Falar Pelos Dois', kind: 'dois_tempos', dmg: 2, hits: 2, weight: 1 }, { id: 'bote', name: 'Queixo de Madeira', kind: 'bote', dmg: 3, weight: 1 }],
      card: 'Boneco de ventríloquo esquecido no depósito. Sem o artista, decidiu falar sozinho, e fala com duas vozes ao mesmo tempo.',
      examine: '*Defesa 1*. Ele fala *duas vezes*: duas defesas seguidas. Um *Carimbo* vira ele e o queixo emperra.',
    },
    x4_sinetao: {
      id: 'x4_sinetao', name: 'Sinetão do Terceiro Sinal', rig: 'sineta', hp: 28, atk: 3, def: 1, tier: 5, miniboss: true, scale: 1.8, minion: 'sineta',
      marcos: 60, folhas: 45, drops: [['tinta_dupla', 1]],
      attacks: [
        { id: 'po', name: 'Terceiro Sinal', kind: 'po', dmg: 2, weight: 2 },
        { id: 'clava', name: 'Badalo de Bronze', kind: 'clava', dmg: 4, weight: 1 },
        { id: 'invocar', name: 'Chamar o Elenco', kind: 'invocar', dmg: 0, weight: 1 },
      ],
      card: 'O sino de bronze que avisa "a peça vai começar". Os grampos caíram de tanto badalar; agora ele só badala, e badala, e badala.',
      examine: '*Defesa 1*. O *Terceiro Sinal* pega o grupo todo e o *Badalo* tira 4. Ele chama *sinetinhas* com espinhos: Pena nelas!',
    },
  },
  hunts: [{ id: 'x4_c_bastidores', title: 'Bastidores Lotados', chapter: 4, targets: ['x4_boneco', 'leque', 'sineta'], count: 8, where: 'Depósito de Cenários, Fosso e Coxias', marcos: 27, folhas: 36 }],
  patch(r) {
    // the depot opens from the right side of the orchestra pit
    r.fosso.exits.push({ x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'x4_deposito', spawn: [-11.3, 2], face: 1 });
    r.fosso.props.push({ sprite: 'scenery/vila/placa', x: 12.0, z: 0.0, s: 0.85, pop: 0.3, flip: true });
    r.fosso.objects.push({ kind: 'inspect', id: 'x4_placa_fosso', x: 11.6, z: 0.6, r: 1.0, script: 'x4_placa_fosso' });
    r.fosso.enemies.push({ id: 'x4_fos_grupo', party: ['holofote', 'x4_boneco'], x: 0.4, z: 3.0, patrol: [[-2, 3.6], [2.4, 2.4]] });
    r.fosso.hints.unshift({ cond: '!x4_deposito_chegou', text: 'À *direita* do fosso tem uma passagem para o *Depósito de Cenários*.' });
    r.coxias_2.enemies.push({ id: 'x4_cx2_grupo', party: ['leque', 'x4_boneco'], x: -5.6, z: 2.8, patrol: [[-7.4, 2.2], [-4, 3.8]], cond: 'contrarregra_vencido' });
    // the five sheets of the Sinfonia das Cortinas
    r.bilheteria.objects.push(partitura('x4_part_bil', -9.6, 4.0));
    r.plateia.objects.push(partitura('x4_part_pla', -3.6, 1.8));
    r.camarins.objects.push(partitura('x4_part_cam', -11.2, 1.4));
    r.coxias_2.objects.push(partitura('x4_part_cx2', -3.6, 3.8));
  },
};
