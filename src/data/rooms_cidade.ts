/** Capítulo 3 — Cidade Suspensa: ilhas de papel vegetal presas por pipas, vãos de céu e a Torre dos Ventos. */
import type { RoomDef, Rect, PropDef } from './rooms';

const C = 'scenery/cidade/';
const MAIN: Rect = { x0: -12.4, x1: 12.4, z0: -1.1, z1: 4.4 };
const sky = { id: `${C}ceu_cidade`, z: -9, w: 46, y: -3.2 };
/** Two islands split by the gap of chao_ilhas (svg x 1900..2600 → world −1.1..3.3). */
const ISLANDS: Rect[] = [{ x0: -12.4, x1: -1.5, z0: -1.1, z1: 4.4 }, { x0: 3.7, x1: 12.4, z0: -1.1, z1: 4.4 }];
const GAP = { kind: 'gap' as const, x0: -1.4, x1: 3.6, z0: -1.1, z1: 4.4 };

const kite = (id: string, x: number, z: number, cut: string, pop = 0.2): PropDef => ({ sprite: `${C}pipa`, id, x, z, s: 0.8, parts: ['main', 'cut'], partIf: { main: `!${cut}`, cut }, pop });

export const ROOMS_CIDADE: Record<string, RoomDef> = {
  ancoradouro: {
    id: 'ancoradouro', name: 'Ancoradouro das Pipas', region: 'cidade', music: 'cidade', stage: 'cidade',
    ground: `${C}chao_cidade`, backdrop: sky,
    walk: [MAIN],
    props: [
      kite('anc_k1', -9, -1.4, 'never_cut', 0.05),
      kite('anc_k2', -3, -1.6, 'andorinha_livre', 0.1),
      kite('anc_k3', 6, -1.4, 'never_cut', 0.15),
      { sprite: `${C}casa_pipa`, x: 10.6, z: -3.6, s: 1.0, pop: 0.2 },
      { sprite: `${C}nuvem_prop`, x: -11.6, z: 4.6, pop: 0.3 },
      { sprite: `${C}nuvem_prop`, x: 2, z: -3.4, s: 1.3, pop: 0.25, flip: true },
    ],
    npcs: [],
    enemies: [
      { id: 'anc_tesoura', party: ['tesoura'], x: 7.6, z: 2.6, patrol: [[8.6, 2], [6, 3.6]], cond: 'andorinha' },
      { id: 'anc_ceu', party: ['balao', 'nuvem'], x: -2, z: 2.8, patrol: [[-4, 2.2], [0, 3.8]], cond: 'andorinha' },
    ],
    objects: [{ kind: 'leaf', id: 'anc_f1', x: -11, z: 0.4, n: 3 }, { kind: 'pickup', id: 'pipinha_anc', x: -11.6, z: 3.8, item: 'pipinha', sprite: 'scenery/objetos/pipinha' }],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'praca', spawn: [0, 1.4], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'praca_ceu', spawn: [-11.3, 2], face: 1, cond: 'andorinha', locked: 'anc_sozinho' },
    ],
    onEnter: { script: 'andorinha_encontro', cond: '!andorinha' },
    cam: [-5.2, 5.2],
    hints: [{ text: 'Cuidado com a beirada: daqui pra baixo é só céu de papel.' }],
  },

  praca_ceu: {
    id: 'praca_ceu', name: 'Praça das Pipas', region: 'cidade', music: 'cidade', stage: 'cidade',
    ground: `${C}chao_cidade`, backdrop: sky,
    walk: [MAIN],
    props: [
      { sprite: `${C}casa_pipa`, x: -8.6, z: -3.6, s: 1.0, block: [3.6, 1.2], pop: 0.05 },
      { sprite: `${C}casa_pipa`, x: 8.6, z: -3.6, s: 0.95, block: [3.4, 1.2], pop: 0.1, flip: true },
      { sprite: `${C}torre_vento`, x: 0, z: -3.9, s: 0.9, pop: 0.15 },
      kite('pc_k1', -4, -1.4, 'cap3_fim_nunca', 0.2),
      kite('pc_k2', 4.2, -1.4, 'cap3_fim_nunca', 0.25),
      { sprite: `${C}nuvem_prop`, x: 12.4, z: 4.6, pop: 0.3 },
    ],
    npcs: [
      { id: 'rabiola', rig: 'rabiola', x: -6.6, z: 0.4, talk: 'rabiola' },
      { id: 'fole', rig: 'fole', x: 2.0, z: 0.2, talk: 'fole' },
      { id: 'bri', rig: 'bri', x: 7.4, z: 2.8, talk: 'bri', cond: '!cap3_fim' },
    ],
    enemies: [],
    objects: [
      { kind: 'bookmark', id: 'marcador_ceu', x: -2.4, z: 3.4 },
      { kind: 'pickup', id: 'pipinha_praca', x: 11.8, z: -0.6, item: 'pipinha', sprite: 'scenery/objetos/pipinha' },
      { kind: 'door', id: 'atelie_porta', x: -8.6, z: -1.2, w: 1.2, to: 'atelie_rabiola', spawn: [0, 3.4] },
      { kind: 'door', id: 'prefeitura_porta', x: 8.6, z: -1.2, w: 1.2, to: 'prefeitura_fole', spawn: [0, 3.4] },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'ancoradouro', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'ilhas', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'praca_ceu_chegada', cond: '!praca_ceu_chegou' },
    cam: [-5.2, 5.2],
    hints: [{ cond: '!maestro_vencido', text: 'A Torre dos Ventos fica depois das Ilhas de Varal, à *direita*.' }, { cond: '!desafio_ventos_ok', text: 'As duas casas da praça estão abertas: o *Ateliê da Rabiola* (esquerda) e a *Prefeitura* (direita).' }, { text: 'A Dona Rabiola vende emblemas de vento.' }],
  },

  ilhas: {
    id: 'ilhas', name: 'Ilhas de Varal', region: 'cidade', music: 'cidade', stage: 'cidade',
    ground: `${C}chao_ilhas`, backdrop: sky,
    walk: [...ISLANDS, { x0: -9, x1: -6.4, z0: -2.6, z1: -1 }, { x0: 8.4, x1: 11, z0: -2.6, z1: -1 }],
    props: [
      { sprite: `${C}casa_pipa`, x: -9.6, z: -3.8, s: 0.8, pop: 0.05 },
      kite('il_k1', -4, -1.4, 'never_cut', 0.1),
      kite('il_k2', 6, -1.4, 'never_cut', 0.15),
      { sprite: `${C}nuvem_prop`, x: 1.2, z: 1.6, s: 1.2, pop: 0.2 },
      { sprite: `${C}nuvem_prop`, x: 12, z: 4.6, pop: 0.3 },
    ],
    npcs: [],
    enemies: [
      { id: 'ilhas_nuvem', party: ['nuvem'], x: -6, z: 2.4, patrol: [[-7, 2], [-4.4, 3.6]] },
      { id: 'ilhas_pipas', party: ['pipa_rasgada', 'tesoura'], x: 8, z: 2, patrol: [[7, 1.2], [10, 3.4]] },
    ],
    objects: [{ ...GAP, id: 'vao_ilhas' }, { kind: 'leaf', id: 'ilhas_f1', x: 11.6, z: 0.2, n: 3 }, { kind: 'pickup', id: 'pipinha_ilhas', x: 11.8, z: 4.0, item: 'pipinha', sprite: 'scenery/objetos/pipinha' }],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'praca_ceu', spawn: [11.3, 2], face: -1 },
      { x0: -9, x1: -6.4, z0: -3.2, z1: -2.6, to: 'mirante', spawn: [-8.5, 3.4], face: 1 },
      { x0: 8.4, x1: 11, z0: -3.2, z1: -2.6, to: 'varal', spawn: [0, 3.4], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'torre_1', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'ilhas_dica', cond: '!ilhas_dica' },
    cam: [-5.2, 5.2],
    hints: [{ text: 'Um vão de céu! Fique na beirada, de frente pro outro lado, e chame a *Pipa*.' }],
  },

  mirante: {
    id: 'mirante', name: 'Mirante das Nuvens', region: 'cidade', music: 'cidade', stage: 'cidade',
    ground: `${C}chao_ilhas`, backdrop: sky,
    walk: ISLANDS,
    props: [
      kite('mir_k1', -7, -1.4, 'gaivota_cortou', 0.05),
      kite('mir_k2', -3, -1.6, 'gaivota_cortou', 0.1),
      kite('mir_k3', 7, -1.4, 'never_cut', 0.15),
      { sprite: `${C}nuvem_prop`, x: 10.6, z: -2.8, s: 1.4, pop: 0.2 },
    ],
    npcs: [],
    enemies: [{ id: 'mir_bando', party: ['tesoura', 'pipa_rasgada'], x: -6, z: 2.4, patrol: [[-8, 2], [-4, 3.6]], cond: 'gaivota_vencida' }],
    objects: [
      { ...GAP, id: 'vao_mirante' },
      { kind: 'trigger', id: 'mir_gaivota', area: { x0: 3.7, x1: 12.4, z0: -1.1, z1: 4.4 }, script: 'gaivota_chefe', cond: '!gaivota_vencida', once: true },
      { kind: 'chest', id: 'bau_mirante', x: 10, z: 2.4, badge: 'vento_de_cauda' },
      { kind: 'pickup', id: 'pipinha_mirante', x: 11.6, z: 0.2, item: 'pipinha', sprite: 'scenery/objetos/pipinha' },
      { kind: 'pickup', id: 'linha_ouro', x: 6.6, z: 3.8, item: 'linha_ouro', sprite: 'scenery/objetos/pagina' },
    ],
    exits: [{ x0: -11, x1: -6, z0: 4.4, z1: 6, to: 'ilhas', spawn: [-7.7, -0.8], face: 1 }],
    cam: [-5.2, 5.2],
    hints: [{ text: 'Alguém anda cortando as linhas das pipas daqui. E não é o vento.' }],
  },

  varal: {
    id: 'varal', name: 'Varal de Bandeirolas', region: 'cidade', music: 'cidade', stage: 'cidade',
    ground: `${C}chao_cidade`, backdrop: sky,
    walk: [MAIN],
    props: [
      kite('var_k1', -10, -1.4, 'never_cut', 0.05),
      kite('var_k2', -4, -1.4, 'never_cut', 0.1),
      kite('var_k3', 2, -1.4, 'never_cut', 0.15),
      kite('var_k4', 8, -1.4, 'never_cut', 0.2),
      { sprite: `${C}casa_pipa`, x: 11.8, z: -3.6, s: 0.8, pop: 0.25, flip: true },
    ],
    npcs: [],
    enemies: [
      { id: 'varal_balao', party: ['balao', 'balao'], x: -3, z: 2.6, patrol: [[-5, 2.6], [-1, 3.6]] },
      { id: 'varal_cata', party: ['catavento', 'nuvem'], x: 6, z: 2, patrol: [[5, 1.2], [8, 3.4]] },
    ],
    objects: [
      { kind: 'chest', id: 'bau_varal', x: 10.4, z: 3.4, item: 'retalho_raro', script: 'bau_retalho_varal' },
      { kind: 'pickup', id: 'bandeirola', x: -10.6, z: 3.8, item: 'bandeirola', sprite: 'scenery/objetos/pagina' },
      { kind: 'ink', id: 'varal_nanquim', x: 0, z: 4, n: 2 },
      { kind: 'door', id: 'casa_bri_porta', x: 11.8, z: -1.2, w: 1.0, to: 'casa_bri', spawn: [0, 3.4] },
    ],
    exits: [
      { x0: -3, x1: 3, z0: 4.4, z1: 6, to: 'ilhas', spawn: [9.7, -0.8], face: 1 },
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'telhados', spawn: [11.3, 2], face: -1 },
    ],
    cam: [-5.2, 5.2],
    hints: [{ text: 'Bandeirolas de todas as cores… uma delas parece perdida no canto.' }, { cond: '!tesourona_vencida', text: 'À *esquerda* ficam os *Telhados*. É de lá que vêm as tesourinhas.' }],
  },

  torre_1: {
    id: 'torre_1', name: 'Torre dos Ventos — Escadaria', region: 'cidade', music: 'torre', stage: 'cidade',
    ground: `${C}chao_ilhas`, backdrop: sky,
    walk: [...ISLANDS, { x0: 7.6, x1: 12.4, z0: -3.2, z1: -1.1 }],
    platforms: [{ x0: 7.6, x1: 12.4, z0: -3.2, z1: -1.1, h: 1.3 }],
    props: [
      { sprite: `${C}torre_vento`, x: -9, z: -3.8, s: 0.8, pop: 0.05 },
      { sprite: `${C}torre_vento`, x: 10, z: -4.2, s: 0.9, y: 1.3, pop: 0.1 },
      kite('t1_k1', -5, -1.4, 'never_cut', 0.15),
    ],
    npcs: [],
    enemies: [
      { id: 't1_tesouras', party: ['tesoura', 'tesoura'], x: -6, z: 2.6, patrol: [[-8, 2.6], [-4, 3.6]] },
      { id: 't1_misto', party: ['pipa_rasgada', 'catavento', 'balao'], x: 6, z: 2.4, patrol: [[5, 1.4], [8, 3.6]] },
    ],
    objects: [
      { ...GAP, id: 'vao_torre' },
      { kind: 'tear', id: 'rasgo_torre', x: 6.4, z: -2.15, w: 2.4, d: 2.1, cost: 1, fix: 'escada', done: 'escada_torre', ramp: { x0: 5.2, x1: 7.6, z0: -3.1, z1: -1.2, h0: 0, h1: 1.3 } },
      { kind: 'chest', id: 'bau_torre', x: 10.6, z: -2.2, y: 1.3, badge: 'asa_leve' },
      { kind: 'ink', id: 't1_nanquim', x: -11, z: 3.8, n: 2 },
      { kind: 'pickup', id: 'pipinha_torre', x: 8.4, z: -2.3, y: 1.3, item: 'pipinha', sprite: 'scenery/objetos/pipinha' },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'ilhas', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'torre_2', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'torre_entrada', cond: '!torre_entrou' },
    cam: [-5.2, 5.2],
    hints: [{ cond: '!escada_torre', text: 'Escada apagada lá no fundo, depois do vão. Pipa primeiro, Pena depois!' }],
  },

  torre_2: {
    id: 'torre_2', name: 'Torre dos Ventos — Sala das Pás', region: 'cidade', music: 'torre', stage: 'cidade',
    ground: `${C}chao_cidade`, backdrop: sky,
    walk: [MAIN],
    props: [
      { sprite: `${C}torre_vento`, x: -8, z: -3.8, s: 0.85, pop: 0.05 },
      { sprite: `${C}torre_vento`, x: 8, z: -3.8, s: 0.85, pop: 0.1, flip: true },
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 't2_guilhotina', area: { x0: -6, x1: 6, z0: -1.1, z1: 4.4 }, script: 'guilhotina3', cond: '!guilhotina3_vencido', once: true },
      { kind: 'bookmark', id: 'marcador_torre', x: -9.6, z: 3.2 },
      { kind: 'ink', id: 't2_nanquim', x: 11, z: 0.6, n: 1 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'torre_1', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'podio', spawn: [-7.5, 2.6], face: 1, cond: 'guilhotina3_vencido' },
    ],
    cam: [-5.2, 5.2],
    hints: [{ text: 'Salve aqui. O pódio do Maestro fica no topo.' }],
  },

  podio: {
    id: 'podio', name: 'Pódio do Maestro', region: 'cidade', music: 'cidade', stage: 'cidade',
    ground: `${C}chao_cidade`, backdrop: sky,
    walk: [{ x0: -9, x1: 9, z0: -1, z1: 4.4 }],
    props: [
      kite('pod_k1', -7, -1.4, 'never_cut', 0.1),
      kite('pod_k2', 7, -1.4, 'never_cut', 0.1),
      { sprite: `${C}torre_vento`, x: 0, z: -4.4, s: 1.1, pop: 0.05 },
    ],
    npcs: [],
    enemies: [],
    objects: [{ kind: 'trigger', id: 'pod_chefe', area: { x0: -9, x1: 9, z0: -1, z1: 3 }, script: 'chefe_cidade', cond: '!maestro_vencido', once: true }],
    exits: [{ x0: -14, x1: -9, z0: -1, z1: 4.5, to: 'torre_2', spawn: [11.3, 2], face: -1 }],
    cam: [-3, 3],
    hints: [{ text: 'Silêncio no pódio… antes da tempestade.' }],
  },

  // ------------------------------------------------------------------ optional: the rooftops and the scissor nest

  telhados: {
    id: 'telhados', name: 'Telhados do Varal', region: 'cidade', music: 'cidade', stage: 'cidade',
    ground: `${C}chao_ilhas`, backdrop: sky,
    walk: [...ISLANDS, { x0: -12.4, x1: -4.4, z0: -3.2, z1: -0.6 }],
    platforms: [
      { x0: -7, x1: -4.4, z0: -3.2, z1: -1.1, h: 0.9 },
      { x0: -9.6, x1: -7, z0: -3.2, z1: -1.1, h: 1.8 },
      { x0: -12.4, x1: -9.6, z0: -3.2, z1: -1.1, h: 2.7 },
    ],
    props: [
      { sprite: `${C}casa_pipa`, x: 8.4, z: -3.8, s: 0.85, pop: 0.05, flip: true },
      { sprite: `${C}casa_pipa`, x: -2.4, z: -4.4, s: 0.7, pop: 0.1 },
      kite('tel_k1', 5, -1.4, 'never_cut', 0.15),
      { sprite: `${C}nuvem_prop`, x: 1.2, z: 1.8, s: 1.2, pop: 0.2 },
      { sprite: `${C}nuvem_prop`, x: -12, z: 4.6, pop: 0.3 },
    ],
    npcs: [],
    enemies: [
      { id: 'tel_balao', party: ['balao', 'tesoura'], x: 8, z: 2.4, patrol: [[6.4, 1.4], [10.4, 3.6]] },
      { id: 'tel_trio', party: ['nuvem', 'catavento', 'tesoura'], x: -7, z: 2.4, patrol: [[-9.6, 2], [-4, 3.6]] },
    ],
    objects: [
      { ...GAP, id: 'vao_telhados' },
      { kind: 'pickup', id: 'pipinha_telhados', x: -11, z: -2.2, y: 2.7, item: 'pipinha', sprite: 'scenery/objetos/pipinha' },
      { kind: 'leaf', id: 'tel_f1', x: -8.3, z: -2.2, y: 1.8, n: 3 },
      { kind: 'ink', id: 'tel_n1', x: 11.4, z: 4.0, n: 2 },
      { kind: 'crate', id: 'tel_cx', x: -11.4, z: 3.8, leaves: 4 },
    ],
    exits: [
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'varal', spawn: [-11.3, 2], face: 1 },
      { x0: -12.4, x1: -10, z0: -3.8, z1: -3.0, to: 'ninho', spawn: [-10.6, 2], face: 1 },
    ],
    onEnter: { script: 'telhados_chegada', cond: '!telhados_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { text: 'Primeiro o *vão*: Pipa! Depois, *pule* de telhado em telhado até o mais alto, à esquerda.' },
      { text: 'Lá do telhado mais alto se chega ao *ninho* das tesouras.' },
    ],
  },

  ninho: {
    id: 'ninho', name: 'Ninho das Tesouras', region: 'cidade', music: 'torre', stage: 'cidade',
    ground: `${C}chao_cidade`, backdrop: sky,
    walk: [MAIN],
    props: [
      kite('nin_k1', -6, -1.4, 'tesourona_never', 0.1),
      kite('nin_k2', 0, -1.6, 'tesourona_never', 0.15),
      kite('nin_k3', 6, -1.4, 'tesourona_never', 0.2),
      { sprite: `${C}torre_vento`, x: 9.6, z: -4.2, s: 0.8, pop: 0.05, flip: true },
      { sprite: `${C}nuvem_prop`, x: 12, z: 4.6, pop: 0.3 },
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'nin_rainha', area: { x0: -6, x1: 12.4, z0: -1.1, z1: 4.4 }, script: 'tesourona_chefe', cond: '!tesourona_vencida', once: true },
      { kind: 'chest', id: 'bau_ninho', x: 10.4, z: 2.6, badge: 'tesoura_cega' },
      { kind: 'leaf', id: 'nin_f1', x: 4, z: 3.8, n: 4 },
      { kind: 'ink', id: 'nin_n1', x: -11, z: 3.8, n: 2 },
    ],
    exits: [{ x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'telhados', spawn: [-11, -2.2], face: 1 }],
    cam: [-5.2, 5.2],
    hints: [{ cond: '!tesourona_vencida', text: 'Um ninho de aparas de papel… e algo grande fazendo *tec-tec* lá no fundo.' }, { text: 'O ninho está quieto agora. Só sobrou o barulho do vento.' }],
  },
};
