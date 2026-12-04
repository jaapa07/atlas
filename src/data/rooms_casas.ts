/** Houses you can walk into: Dona Biscoita's (Praça) and Seu Gaspar's cabin (Rua) in the village; the Rabiola's kite workshop,
 *  the Prefeitura dos Ventos and Bri's house in the Cidade Suspensa. Shells are 3D (models.ts). */
import type { RoomDef, Rect } from './rooms';

const V = 'scenery/vila/';
const FLOOR: Rect = { x0: -7.4, x1: 7.4, z0: -1.1, z1: 4.4 };
const hidden = { id: 'scenery/castelo/fundo_salao', z: -8, w: 44, y: -0.4 };

export const ROOMS_CASAS: Record<string, RoomDef> = {
  casa_biscoita: {
    id: 'casa_biscoita', name: 'Casa da Dona Biscoita', region: 'vila', music: 'vila', stage: 'vila',
    ground: 'scenery/casa/chao_madeira', backdrop: hidden,
    walk: [FLOOR],
    props: [
      { sprite: '', model: 'casa_biscoita', id: 'casa_biscoita_set', x: 0, z: 0, pop: 0.02, fireIf: '!lareira_apagada || receita_ok' },
      { sprite: `${V}vaso`, x: -6.8, z: 4.0, pop: 0.3 },
      { sprite: `${V}vaso`, x: 6.8, z: 4.0, pop: 0.3 },
    ],
    npcs: [{ id: 'biscoita', rig: 'biscoita', x: 2.2, z: -0.4, talk: 'biscoita', face: -1 }],
    enemies: [],
    objects: [
      { kind: 'chest', id: 'bau_casa_biscoita', x: 6.2, z: 3.2, item: 'bolo_fuba', n: 1 },
      { kind: 'inspect', id: 'lareira_biscoita', x: 0, z: -1.0, r: 1.3, script: 'lareira_biscoita' },
      { kind: 'inspect', id: 'estante_biscoita', x: -7.0, z: -1.0, r: 1.2, script: 'estante_biscoita' },
      { kind: 'leaf', id: 'casa_biscoita_f1', x: -5.6, z: 3.4, n: 1 },
      { kind: 'leaf', id: 'casa_biscoita_f2', x: 4.4, z: 0.2, n: 2 },
      { kind: 'pickup', id: 'bule_biscoita', x: -4.4, z: -0.6, item: 'cha', sprite: 'scenery/objetos/bule' },
      { kind: 'crate', id: 'casa_biscoita_cx', x: -6.6, z: 1.2, leaves: 2 },
    ],
    exits: [{ x0: -1.4, x1: 1.4, z0: 4.5, z1: 6, to: 'praca', spawn: [7.8, -0.3], face: 1 }],
    onEnter: { script: 'casa_biscoita_chegada', cond: '!casa_biscoita_entrou' },
    cam: [-1.2, 1.2],
    hints: [
      { cond: 'receita_pedido && !item:balde>=1 && !lareira_apagada', text: 'Pra tirar a receita da chaminé, primeiro tem que *apagar o fogo*. O Seu Gaspar guarda um balde d\'água na cabana dele, na Rua.' },
      { cond: 'item:balde>=1 && !lareira_apagada', text: 'Com o balde na mão, *examine a lareira*!' },
      { text: 'A Dona Biscoita sempre tem um biscoito saindo do forno. Converse com ela!' },
    ],
  },

  casa_gaspar: {
    id: 'casa_gaspar', name: 'Cabana do Seu Gaspar', region: 'vila', music: 'vila', stage: 'vila',
    ground: 'scenery/casa/chao_madeira', backdrop: hidden,
    walk: [FLOOR],
    props: [
      { sprite: '', model: 'casa_gaspar', x: 0, z: 0, pop: 0.02 },
      { sprite: `${V}barril`, x: 6.9, z: 3.8, pop: 0.3 },
      { sprite: 'scenery/objetos/bau', id: 'bau_capitao', x: 1.0, z: -1.75, s: 1.2, parts: ['box', 'lid'], partIf: { lid: '!bau_capitao_aberto' }, block: [1.3, 0.5], pop: 0.25 },
    ],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'chest', id: 'bau_casa_gaspar', x: -6.4, z: 3.4, item: 'tinteiro', n: 2 },
      { kind: 'inspect', id: 'aquario_gaspar', x: -6.4, z: -1.0, r: 1.4, script: 'aquario_gaspar' },
      { kind: 'inspect', id: 'chapeus_gaspar', x: -1.4, z: -1.0, r: 1.0, script: 'chapeus_gaspar' },
      { kind: 'inspect', id: 'bau_capitao_insp', x: 1.0, z: -1.0, r: 1.1, script: 'bau_capitao' },
      { kind: 'pickup', id: 'balde_gaspar', x: -4.4, z: 0.4, item: 'balde', sprite: 'scenery/objetos/balde', cond: 'receita_pedido' },
      { kind: 'leaf', id: 'casa_gaspar_f1', x: 4.6, z: 0.6, n: 2 },
      { kind: 'leaf', id: 'casa_gaspar_f2', x: -2.4, z: 3.6, n: 1 },
      { kind: 'inspect', id: 'cama_gaspar', x: 5.6, z: -1.0, r: 1.4, script: 'cama_gaspar' },
      { kind: 'crate', id: 'casa_gaspar_cx', x: 3.4, z: 3.6, leaves: 3 },
    ],
    exits: [{ x0: -1.4, x1: 1.4, z0: 4.5, z1: 6, to: 'rua', spawn: [0.6, -0.3], face: 1 }],
    cam: [-1.2, 1.2],
    hints: [
      { cond: 'item:chave_latao>=1', text: 'Uma chave com âncora… e um *baú de capitão trancado* bem aqui. Experimente!' },
      { text: 'O Seu Gaspar passa o dia no Cais. A casa fica aberta: aqui na vila ninguém tranca a porta. Só o baú dele.' },
    ],
  },

  // ------------------------------------------------------------------ Cidade Suspensa (Cap. 3)

  atelie_rabiola: {
    id: 'atelie_rabiola', name: 'Ateliê de Pipas da Rabiola', region: 'cidade', music: 'cidade', stage: 'cidade',
    ground: 'scenery/casa/chao_madeira', backdrop: hidden,
    walk: [FLOOR],
    props: [{ sprite: '', model: 'atelie_rabiola', x: 0, z: 0, pop: 0.02 }],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'inspect', id: 'rabiola_quadro', x: -5.2, z: -1.0, r: 1.3, script: 'rabiola_quadro' },
      { kind: 'inspect', id: 'rabiola_bancada', x: -1.6, z: -1.0, r: 1.2, script: 'rabiola_bancada' },
      { kind: 'plate', id: 'rab_n', x: 3.6, z: -0.2, arrow: 'n' },
      { kind: 'plate', id: 'rab_s', x: 3.6, z: 3.2, arrow: 's' },
      { kind: 'plate', id: 'rab_e', x: 5.9, z: 1.5, arrow: 'e' },
      { kind: 'plate', id: 'rab_w', x: 1.3, z: 1.5, arrow: 'w' },
      { kind: 'leaf', id: 'atelie_f1', x: -6.4, z: 3.6, n: 2 },
      { kind: 'crate', id: 'atelie_cx', x: -6.4, z: 1.2, leaves: 3 },
      { kind: 'pickup', id: 'atelie_cha', x: -3.4, z: 3.4, item: 'cha_mate', sprite: 'scenery/objetos/bule' },
    ],
    exits: [{ x0: -1.4, x1: 1.4, z0: 4.5, z1: 6, to: 'praca_ceu', spawn: [-8.6, -0.3], face: 1 }],
    onEnter: { script: 'atelie_chegada', cond: '!atelie_entrou' },
    puzzle: { order: ['rab_s', 'rab_w', 'rab_n', 'rab_e'], solved: 'atelie_vento_ok', script: 'atelie_vento_abre' },
    cam: [-1.2, 1.2],
    hints: [
      { cond: '!atelie_vento_ok', text: 'A *Rosa dos Ventos* no chão: carimbe as placas na ordem do *treino da pipa campeã*. O quadro na parede conta a ordem.' },
      { text: 'Ateliê da Rabiola: papel de seda, varetas e linha pra todo lado.' },
    ],
  },

  prefeitura_fole: {
    id: 'prefeitura_fole', name: 'Prefeitura dos Ventos', region: 'cidade', music: 'cidade', stage: 'cidade',
    ground: 'scenery/casa/chao_madeira', backdrop: hidden,
    walk: [FLOOR],
    props: [{ sprite: '', model: 'prefeitura_fole', x: 0, z: 0, pop: 0.02 }],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'inspect', id: 'sino_ventos', x: 0, z: -1.0, r: 1.4, script: 'sino_ventos' },
      { kind: 'inspect', id: 'fole_retratos', x: -5.4, z: -1.0, r: 1.3, script: 'fole_retratos' },
      { kind: 'inspect', id: 'fole_mapa', x: 5.2, z: -1.0, r: 1.3, script: 'fole_mapa' },
      { kind: 'chest', id: 'bau_prefeitura', x: 6.4, z: 3.4, item: 'tinta_dupla', n: 1 },
      { kind: 'leaf', id: 'prefeitura_f1', x: -6.2, z: 3.4, n: 2 },
      { kind: 'crate', id: 'prefeitura_cx', x: -6.6, z: 1.0, leaves: 3 },
    ],
    exits: [{ x0: -1.4, x1: 1.4, z0: 4.5, z1: 6, to: 'praca_ceu', spawn: [8.6, -0.3], face: -1 }],
    onEnter: { script: 'prefeitura_chegada', cond: '!prefeitura_entrou' },
    cam: [-1.2, 1.2],
    hints: [
      { cond: '!desafio_ventos_ok', text: 'O *Sino dos Ventos* no fundo da sala chama o *Desafio dos Três Ventos*: três batalhas seguidas, sem fugir.' },
      { text: 'A Prefeitura dos Ventos. O Prefeito Fole quase nunca para aqui: está sempre na praça, suspirando.' },
    ],
  },

  casa_bri: {
    id: 'casa_bri', name: 'Casa da Bri', region: 'cidade', music: 'cidade', stage: 'cidade',
    ground: 'scenery/casa/chao_madeira', backdrop: hidden,
    walk: [FLOOR],
    props: [{ sprite: '', model: 'casa_bri', x: 0, z: 0, pop: 0.02 }],
    npcs: [],
    enemies: [],
    objects: [
      { kind: 'trigger', id: 'bri_ninho', area: { x0: 2.2, x1: 7.4, z0: -1.1, z1: 4.4 }, script: 'bri_ninho', cond: '!bri_ninho_ok', once: true },
      { kind: 'chest', id: 'bau_casa_bri', x: 6.4, z: 3.4, item: 'remendo', n: 2 },
      { kind: 'inspect', id: 'bri_birutas', x: -4.6, z: -1.0, r: 1.3, script: 'bri_birutas' },
      { kind: 'inspect', id: 'bri_cama', x: 5.4, z: -1.0, r: 1.3, script: 'bri_cama' },
      { kind: 'leaf', id: 'casa_bri_f1', x: -6.4, z: 3.4, n: 2 },
      { kind: 'leaf', id: 'casa_bri_f2', x: 4.2, z: 0.6, n: 2 },
      { kind: 'crate', id: 'casa_bri_cx', x: -6.6, z: 1.0, leaves: 2 },
    ],
    exits: [{ x0: -1.4, x1: 1.4, z0: 4.5, z1: 6, to: 'varal', spawn: [11.6, -0.3], face: -1 }],
    cam: [-1.2, 1.2],
    hints: [
      { cond: '!bri_ninho_ok', text: 'Tem algo fazendo *tec-tec-tec* do lado direito da casa…' },
      { text: 'A casa da Bri: birutas, mapas de vento e uma cama que balança com a casa.' },
    ],
  },
};
