/** Rooms are hand-placed data: authored pieces, walkable areas, NPCs, enemies, objects and exits. */
import type { Cond, Vec2 } from './script';
import { ROOMS_BOSQUE } from './rooms_bosque';
import { ROOMS_DESERTO } from './rooms_deserto';
import { ROOMS_CIDADE } from './rooms_cidade';
import { ROOMS_TEATRO } from './rooms_teatro';
import { ROOMS_ARQUIPELAGO } from './rooms_arquipelago';
import { ROOMS_FERROVIA } from './rooms_ferrovia';
import { ROOMS_ESPELHOS } from './rooms_espelhos';
import { ROOMS_ARQUIVO } from './rooms_arquivo';
import { ROOMS_CASTELO } from './rooms_castelo';
import { ROOMS_CASAS } from './rooms_casas';
import { ROOMS_SERRA } from './rooms_serra';
import { EXTRAS } from './extras';

export interface Rect { x0: number; x1: number; z0: number; z1: number }

export interface PropDef {
  sprite: string; x: number; z: number; s?: number; flip?: boolean; y?: number;
  model?: string;                  // a 3D set piece (src/render/models.ts) instead of the sprite; sprite may then be ''
  block?: [number, number];       // footprint w×d centred on (x,z)
  pop?: number;                    // pop-up delay on room entry
  sway?: 'folha' | 'onda' | 'barco' | 'chama';
  id?: string;
  parts?: string[];                // multi-part sprite parts to build
  partIf?: Record<string, Cond>;    // part visible only while condition holds
  lie?: boolean;                   // lies flat on the ground
  blockIf?: Cond;                  // the footprint only blocks while this holds (gates)
  rot?: number;                    // spin around the facing axis (flat decals)
  fireIf?: Cond;                   // 3D models: the fire (flames named 'fire' and its light) burns only while this holds
  drive?: { x0: number; x1: number; speed: number; stop?: number; wait?: number }; // loops from x0 to x1 (trains), pausing `wait` s at `stop`
}

export interface NpcDef { id: string; rig: string; x: number; z: number; talk: string; face?: number; cond?: Cond; props?: Record<string, Cond>; wander?: Vec2[] }  // wander: spots they stroll between
export interface EnemySpawn { id: string; party: string[]; x: number; z: number; patrol?: Vec2[]; cond?: Cond; first?: string }

export type ObjDef =
  | { kind: 'chest'; id: string; x: number; z: number; y?: number; item?: string; n?: number; technique?: string; badge?: string; script?: string }
  | { kind: 'bookmark'; id: string; x: number; z: number }
  | { kind: 'ink'; id: string; x: number; z: number; y?: number; n: number }
  | { kind: 'leaf'; id: string; x: number; z: number; y?: number; n: number }
  | { kind: 'crate'; id: string; x: number; z: number; leaves: number }
  | { kind: 'tear'; id: string; x: number; z: number; w: number; d: number; rot?: number; cost: number; fix: 'ponte' | 'escada'; ramp?: { x0: number; x1: number; z0: number; z1: number; h0: number; h1: number }; done?: string }
  | { kind: 'plate'; id: string; x: number; z: number; arrow: 'n' | 'e' | 's' | 'w' }
  | { kind: 'gate'; id: string; x: number; z: number; open: Cond; to: string; spawn: Vec2 }
  | { kind: 'door'; id: string; x: number; z: number; w?: number; script?: string; to?: string; spawn?: Vec2; cond?: Cond; locked?: string }
  | { kind: 'inspect'; id: string; x: number; z: number; r?: number; script: string; cond?: Cond }
  | { kind: 'trigger'; id: string; area: Rect; script: string; cond?: Cond; once?: boolean }
  | { kind: 'block'; id: string; x: number; z: number }                                   // pushed by the partner
  | { kind: 'weight'; id: string; x: number; z: number; done: string; script?: string }    // plate held down by a block
  | { kind: 'latch'; id: string; x: number; z: number; done: string; script?: string }     // mechanism a partner charge triggers
  | { kind: 'glyph'; id: string; x: number; z: number; done: string; script?: string }      // hidden inscription a reader partner reveals
  | { kind: 'gap'; id: string; x0: number; x1: number; z0: number; z1: number }          // a drop between islands; a gliding partner carries Tomo over
  | { kind: 'spot'; id: string; x: number; z: number; w: number; dz?: number; speed?: number; r?: number; phase?: number; reset: Vec2; until?: Cond } // sweeping stage light: caught unveiled → back to reset
  | { kind: 'ferry'; id: string; x: number; z: number; to: Vec2; cond?: Cond }               // dock post: Pinça carries the group across the ink to `to`
  | { kind: 'dig'; id: string; x: number; z: number; done: string; w?: number; script?: string }   // cardboard wall: Turfa digs through it
  | { kind: 'prism'; id: string; x: number; z: number; flag: string }                     // pedestal: Prisma spins the room 90° and toggles `flag` (alternate layout)
  | { kind: 'pickup'; id: string; x: number; z: number; y?: number; item: string; sprite: string; cond?: Cond };

export interface Platform extends Rect { h: number }
export interface Exit extends Rect { to: string; spawn: Vec2; face?: number; cond?: Cond; locked?: string }

export interface RoomDef {
  id: string; name: string; region: 'vila' | 'porao' | 'bosque' | 'deserto' | 'cidade' | 'teatro' | 'arquipelago' | 'ferrovia' | 'espelhos' | 'arquivo';
  music: string; stage: 'vila' | 'porao' | 'bosque' | 'raiz' | 'deserto' | 'cidade' | 'teatro' | 'coxias' | 'arquipelago' | 'gruta' | 'ferrovia' | 'vagao' | 'espelhos' | 'salao' | 'arquivo' | 'estantes';
  ground: string; backdrop: { id: string; z: number; w: number; y: number };
  sea?: boolean | string;           // true: the village sea behind; an asset id: that sea lies under the whole room (islands)
  walk: Rect[];
  platforms?: Platform[];
  props: PropDef[];
  npcs: NpcDef[];
  enemies: EnemySpawn[];
  objects: ObjDef[];
  exits: Exit[];
  onEnter?: { script: string; cond?: Cond };
  cam: [number, number];             // camera x clamp
  hints: { cond?: Cond; text: string }[];
  puzzle?: { order: string[]; solved: string; script: string };
  dark?: boolean;
  platformMat?: 'pedra' | 'rocha';           // platforms drawn as stone blocks instead of cardboard boxes
}

const S = 'scenery/';
const V = `${S}vila/`, P = `${S}porao/`;
const MAIN: Rect = { x0: -12.4, x1: 12.4, z0: -1.1, z1: 4.4 };

export const ROOMS: Record<string, RoomDef> = {
  cais: {
    id: 'cais', name: 'Cais do Compasso', region: 'vila', music: 'vila', stage: 'vila', sea: true,
    ground: `${V}chao_cais`, backdrop: { id: `${V}ceu`, z: -30, w: 96, y: -9 },
    walk: [{ x0: -12.4, x1: 12.4, z0: -0.9, z1: 4.4 }, { x0: 7.3, x1: 9.7, z0: -4.8, z1: -0.5 }],
    props: [
      { sprite: `${V}barco`, x: -3.5, z: -5.5, s: 1.3, sway: 'barco', pop: 0.2 },
      { sprite: `${V}onda`, x: -8, z: -3.2, s: 1.4, sway: 'onda' },
      { sprite: `${V}onda`, x: 2, z: -3.6, s: 1.4, sway: 'onda' },
      { sprite: `${V}onda`, x: -2, z: -8, s: 1.8, sway: 'onda' },
      { sprite: `${V}onda`, x: 10, z: -7, s: 1.8, sway: 'onda' },
      { sprite: `${V}estaca`, x: -7, z: -1.1, block: [0.4, 0.4], pop: 0.1 },
      { sprite: `${V}estaca`, x: -1, z: -1.1, block: [0.4, 0.4], pop: 0.15 },
      { sprite: `${V}estaca`, x: 7.2, z: -4.8, pop: 0.2 },
      { sprite: `${V}estaca`, x: 9.8, z: -4.8, pop: 0.2 },
      { sprite: `${V}caixote`, x: -10.6, z: 0.2, block: [0.95, 0.9], pop: 0.1 },
      { sprite: `${V}caixote`, x: -10.6, z: 0.2, y: 0.94, pop: 0.2 },
      { sprite: `${V}barril`, x: -11.6, z: 1.4, block: [0.8, 0.7], pop: 0.15 },
      { sprite: `${V}barril`, x: 4.4, z: -0.6, block: [0.8, 0.6], pop: 0.2 },
      { sprite: `${V}poste`, x: 2.8, z: -0.8, block: [0.3, 0.3], pop: 0.25 },
      { sprite: `${V}poste`, x: 11.6, z: -0.7, block: [0.3, 0.3], pop: 0.3 },
      { sprite: `${V}placa`, x: 10.6, z: 4.1, pop: 0.3 },
      { sprite: `${V}vaso`, x: -3.6, z: -0.7, pop: 0.2 },
    ],
    npcs: [{ id: 'gaspar', rig: 'gaspar', x: -5.4, z: 0.6, talk: 'gaspar' }],
    enemies: [],
    objects: [
      { kind: 'leaf', id: 'cais_f1', x: 8.5, z: -4, n: 2 },
      { kind: 'leaf', id: 'cais_f2', x: -11.6, z: 3.8, n: 1 },
      { kind: 'inspect', id: 'cais_placa', x: 10.6, z: 4.1, r: 1.1, script: 'placa_cais' },
    ],
    exits: [
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'praca', spawn: [-11.3, 2], face: 1 },
      { x0: 7.3, x1: 9.7, z0: -5.6, z1: -4.9, to: 'dunas', spawn: [-8.5, 1.6], face: 1, cond: 'cap1_fim && !cap4_fim', locked: 'barco_cais' },
    ],
    onEnter: { script: 'intro', cond: '!intro' },
    cam: [-5.2, 5.2],
    hints: [{ cond: '!pena', text: 'Rua da Oficina fica depois da Praça, pra *direita*. A Pena da sua mestra deve estar lá!' }, { cond: 'cap1_fim && !cap2_fim', text: 'O barquinho do Seu Gaspar leva ao *Deserto dos Relógios*. É só ir até a ponta do píer!' }, { text: 'O mar daqui leva pro resto do mundo… quando o Atlas estiver inteiro.' }],
  },

  praca: {
    id: 'praca', name: 'Praça da Rosa-dos-Ventos', region: 'vila', music: 'vila', stage: 'vila',
    ground: `${V}chao_praca`, backdrop: { id: `${V}ceu`, z: -9, w: 46, y: -1.2 },
    walk: [MAIN],
    props: [
      { sprite: `${V}papelaria`, x: -7.6, z: -3.3, s: 1.35, block: [5.2, 1.6], pop: 0.05 },
      { sprite: `${S}vila/monumento`, id: 'monumento', x: 0.2, z: -2.6, s: 1.1, block: [4, 1.6], pop: 0.15, parts: ['base', 'pages_torn', 'page_vila', 'page_bosque', 'page_deserto', 'page_cidade', 'page_teatro', 'page_arquipelago', 'page_ferrovia', 'page_espelhos', 'page_arquivo'], partIf: { page_vila: 'prologo_fim', page_bosque: 'cap1_fim', page_deserto: 'cap2_fim', page_cidade: 'cap3_fim', page_teatro: 'cap4_fim', page_arquipelago: 'cap5_fim', page_ferrovia: 'cap6_fim', page_espelhos: 'cap7_fim', page_arquivo: 'cap8_fim' } },
      { sprite: `${V}casa_a`, x: 7.8, z: -3.4, s: 1.35, block: [4.2, 1.6], pop: 0.25 },
      { sprite: `${V}arvore`, x: -12.6, z: -2.2, s: 1.3, sway: 'folha', pop: 0.3 },
      { sprite: `${V}arvore`, x: 12.8, z: -2.1, s: 1.25, sway: 'folha', pop: 0.35, flip: true },
      { sprite: `${V}banco`, x: -3.8, z: -0.9, block: [1.7, 0.5], pop: 0.3 },
      { sprite: `${V}banco`, x: 4.4, z: -0.9, block: [1.7, 0.5], pop: 0.35 },
      { sprite: `${V}poste`, x: -2.2, z: -1.1, block: [0.3, 0.3], pop: 0.4 },
      { sprite: `${V}poste`, x: 2.6, z: -1.1, block: [0.3, 0.3], pop: 0.4 },
      { sprite: `${V}vaso`, x: -10.6, z: -1.2, pop: 0.45 },
      { sprite: `${V}vaso`, x: 10.8, z: -1.2, pop: 0.45 },
      { sprite: `${V}quadro`, id: 'quadro', x: -2.2, z: 3.6, s: 0.9, parts: ['main'], partIf: { main: 'prologo_fim' }, block: [1.4, 0.4], blockIf: 'prologo_fim', pop: 0.45 },
      { sprite: `${V}arbusto`, x: -11.8, z: 4.6, pop: 0.5 },
      { sprite: `${V}arbusto`, x: 12, z: 4.7, pop: 0.5, flip: true },
      { sprite: `${V}quadro`, id: 'mural', x: 4.9, z: 3.8, s: 0.8, parts: ['main'], partIf: { main: 'cap1_fim' }, block: [1.3, 0.4], blockIf: 'cap1_fim', pop: 0.5, flip: true },
    ],
    npcs: [
      { id: 'tecla', rig: 'tecla', x: -6.4, z: -0.4, talk: 'tecla' },
      { id: 'pipoca', rig: 'pipoca', x: 6.6, z: 2.4, talk: 'pipoca', wander: [[3.4, 3.2], [8.8, 1.4]] },
      { id: 'lume', rig: 'lume', x: 3.2, z: 0.4, talk: 'lume', cond: 'cap1_fim', wander: [[0.6, 1.4], [-1.2, 0.6]] },
      { id: 'tique', rig: 'tique', x: 9.6, z: 3.2, talk: 'tique', cond: 'cap2_fim' },
      { id: 'bri', rig: 'bri', x: -9.4, z: 2.8, talk: 'bri', cond: 'cap3_fim', wander: [[-6.8, 3.6], [-8.6, 1.2]] },
    ],
    enemies: [],
    objects: [
      { kind: 'inspect', id: 'monumento', x: 0.2, z: -1.4, r: 1.6, script: 'monumento' },
      { kind: 'crate', id: 'praca_cx1', x: 10.4, z: 3.6, leaves: 3 },
      { kind: 'leaf', id: 'praca_f1', x: -1.8, z: 3.9, n: 1 },
      { kind: 'leaf', id: 'praca_f2', x: 5.8, z: -0.5, n: 1 },
      { kind: 'door', id: 'papelaria_porta', x: -5.3, z: -1.2, w: 1.2, script: 'papelaria_porta' },
      { kind: 'door', id: 'casa_biscoita_porta', x: 7.8, z: -1.2, w: 1.2, to: 'casa_biscoita', spawn: [0, 3.4] },
      { kind: 'inspect', id: 'quadro_pedidos', x: -2.2, z: 3.0, r: 1.3, script: 'quadro', cond: 'prologo_fim' },
      { kind: 'inspect', id: 'mural_desafios', x: 4.9, z: 3.2, r: 1.2, script: 'mural_arena', cond: 'cap1_fim' },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'cais', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'rua', spawn: [-11.3, 2], face: 1 },
    ],
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!pena', text: 'A *Oficina* da sua mestra fica na rua à *direita*. Vamos buscar a Pena!' },
      { cond: 'pena && !prologo_fim', text: 'A Biblioteca fica depois da Rua da Oficina. Dona Brochura deve saber das traças.' },
      { cond: 'cap2_fim && !praca_ceu_chegou', text: 'O *Atlas* no pedestal da Praça ganhou página nova! Chegue perto do livro e *interaja* para voar até a *Cidade Suspensa*.' },
      { cond: 'cap3_fim && !teatro_chegou', text: 'A página do *Teatro dos Ecos* está batendo no *Atlas*, ali no pedestal da Praça. Chegue perto do livro e *interaja* pra viajar!' },
      { cond: 'cap4_fim && !porto_chegou', text: 'Quatro páginas! Toque no *Atlas* do pedestal: ele mostra o caminho pro *Arquipélago de Tinta*.' },
      { cond: 'cap5_fim && !estacao_chegou', text: 'Abriu um *beco* atrás da *Rua da Oficina* (à direita da Praça). É o caminho da *Ferrovia de Cristal*! O *Atlas* do pedestal explica.' },
      { cond: 'cap6_fim && !aldeia_gelo_chegou', text: 'A página da *Montanha dos Espelhos* brilha no *Atlas* do pedestal. Chegue perto e *interaja* pra ir.' },
      { cond: 'cap7_fim && !arquivo_chegou', text: 'Sete Selos! A lombada do *Atlas*, no pedestal da Praça, abriu um caminho pro *Arquivo do Mundo*. Interaja com o livro.' },
      { cond: 'cap1_fim && !arena_sem_truques', text: 'Tem um *Mural de Desafios* novo na Praça. Lutas com regras, e o prêmio é um emblema que não se vende em loja!' },
      { text: 'Bater o *Carimbo* em caixotes às vezes solta Folhas. Não conta pra Tecla.' },
    ],
  },

  rua: {
    id: 'rua', name: 'Rua da Oficina', region: 'vila', music: 'vila', stage: 'vila',
    ground: `${V}chao_rua`, backdrop: { id: `${V}ceu`, z: -9, w: 46, y: -1.2 },
    walk: [MAIN, { x0: 2.8, x1: 4.8, z0: -2.6, z1: -1 }],
    props: [
      { sprite: `${V}oficina`, x: -6.4, z: -3.3, s: 1.35, block: [5, 1.6], pop: 0.05 },
      { sprite: `${V}casa_b`, x: 0.6, z: -3.4, s: 1.3, block: [3.4, 1.6], pop: 0.15 },
      { sprite: `${V}cerca`, x: 6.9, z: -1.9, s: 1.1, block: [3.3, 0.4], pop: 0.25 },
      { sprite: `${V}arvore`, x: 11.4, z: -2.6, s: 1.25, sway: 'folha', pop: 0.3 },
      { sprite: `${V}arbusto`, x: 5.2, z: -1.3, pop: 0.3 },
      { sprite: 'scenery/ferrovia/relogio_estacao', id: 'rua_estacao', x: 3.8, z: -3.6, s: 0.55, pop: 0.3, parts: ['main'], partIf: { main: 'cap5_fim' } },
      { sprite: `${V}poste`, x: -2.6, z: -1.1, block: [0.3, 0.3], pop: 0.35 },
      { sprite: `${V}barril`, x: -11.4, z: -0.6, block: [0.8, 0.6], pop: 0.4 },
      { sprite: `${V}caixote`, x: -10.4, z: -0.7, block: [0.95, 0.9], pop: 0.4 },
      { sprite: `${V}placa`, x: 11.2, z: 4.2, pop: 0.45, flip: false },
      { sprite: `${V}vaso`, x: -3.8, z: -1.2, pop: 0.45 },
    ],
    npcs: [],
    enemies: [{ id: 'rua_traca', party: ['traca'], x: 10.6, z: 1.5, patrol: [[10.6, 1.5], [10.6, 3.6]], cond: 'ponte_rua && !tutorial_batalha' }],
    objects: [
      { kind: 'door', id: 'oficina_porta', x: -4.5, z: -1.3, w: 1.4, script: 'oficina' },
      { kind: 'door', id: 'casa_gaspar_porta', x: 0.6, z: -1.3, w: 1.0, to: 'casa_gaspar', spawn: [0, 3.4] },
      { kind: 'tear', id: 'rasgo_rua', x: 6.85, z: 1.75, w: 2.4, d: 5.4, rot: Math.PI / 2, cost: 1, fix: 'ponte', done: 'ponte_rua' },
      { kind: 'ink', id: 'rua_nanquim', x: -0.6, z: 3.8, n: 1 },
      { kind: 'leaf', id: 'rua_f1', x: -8.6, z: 4, n: 2 },
      { kind: 'trigger', id: 'rua_rasgo_aviso', area: { x0: 3.5, x1: 5.6, z0: -1, z1: 4.5 }, script: 'rasgo_aviso', cond: '!pena', once: false },
      { kind: 'trigger', id: 'rua_tutorial', area: { x0: 8.6, x1: 12.4, z0: -1, z1: 4.5 }, script: 'tutorial_batalha', cond: 'ponte_rua && !tutorial_batalha', once: true },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'praca', spawn: [11.3, 2], face: -1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'largo', spawn: [-11.3, 2], face: 1 },
      { x0: 2.8, x1: 4.8, z0: -3.2, z1: -2.6, to: 'estacao', spawn: [-10.6, 2], face: 1, cond: 'cap5_fim', locked: 'estacao_fechada' },
    ],
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!pena', text: 'A porta azul é da *Oficina*. Aperte *interagir* perto dela!' },
      { cond: 'pena && !ponte_rua', text: 'Fique perto do rasgo e *segure a Pena* pra redesenhar. Gasta *1 Nanquim*.' },
      { text: 'Depois do rasgo fica o Largo da Biblioteca.' },
    ],
  },

  largo: {
    id: 'largo', name: 'Largo da Biblioteca', region: 'vila', music: 'vila', stage: 'vila',
    ground: `${V}chao_largo`, backdrop: { id: `${V}ceu`, z: -9, w: 46, y: -1.2 },
    walk: [MAIN, { x0: -7.2, x1: -5.6, z0: -3, z1: -0.4 }],
    props: [
      { sprite: 'scenery/castelo/arco', x: -6.4, z: -3.1, s: 1, pop: 0.1 }, // 3D stone arch (models.ts)
      { sprite: `${V}biblioteca`, x: 0, z: -3.3, s: 1.35, block: [7, 1.6], pop: 0.05 },
      { sprite: `${V}arvore`, x: -10.3, z: -2.2, s: 1.2, sway: 'folha', pop: 0.25 },
      { sprite: `${V}arvore`, x: 8.8, z: -2.3, s: 1.35, sway: 'folha', pop: 0.3, flip: true },
      { sprite: `${V}arbusto`, x: -11.2, z: -1.4, pop: 0.3 },
      { sprite: `${V}arbusto`, x: 11.4, z: -1.4, pop: 0.35, flip: true },
      { sprite: `${V}poste`, x: -4.8, z: -1, block: [0.3, 0.3], pop: 0.35 },
      { sprite: `${V}poste`, x: 4.8, z: -1, block: [0.3, 0.3], pop: 0.4 },
      { sprite: `${V}banco`, x: 9.6, z: 3.6, block: [1.7, 0.5], pop: 0.45 },
    ],
    npcs: [{ id: 'brochura', rig: 'brochura', x: 2.6, z: 0.2, talk: 'brochura' }],
    enemies: [{ id: 'largo_borrao', party: ['borrao'], x: -8, z: 2.6, patrol: [[-9.5, 2.6], [-6, 3.8]] }],
    objects: [
      { kind: 'bookmark', id: 'marcador_largo', x: 6.6, z: 0.4 },
      { kind: 'door', id: 'biblioteca_porta', x: 0, z: -1.2, w: 1.6, to: 'porao_1', spawn: [-11, 2], cond: 'porao_liberado', locked: 'biblioteca_trancada' },
      { kind: 'leaf', id: 'largo_f1', x: 11.6, z: 0.8, n: 2 },
      { kind: 'ink', id: 'largo_nanquim', x: -11.2, z: 4, n: 1 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'rua', spawn: [11.3, 2], face: -1 },
      { x0: -7.2, x1: -5.6, z0: -3.6, z1: -3, to: 'castelo_patio', spawn: [0, 3.4], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'trilha', spawn: [-11.3, 2], face: 1, cond: 'prologo_fim', locked: 'bosque_fechado' },
    ],
    cam: [-5.2, 5.2],
    hints: [
      { cond: 'prologo_fim && !cap1_fim', text: 'A estrada para o *Bosque das Lanternas* começa aqui, à *direita*.' },
      { cond: '!porao_liberado', text: 'Dona Brochura parece aflita. Vamos falar com ela!' },
      { text: 'O *Marcador de Página* vermelho salva o jogo e recupera Vigor e Tinta.' },
    ],
  },

  porao_1: {
    id: 'porao_1', name: 'Porão — Estantes Caídas', region: 'porao', music: 'porao', stage: 'porao', dark: true,
    ground: `${P}chao_porao`, backdrop: { id: `${P}parede`, z: -5, w: 44, y: -0.4 },
    walk: [MAIN, { x0: 7.6, x1: 12.4, z0: -3.2, z1: -1.1 }],
    platforms: [{ x0: 7.6, x1: 12.4, z0: -3.2, z1: -1.1, h: 1.3 }],
    props: [
      { sprite: `${P}estante`, x: -9, z: -3.6, s: 1.1, block: [2.6, 0.8], pop: 0.05 },
      { sprite: `${P}estante`, x: -5.6, z: -3.6, s: 1.1, block: [2.6, 0.8], pop: 0.12 },
      { sprite: `${P}arquivo`, x: -2.6, z: -3.4, s: 1.05, block: [1.6, 0.8], pop: 0.18 },
      { sprite: `${P}estante_caida`, x: 0.8, z: -1.6, s: 1.05, block: [3.4, 1.0], pop: 0.25 },
      { sprite: `${P}estante`, x: 10, z: -3.9, s: 1.1, y: 1.3, pop: 0.3 },
      { sprite: `${P}livros`, x: -11.4, z: -0.6, block: [1.3, 0.6], pop: 0.3 },
      { sprite: `${P}livros`, x: 4.2, z: 4.4, pop: 0.35 },
      { sprite: `${P}vela`, x: -7.4, z: -1.3, sway: 'chama', pop: 0.35 },
      { sprite: `${P}vela`, x: 6.4, z: -1.2, sway: 'chama', pop: 0.4 },
      { sprite: `${P}teia`, x: 12.2, z: -3.6, y: 2.6, pop: 0.4 },
      { sprite: `${P}teia`, x: -12.2, z: -3.4, y: 2.4, pop: 0.4, flip: true },
    ],
    npcs: [],
    enemies: [
      { id: 'p1_tracas', party: ['traca', 'traca'], x: -2.5, z: 2.4, patrol: [[-4.5, 2.4], [-0.5, 3.6]] },
      { id: 'p1_borrao', party: ['borrao', 'traca'], x: 4.8, z: 1.2, patrol: [[3.6, 1.2], [6.4, 3.2]] },
    ],
    objects: [
      { kind: 'tear', id: 'rasgo_escada', x: 6.4, z: -2.15, w: 2.4, d: 2.1, cost: 1, fix: 'escada', done: 'escada_porao', ramp: { x0: 5.2, x1: 7.6, z0: -3.1, z1: -1.2, h0: 0, h1: 1.3 } },
      { kind: 'chest', id: 'bau_sanfona', x: 10.4, z: -2.2, y: 1.3, technique: 'sanfona', script: 'bau_sanfona' },
      { kind: 'ink', id: 'p1_nanquim', x: -9.6, z: 3.6, n: 2 },
      { kind: 'leaf', id: 'p1_f1', x: 11.6, z: -1.6, y: 1.3, n: 3 },
      { kind: 'crate', id: 'p1_cx', x: -11.4, z: 3.8, leaves: 2 },
    ],
    exits: [
      { x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'largo', spawn: [0, 0.2], face: 1 },
      { x0: 12.4, x1: 14, z0: -1, z1: 4.5, to: 'porao_2', spawn: [-11.3, 2], face: 1 },
    ],
    onEnter: { script: 'porao_entrada', cond: '!porao_entrou' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!escada_porao', text: 'Ali no fundo tinha uma escada de livros… sobrou só o *rasgo*. A Pena resolve!' },
      { cond: '!bau_sanfona', text: 'Tem um baú lá em cima do mezanino.' },
      { text: 'Traças voam: derrube com a *Pena* antes de carimbar.' },
    ],
  },

  porao_2: {
    id: 'porao_2', name: 'Porão — Corredor dos Arquivos', region: 'porao', music: 'porao', stage: 'porao', dark: true,
    ground: `${P}chao_porao`, backdrop: { id: `${P}parede`, z: -5, w: 44, y: -0.4 },
    walk: [MAIN, { x0: -1.2, x1: 1.2, z0: -2.6, z1: -1 }],
    props: [
      { sprite: `${P}arquivo`, x: -9.6, z: -3.4, s: 1.05, block: [1.7, 0.8], pop: 0.05 },
      { sprite: `${P}arquivo`, x: -7.6, z: -3.4, s: 1.05, block: [1.7, 0.8], pop: 0.1 },
      { sprite: `${P}estante`, x: -4, z: -3.6, s: 1.1, block: [2.6, 0.8], pop: 0.15 },
      { sprite: `${P}portao`, id: 'portao', x: 0, z: -2.8, s: 1.1, parts: ['arch', 'bars'], partIf: { bars: '!portao_aberto' }, pop: 0.2 },
      { sprite: `${P}estante`, x: 4, z: -3.6, s: 1.1, block: [2.6, 0.8], pop: 0.25 },
      { sprite: `${P}arquivo`, x: 7.6, z: -3.4, s: 1.05, block: [1.7, 0.8], pop: 0.3 },
      { sprite: `${P}arquivo`, x: 9.6, z: -3.4, s: 1.05, block: [1.7, 0.8], pop: 0.35 },
      { sprite: `${P}vela`, x: -2, z: -1.3, sway: 'chama', pop: 0.35 },
      { sprite: `${P}vela`, x: 2, z: -1.3, sway: 'chama', pop: 0.4 },
      { sprite: `${P}livros`, x: 11.6, z: -0.6, block: [1.3, 0.6], pop: 0.4 },
      { sprite: `${P}teia`, x: 12.3, z: -3.4, y: 2.6, pop: 0.45 },
    ],
    npcs: [],
    enemies: [
      { id: 'p2_clipes', party: ['clipe', 'clipe'], x: -6, z: 3, patrol: [[-8, 3], [-4.6, 1.4]] },
      { id: 'p2_misto', party: ['clipe', 'traca', 'borrao'], x: 7, z: 2.2, patrol: [[5.4, 1.4], [8.8, 3.6]] },
    ],
    objects: [
      { kind: 'plate', id: 'placa_n', x: 0, z: 0.4, arrow: 'n' },
      { kind: 'plate', id: 'placa_e', x: 2.4, z: 2.1, arrow: 'e' },
      { kind: 'plate', id: 'placa_s', x: 0, z: 3.8, arrow: 's' },
      { kind: 'plate', id: 'placa_w', x: -2.4, z: 2.1, arrow: 'w' },
      { kind: 'gate', id: 'portao', x: 0, z: -2.2, open: 'portao_aberto', to: 'porao_3', spawn: [0, 3.6] },
      { kind: 'bookmark', id: 'marcador_porao', x: -10.6, z: 0.4 },
      { kind: 'chest', id: 'bau_bolinhas', x: 10.6, z: 3.8, item: 'bolinha', n: 2 },
      { kind: 'inspect', id: 'p2_gravura', x: -4, z: -2.2, r: 1.4, script: 'gravura_bussola' },
      { kind: 'trigger', id: 'p2_rumo', area: { x0: -12.4, x1: -8.5, z0: -1, z1: 4.5 }, script: 'rosinha_rumo', cond: '!tec_rumo', once: true },
    ],
    exits: [{ x0: -14, x1: -12.4, z0: -1, z1: 4.5, to: 'porao_1', spawn: [11.3, 2], face: -1 }],
    puzzle: { order: ['placa_n', 'placa_e', 'placa_s', 'placa_w'], solved: 'portao_aberto', script: 'portao_abre' },
    cam: [-5.2, 5.2],
    hints: [
      { cond: '!portao_aberto', text: 'Quatro placas em forma de bússola… *Norte, Leste, Sul, Oeste*. Carimbe nessa ordem!' },
      { text: 'Salve no Marcador antes de passar pelo portão. Tô sentindo cheiro de rainha.' },
    ],
  },

  porao_3: {
    id: 'porao_3', name: 'Porão — Câmara do Casulo', region: 'porao', music: 'porao', stage: 'porao', dark: true,
    ground: `${P}chao_camara`, backdrop: { id: `${P}parede`, z: -5, w: 44, y: -0.4 },
    walk: [{ x0: -9, x1: 9, z0: -1, z1: 4.4 }],
    props: [
      { sprite: `${P}casulo`, id: 'casulo', x: 0, z: -2.9, s: 1.2, pop: 0.1, parts: ['main'], partIf: { main: '!chefe_prologo' } },
      { sprite: `${P}estante`, x: -7.2, z: -3.6, s: 1.1, block: [2.6, 0.8], pop: 0.05 },
      { sprite: `${P}estante`, x: 7.2, z: -3.6, s: 1.1, block: [2.6, 0.8], pop: 0.05 },
      { sprite: `${P}vela`, x: -3.6, z: -1.3, sway: 'chama', pop: 0.2 },
      { sprite: `${P}vela`, x: 3.6, z: -1.3, sway: 'chama', pop: 0.2 },
      { sprite: `${P}teia`, x: -8.8, z: -3.4, y: 2.6, flip: true, pop: 0.3 },
      { sprite: `${P}teia`, x: 8.8, z: -3.4, y: 2.6, pop: 0.3 },
      { sprite: `${P}livros`, x: -8, z: 3.9, pop: 0.3 },
    ],
    npcs: [],
    enemies: [],
    objects: [{ kind: 'trigger', id: 'p3_chefe', area: { x0: -9, x1: 9, z0: -1, z1: 2.6 }, script: 'chefe_prologo', cond: '!chefe_prologo', once: true }],
    exits: [{ x0: -3, x1: 3, z0: 4.4, z1: 6, to: 'porao_2', spawn: [0, -0.6], face: 1 }],
    cam: [-3, 3],
    hints: [{ text: 'Esse casulo… está *respirando*?' }],
  },
};

Object.assign(ROOMS, ROOMS_BOSQUE, ROOMS_DESERTO, ROOMS_CIDADE, ROOMS_TEATRO, ROOMS_ARQUIPELAGO, ROOMS_FERROVIA, ROOMS_ESPELHOS, ROOMS_ARQUIVO, ROOMS_CASTELO, ROOMS_CASAS, ROOMS_SERRA);

// chapter extra packs: new rooms first, then their patches to existing rooms
for (const p of EXTRAS) Object.assign(ROOMS, p.rooms ?? {});
for (const p of EXTRAS) p.patch?.(ROOMS);
