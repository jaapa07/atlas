/**
 * Extras — Capítulo 8: Arquivo do Mundo.
 *  - Área opcional (pelo fundo do Portal): Mapoteca Desbotada (escalada + trinco do Ferrolho), Sótão das Traças (minichefe
 *    Bibliófaga) e Corredor das Erratas (runa do Fennec, vão da Pipa, parede da Turfa).
 *  - Casa: Oficina de Restauro (prensa emperrada: Ferrolho; bastidor de costura: ritmo).
 *  - Pedidos: Fichas Perdidas (Dona Brochura, 6 fichas pelo Arquivo), A Bibliófaga (Dona Brochura, minichefe) e,
 *    depois do fim, A Capa Vazia (Cólofon, superchefe no Ateliê atrás do Corredor, também aberto pela Torre das 50 Páginas).
 *  - Minijogos: Carimbo de Catalogação (alvo, fichário da Mapoteca) e Costura no Compasso (ritmo, Oficina de Restauro).
 */
import type { ExtraPack } from './types';
import type { PropDef, Rect, RoomDef } from '../rooms';
import type { Step } from '../script';

const R = 'scenery/arquivo/';
const MAIN: Rect = { x0: -12.4, x1: 12.4, z0: -1.1, z1: 4.4 };
const FLOOR: Rect = { x0: -7.4, x1: 7.4, z0: -1.1, z1: 4.4 };
const stacks = { id: `${R}fundo_arquivo`, z: -6, w: 46, y: -1.2 };
const TWO: Rect[] = [{ x0: -12.4, x1: -1.5, z0: -1.1, z1: 4.4 }, { x0: 3.7, x1: 12.4, z0: -1.1, z1: 4.4 }];
const FICHA = 'scenery/objetos/x8_ficha';

const shelf = (x: number, z: number, s = 0.8, pop = 0.1, flip = false): PropDef => ({ sprite: `${R}estante`, x, z, s, pop, flip, block: [2.6 * s, 0.8] });
const pile = (x: number, z: number, s = 0.7, pop = 0.2, flip = false): PropDef => ({ sprite: `${R}pilha_livros`, x, z, s, pop, flip });
const candle = (x: number, z: number, pop = 0.3): PropDef => ({ sprite: 'scenery/porao/vela', x, z, sway: 'chama', pop });
/** A column of living shelves across the path that slides away while `open` holds (same look as the chapter's gates). */
const shelfGate = (id: string, x: number, open: string, pop = 0.2): PropDef[] => [0, 1.6, 3.2].map((z, i) => ({
  sprite: `${R}estante`, id: `${id}_${i}`, x, z: z - 0.1, s: 0.42, pop: pop + i * 0.04, parts: ['main'], partIf: { main: `!${open}` }, block: [1.4, 1.6], blockIf: `!${open}`,
}));

/** Replayable minigame wrapper: the first win pays `first`, later wins a few Folhas. */
const replay = (game: Step, firstFlag: string, first: Step[], again: string, lose: string): Step[] => [
  game,
  {
    if: 'mg_ok',
    then: [{ if: `!${firstFlag}`, then: [{ set: firstFlag }, ...first], else: [{ say: 'rosinha', text: again, expr: 'happy' }, { gain: 'folhas', n: 9 }] }],
    else: [{ say: 'rosinha', text: lose, expr: 'worried' }],
  },
];
/** A lost catalogue card found: count it and nudge towards Dona Brochura. */
const ficha = (line: string): Step[] => [
  { say: 'rosinha', text: line, expr: 'happy' },
  { if: 'x8_fichas_pedido', then: [{ say: 'rosinha', text: 'Mais uma *Ficha Perdida* pra Dona Brochura!', expr: 'happy' }] },
];

const rooms: Record<string, RoomDef> = {
  // ------------------------------------------------------------------ área opcional: a Mapoteca
  x8_mapoteca: {
    id: 'x8_mapoteca', name: 'Mapoteca Desbotada', region: 'arquivo', music: 'arquivo', stage: 'arquivo', dark: true,
    ground: `${R}chao_arquivo`, backdrop: stacks, platformMat: 'pedra',
    walk: [MAIN, { x0: -12.4, x1: -4.4, z0: -3.2, z1: -0.6 }],
    platforms: [
      { x0: -7.0, x1: -4.4, z0: -3.2, z1: -1.1, h: 0.9 },
      { x0: -9.6, x1: -7.0, z0: -3.2, z1: -1.1, h: 1.8 },
      { x0: -12.4, x1: -9.6, z0: -3.2, z1: -1.1, h: 2.7 },
    ],
    props: [
      { sprite: '', model: 'x8_fichario', x: -0.6, z: -2.6, pop: 0.05, block: [2.8, 1.0] },
      { sprite: '', model: 'x8_porta', x: 8.4, z: -2.5, pop: 0.05, block: [2.4, 0.6] },
      shelf(3.0, -2.8, 0.8, 0.08), shelf(11.4, -2.6, 0.8, 0.12, true),
      { sprite: `${R}estante`, x: -11.0, z: -3.6, y: 2.7, s: 0.5, pop: 0.3 },
      ...shelfGate('x8m_gate', 4.6, 'x8_mapo_portao', 0.15),
      pile(-2.6, -1.6, 0.6, 0.18), pile(11.8, 4.3, 0.6, 0.25, true), pile(-11.8, 4.4, 0.5, 0.3),
      candle(1.6, -1.3), candle(6.4, -1.3),
    ],
    npcs: [{ id: 'brochura', rig: 'brochura', x: -2.4, z: 0.6, talk: 'x8_brochura', face: -1 }],
    enemies: [{ id: 'x8m_tracas', party: ['etiqueta', 'x8_traca_tomo'], x: 9, z: 2.4, patrol: [[6.6, 1.2], [11, 3.6]] }],
    objects: [
      { kind: 'inspect', id: 'x8_fichario', x: -0.6, z: -1.1, r: 1.3, script: 'x8_fichario' },
      { kind: 'latch', id: 'x8_trinco_mapoteca', x: 3.4, z: 3.6, done: 'x8_mapo_portao', script: 'x8_mapo_portao' },
      { kind: 'leaf', id: 'x8m_f1', x: -5.6, z: -2.2, y: 0.9, n: 2 },
      { kind: 'pickup', id: 'x8_ficha_mapoteca', x: -8.3, z: -2.4, y: 1.8, item: 'x8_ficha', sprite: FICHA },
      { kind: 'door', id: 'x8_porta_restauro', x: 8.4, z: -1.2, w: 1.4, to: 'x8_restauro', spawn: [0, 3.4] },
      { kind: 'chest', id: 'bau_x8_mapoteca', x: 11.2, z: 3.6, item: 'marcapagina', n: 1 },
      { kind: 'crate', id: 'x8m_cx', x: -11.6, z: 3.6, leaves: 3 },
      { kind: 'ink', id: 'x8m_n1', x: 6.0, z: 4.0, n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'portal', spawn: [2.4, -1.6], face: 1 },
      { x0: -12.4, x1: -10.0, z0: -3.8, z1: -3.2, to: 'x8_sotao', spawn: [-11.3, 2], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'x8_corredor', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'x8_mapoteca_chegada', cond: '!x8_mapoteca_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!x8_fichas_pedido', text: 'É a *Dona Brochura*, a bibliotecária da vila! O que ela faz aqui no Arquivo?' },
      { cond: '!x8_mapo_portao', text: 'Uma fileira de estantes trancada por um *trinco*. Fique de frente para ele e chame o *Ferrolho*.' },
      { text: 'Os blocos de arquivo à esquerda sobem em degraus até um *sótão*: pule de um para o outro.' },
    ],
  },

  x8_sotao: {
    id: 'x8_sotao', name: 'Sótão das Traças', region: 'arquivo', music: 'estantes', stage: 'arquivo', dark: true,
    ground: `${R}chao_arquivo`, backdrop: stacks,
    walk: [MAIN],
    props: [
      { sprite: '', model: 'x8_ninho', x: 6.4, z: -2.8, pop: 0.05, block: [3.4, 1.0] },
      shelf(-9.8, -2.6, 0.9, 0.06), shelf(-3.8, -2.8, 0.8, 0.1, true), shelf(11.6, -2.4, 0.7, 0.14, true),
      pile(-6.6, -1.8, 0.7, 0.16), pile(1.6, -2.0, 0.6, 0.2, true), pile(11.6, 4.3, 0.6, 0.3),
      candle(-1.0, -1.3), candle(9.8, -1.2),
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'x8_sotao_chefe', area: { x0: -6, x1: 12.4, z0: -1.1, z1: 4.4 }, script: 'x8_bibliofaga', cond: '!x8_bibliofaga_vencida', once: true },
      { kind: 'chest', id: 'bau_x8_sotao', x: 9.6, z: 0.4, item: 'x8_ficha', n: 1, script: 'x8_bau_sotao' },
      { kind: 'chest', id: 'bau_x8_sotao_cha', x: 11.2, z: 2.6, item: 'cha_odila', n: 1 },
      { kind: 'leaf', id: 'x8s_f1', x: -11.4, z: 3.8, n: 3 },
      { kind: 'ink', id: 'x8s_n1', x: 3.6, z: 4.0, n: 2 },
    ],
    exits: [{ x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'x8_mapoteca', spawn: [-3.6, 0.6], face: 1 }],
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!x8_bibliofaga_vencida', text: 'Um ninho enorme de papel picado… e um barulhinho de mastigação.' },
      { text: 'O sótão ficou quieto. Só sobraram umas aparas de papel e o cheiro de livro velho.' },
    ],
  },

  x8_corredor: {
    id: 'x8_corredor', name: 'Corredor das Erratas', region: 'arquivo', music: 'estantes', stage: 'estantes', dark: true,
    ground: `${R}chao_arquivo_vao`, backdrop: stacks,
    walk: [...TWO, { x0: 9.2, x1: 11.6, z0: -2.6, z1: -1 }],
    props: [
      shelf(-10, -2.6, 0.9, 0.05), shelf(-5.4, -2.8, 0.8, 0.1, true), shelf(6.6, -2.8, 0.8, 0.12),
      pile(-11.6, 4.3, 0.6, 0.25), pile(12, 4.2, 0.5, 0.3, true),
      candle(-3.0, -1.3), candle(5.0, -1.3),
    ],
    npcs: [],
    enemies: [{ id: 'x8c_borrachas', party: ['borracha_viva', 'x8_traca_tomo'], x: -7, z: 2.4, patrol: [[-9.6, 1.2], [-4.6, 3.6]] }],
    objects: [
      { kind: 'glyph', id: 'x8_runa_corredor', x: -8.4, z: 0.2, done: 'x8_runa_corredor', script: 'x8_runa_corredor' },
      { kind: 'gap', id: 'x8_vao_corredor', x0: -1.4, x1: 3.6, z0: -1.1, z1: 4.4 },
      { kind: 'pickup', id: 'x8_ficha_corredor', x: 11.4, z: 3.9, item: 'x8_ficha', sprite: FICHA },
      { kind: 'dig', id: 'x8_parede_corredor', x: 10.4, z: -1.4, done: 'x8_furo_corredor', w: 2.8 },
      { kind: 'chest', id: 'bau_x8_corredor', x: 7.2, z: 3.6, item: 'tinta_dupla', n: 1 },
      { kind: 'leaf', id: 'x8c_f1', x: -11.4, z: 3.8, n: 2 },
      { kind: 'ink', id: 'x8c_n1', x: 5.0, z: 0.2, n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'x8_mapoteca', spawn: [11.3, 2], face: -1 },
      { x0: 9.2, x1: 11.6, z0: -3.2, z1: -2.6, to: 'x8_atelie', spawn: [11.3, 2], face: -1, cond: 'encadernador_vencido', locked: 'x8_atelie_trancado' },
    ],
    onEnter: { script: 'x8_corredor_chegada', cond: '!x8_corredor_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { text: 'Inscrição escondida: *Fennec*. Vão sem fundo: *Pipa*. Parede de papelão: *Turfa*. Troque de parceiro no menu.' },
      { cond: '!encadernador_vencido', text: 'Atrás do papelão, uma porta costurada com linha dourada. Ela não abre enquanto o Encadernador costurar o mundo.' },
    ],
  },

  // ------------------------------------------------------------------ casa: Oficina de Restauro
  x8_restauro: {
    id: 'x8_restauro', name: 'Oficina de Restauro', region: 'arquivo', music: 'arquivo', stage: 'arquivo',
    ground: 'scenery/casa/chao_madeira', backdrop: stacks,
    walk: [FLOOR],
    props: [{ sprite: '', model: 'x8_restauro', x: 0, z: 0, pop: 0.02 }],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'latch', id: 'x8_trinco_prensa', x: -5.0, z: -0.6, done: 'x8_prensa_ok', script: 'x8_prensa' },
      { kind: 'inspect', id: 'x8_bastidor', x: 4.2, z: -1.0, r: 1.3, script: 'x8_bastidor' },
      { kind: 'inspect', id: 'x8_varal', x: -0.4, z: -1.0, r: 1.2, script: 'x8_varal' },
      { kind: 'chest', id: 'bau_x8_restauro', x: 6.4, z: 3.4, item: 'remendo', n: 2 },
      { kind: 'crate', id: 'x8r_cx', x: -6.6, z: 3.2, leaves: 3 },
      { kind: 'leaf', id: 'x8r_f1', x: 1.8, z: 3.8, n: 2 },
    ],
    exits: [{ x0: -1.4, x1: 1.4, z0: 4.5, z1: 6, to: 'x8_mapoteca', spawn: [8.4, -0.3], face: 1 }],
    onEnter: { script: 'x8_restauro_chegada', cond: '!x8_restauro_entrou' },
    cam: [-1.2, 1.2],
    hints: [
      { cond: '!x8_prensa_ok', text: 'A prensa de livros está emperrada, com alguma coisa presa entre as tábuas. Um empurrão do *Ferrolho* resolve.' },
      { cond: '!x8_costura_ok', text: 'O bastidor de costura tem uma lombada pela metade. *Examine* e costure no compasso.' },
      { text: 'Aqui os livros machucados do Arquivo vêm se recuperar: cola, linha, prensa e muita paciência.' },
    ],
  },

  // ------------------------------------------------------------------ depois do fim: o Ateliê da Capa Vazia
  x8_atelie: {
    id: 'x8_atelie', name: 'Ateliê da Capa Vazia', region: 'arquivo', music: 'estantes', stage: 'arquivo', dark: true,
    ground: `${R}chao_arquivo`, backdrop: stacks,
    walk: [MAIN],
    props: [
      { sprite: '', model: 'x8_atelie', x: 0.4, z: -2.8, pop: 0.05, block: [4.4, 1.2] },
      shelf(-9.6, -2.6, 0.9, 0.06), shelf(-5.0, -2.8, 0.8, 0.1, true), shelf(6.2, -2.8, 0.8, 0.12), shelf(10.6, -2.6, 0.9, 0.14, true),
      pile(-11.8, 4.3, 0.6, 0.25), pile(11.8, 4.3, 0.6, 0.3, true),
      candle(-2.8, -1.3), candle(3.6, -1.3),
    ],
    npcs: [{ id: 'colofon', rig: 'encadernador', x: -4.4, z: 0.8, talk: 'x8_colofon', face: 1, cond: 'cap8_fim' }],
    enemies: [],
    objects: [
      { kind: 'inspect', id: 'x8_capa_suporte', x: 0.4, z: -1.2, r: 1.4, script: 'x8_capa_suporte' },
      { kind: 'chest', id: 'bau_x8_atelie', x: 8.6, z: 3.6, item: 'cha_odila', n: 1 },
      { kind: 'leaf', id: 'x8a_f1', x: -8.4, z: 3.8, n: 3 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'torre_paginas', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'x8_corredor', spawn: [10.4, 0.6], face: -1 },
    ],
    onEnter: { script: 'x8_atelie_chegada', cond: '!x8_atelie_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!x8_capa_vencida', text: 'A capa de couro do Encadernador ficou para trás, pendurada num suporte… e ela *se mexe* sozinha. Fale com o *Cólofon*.' },
      { text: 'A Torre das 50 Páginas fica à esquerda; à direita, o Corredor das Erratas leva de volta ao Arquivo.' },
    ],
  },
};

const scripts: Record<string, Step[]> = {
  // ------------------------------------------------------------------ Mapoteca
  x8_mapoteca_chegada: [
    { set: 'x8_mapoteca_chegou' },
    { say: 'rosinha', text: 'Uma sala inteira de mapas antigos… só que todos *desbotados*. As linhas estão sumindo, Tomo. Até os nomes das cidades.', expr: 'worried' },
    { say: 'rosinha', text: 'E aquela senhora de óculos com um carrinho de livros é… a *Dona Brochura*? Da biblioteca da vila?!', expr: 'happy' },
  ],
  x8_brochura: [{
    if: 'item:x8_ficha>=6 && !x8_fichas_ok',
    then: [
      { say: 'brochura', text: 'Seis! As seis fichas do catálogo! Deixe eu ver… “Vila”, “Bosque”, “Deserto”, “Cidade”, “Teatro”… e “Atlas das Dobras: ver também *Tomo*”.', expr: 'happy' },
      { take: 'x8_ficha', n: 6 },
      { sfx: 'restaura' }, { vfx: 'dourados', at: [-2.4, 3, -1.4], scale: 2.2 },
      { set: 'x8_fichas_ok' },
      { say: 'rosinha', text: 'Olha os mapas da parede! As linhas estão voltando, uma por uma, como se alguém passasse caneta por cima!', expr: 'happy' },
      { say: 'brochura', text: 'Um mapa só desbota quando ninguém sabe mais onde ele está guardado. Agora todo mundo sabe. Tome, menino: é o fôlego de quem já subiu muita escada de biblioteca.', expr: 'happy' },
      { gain: 'vigorMax', n: 2 },
      { quest: 'x8_fichas', op: 'done' },
    ],
    else: [{
      if: 'x8_bibliofaga_vencida && x8_bibliofaga_pedido && !x8_bibliofaga_ok',
      then: [
        { say: 'brochura', text: 'O sótão está quieto! Nada de *crec-crec-crec* em cima da minha cabeça. Você venceu a Bibliófaga, menino?', expr: 'happy' },
        { say: 'rosinha', text: 'Venceu! E ela prometeu só comer rascunho de agora em diante.', expr: 'happy' },
        { say: 'brochura', text: 'Rascunho ela pode. Rascunho é pra isso mesmo. Leve estes marcadores; nunca mais perca a página.', expr: 'happy' },
        { set: 'x8_bibliofaga_ok' },
        { quest: 'x8_bibliofaga', op: 'done' },
      ],
      else: [{
        if: 'x8_fichas_pedido',
        then: [
          { if: '!x8_fichas_ok', then: [{ say: 'brochura', text: 'As fichas sumiram pelo Arquivo todo: uma no alto desses blocos, uma no sótão, duas no Corredor das Erratas, uma na Oficina de Restauro… e uma no meio do *Mar de Rasuras*, nas Estantes Vivas.', expr: 'neutral' }] },
          { if: '!x8_bibliofaga_vencida', then: [{ say: 'brochura', text: 'E cuidado com o *sótão*. Tem uma traça do tamanho de um dicionário lá em cima. A *Bibliófaga*. Ela come índice!', expr: 'worried' }] },
          { if: 'x8_fichas_ok && x8_bibliofaga_ok', then: [{ say: 'brochura', text: 'Catálogo em ordem, sótão em silêncio. Se um dia quiser trabalhar numa biblioteca, a vaga é sua. O salário é em chá.', expr: 'happy' }] },
        ],
        else: [
          { say: 'brochura', text: 'Tomo! E a Rosinha! Eu sabia. Quando as páginas da biblioteca começaram a voar pela janela, eu segui as páginas. Dei aqui.', expr: 'happy' },
          { say: 'brochura', text: 'Isto é a *Mapoteca*. Cada mapa do mundo tem uma ficha no catálogo dizendo onde está guardado. O Encadernador espalhou as fichas, e agora os mapas estão *desbotando*.', expr: 'worried' },
          { say: 'brochura', text: 'Faltam *seis Fichas de Catálogo*. E tem mais: alguma coisa no *sótão* anda roendo as gavetas. Uma traça enorme, a *Bibliófaga*.', expr: 'worried' },
          { say: 'rosinha', text: 'A gente acha as fichas *e* dá um jeito na traça. Mapa desbotado, aqui não!', expr: 'happy' },
          { set: 'x8_fichas_pedido' }, { set: 'x8_bibliofaga_pedido' },
          { quest: 'x8_fichas', op: 'start' },
          { quest: 'x8_bibliofaga', op: 'start' },
        ],
      }],
    }],
  }],
  x8_fichario: [
    { say: 'rosinha', text: 'O fichário da Mapoteca. As fichas novas chegam voando do Arquivo inteiro, e cada uma precisa de um *carimbo* antes de cair na gaveta.', expr: 'neutral' },
    { say: 'rosinha', text: '*Carimbo de Catalogação*: carimbe dez fichas antes que elas fujam de novo pelas estantes?', expr: 'happy' },
    {
      choice: ['“Carimbar as fichas!”', '“Agora não.”'],
      branches: [
        replay(
          { minigame: 'alvo', title: 'Carimbo de Catalogação', time: 24, need: 10, sprite: 'scenery/objetos/alvo', spots: [[-9.6, 0.6], [-7.2, 3.2], [-4.6, 1.0], [-2.0, 3.6], [0.6, 1.4], [2.6, 3.4], [-6.0, 2.2], [-10.8, 3.4], [1.4, 0.2], [-3.4, 2.4], [-8.4, 1.4]] },
          'x8_catalogo_ok',
          [
            { sfx: 'restaura' },
            { say: 'brochura', text: 'Dez fichas, dez carimbos, nenhuma torta! Isso sim é catalogação. Tome, do meu carrinho: chá da Mestra Odila, que ela deixa sempre por perto.', expr: 'happy' },
            { give: 'cha_odila', n: 1 }, { give: 'tinteiro', n: 2 },
          ],
          'Gaveta cheia de novo! A Dona Brochura pagou o serviço em Folhas.',
          'Fugiram pras estantes! Fique no *meio* da sala e vá até cada ficha assim que ela pousar.',
        ),
        [{ say: 'rosinha', text: 'As fichas não param de chegar. O fichário espera.', expr: 'neutral' }],
      ],
    },
  ],
  x8_mapo_portao: [
    { sfx: 'porta' },
    { say: 'rosinha', text: 'O trinco cedeu e a fileira de estantes deslizou pro lado! Tem uma porta lá no fundo: *Oficina de Restauro*.', expr: 'happy' },
  ],

  // ------------------------------------------------------------------ Sótão: a Bibliófaga
  x8_bibliofaga: [
    { music: null },
    { sfx: 'asas' }, { shake: 0.15 },
    { cam: [4, 0], time: 0.8 },
    { spawn: 'Bibliófaga', rig: 'traca_rainha', at: [6, 1.4], clip: 'idle', face: -1 },
    { say: 'Bibliófaga', text: '^Crec. Crec. Crec. Hmmm… índice remissivo. Glossário. Uma errata inteira, que delícia.^', expr: 'neutral' },
    { say: 'rosinha', text: 'Ela está comendo o catálogo! Por isso os mapas lá embaixo estão desbotando!', expr: 'worried' },
    { say: 'Bibliófaga', text: '^Um cartógrafo! Cartógrafo tem gosto de mapa fresquinho. Filhotes! Hora do lanche!^', expr: 'neutral' },
    { say: 'rosinha', text: 'Ela voa, Tomo. A *Pena* derruba, e aí é carimbo! E fica de olho na tinta: ela *rói* o tinteiro.', expr: 'worried' },
    { remove: 'Bibliófaga' },
    { battle: ['x8_bibliofaga', 'x8_traca_tomo'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'x8_bibliofaga_vencida' },
    { spawn: 'Bibliófaga', rig: 'traca_rainha', at: [6, 1.4], clip: 'idle', face: -1 },
    { expr: 'Bibliófaga', e: 'hurt' },
    { say: 'Bibliófaga', text: 'Crec… está bem. Eu paro com o catálogo. Mas eu preciso comer *alguma* coisa.', expr: 'hurt' },
    { say: 'rosinha', text: 'Rascunho! Papel amassado, folha de ensaio, conta de padaria. Tem um montão no mundo e ninguém sente falta.', expr: 'happy' },
    { say: 'Bibliófaga', text: 'Rascunho… crocante… Tem uma ficha que eu não consegui engolir no baú. Pode levar. Estava dura.', expr: 'neutral' },
    { remove: 'Bibliófaga' },
    { cam: null },
    { music: 'estantes' },
  ],
  x8_bau_sotao: ficha('Uma *Ficha de Catálogo* meio mordida: “Mapa do Bosque das Lanternas, gaveta 3”. Ainda dá pra ler!'),

  // ------------------------------------------------------------------ Corredor das Erratas
  x8_corredor_chegada: [
    { set: 'x8_corredor_chegou' },
    { say: 'rosinha', text: 'O Corredor das Erratas: onde o Arquivo guarda tudo o que foi escrito errado. Até o chão tem um *buraco* de página arrancada.', expr: 'neutral' },
    { say: 'rosinha', text: 'Isso pede a turma toda: *Fennec* lê, *Pipa* plana, *Turfa* cava.', expr: 'happy' },
  ],
  x8_runa_corredor: [
    { say: 'fennec', text: 'Tinta invisível numa errata! Diz: “Onde se lê *perdida*, leia-se *achada*”. E olha o que estava escondido atrás da letra…', expr: 'happy' },
    { give: 'x8_ficha', n: 1 },
    ...ficha('Uma *Ficha de Catálogo*: “Mapa do Deserto dos Relógios, gaveta 5, *ao contrário*”.'),
  ],
  x8_atelie_trancado: [
    { say: 'rosinha', text: 'Atrás do papelão tem uma porta, costurada com *linha dourada*. A linha do Encadernador. Não dá pra puxar.', expr: 'worried' },
    { say: 'rosinha', text: 'Quando ele parar de costurar o mundo, aposto que essa linha se solta sozinha.', expr: 'neutral' },
  ],

  // ------------------------------------------------------------------ Oficina de Restauro
  x8_restauro_chegada: [
    { set: 'x8_restauro_entrou' },
    { say: 'rosinha', text: 'Uma oficina de restauro! Cola, linha, agulhas, uma prensa enorme… e livros enfaixados como se fossem pacientes.', expr: 'happy' },
    { say: 'rosinha', text: 'A prensa está emperrada com alguma coisa presa no meio. E o bastidor tem uma lombada costurada só até a metade.', expr: 'neutral' },
  ],
  x8_prensa: [
    { sfx: 'restaura' },
    { say: 'ferrolho', text: 'Uma trombada bem dada e… destravou! A prensa estava apertando um envelope esse tempo todo.', expr: 'happy' },
    { give: 'x8_ficha', n: 1 },
    ...ficha('Dentro do envelope, uma *Ficha de Catálogo*: “Mapa do Arquipélago de Tinta, gaveta 7, *molhada*”.'),
  ],
  x8_varal: [
    { say: 'rosinha', text: 'Um varal de páginas secando depois de lavadas. Cada uma com um prendedor de roupa e uma etiqueta: “Não dobrar. Ela já sofreu o bastante.”', expr: 'happy' },
  ],
  x8_bastidor: [
    { say: 'rosinha', text: 'O bastidor de costura: a lombada de um livro do Arquivo, costurada só até a metade. Cada ponto tem que entrar *no compasso*, senão a linha embola.', expr: 'neutral' },
    { say: 'rosinha', text: '*Costura no Compasso*? Agulha pra baixo, agulha pra cima, sem pular ponto.', expr: 'happy' },
    {
      choice: ['“Costurar!”', '“Depois.”'],
      branches: [
        replay(
          { minigame: 'ritmo', title: 'Costura no Compasso', notes: 16, bpm: 96, need: 12, seed: 8 },
          'x8_costura_ok',
          [
            { sfx: 'restaura' },
            { say: 'rosinha', text: 'Lombada inteira, pontos retinhos… e o livro abriu sozinho, todo contente! De dentro caiu um *tinteiro de restaurador*: tinta que nunca acaba de vez.', expr: 'happy' },
            { gain: 'tintaMax', n: 2 },
          ],
          'Mais um livro costurado! Os pacientes da oficina juntaram umas Folhas pra você.',
          'A linha embolou! Aperte *quando a bolinha cruza o círculo*, nem antes nem depois.',
        ),
        [{ say: 'rosinha', text: 'O livro espera. Ele já está acostumado a ficar aberto.', expr: 'neutral' }],
      ],
    },
  ],

  // ------------------------------------------------------------------ Ateliê da Capa Vazia (depois do fim)
  x8_atelie_chegada: [
    { set: 'x8_atelie_chegou' },
    { say: 'rosinha', text: 'Um ateliê escondido entre a Torre e o Arquivo… e aquilo pendurado no suporte é a *capa de couro* do Encadernador!', expr: 'worried' },
    { say: 'rosinha', text: 'Ela está… *respirando*? Tomo, capa não respira.', expr: 'worried' },
  ],
  x8_capa_suporte: [{
    if: 'x8_capa_vencida',
    then: [{ say: 'rosinha', text: 'A capa agora é só uma capa: dobrada, quietinha, com um rabisco de giz que diz “ESTE LADO PARA CIMA”. Do jeito que tem que ser.', expr: 'happy' }],
    else: [{ say: 'rosinha', text: 'A capa vazia se remexe no suporte. Toda vez que a gente chega perto, as costuras dela apertam. Melhor falar com o *Cólofon* antes.', expr: 'worried' }],
  }],
  x8_colofon: [{
    if: 'x8_capa_vencida',
    then: [{ say: 'colofon', text: 'A capa descansa. E eu, pela primeira vez em séculos, estou rabiscando nas margens. Veja: um passarinho. Torto. Lindo.', expr: 'happy' }],
    else: [
      { if: '!x8_capa_pedido', then: [
        { say: 'colofon', text: 'Cartógrafo. Quando eu deixei de ser o Encadernador, a minha capa não quis vir junto. Ela ainda acredita no mundo liso, reto e sem rabiscos.', expr: 'neutral' },
        { say: 'colofon', text: 'Uma capa sem livro dentro é só uma ideia. E as ideias vazias são as mais teimosas. Ela vai tentar costurar o Arquivo de novo.', expr: 'worried' },
        { say: 'rosinha', text: 'Então a gente fecha essa capa de vez. Com o Tomo, a turma toda e muito rabisco.', expr: 'happy' },
        { set: 'x8_capa_pedido' },
        { quest: 'x8_capa', op: 'start' },
      ] },
      { say: 'colofon', text: 'Cuidado: ela conhece todos os meus golpes, e não sente cansaço. Leve chá, leve tinta. E *defenda* no instante certo: a linha dela é afiada.', expr: 'worried' },
      {
        choice: ['“Enfrentar a Capa Vazia.”', '“Ainda não.”'],
        branches: [
          [
            { music: null },
            { cam: [2, 0], time: 0.8 },
            { sfx: 'baque' }, { shake: 0.25 },
            { spawn: 'x8_capa', rig: 'encadernador', at: [2.4, 0.4], clip: 'idle', face: -1 },
            { say: 'narrador', text: 'A capa desce do suporte sem ninguém dentro. As mangas se enchem de vento e linha dourada. Do capuz vazio, só o barulho de agulha: *tchic, tchic, tchic*.' },
            { say: 'rosinha', text: 'Lá vamos nós, Tomo. A última costura do Arquivo!', expr: 'happy' },
            { remove: 'x8_capa' },
            { battle: ['x8_capa_vazia', 'agulha'], boss: true, music: 'chefe_final', noFlee: true },
            { set: 'x8_capa_vencida' },
            { cam: null },
            { music: 'estantes' },
            { sfx: 'restaura' }, { vfx: 'dourados', at: [0.4, 2.4, -2.4], scale: 2.4 },
            { say: 'colofon', text: 'Ela caiu dobrada… e alguém escreveu nela “ESTE LADO PARA CIMA”. Foi você, Rosinha?', expr: 'happy' },
            { say: 'rosinha', text: 'Foi! Agora ela é uma capa *rabiscada*. Capa rabiscada não costura o mundo de ninguém.', expr: 'happy' },
            { say: 'colofon', text: 'Obrigado, cartógrafo. Leve um pouco da força que eu gastei séculos guardando. Ela fica melhor com você.', expr: 'happy' },
            { gain: 'vigorMax', n: 3 },
            { gain: 'tintaMax', n: 2 },
            { quest: 'x8_capa', op: 'done' },
          ],
          [{ say: 'colofon', text: 'Ela espera. Capas sabem esperar: passam a vida fechadas.', expr: 'neutral' }],
        ],
      },
    ],
  }],
};

export const PACK: ExtraPack = {
  rooms,

  patch(r) {
    // Portal: uma passagem pelo fundo leva à Mapoteca Desbotada; e mais traças rondando a entrada
    r.portal.walk.push({ x0: 1.4, x1: 3.4, z0: -2.6, z1: -1 });
    r.portal.exits.push({ x0: 1.4, x1: 3.4, z0: -3.2, z1: -2.6, to: 'x8_mapoteca', spawn: [-11.3, 1.4], face: 1 });
    r.portal.props.push(pile(0.6, -2.2, 0.5, 0.3), pile(4.2, -2.0, 0.45, 0.32, true));
    r.portal.enemies.push({ id: 'x8_portal_tracas', party: ['grampo_vivo', 'x8_traca_tomo', 'etiqueta'], x: -7.6, z: 2.4, patrol: [[-10, 1.2], [-4, 3.4]], cond: 'arquivo_chegou' });
    r.portal.hints.unshift({ cond: '!x8_mapoteca_chegou', text: 'Entre as estantes do *fundo* tem uma passagem estreita. Cheiro de mapa velho.' });

    // Estantes Vivas — Mar de Rasuras: uma ficha na ilha do meio, debaixo dos holofotes
    r.estantes_2.objects.push({ kind: 'pickup', id: 'x8_ficha_rasuras', x: 0.8, z: 4.0, item: 'x8_ficha', sprite: FICHA });

    // Sala de Costura: depois do Tesourão, agulhas e traças voltam a rondar
    r.sala_costura.enemies.push({ id: 'x8_costura_agulhas', party: ['agulha', 'x8_traca_tomo', 'etiqueta'], x: 6, z: 2.6, patrol: [[4.4, 1.2], [8, 3.6]], cond: 'tesourao_vencido' });

    // Torre das 50 Páginas: depois do fim, uma porta à direita leva ao Ateliê da Capa Vazia
    r.torre_paginas.exits.push({ x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'x8_atelie', spawn: [-11.3, 2], face: 1 });
    r.torre_paginas.hints.push({ cond: '!x8_atelie_chegou', text: 'Uma corrente de ar vem da *direita*: tem uma sala escondida atrás da Torre.' });
  },

  scripts,

  quests: {
    x8_fichas: { id: 'x8_fichas', talk: true, title: 'Fichas Perdidas', giver: 'brochura', chapter: 8, desc: 'Sem as fichas do catálogo, os mapas da Mapoteca estão desbotando. Ache as *6 Fichas de Catálogo*: no alto dos blocos da Mapoteca, no Sótão das Traças, duas no Corredor das Erratas, na Oficina de Restauro e no Mar de Rasuras das Estantes Vivas.', need: 'item:x8_ficha>=6', reward: { folhas: 120, items: { cha_odila: 1 } } },
    x8_bibliofaga: { id: 'x8_bibliofaga', talk: true, title: 'A Bibliófaga', giver: 'brochura', chapter: 8, desc: 'Uma traça do tamanho de um dicionário rói o catálogo no *Sótão das Traças*, no alto dos blocos da Mapoteca. Dê um jeito nela e conte à Dona Brochura.', need: 'x8_bibliofaga_vencida', reward: { folhas: 80, items: { marcapagina: 2 } } },
    x8_capa: { id: 'x8_capa', talk: true, title: 'A Capa Vazia', giver: 'colofon', chapter: 8, desc: 'A velha capa do Encadernador ganhou vida própria no Ateliê atrás da *Torre das 50 Páginas* e ainda quer costurar o mundo. Feche essa capa de vez.', need: 'x8_capa_vencida', reward: { folhas: 150, items: { cha_odila: 2 } } },
  },

  keyItems: {
    x8_ficha: { name: 'Ficha de Catálogo', desc: 'Um cartão amarelado do catálogo da Mapoteca, com gaveta e prateleira. A Dona Brochura precisa de seis para os mapas pararem de desbotar.', icon: 'atlas' },
  },

  enemies: {
    x8_traca_tomo: {
      id: 'x8_traca_tomo', name: 'Traça de Tomo', rig: 'traca', hp: 13, atk: 3, def: 0, flying: true, tier: 9, scale: 1.35,
      marcos: 22, folhas: 11, drops: [['tinteiro', 0.25]],
      attacks: [{ id: 'mergulho', name: 'Mordida de Lombada', kind: 'mergulho', dmg: 4, weight: 2 }, { id: 'roubar', name: 'Roer o Tinteiro', kind: 'roubar', dmg: 2, weight: 1 }],
      card: 'Traça criada à base de enciclopédia. Cresceu tanto comendo volumes inteiros que já não cabe em gaveta nenhuma.',
      examine: 'Voa: a *Pena* derruba. Ela *rói a sua Tinta*; defesa perfeita guarda o tinteiro.',
    },
    x8_bibliofaga: {
      id: 'x8_bibliofaga', name: 'Bibliófaga', rig: 'traca_rainha', hp: 46, atk: 4, def: 1, flying: true, tier: 9, miniboss: true, scale: 1.3, minion: 'x8_traca_tomo',
      marcos: 100, folhas: 70, drops: [['cha_odila', 1]],
      attacks: [
        { id: 'mergulho', name: 'Mergulho no Índice', kind: 'mergulho', dmg: 5, weight: 2 },
        { id: 'leque', name: 'Chuva de Aparas', kind: 'leque', dmg: 2, hits: 3, weight: 2 },
        { id: 'roubar', name: 'Roer o Tinteiro', kind: 'roubar', dmg: 3, weight: 1 },
        { id: 'invocar', name: 'Hora do Lanche', kind: 'invocar', dmg: 0, weight: 1 },
      ],
      card: 'Traça do tamanho de um dicionário que mora no sótão da Mapoteca. Comeu o catálogo inteiro e jura que estava sem tempero.',
      examine: 'Voa: só a *Pena* ou técnicas alcançam até ela cair. *Rói a sua Tinta* e chama filhotes. Derrube primeiro, carimbe depois.',
    },
    x8_capa_vazia: {
      id: 'x8_capa_vazia', name: 'A Capa Vazia', rig: 'encadernador', hp: 120, atk: 5, def: 2, tier: 9, boss: true, scale: 1.15, minion: 'agulha',
      marcos: 220, folhas: 150, drops: [['cha_odila', 1]],
      attacks: [
        { id: 'clava', name: 'Lombada Oca', kind: 'clava', dmg: 7, weight: 2 },
        { id: 'leque', name: 'Mil Pontos', kind: 'leque', dmg: 2, hits: 5, weight: 2 },
        { id: 'pisao', name: 'Prensa Vazia', kind: 'pisao', dmg: 5, weight: 1 },
        { id: 'po', name: 'Cola Fervente', kind: 'po', dmg: 4, weight: 1 },
        { id: 'roubar', name: 'Apagar Margem', kind: 'roubar', dmg: 4, weight: 1 },
        { id: 'mascarar', name: 'Costurar Parceiro', kind: 'mascarar', dmg: 0, weight: 1 },
        { id: 'invocar', name: 'Linha e Agulha', kind: 'invocar', dmg: 0, weight: 1 },
      ],
      card: 'A capa de couro que o Encadernador deixou para trás. Não tem ninguém dentro: só linha dourada, teimosia e a vontade de deixar o mundo liso.',
      examine: '*Defesa 2* e golpes de *7*. Costura o parceiro, apaga a sua Tinta e chama agulhas. Guarde chá, defenda no instante certo e acerte as agulhas antes que se acumulem.',
    },
  },

  hunts: [{ id: 'x8_c_tracas', title: 'Traças de Tomo', chapter: 8, targets: ['x8_traca_tomo'], count: 10, where: 'Portal do Arquivo, Mapoteca Desbotada, Corredor das Erratas e Sala de Costura', marcos: 15 + 8 * 3, folhas: 12 + 8 * 6 }],

  models: ['x8_fichario', 'x8_porta', 'x8_ninho', 'x8_restauro', 'x8_atelie'],
};
