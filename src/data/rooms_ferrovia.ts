/** Capítulo 6 — Ferrovia de Cristal: estação, plataforma, túnel, pátio de manobras, os vagões do trem noturno, o Vagão-Cofre e a cabine da Locomotiva. */
import type { RoomDef, Rect, PropDef } from './rooms';

const F = 'scenery/ferrovia/';
const MAIN: Rect = { x0: -12.4, x1: 12.4, z0: -1.1, z1: 4.4 };
const night = { id: `${F}fundo_estacao`, z: -7, w: 46, y: -1.6 };
const car = { id: `${F}fundo_vagao`, z: -4.6, w: 44, y: -4.2 };
const tunnel = { id: `${F}fundo_tunel`, z: -5.6, w: 46, y: -1.0 };
/** Inside a carriage the floor is a narrow corridor between seats. */
const CAR: Rect = { x0: -12.4, x1: 12.4, z0: -0.4, z1: 3.6 };
const bench = (x: number, z: number, pop = 0.2, flip = false): PropDef => ({ sprite: `${F}banco_estacao`, x, z, s: 0.75, flip, block: [3.2, 0.7], pop });
const crystal = (x: number, z: number, s = 0.8, pop = 0.2, flip = false): PropDef => ({ sprite: `${F}cristal`, x, z, s, pop, flip, block: [1.6 * s, 0.6] });
const lamp = (x: number, z: number, pop = 0.25): PropDef => ({ sprite: 'scenery/porao/vela', x, z, sway: 'chama', pop });

export const ROOMS_FERROVIA: Record<string, RoomDef> = {
  estacao: {
    id: 'estacao', name: 'Estação de Cristal', region: 'ferrovia', music: 'ferrovia', stage: 'ferrovia', dark: true,
    ground: `${F}chao_estacao`, backdrop: night,
    walk: [MAIN],
    props: [
      { sprite: `${F}relogio_estacao`, x: -2, z: -1.6, s: 0.9, block: [0.5, 0.4], pop: 0.05 },
      bench(-8, -1.4, 0.1), bench(5.6, -1.4, 0.12, true),
      { sprite: `${F}mala`, x: 10.6, z: -1.2, s: 0.7, block: [2, 0.6], pop: 0.15 },
      crystal(-11.6, 4.0, 0.7, 0.2), crystal(11.8, 4.0, 0.6, 0.2, true),
    ],
    npcs: [
      { id: 'apito', rig: 'apito', x: -4.4, z: 0.6, talk: 'apito' },
      { id: 'bitoca', rig: 'bitoca', x: 3.0, z: 0.6, talk: 'bitoca', face: -1 },
    ],
    enemies: [],
    objects: [
      { kind: 'bookmark', id: 'marcador_estacao', x: -8, z: 3.4 },
      { kind: 'leaf', id: 'est_f1', x: 8, z: 3.8, n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'rua', spawn: [3.8, -1.6], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'plataforma', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'estacao_chegada', cond: '!estacao_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!turfa', text: 'A *Plataforma 6* fica à direita. O trem noturno está parado lá desde o sumiço.' },
      { text: 'O Seu Apito sabe tudo da ferrovia. A Bitoca vende de tudo, inclusive fofoca.' },
    ],
  },

  plataforma: {
    id: 'plataforma', name: 'Plataforma 6', region: 'ferrovia', music: 'ferrovia', stage: 'ferrovia', dark: true,
    ground: `${F}chao_estacao`, backdrop: night,
    walk: [MAIN, { x0: -10.6, x1: -8.4, z0: -2.6, z1: -1 }, { x0: 9.4, x1: 11.8, z0: -2.6, z1: -1 }],
    props: [
      { sprite: `${F}relogio_estacao`, x: 4, z: -1.6, s: 0.8, block: [0.5, 0.4], pop: 0.05 },
      bench(0, -1.4, 0.1),
      { sprite: `${F}mala`, x: -5, z: -1.4, s: 0.6, pop: 0.15 },
      crystal(-12, 4.2, 0.6, 0.2),
      { sprite: `${F}parede_papelao`, x: -9.5, z: -3.2, s: 0.7, parts: ['furada'], pop: 0.2 },
    ],
    npcs: [{ id: 'prata', rig: 'prata', x: 6.6, z: 0.6, talk: 'prata', face: -1 }],
    enemies: [{ id: 'pla_bilhetes', party: ['bilhete', 'faisca_trilho'], x: 2, z: 2.6, patrol: [[0, 1.6], [4, 3.4]], cond: 'turfa' }],
    objects: [
      { kind: 'inspect', id: 'pista_bilhete', x: -5, z: -0.8, r: 1.2, script: 'pista_bilhete', cond: '!pista_bilhete' },
      { kind: 'ink', id: 'pla_nanquim', x: -11.4, z: 0.4, n: 1 },
      { kind: 'dig', id: 'porta_trem', x: 10.6, z: -1.4, done: 'porta_trem', w: 2.8 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'estacao', spawn: [11.3, 2], face: -1 },
      { x0: -10.6, x1: -8.4, z0: -3.2, z1: -2.6, to: 'tunel', spawn: [-11.3, 2], face: 1 },
      { x0: 9.4, x1: 11.8, z0: -3.2, z1: -2.6, to: 'vagao_1', spawn: [-11.3, 1.6], face: 1 },
    ],
    onEnter: { script: 'plataforma_chegada', cond: '!plataforma_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!turfa', text: 'Alguém cavou um buraco no muro do *fundo*, à esquerda. Dá pra ouvir alguém lá embaixo.' },
      { cond: '!porta_trem', text: 'A porta do trem, no *fundo* à direita, foi lacrada com papelão. Só cavando.' },
      { text: 'Investigue tudo: cada *pista* sobre o passageiro sumido ajuda contra a Locomotiva.' },
    ],
  },

  tunel: {
    id: 'tunel', name: 'Túnel dos Cristais', region: 'ferrovia', music: 'vagao', stage: 'vagao', dark: true,
    ground: `${F}chao_tunel`, backdrop: tunnel,
    walk: [MAIN, { x0: 8.0, x1: 10.6, z0: -2.6, z1: -1 }, { x0: -6.2, x1: -3.8, z0: -2.6, z1: -1 }],
    props: [
      crystal(-9.6, -1.6, 1.0, 0.05), crystal(1.6, -1.8, 0.8, 0.1, true), crystal(12, 1.6, 1.2, 0.15), crystal(12, 3.6, 1.0, 0.18, true),
      lamp(-1.6, -1.2), lamp(5.6, -1.2),
      crystal(-11.6, 4.2, 0.6, 0.25, true),
    ],
    npcs: [],
    enemies: [
      { id: 'tun_carvao', party: ['carvao', 'faisca_trilho'], x: 1, z: 2.4, patrol: [[-1, 1.4], [3, 3.4]] },
      { id: 'tun_parafuso', party: ['parafuso', 'lanterna_sinal'], x: 7, z: 2.6, patrol: [[5.6, 1.6], [8.6, 3.4]] },
    ],
    objects: [
      { kind: 'dig', id: 'parede_tunel', x: 9.3, z: -1.4, done: 'tunel_aberto', w: 2.8 },
      { kind: 'dig', id: 'parede_nicho', x: -5, z: -1.4, done: 'nicho_aberto', w: 2.6 },
      { kind: 'chest', id: 'bau_nicho', x: -5, z: -2.2, item: 'apito_lata', n: 2 },
      { kind: 'ink', id: 'tun_nanquim', x: -11, z: 4, n: 2 },
      { kind: 'leaf', id: 'tun_f1', x: 2, z: -0.6, n: 3 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'plataforma', spawn: [-9.4, -1.6], face: 1 },
      { x0: 8.0, x1: 10.6, z0: -3.2, z1: -2.6, to: 'patio', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'turfa_encontro', cond: '!turfa' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!tunel_aberto', text: 'O túnel continua atrás da parede de papelão do *fundo*, à direita. Chame a *Turfa* de frente para ela.' },
      { text: 'Tem outra parede no fundo, à esquerda. Algo brilha atrás dela.' },
    ],
  },

  patio: {
    id: 'patio', name: 'Pátio de Manobras', region: 'ferrovia', music: 'ferrovia', stage: 'ferrovia', dark: true,
    ground: `${F}chao_estacao`, backdrop: night,
    walk: [MAIN, { x0: 9.6, x1: 12.2, z0: -2.6, z1: -1 }],
    props: [
      { sprite: `${F}mala`, x: -9, z: -1.4, s: 0.8, block: [2.2, 0.6], pop: 0.05 },
      { sprite: `${F}mala`, x: -7, z: -1.2, s: 0.6, pop: 0.08, flip: true },
      crystal(0, -1.8, 0.9, 0.1),
      { sprite: `${F}relogio_estacao`, x: 6, z: -1.6, s: 0.7, block: [0.5, 0.4], pop: 0.15 },
      bench(8, 4.4, 0.2, true),
      crystal(-12, 4.2, 0.6, 0.25),
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'pat_fiscal', area: { x0: -4, x1: 4, z0: -1.1, z1: 4.4 }, script: 'fiscal', cond: '!fiscal_vencido', once: true },
      { kind: 'inspect', id: 'pista_luva', x: 6, z: 3.8, r: 1.2, script: 'pista_luva', cond: 'fiscal_vencido && !pista_luva' },
      { kind: 'dig', id: 'parede_patio', x: 10.9, z: -1.4, done: 'patio_bau', w: 2.8 },
      { kind: 'chest', id: 'bau_patio', x: 10.9, z: -2.2, item: 'retalho_raro', n: 1, script: 'bau_retalho_patio' },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'tunel', spawn: [9.3, -1.6], face: -1 },
      { x0: 12.4, x1: 14, z0: 2.6, z1: 4.5, to: 'vagao_2', spawn: [-11.3, 1.6], face: 1, cond: 'fiscal_vencido' },
    ],
    cam: [-5.2, 5.2],
    hints: [{ text: 'Um muro de papelão esconde um canto no fundo do pátio. *Turfa*!' }, { text: 'Pela frente, à direita, dá pra subir no último vagão do trem.' }],
  },

  vagao_1: {
    id: 'vagao_1', name: 'Vagão-Dormitório', region: 'ferrovia', music: 'vagao', stage: 'vagao', dark: true,
    ground: `${F}chao_vagao`, backdrop: car,
    walk: [CAR],
    props: [
      bench(-8, -1.0, 0.05), bench(-2.4, -1.0, 0.08), bench(3.2, -1.0, 0.11, true), bench(8.8, -1.0, 0.14, true),
      { sprite: `${F}mala`, x: -11.4, z: 4.4, s: 0.6, pop: 0.2 },
      lamp(0.4, 4.2),
    ],
    npcs: [],
    enemies: [{ id: 'va1_lanternas', party: ['lanterna_sinal', 'bilhete'], x: 2, z: 1.6, patrol: [[-1, 1.2], [5, 2.8]] }],
    objects: [
      { kind: 'inspect', id: 'pista_mala', x: 6, z: 3.2, r: 1.2, script: 'pista_mala', cond: '!pista_mala' },
      { kind: 'leaf', id: 'va1_f1', x: -6, z: 3.2, n: 2 },
      { kind: 'chest', id: 'bau_vagao1', x: 11, z: 3.0, badge: 'capacete' },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'plataforma', spawn: [10.6, -1.8], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'vagao_2', spawn: [-11.3, 1.6], face: 1 },
    ],
    cam: [-5.2, 5.2],
    hints: [{ text: 'A cabine do passageiro sumido ficava neste vagão. Procure uma *mala*.' }],
  },

  vagao_2: {
    id: 'vagao_2', name: 'Vagão-Restaurante', region: 'ferrovia', music: 'vagao', stage: 'vagao', dark: true,
    ground: `${F}chao_vagao`, backdrop: car,
    walk: [CAR],
    props: [
      bench(-6, -1.0, 0.05), bench(6, -1.0, 0.1, true),
      { sprite: `${F}mala`, x: 0, z: -1.2, s: 0.6, pop: 0.12 },
      lamp(-10, 4.2), lamp(10, 4.2),
    ],
    npcs: [],
    enemies: [{ id: 'va2_carvao', party: ['carvao', 'parafuso', 'faisca_trilho'], x: 4, z: 1.8, patrol: [[2, 1], [7, 3]] }],
    objects: [
      { kind: 'inspect', id: 'pista_mapa', x: -3, z: 3.2, r: 1.2, script: 'pista_mapa', cond: '!pista_mapa' },
      { kind: 'chest', id: 'bau_vagao2', x: 11.4, z: 0.4, item: 'cafe_trem', n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'vagao_1', spawn: [11.3, 1.6], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'vagao_cofre', spawn: [-11.3, 1.6], face: 1 },
    ],
    cam: [-5.2, 5.2],
    hints: [{ text: 'Mesas postas para ninguém. Alguém deixou um *mapa* rabiscado num guardanapo.' }],
  },

  vagao_cofre: {
    id: 'vagao_cofre', name: 'Vagão-Cofre', region: 'ferrovia', music: 'vagao', stage: 'vagao', dark: true,
    ground: `${F}chao_vagao`, backdrop: car,
    walk: [CAR, { x0: 8.8, x1: 11.4, z0: -1.8, z1: -0.4 }],
    props: [
      { sprite: `${F}mala`, x: -9, z: -1.2, s: 0.8, block: [2.2, 0.6], pop: 0.05 },
      { sprite: `${F}mala`, x: -6.6, z: -1.0, s: 0.6, pop: 0.08, flip: true },
      { sprite: `${F}mala`, x: 2, z: -1.2, s: 0.7, pop: 0.1 },
      lamp(-3, 4.2), lamp(5.6, 4.2),
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'bookmark', id: 'marcador_vagao', x: -10.4, z: 2.8 },
      { kind: 'trigger', id: 'vc_cofre', area: { x0: -4, x1: 4, z0: -0.4, z1: 3.6 }, script: 'cofre', cond: '!cofre_vencido', once: true },
      { kind: 'dig', id: 'parede_cofre', x: 10.1, z: -0.9, done: 'cofre_furado', w: 2.8 },
      { kind: 'ink', id: 'vc_nanquim', x: 6, z: 3.2, n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'vagao_2', spawn: [11.3, 1.6], face: -1 },
      { x0: 8.8, x1: 11.4, z0: -2.4, z1: -1.8, to: 'cabine', spawn: [-7.5, 2], face: 1, cond: 'cofre_vencido', locked: 'cofre_porta' },
    ],
    cam: [-5.2, 5.2],
    hints: [{ text: 'A porta para a locomotiva, no *fundo* à direita, foi lacrada com papelão. *Turfa* cava.' }],
  },

  cabine: {
    id: 'cabine', name: 'Cabine da Locomotiva', region: 'ferrovia', music: 'vagao', stage: 'ferrovia', dark: true,
    ground: `${F}chao_estacao`, backdrop: night,
    walk: [{ x0: -9, x1: 9, z0: -1, z1: 4.4 }],
    props: [crystal(-7.6, -1.8, 1.1, 0.05), crystal(7.6, -1.8, 1.1, 0.05, true), lamp(-4.4, -1.2), lamp(4.4, -1.2)],
    npcs: [],
    enemies: [],
    objects: [{ kind: 'trigger', id: 'cab_chefe', area: { x0: -9, x1: 9, z0: -1, z1: 3 }, script: 'chefe_ferrovia', cond: '!locomotiva_vencida', once: true }],
    exits: [{ x0: -14, x1: -9, z0: -1, z1: 4.5, to: 'vagao_cofre', spawn: [11.3, 1.6], face: -1 }],
    cam: [-3, 3],
    hints: [{ text: 'Cada pista encontrada tirou um vagão da Locomotiva. Depois do *apito longo*, defesa perfeita!' }],
  },
};
