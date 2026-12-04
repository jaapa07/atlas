/** Capítulo 1 — Bosque das Lanternas: trilha, aldeia, dois ramos, Raiz Oca e o Coração da Raiz. */
import type { RoomDef, Rect, PropDef } from './rooms';

const B = 'scenery/bosque/';
const MAIN: Rect = { x0: -12.4, x1: 12.4, z0: -1.1, z1: 4.4 };
const sky = { id: `${B}ceu_bosque`, z: -9, w: 46, y: -2.2 };
const wall = { id: `${B}parede_raiz`, z: -5, w: 44, y: -0.4 };

/** A lantern post that lights when `cond` holds. */
const lantern = (id: string, x: number, z: number, cond: string, pop = 0.3, s = 1): PropDef => ({
  sprite: `${B}lanterna`, id, x, z, s, pop, parts: ['post', 'off', 'on', 'glow'], partIf: { off: `!${cond}`, on: cond, glow: cond }, block: [0.4, 0.3],
});
/** Bramble gate segment that blocks while `closed` holds. */
const gate = (id: string, x: number, z: number, closed: string, pop = 0.3): PropDef => ({
  sprite: `${B}portao_galhos`, id, x, z, s: 0.85, pop, parts: ['arch', 'bars'], partIf: { bars: closed }, block: [0.5, 2.2], blockIf: closed,
});

export const ROOMS_BOSQUE: Record<string, RoomDef> = {
  trilha: {
    id: 'trilha', name: 'Trilha das Lanternas', region: 'bosque', music: 'bosque', stage: 'bosque',
    ground: `${B}chao_trilha`, backdrop: sky,
    walk: [MAIN, { x0: 2.6, x1: 4.2, z0: -3, z1: -0.4 }],
    props: [
      { sprite: 'scenery/vila/escadaria', x: 4.2, z: -3.7, s: 0.75, pop: 0.1 },
      { sprite: `${B}arvore_musgo`, x: -10.5, z: -3.4, s: 1.2, sway: 'folha', pop: 0.05 },
      { sprite: `${B}arvore_musgo`, x: -4.2, z: -3.7, s: 1.35, sway: 'folha', pop: 0.1, flip: true },
      { sprite: `${B}arvore_musgo`, x: 5.6, z: -3.5, s: 1.25, sway: 'folha', pop: 0.15 },
      { sprite: `${B}arvore_musgo`, x: 11.4, z: -3.3, s: 1.2, sway: 'folha', pop: 0.2, flip: true },
      lantern('trilha_l1', -7.2, -1.2, 'cap1_fim', 0.25),
      lantern('trilha_l2', 1.4, -1.2, 'cap1_fim', 0.3),
      lantern('trilha_l3', 9.2, -1.2, 'cap1_fim', 0.35),
      { sprite: `${B}samambaia`, x: -12, z: 4.5, pop: 0.3 },
      { sprite: `${B}samambaia`, x: 8.4, z: 4.6, pop: 0.35, flip: true },
      { sprite: `${B}toco`, x: -1.6, z: -1.0, block: [1.3, 0.6], pop: 0.3 },
      { sprite: `${B}pedra_musgo`, x: 6.2, z: 4.3, pop: 0.35 },
      { sprite: `${B}tronco`, id: 'tronco_ferrolho', x: 4.6, z: 1.3, s: 0.9, parts: ['main'], partIf: { main: '!ferrolho' }, block: [3.4, 0.7], blockIf: '!ferrolho', pop: 0.2 },
    ],
    npcs: [],
    enemies: [{ id: 'trilha_vagalume', party: ['vagalume'], x: 9, z: 3.2, patrol: [[9, 3.2], [6.5, 2]], cond: 'ferrolho' }],
    objects: [
      { kind: 'leaf', id: 'trilha_f1', x: -11, z: 0.2, n: 2 },
      { kind: 'ink', id: 'trilha_nanquim', x: 11.6, z: 0.4, n: 1 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'largo', spawn: [11.3, 2], face: -1 },
      { x0: 2.6, x1: 4.2, z0: -3.6, z1: -3.0, to: 'serra_1', spawn: [-11, 2], face: 1, cond: 'cap1_fim', locked: 'serra_fechada' },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'aldeia', spawn: [-11.3, 2], face: 1, cond: 'ferrolho', locked: 'trilha_tronco' },
    ],
    onEnter: { script: 'ferrolho_resgate', cond: '!ferrolho' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: 'cap1_fim && !serra_chegou', text: 'Atrás das lanternas tem uma *escadinha de pedra* subindo a *Serra das Dobras*. Dizem que lá no alto mora um mago.' },{ cond: '!ferrolho', text: 'Tem alguém gemendo debaixo daquele tronco!' }, { text: 'Essas lanternas eram acesas todo fim de tarde. Agora… nada.' }],
  },

  aldeia: {
    id: 'aldeia', name: 'Aldeia dos Vaga-lumes', region: 'bosque', music: 'bosque', stage: 'bosque',
    ground: `${B}chao_aldeia`, backdrop: sky,
    walk: [MAIN, { x0: 2.4, x1: 5.6, z0: -2.6, z1: -1 }],
    props: [
      { sprite: `${B}casa_lanterna`, x: -8.6, z: -3.4, s: 1.05, block: [4.2, 1.4], parts: ['main', 'glow'], pop: 0.05 },
      { sprite: `${B}casa_lanterna`, x: -2.0, z: -3.8, s: 1.2, block: [4.6, 1.4], parts: ['main', 'glow'], pop: 0.1 },
      { sprite: `${B}casa_lanterna`, x: 9.0, z: -3.4, s: 1.05, block: [4.2, 1.4], parts: ['main', 'glow'], pop: 0.15 },
      { sprite: `${B}arvore_musgo`, x: 12.6, z: -2.2, s: 1.1, sway: 'folha', pop: 0.2, flip: true },
      { sprite: `${B}arvore_musgo`, x: -12.8, z: -2.0, s: 1.1, sway: 'folha', pop: 0.2 },
      lantern('aldeia_l1', -5.0, -1.2, 'intro', 0.25),
      lantern('aldeia_l2', 6.4, -1.2, 'intro', 0.3),
      { sprite: `${B}tronco`, x: 0.4, z: 4.2, s: 0.7, block: [2.4, 0.5], pop: 0.35 },
      { sprite: `${B}samambaia`, x: 12, z: 4.6, pop: 0.35 },
    ],
    npcs: [
      { id: 'faisca', rig: 'faisca', x: -6.4, z: 0.4, talk: 'faisca' },
      { id: 'lume', rig: 'lume', x: 4.0, z: 2.4, talk: 'lume', cond: '!cap1_fim' },
      { id: 'castanho', rig: 'castanho', x: 9.4, z: 0.2, talk: 'castanho' },
    ],
    enemies: [],
    objects: [
      { kind: 'bookmark', id: 'marcador_aldeia', x: -2.8, z: 0.4 },
      { kind: 'leaf', id: 'aldeia_f1', x: 11.6, z: 3.8, n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'trilha', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'musgo', spawn: [-11.3, 2], face: 1 },
      { x0: 2.4, x1: 5.6, z0: -3.2, z1: -2.6, to: 'lagoa', spawn: [-8.5, 3.2], face: 1 },
    ],
    onEnter: { script: 'aldeia_chegada', cond: '!aldeia_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!guardiao_vencido', text: 'A Raiz Oca fica depois da Trilha do Musgo, à *direita*. E a lagoa é pelo caminho entre as casas, lá no *fundo*.' },
      { text: 'O Castanho vende emblemas! Equipe no fichário, na aba *Emblemas*.' },
    ],
  },

  musgo: {
    id: 'musgo', name: 'Trilha do Musgo', region: 'bosque', music: 'bosque', stage: 'bosque',
    ground: `${B}chao_trilha`, backdrop: sky,
    walk: [MAIN, { x0: -8.8, x1: -6.2, z0: -2.6, z1: -1 }],
    props: [
      { sprite: `${B}arvore_musgo`, x: -11, z: -3.4, s: 1.3, sway: 'folha', pop: 0.05 },
      { sprite: `${B}arvore_musgo`, x: -3.6, z: -3.6, s: 1.2, sway: 'folha', pop: 0.1, flip: true },
      { sprite: `${B}arvore_musgo`, x: 3.4, z: -3.5, s: 1.3, sway: 'folha', pop: 0.15 },
      { sprite: `${B}raiz`, x: 11.4, z: -2.9, s: 0.9, pop: 0.2 },
      gate('musgo_g1', 9.6, -0.6, '!musgo_aberto', 0.25),
      gate('musgo_g2', 9.6, 1.4, '!musgo_aberto', 0.3),
      gate('musgo_g3', 9.6, 3.4, '!musgo_aberto', 0.35),
      { sprite: `${B}samambaia`, x: -12, z: 4.5, pop: 0.3 },
      { sprite: `${B}pedra_musgo`, x: 6.4, z: -1.0, block: [1.4, 0.6], pop: 0.3 },
      { sprite: `${B}toco`, x: 1.0, z: -1.1, block: [1.3, 0.6], pop: 0.3 },
      { sprite: 'scenery/vila/placa', x: -9.6, z: -1.2, pop: 0.35 },
    ],
    npcs: [],
    enemies: [
      { id: 'musgo_galho', party: ['galho'], x: -7, z: 0.4, patrol: [[-8, 0], [-6, 0.8]] },
      { id: 'musgo_lagarta', party: ['lagarta', 'vagalume'], x: 7.2, z: 0.2, patrol: [[6.2, -0.2], [8.2, 0.6]] },
    ],
    objects: [
      { kind: 'block', id: 'bloco_musgo', x: 0.2, z: 3.0 },
      { kind: 'weight', id: 'placa_musgo', x: 4.2, z: 3.0, done: 'musgo_aberto', script: 'musgo_portao' },
      { kind: 'leaf', id: 'musgo_f1', x: 11.4, z: 3.8, n: 3 },
      { kind: 'inspect', id: 'musgo_placa', x: -9.6, z: -0.6, r: 1.1, script: 'placa_musgo' },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'aldeia', spawn: [11.3, 2], face: -1 },
      { x0: -8.8, x1: -6.2, z0: -3.2, z1: -2.6, to: 'clareira', spawn: [0, 3.4], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'raiz_1', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'musgo_dica', cond: '!musgo_dica' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!musgo_aberto', text: 'Aquela placa no chão quer peso. O *bloco* de musgo resolve… e o Ferrolho empurra: fique *atrás* do bloco e chame o Ferrolho.' },
      { text: 'O caminho do *fundo*, à esquerda, leva à Clareira das Samambaias.' },
    ],
  },

  clareira: {
    id: 'clareira', name: 'Clareira das Samambaias', region: 'bosque', music: 'bosque', stage: 'bosque',
    ground: `${B}chao_trilha`, backdrop: sky,
    walk: [MAIN],
    props: [
      { sprite: `${B}arvore_musgo`, x: -10, z: -3.5, s: 1.2, sway: 'folha', pop: 0.05, flip: true },
      { sprite: `${B}arvore_musgo`, x: 9.4, z: -3.6, s: 1.35, sway: 'folha', pop: 0.1 },
      { sprite: `${B}samambaia`, x: -6, z: -1.2, s: 1.3, pop: 0.15 },
      { sprite: `${B}samambaia`, x: -1, z: -1.4, s: 1.5, pop: 0.2, flip: true },
      { sprite: `${B}samambaia`, x: 5.6, z: -1.2, s: 1.2, pop: 0.25 },
      { sprite: `${B}samambaia`, x: 12, z: 4.6, pop: 0.3 },
      { sprite: `${B}samambaia`, x: -12, z: 4.5, pop: 0.3, flip: true },
      { sprite: `${B}toco`, x: -11.4, z: 1.0, block: [1.3, 0.6], pop: 0.3 },
      { sprite: `${B}pedra_musgo`, x: 10.8, z: -0.4, block: [1.4, 0.6], pop: 0.3 },
    ],
    npcs: [],
    enemies: [
      { id: 'clareira_tatu', party: ['tatu'], x: -5, z: 2.4, patrol: [[-6.5, 2.4], [-3.5, 3.6]] },
      { id: 'clareira_coruja', party: ['coruja', 'tatu'], x: 8, z: 2.2, patrol: [[7, 1.4], [9.6, 3.2]] },
    ],
    objects: [
      { kind: 'tear', id: 'rasgo_clareira', x: 3.8, z: 1.7, w: 2.4, d: 5.6, rot: Math.PI / 2, cost: 1, fix: 'ponte', done: 'ponte_clareira' },
      { kind: 'ink', id: 'clareira_nanquim', x: -9.8, z: 3.8, n: 1 },
      { kind: 'chest', id: 'bau_jornal', x: 10.4, z: 3.4, item: 'jornal_dourado', n: 1 },
      { kind: 'pickup', id: 'envelope_1', x: 7.2, z: -0.6, item: 'envelope', sprite: 'scenery/objetos/pagina' },
      { kind: 'leaf', id: 'clareira_f1', x: 0.2, z: -0.6, n: 3 },
    ],
    exits: [{ x0: -3, x1: 3, z0: 4.4, z1: 6, to: 'musgo', spawn: [-7.5, -0.8], face: 1 }],
    cam: [-5.2, 5.2],
    hints: [{ cond: '!ponte_clareira', text: 'Outro rasgo! Pega o *Nanquim* ali à esquerda se precisar e redesenha.' }, { text: 'O baú do outro lado parece guardar algo dourado…' }],
  },

  lagoa: {
    id: 'lagoa', name: 'Lagoa das Vitórias-Régias', region: 'bosque', music: 'bosque', stage: 'bosque',
    ground: `${B}chao_lagoa`, backdrop: sky,
    walk: [{ x0: -12.4, x1: 12.4, z0: 0.6, z1: 4.4 }, { x0: -12.4, x1: -5.4, z0: -1.1, z1: 0.6 }],
    props: [
      { sprite: `${B}arvore_musgo`, x: -10.4, z: -3.5, s: 1.25, sway: 'folha', pop: 0.05 },
      { sprite: `${B}arvore_musgo`, x: 12.6, z: -3.2, s: 1.2, sway: 'folha', pop: 0.1, flip: true },
      lantern('lagoa_l1', -1.6, -2.6, 'lagoa_l1', 0.2),
      lantern('lagoa_l2', 4.4, -3.8, 'lagoa_l2', 0.25),
      lantern('lagoa_l3', 9.6, -2.4, 'lagoa_l3', 0.3),
      { sprite: `${B}vitoria_regia`, x: 0.8, z: -1.6, lie: true, pop: 0.3 },
      { sprite: `${B}vitoria_regia`, x: 6.8, z: -2.6, s: 1.2, lie: true, pop: 0.35 },
      { sprite: `${B}vitoria_regia`, x: 3, z: -0.6, s: 0.8, lie: true, pop: 0.35 },
      { sprite: `${B}samambaia`, x: -12, z: 4.5, pop: 0.3 },
      { sprite: `${B}pedra_musgo`, x: 12, z: 4.3, pop: 0.35 },
    ],
    npcs: [],
    enemies: [{ id: 'lagoa_vagalumes', party: ['vagalume', 'vagalume'], x: 2, z: 3, patrol: [[0, 3], [4, 2]] }],
    objects: [
      { kind: 'latch', id: 'trinco_l1', x: -1.6, z: 1.0, done: 'lagoa_l1', script: 'lagoa_lanterna' },
      { kind: 'latch', id: 'trinco_l2', x: 4.4, z: 1.0, done: 'lagoa_l2', script: 'lagoa_lanterna' },
      { kind: 'latch', id: 'trinco_l3', x: 9.6, z: 1.0, done: 'lagoa_l3', script: 'lagoa_lanterna' },
      { kind: 'pickup', id: 'envelope_2', x: -10.6, z: -0.6, item: 'envelope', sprite: 'scenery/objetos/pagina' },
      { kind: 'leaf', id: 'lagoa_f1', x: 11.4, z: 2.0, n: 2 },
    ],
    exits: [{ x0: -11, x1: -6, z0: 4.4, z1: 6, to: 'aldeia', spawn: [4, -1.4], face: 1 }],
    cam: [-5.2, 5.2],
    hints: [{ cond: '!lagoa_acesa', text: 'Três ferrolhos na margem, três lanternas na água. Fique de frente para um ferrolho e chame o *Ferrolho*!' }, { text: 'Que lagoa bonita. Dá vontade de dobrar um barquinho.' }],
  },

  raiz_1: {
    id: 'raiz_1', name: 'Raiz Oca — Galerias', region: 'bosque', music: 'raiz', stage: 'raiz', dark: true,
    ground: `${B}chao_raiz`, backdrop: wall,
    walk: [MAIN, { x0: 7.6, x1: 12.4, z0: -3.2, z1: -1.1 }],
    platforms: [{ x0: 7.6, x1: 12.4, z0: -3.2, z1: -1.1, h: 1.3 }],
    props: [
      { sprite: `${B}raiz`, x: -9, z: -3.6, s: 0.8, pop: 0.05 },
      { sprite: `${B}raiz`, x: -1.6, z: -3.8, s: 0.9, pop: 0.1, flip: true },
      { sprite: `${B}pedra_musgo`, x: -5.2, z: -1.1, block: [1.4, 0.6], pop: 0.2 },
      lantern('raiz1_l1', -12, -1.2, 'raiz_trinco', 0.25),
      gate('raiz1_g1', 10.4, 0.0, '!raiz_trinco', 0.3),
      gate('raiz1_g2', 10.4, 2.2, '!raiz_trinco', 0.35),
      gate('raiz1_g3', 10.4, 4.2, '!raiz_trinco', 0.35),
      { sprite: `${B}toco`, x: 3.6, z: 4.3, pop: 0.3 },
    ],
    npcs: [],
    enemies: [
      { id: 'raiz1_coruja', party: ['coruja'], x: -3, z: 2.4, patrol: [[-4.5, 2.4], [-1.5, 3.6]] },
      { id: 'raiz1_vaga', party: ['vagalume', 'galho'], x: 3.6, z: 1.6, patrol: [[2.6, 1.2], [5, 3]] },
    ],
    objects: [
      { kind: 'tear', id: 'rasgo_raiz', x: 6.4, z: -2.15, w: 2.4, d: 2.1, cost: 1, fix: 'escada', done: 'escada_raiz', ramp: { x0: 5.2, x1: 7.6, z0: -3.1, z1: -1.2, h0: 0, h1: 1.3 } },
      { kind: 'chest', id: 'bau_casca', x: 10.6, z: -2.2, y: 1.3, badge: 'casca_grossa' },
      { kind: 'pickup', id: 'oculos', x: 8.4, z: -2.6, y: 1.3, item: 'oculos_brochura', sprite: 'scenery/objetos/folha' },
      { kind: 'latch', id: 'trinco_raiz', x: 11.9, z: 4.0, done: 'raiz_trinco', script: 'raiz_trinco' },
      { kind: 'ink', id: 'raiz1_nanquim', x: -11.2, z: 3.8, n: 2 },
      // dropped down from the ledge behind the closed gates: the latch opens by hand from this side
      { kind: 'trigger', id: 'raiz1_trinco_mao', area: { x0: 11, x1: 12.4, z0: -1.1, z1: 4.4 }, script: 'raiz_trinco_mao', cond: '!raiz_trinco', once: true },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'musgo', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'raiz_2', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'raiz_entrada', cond: '!raiz_entrou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!raiz_trinco', text: 'Tem um ferrolho do outro lado das raízes! O Ferrolho passa por baixo: chame ele de frente pra lá.' },
      { cond: '!escada_raiz', text: 'Escada apagada no fundo. *Pena*!' },
    ],
  },

  raiz_2: {
    id: 'raiz_2', name: 'Raiz Oca — Salão das Lanternas', region: 'bosque', music: 'raiz', stage: 'raiz', dark: true,
    ground: `${B}chao_raiz`, backdrop: wall,
    walk: [MAIN],
    props: [
      { sprite: `${B}raiz`, x: -7, z: -3.6, s: 0.85, pop: 0.05 },
      { sprite: `${B}raiz`, x: 7, z: -3.6, s: 0.85, pop: 0.1, flip: true },
      lantern('raiz2_l1', -10.4, -1.2, 'guilhotina_vencido', 0.2),
      lantern('raiz2_l2', -2.4, -1.2, 'guilhotina_vencido', 0.25),
      lantern('raiz2_l3', 2.4, -1.2, 'guilhotina_vencido', 0.3),
      lantern('raiz2_l4', 10.4, -1.2, 'guilhotina_vencido', 0.35),
      { sprite: `${B}pedra_musgo`, x: 0, z: 4.3, pop: 0.3 },
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'r2_guilhotina', area: { x0: -6, x1: 6, z0: -1.1, z1: 4.4 }, script: 'guilhotina', cond: '!guilhotina_vencido', once: true },
      { kind: 'bookmark', id: 'marcador_raiz', x: -9.6, z: 3.2 },
      { kind: 'pickup', id: 'envelope_3', x: 9.8, z: 3.8, item: 'envelope', sprite: 'scenery/objetos/pagina' },
      { kind: 'ink', id: 'raiz2_nanquim', x: 11, z: 0.6, n: 1 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'raiz_1', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'coracao', spawn: [-7.5, 2.6], face: 1, cond: 'guilhotina_vencido' },
    ],
    cam: [-5.2, 5.2],
    hints: [{ text: 'Salve no Marcador antes de seguir. O coração da raiz fica logo ali.' }],
  },

  coracao: {
    id: 'coracao', name: 'Coração da Raiz', region: 'bosque', music: 'raiz', stage: 'raiz', dark: true,
    ground: `${B}chao_raiz`, backdrop: wall,
    walk: [{ x0: -9, x1: 9, z0: -1, z1: 4.4 }],
    props: [
      { sprite: `${B}raiz`, x: 0, z: -3.8, s: 1.4, pop: 0.05 },
      lantern('cor_l1', -6, -1.2, 'guardiao_vencido', 0.2, 1.2),
      lantern('cor_l2', 6, -1.2, 'guardiao_vencido', 0.25, 1.2),
      { sprite: `${B}samambaia`, x: -8.6, z: 4.4, pop: 0.3 },
      { sprite: `${B}samambaia`, x: 8.6, z: 4.4, pop: 0.3, flip: true },
    ],
    npcs: [],
    enemies: [],
    objects: [{ kind: 'trigger', id: 'cor_chefe', area: { x0: -9, x1: 9, z0: -1, z1: 3 }, script: 'chefe_bosque', cond: '!guardiao_vencido', once: true }],
    exits: [{ x0: -14, x1: -9, z0: -1, z1: 4.5, to: 'raiz_2', spawn: [11.3, 2], face: -1 }],
    cam: [-3, 3],
    hints: [{ text: 'Essa raiz enorme… parece uma porta. Ou um peito respirando.' }],
  },
};
