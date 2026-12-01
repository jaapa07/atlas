/** Capítulo 4 — Teatro dos Ecos: bilheteria, plateia, palco, dois ramos (camarins e fosso), as Coxias Infinitas e o urdimento. */
import type { RoomDef, Rect, PropDef, ObjDef } from './rooms';

const T = 'scenery/teatro/';
const MAIN: Rect = { x0: -12.4, x1: 12.4, z0: -1.1, z1: 4.4 };
const wall = { id: `${T}fundo_teatro`, z: -6, w: 46, y: -1.2 };

/** Painted stage flat on its golden rail: blocks while `closed` holds. */
const flat = (id: string, x: number, z: number, closed: string, pop = 0.3): PropDef => ({
  sprite: `${T}painel`, id, x, z, s: 0.8, pop, parts: ['frame', 'flat'], partIf: { flat: closed }, block: [2.2, 0.5], blockIf: closed,
});
/** Spotlight on a stand that is lit while its sweep is active. */
const lamp = (id: string, x: number, z: number, lit: string, pop = 0.2, flip = false): PropDef => ({
  sprite: `${T}refletor`, id, x, z, s: 0.7, pop, flip, parts: ['main', 'lit'], partIf: { lit }, block: [0.8, 0.4],
});
const seats = (x: number, z: number, pop = 0.2): PropDef => ({ sprite: `${T}poltronas`, x, z, s: 0.9, block: [3.8, 0.7], pop });
/** A sweeping spotlight that sends Tomo back to `reset` if it catches him unveiled. */
const spot = (id: string, x: number, z: number, w: number, reset: [number, number], o: Partial<Extract<ObjDef, { kind: 'spot' }>> = {}): ObjDef => ({ kind: 'spot', id, x, z, w, reset, ...o });

export const ROOMS_TEATRO: Record<string, RoomDef> = {
  bilheteria: {
    id: 'bilheteria', name: 'Saguão da Bilheteria', region: 'teatro', music: 'teatro', stage: 'teatro', dark: true,
    ground: `${T}chao_teatro`, backdrop: wall,
    walk: [MAIN],
    props: [
      { sprite: `${T}cortina_prop`, x: -11.4, z: -2.6, s: 1.1, pop: 0.05 },
      { sprite: `${T}cortina_prop`, x: 11.4, z: -2.6, s: 1.1, pop: 0.05, flip: true },
      { sprite: `${T}arara`, x: -7.4, z: -3.2, s: 0.9, block: [3, 0.8], pop: 0.1 },
      { sprite: `${T}lua_cenario`, x: -2.6, z: -3.8, s: 0.8, sway: 'barco', pop: 0.15 },
      lamp('bil_l1', 2.4, -2.8, 'teatro_chegou', 0.2),
      { sprite: `${T}poltronas`, x: 7.2, z: -3.2, s: 0.75, block: [3.2, 0.6], pop: 0.25 },
      { sprite: `${T}espelho`, x: 10.4, z: 4.6, s: 0.6, pop: 0.3, flip: true },
    ],
    npcs: [
      { id: 'cortina', rig: 'cortina', x: -2.2, z: 0.6, talk: 'cortina' },
      { id: 'lantejoula', rig: 'lantejoula', x: 6.4, z: 0.2, talk: 'lantejoula', face: -1 },
    ],
    enemies: [],
    objects: [
      { kind: 'bookmark', id: 'marcador_teatro', x: -6, z: 3.4 },
      { kind: 'leaf', id: 'bil_f1', x: 11.4, z: 3.4, n: 2 },
      { kind: 'inspect', id: 'cartaz_teatro', x: 2.4, z: -1.0, r: 1.2, script: 'cartaz_teatro' },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'praca', spawn: [0, 1.4], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'plateia', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'teatro_chegada', cond: '!teatro_chegou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!veu', text: 'A *Plateia* fica à direita. Alguém lá dentro está preso num holofote.' },
      { text: 'A Lantejoula vende emblemas e doces de coxia. O Marcador ali salva o jogo.' },
    ],
  },

  plateia: {
    id: 'plateia', name: 'Plateia Vazia', region: 'teatro', music: 'teatro', stage: 'teatro', dark: true,
    ground: `${T}chao_teatro`, backdrop: wall,
    walk: [MAIN, { x0: -10.6, x1: -8.2, z0: -2.6, z1: -1 }],
    props: [
      seats(-7.4, -0.2, 0.05), seats(-2.8, -0.2, 0.08), seats(2.8, -0.2, 0.11), seats(7.4, -0.2, 0.14),
      seats(-7.4, 4.0, 0.17), seats(-2.8, 4.0, 0.2), seats(2.8, 4.0, 0.23), seats(7.4, 4.0, 0.26),
      lamp('pla_l1', -11.6, -2.6, '!never', 0.3), lamp('pla_l2', 11.6, -2.6, '!never', 0.3, true),
      { sprite: `${T}cortina_prop`, x: -9.4, z: -3.6, s: 0.9, pop: 0.1 },
    ],
    npcs: [],
    enemies: [{ id: 'pla_fantoche', party: ['fantoche', 'fantoche'], x: 10.6, z: 2, patrol: [[10.6, 1.2], [10.6, 3]] }],
    objects: [
      spot('pla_s1', 0, 1.8, 8, [-11, 2], { speed: 0.9, dz: 0.6, r: 1.6 }),
      spot('pla_s2', 0, 1.8, 8, [-11, 2], { speed: 0.9, dz: 0.6, r: 1.6, phase: Math.PI }),
      { kind: 'leaf', id: 'pla_f1', x: 0, z: 4.3, n: 3 },
      { kind: 'pickup', id: 'lant_1', x: 0, z: 1.8, item: 'lantejoula', sprite: 'scenery/teatro/lantejoula_item', cond: 'lantejoulas_pedido' },
      { kind: 'ink', id: 'pla_nanquim', x: -11.4, z: 4.0, n: 1 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'bilheteria', spawn: [11.3, 2], face: -1 },
      { x0: -10.6, x1: -8.2, z0: -3.2, z1: -2.6, to: 'camarins', spawn: [-11.3, 2], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'palco', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'veu_encontro', cond: '!veu' },
    cam: [-5.2, 5.2],
    hints: [
      { text: 'Dois holofotes varrem o corredor das poltronas. Chame a *Véu* e atravesse enquanto vocês estão invisíveis.' },
      { text: 'A porta do *fundo*, à esquerda, dá nos Camarins.' },
    ],
  },

  camarins: {
    id: 'camarins', name: 'Corredor dos Camarins', region: 'teatro', music: 'teatro', stage: 'teatro', dark: true,
    ground: `${T}chao_teatro`, backdrop: wall,
    walk: [MAIN],
    props: [
      { sprite: `${T}espelho`, x: -8.6, z: -3.2, s: 0.8, block: [2.6, 0.6], pop: 0.05 },
      { sprite: `${T}espelho`, x: -2.4, z: -3.2, s: 0.8, block: [2.6, 0.6], pop: 0.1 },
      { sprite: `${T}espelho`, x: 3.8, z: -3.2, s: 0.8, block: [2.6, 0.6], pop: 0.15, flip: true },
      { sprite: `${T}arara`, x: 9.4, z: -3.0, s: 0.85, block: [3, 0.8], pop: 0.2 },
      { sprite: `${T}arara`, x: -11, z: 4.6, s: 0.7, pop: 0.25, flip: true },
      lamp('cam_l1', 6.6, 4.4, '!never', 0.3, true),
    ],
    npcs: [{ id: 'ponto', rig: 'ponto', x: -5.2, z: 0.6, talk: 'ponto' }],
    enemies: [{ id: 'cam_leque', party: ['leque', 'mascara_riso'], x: 6, z: 1.8, patrol: [[4.6, 1.2], [7.6, 3.2]] }],
    objects: [
      spot('cam_s1', 8.6, 2, 2.6, [4, 2], { speed: 1.1, dz: 1.4, r: 1.5 }),
      { kind: 'chest', id: 'bau_camarim', x: 11.2, z: 2.4, badge: 'aplauso' },
      { kind: 'leaf', id: 'cam_f1', x: 0.4, z: 4, n: 2 },
    ],
    exits: [{ x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'plateia', spawn: [-9.4, -1.6], face: 1 }],
    cam: [-5.2, 5.2],
    hints: [{ text: 'O baú do último camarim fica bem debaixo de um holofote. *Véu*!' }],
  },

  palco: {
    id: 'palco', name: 'Palco Principal', region: 'teatro', music: 'teatro', stage: 'teatro', dark: true,
    ground: `${T}chao_teatro`, backdrop: wall,
    walk: [MAIN, { x0: -1.6, x1: 1.6, z0: -2.4, z1: -1 }],
    props: [
      { sprite: `${T}cortina_prop`, x: -11.6, z: -2.4, s: 1.15, pop: 0.05 },
      { sprite: `${T}cortina_prop`, x: 11.6, z: -2.4, s: 1.15, pop: 0.05, flip: true },
      { sprite: `${T}lua_cenario`, x: 5.4, z: -4.2, s: 1.0, sway: 'barco', pop: 0.1 },
      lamp('pal_l1', -7.6, -2.8, '!never', 0.15),
      lamp('pal_l2', 7.6, -2.8, '!never', 0.15, true),
      { sprite: `${T}caixa_ponto`, x: -5, z: 4.7, s: 0.8, pop: 0.2 },
      flat('pal_g1', 10.2, 0.2, '!eco_vencido', 0.25),
      flat('pal_g2', 10.2, 2.2, '!eco_vencido', 0.3),
      flat('pal_g3', 10.2, 4.2, '!eco_vencido', 0.35),
    ],
    npcs: [],
    enemies: [{ id: 'pal_holofote', party: ['holofote', 'fantoche'], x: 5, z: 2.6, patrol: [[4, 1.6], [7, 3.4]], cond: 'eco_vencido' }],
    objects: [
      { kind: 'trigger', id: 'pal_eco', area: { x0: -4, x1: 4, z0: -1.1, z1: 4.4 }, script: 'eco_palco', cond: '!eco_vencido', once: true },
      { kind: 'inspect', id: 'alcapao', x: 0, z: -1.6, r: 1.2, script: 'alcapao' },
      { kind: 'ink', id: 'pal_nanquim', x: -11, z: 3.8, n: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'plateia', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'coxias_1', spawn: [-11.3, 2], face: 1, cond: 'eco_vencido' },
    ],
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!eco_vencido', text: 'Alguém está ensaiando no meio do palco… com o *seu* nome.' },
      { text: 'O *alçapão* no fundo do palco desce para o Fosso da Orquestra. As coxias ficam à direita.' },
    ],
  },

  fosso: {
    id: 'fosso', name: 'Fosso da Orquestra', region: 'teatro', music: 'teatro', stage: 'teatro', dark: true,
    ground: `${T}chao_teatro`, backdrop: wall,
    walk: [MAIN],
    props: [
      seats(-8, -2.4, 0.05), seats(8, -2.4, 0.08),
      { sprite: `${T}caixa_ponto`, x: 0, z: -3.2, s: 1.0, pop: 0.1 },
      { sprite: `${T}refletor`, x: -11.4, z: 4.2, s: 0.6, pop: 0.15 },
      { sprite: `${T}cortina_prop`, x: 11.6, z: -2.6, s: 1, pop: 0.2, flip: true },
      { sprite: `${T}lua_cenario`, x: -3.6, z: -4, s: 0.7, sway: 'barco', pop: 0.2 },
    ],
    npcs: [],
    enemies: [
      { id: 'fos_sineta', party: ['sineta', 'leque'], x: -4, z: 2, patrol: [[-6, 1.4], [-2, 3.2]] },
      { id: 'fos_mascara', party: ['mascara_riso', 'holofote'], x: 6, z: 2, patrol: [[4.4, 1], [7.4, 3.4]] },
    ],
    objects: [
      { kind: 'chest', id: 'bau_fosso', x: 11, z: 3.6, item: 'retalho_raro', n: 1, script: 'bau_retalho_fosso' },
      { kind: 'chest', id: 'bau_roteiro', x: 0.2, z: -0.6, item: 'roteiro_ponto', n: 1 },
      { kind: 'leaf', id: 'fos_f1', x: -11, z: 0.2, n: 3 },
      { kind: 'pickup', id: 'lant_2', x: -8, z: 3.8, item: 'lantejoula', sprite: 'scenery/teatro/lantejoula_item', cond: 'lantejoulas_pedido' },
    ],
    exits: [{ x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'palco', spawn: [0, -1.4], face: 1 }],
    cam: [-5.2, 5.2],
    hints: [{ text: 'Um *roteiro* esquecido no meio do fosso. O Ponto deve sentir falta dele.' }],
  },

  coxias_1: {
    id: 'coxias_1', name: 'Coxias Infinitas', region: 'teatro', music: 'coxias', stage: 'coxias', dark: true,
    ground: `${T}chao_teatro`, backdrop: wall,
    walk: [MAIN],
    props: [
      { sprite: `${T}cortina_prop`, x: -10.4, z: -3, s: 1.1, pop: 0.05 },
      { sprite: `${T}cortina_prop`, x: -4.2, z: -3, s: 1.1, pop: 0.08, flip: true },
      { sprite: `${T}cortina_prop`, x: 2, z: -3, s: 1.1, pop: 0.11 },
      { sprite: `${T}cortina_prop`, x: 8.2, z: -3, s: 1.1, pop: 0.14, flip: true },
      { sprite: `${T}arara`, x: -7.6, z: 4.6, s: 0.7, pop: 0.2 },
      lamp('cx1_l1', 5, 4.6, '!never', 0.25),
      { sprite: `${T}painel`, x: 11.4, z: -2.8, s: 0.7, parts: ['frame', 'flat'], pop: 0.3 },
    ],
    npcs: [],
    enemies: [{ id: 'cx1_holofote', party: ['holofote', 'holofote'], x: -2, z: 2.2, patrol: [[-4, 1], [0, 3.4]] }],
    objects: [
      spot('cx1_s1', 3, 1.6, 3.2, [-11, 2], { speed: 1.2, dz: 1.5, r: 1.5 }),
      spot('cx1_s2', 7.6, 1.6, 2.6, [-11, 2], { speed: 1.0, dz: 1.6, r: 1.5, phase: 2 }),
      { kind: 'trigger', id: 'cx1_eco', area: { x0: 10.6, x1: 12.4, z0: -1.1, z1: 4.4 }, script: 'coxias_eco', cond: '!coxias_ok && !veu_ativo' },
      { kind: 'trigger', id: 'cx1_ok', area: { x0: 10.6, x1: 12.4, z0: -1.1, z1: 4.4 }, script: 'coxias_passou', cond: '!coxias_ok && veu_ativo' },
      { kind: 'ink', id: 'cx1_nanquim', x: -11, z: 4, n: 2 },
      { kind: 'leaf', id: 'cx1_f1', x: 5, z: -0.6, n: 2 },
      { kind: 'pickup', id: 'lant_3', x: 5, z: 3.6, item: 'lantejoula', sprite: 'scenery/teatro/lantejoula_item', cond: 'lantejoulas_pedido' },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'palco', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'coxias_2', spawn: [-11.3, 2], face: 1, cond: 'coxias_ok' },
    ],
    onEnter: { script: 'coxias_entrada', cond: '!coxias_entrou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!coxias_ok', text: 'O eco repete a coxia para quem ele *vê* chegando no fim. Chegue ao lado direito *invisível*: chame a *Véu* perto do último holofote.' },
      { text: 'Os holofotes mandam vocês de volta pro começo se pegarem.' },
    ],
  },

  coxias_2: {
    id: 'coxias_2', name: 'Coxias — Varanda de Manobras', region: 'teatro', music: 'coxias', stage: 'coxias', dark: true,
    ground: `${T}chao_teatro`, backdrop: wall,
    walk: [MAIN],
    props: [
      { sprite: `${T}cortina_prop`, x: -11, z: -3, s: 1.1, pop: 0.05 },
      { sprite: `${T}cortina_prop`, x: 11, z: -3, s: 1.1, pop: 0.05, flip: true },
      { sprite: `${T}painel`, x: -5.6, z: -3.2, s: 0.75, parts: ['frame', 'flat'], pop: 0.1 },
      { sprite: `${T}lua_cenario`, x: 1.6, z: -4.2, s: 0.8, sway: 'barco', pop: 0.15 },
      lamp('cx2_l1', 5.4, -2.8, 'contrarregra_vencido', 0.2, true),
      { sprite: `${T}arara`, x: -9, z: 4.6, s: 0.7, pop: 0.25 },
      flat('cx2_g1', 9.6, 0.2, '!contrarregra_vencido', 0.3),
      flat('cx2_g2', 9.6, 2.2, '!contrarregra_vencido', 0.32),
      flat('cx2_g3', 9.6, 4.2, '!contrarregra_vencido', 0.34),
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'bookmark', id: 'marcador_coxias', x: -10, z: 3.2 },
      spot('cx2_s1', -2, 1.8, 2.6, [-10.6, 1.4], { speed: 1.1, dz: 1.6, r: 1.6, until: 'contrarregra_vencido' }),
      { kind: 'trigger', id: 'cx2_contrarregra', area: { x0: 2, x1: 8, z0: -1.1, z1: 4.4 }, script: 'contrarregra', cond: '!contrarregra_vencido', once: true },
      { kind: 'chest', id: 'bau_coxias', x: -6, z: -0.6, item: 'tinta_dupla', n: 1 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'coxias_1', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'urdimento', spawn: [-7.5, 2.6], face: 1, cond: 'contrarregra_vencido' },
    ],
    cam: [-5.2, 5.2],
    hints: [{ text: 'Salve no Marcador. O urdimento, lá em cima, é o palco da Máscara Dupla.' }],
  },

  urdimento: {
    id: 'urdimento', name: 'Urdimento — Palco Suspenso', region: 'teatro', music: 'coxias', stage: 'teatro', dark: true,
    ground: `${T}chao_teatro`, backdrop: wall,
    walk: [{ x0: -9, x1: 9, z0: -1, z1: 4.4 }],
    props: [
      { sprite: `${T}cortina_prop`, x: -8.4, z: -2.6, s: 1.2, pop: 0.05 },
      { sprite: `${T}cortina_prop`, x: 8.4, z: -2.6, s: 1.2, pop: 0.05, flip: true },
      { sprite: `${T}lua_cenario`, x: 0, z: -4.4, s: 1.2, sway: 'barco', pop: 0.1 },
      lamp('urd_l1', -5.4, -2.6, '!never', 0.15), lamp('urd_l2', 5.4, -2.6, '!never', 0.15, true),
    ],
    npcs: [],
    enemies: [],
    objects: [{ kind: 'trigger', id: 'urd_chefe', area: { x0: -9, x1: 9, z0: -1, z1: 3 }, script: 'chefe_teatro', cond: '!mascara_vencida', once: true }],
    exits: [{ x0: -14, x1: -9, z0: -1, z1: 4.5, to: 'coxias_2', spawn: [11.3, 2], face: -1 }],
    cam: [-3, 3],
    hints: [{ text: 'A máscara gira a cada rodada: *Riso* tem espinhos, *Pranto* faz a Pena escorregar.' }],
  },
};
