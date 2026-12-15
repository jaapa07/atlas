import type { ModelSpec } from '../render/model3d';

/** Puppet rigs: which parts of each SVG pivot where (svg units, as drawn), parent chain and layer order. */

export interface RigPart {
  name: string;
  parent?: string;
  pivot: [number, number];
  z: number;
  back?: boolean;
  shadow?: boolean;
  hidden?: boolean;
}

export interface RigDef {
  asset: string;
  anchor: [number, number]; // feet / hover point
  parts: RigPart[];
  clips: string;           // clip set in anims.ts
  idle?: string;
  flip?: number;           // -1 if the art faces left
  height: number;          // world units, for UI anchors
  voice?: string;
  model?: ModelSpec;        // a 3D paper model instead of cut-out parts (parts: [])
}

const face = (parent: string, pivot: [number, number], z: number, names: string[]): RigPart[] =>
  names.map((n, i) => ({ name: n, parent, pivot, z: z + i * 0.01, back: false, shadow: false }));

const npc = (asset: string, w: number, bodyPivot: [number, number], headPivot: [number, number], voice: string, faces = ['face_neutral', 'face_happy']): RigDef => ({
  asset, anchor: [w / 2, bodyPivot[1] + 52], clips: 'npc', height: 1.9, voice,
  parts: [
    { name: 'body', pivot: bodyPivot, z: 1 },
    { name: 'head', parent: 'body', pivot: headPivot, z: 2 },
    ...face('head', headPivot, 3, faces),
    { name: 'mouth_talk', parent: 'head', pivot: headPivot, z: 4, back: false, shadow: false },
  ],
});

export const RIGS: Record<string, RigDef> = {
  tomo: {
    asset: 'characters/tomo', anchor: [100, 292], clips: 'humano', height: 1.85, voice: 'tomo',
    parts: [
      { name: 'leg_l', pivot: [88, 222], z: 1 },
      { name: 'leg_r', pivot: [112, 222], z: 2 },
      { name: 'body', pivot: [100, 215], z: 3 },
      { name: 'arm_l', parent: 'body', pivot: [70, 146], z: 0 },
      { name: 'scarf_tail', parent: 'body', pivot: [84, 128], z: 0.5 },
      { name: 'head', parent: 'body', pivot: [100, 128], z: 5 },
      ...face('head', [100, 128], 6, ['face_neutral', 'face_happy', 'face_worried']),
      { name: 'mouth_talk', parent: 'head', pivot: [100, 128], z: 7, back: false, shadow: false },
      { name: 'glasses', parent: 'head', pivot: [100, 128], z: 8, back: false, shadow: false },
      { name: 'arm_r', parent: 'body', pivot: [130, 146], z: 9 },
      { name: 'prop_pena', parent: 'arm_r', pivot: [140, 200], z: 10 },
    ],
  },
  rosinha: {
    asset: 'characters/rosinha', anchor: [80, 80], clips: 'rosinha', height: 1.0, voice: 'rosinha',
    parts: [
      { name: 'star', pivot: [80, 80], z: 1 },
      { name: 'disc', pivot: [80, 80], z: 2 },
      ...face('disc', [80, 80], 3, ['face_neutral', 'face_happy', 'face_worried']),
      { name: 'mouth_talk', parent: 'disc', pivot: [80, 80], z: 4, back: false, shadow: false },
    ],
  },
  brochura: npc('characters/brochura', 200, [100, 240], [100, 130], 'brochura'),
  gaspar: npc('characters/gaspar', 200, [100, 240], [100, 134], 'gaspar'),
  capivara: npc('characters/capivara', 200, [100, 240], [100, 134], 'capivara'),
  biscoita: npc('characters/biscoita', 200, [100, 240], [100, 134], 'biscoita'),
  jabuti: npc('characters/jabuti', 200, [100, 240], [100, 134], 'jabuti'),
  tecla: npc('characters/tecla', 200, [100, 240], [100, 130], 'tecla'),
  pipoca: { ...npc('characters/pipoca', 160, [80, 182], [80, 126], 'pipoca'), anchor: [80, 234], height: 1.4 },

  ferrolho: {
    asset: 'characters/ferrolho', anchor: [110, 206], clips: 'ferrolho', height: 1.3, voice: 'ferrolho', flip: -1,
    parts: [
      { name: 'legs_back', pivot: [110, 168], z: 0 },
      { name: 'shell', pivot: [126, 112], z: 1 },
      { name: 'head', parent: 'shell', pivot: [64, 132], z: 3 },
      ...face('head', [64, 132], 4, ['face_neutral', 'face_happy', 'face_worried']),
      { name: 'mouth_talk', parent: 'head', pivot: [64, 132], z: 5, back: false, shadow: false },
      { name: 'acc_lv2', parent: 'head', pivot: [64, 132], z: 5.5, hidden: true },
      { name: 'acc_lv3', parent: 'shell', pivot: [100, 160], z: 6.5, hidden: true },
      { name: 'legs_front', pivot: [110, 168], z: 6 },
    ],
  },
  fennec: {
    asset: 'characters/fennec', anchor: [110, 232], clips: 'fennec', height: 1.6, voice: 'fennec',
    parts: [
      { name: 'tail', pivot: [150, 180], z: 0 },
      { name: 'body', pivot: [112, 210], z: 1 },
      { name: 'acc_lv3', parent: 'body', pivot: [160, 150], z: 1.5, hidden: true },
      { name: 'head', parent: 'body', pivot: [110, 118], z: 2 },
      ...face('head', [110, 118], 3, ['face_neutral', 'face_happy', 'face_worried']),
      { name: 'mouth_talk', parent: 'head', pivot: [110, 118], z: 4, back: false, shadow: false },
      { name: 'acc_lv2', parent: 'head', pivot: [110, 118], z: 4.5, hidden: true },
    ],
  },
  andorinha: {
    asset: 'characters/andorinha', anchor: [110, 172], clips: 'andorinha', height: 1.2, voice: 'andorinha', flip: -1,
    parts: [
      { name: 'tail', pivot: [150, 130], z: 0 },
      { name: 'wing_back', pivot: [130, 100], z: 1 },
      { name: 'body', pivot: [110, 140], z: 2 },
      { name: 'acc_lv3', parent: 'body', pivot: [100, 112], z: 2.5, hidden: true },
      { name: 'head', parent: 'body', pivot: [66, 90], z: 3 },
      ...face('head', [66, 90], 4, ['face_neutral', 'face_happy', 'face_worried']),
      { name: 'mouth_talk', parent: 'head', pivot: [66, 90], z: 5, back: false, shadow: false },
      { name: 'acc_lv2', parent: 'head', pivot: [66, 90], z: 5.5, hidden: true },
      { name: 'wing_front', pivot: [104, 100], z: 2.7 },
    ],
  },
  rabiola: npc('characters/rabiola', 200, [100, 240], [100, 130], 'rabiola'),
  fole: npc('characters/fole', 200, [100, 240], [100, 136], 'fole'),
  bri: { ...npc('characters/bri', 160, [80, 182], [80, 86], 'bri'), anchor: [80, 236], height: 1.4 },
  tesoura: {
    asset: 'enemies/tesoura', anchor: [110, 168], clips: 'voador', height: 1.0,
    parts: [{ name: 'wing_back', pivot: [110, 96], z: 1 }, { name: 'body', pivot: [110, 140], z: 2 }, { name: 'wing_front', pivot: [110, 96], z: 3 }, { name: 'head', parent: 'body', pivot: [110, 80], z: 4 }, ...face('head', [110, 80], 5, ['face_neutral', 'face_hurt'])],
  },
  nuvem: { asset: 'enemies/nuvem', anchor: [110, 150], clips: 'chao', height: 1.0, parts: [{ name: 'body', pivot: [110, 148], z: 1 }, ...face('body', [110, 148], 2, ['face_neutral', 'face_hurt'])] },
  pipa_rasgada: { asset: 'enemies/pipa_rasgada', anchor: [100, 230], clips: 'chao', height: 1.4, parts: [{ name: 'body', pivot: [100, 228], z: 1 }, ...face('body', [100, 228], 2, ['face_neutral', 'face_hurt'])] },
  catavento: { asset: 'enemies/catavento', anchor: [92, 236], clips: 'chao', height: 1.45, parts: [{ name: 'body', pivot: [92, 234], z: 1 }, { name: 'head', parent: 'body', pivot: [96, 90], z: 2 }, ...face('head', [96, 90], 3, ['face_neutral', 'face_hurt'])] },
  balao: { asset: 'enemies/balao', anchor: [85, 236], clips: 'chao', height: 1.4, parts: [{ name: 'body', pivot: [85, 234], z: 1 }, ...face('body', [85, 234], 2, ['face_neutral', 'face_hurt'])] },
  gaivota: {
    asset: 'enemies/gaivota', anchor: [150, 200], clips: 'mariposa', height: 1.4, voice: 'rainha', flip: -1,
    parts: [{ name: 'wing_back', pivot: [170, 104], z: 1 }, { name: 'body', pivot: [160, 180], z: 2 }, { name: 'head', parent: 'body', pivot: [92, 100], z: 3 }, ...face('head', [92, 100], 4, ['face_neutral', 'face_hurt']), { name: 'wing_front', pivot: [140, 104], parent: 'body', z: 5 }],
  },
  maestro: {
    asset: 'enemies/maestro', anchor: [180, 412], clips: 'guardiao', height: 2.6, voice: 'fole',
    parts: [
      { name: 'body', pivot: [180, 400], z: 2 },
      { name: 'coat_tail', parent: 'body', pivot: [180, 256], z: 1 },
      { name: 'arm_l', parent: 'body', pivot: [124, 162], z: 1.5 },
      { name: 'head', parent: 'body', pivot: [180, 142], z: 3 },
      ...face('head', [180, 142], 4, ['face_neutral', 'face_angry', 'face_hurt']),
      { name: 'arm_r', parent: 'body', pivot: [236, 162], z: 5 },
    ],
  },
  clepsidra: npc('characters/clepsidra', 200, [100, 240], [102, 120], 'clepsidra'),
  dromo: { ...npc('characters/dromo', 220, [112, 240], [176, 150], 'dromo'), anchor: [110, 292] },
  tique: { ...npc('characters/tique', 160, [80, 182], [80, 84], 'tique'), anchor: [80, 236], height: 1.4 },
  ampulheta: {
    asset: 'enemies/ampulheta', anchor: [80, 210], clips: 'chao', height: 1.35,
    parts: [{ name: 'body', pivot: [80, 208], z: 1 }, ...face('body', [80, 208], 2, ['face_neutral', 'face_hurt'])],
  },
  cacto: {
    asset: 'enemies/cacto', anchor: [85, 216], clips: 'chao', height: 1.35,
    parts: [{ name: 'body', pivot: [85, 214], z: 1 }, ...face('body', [85, 214], 2, ['face_neutral', 'face_hurt'])],
  },
  escaravelho: {
    asset: 'enemies/escaravelho', anchor: [120, 172], clips: 'tatu', height: 1.0, flip: -1,
    parts: [{ name: 'body', pivot: [120, 170], z: 1 }, { name: 'head', parent: 'body', pivot: [44, 116], z: 2 }, ...face('head', [44, 116], 3, ['face_neutral', 'face_hurt'])],
  },
  cobra_fita: {
    asset: 'enemies/cobra_fita', anchor: [150, 176], clips: 'chao', height: 1.0, flip: -1,
    parts: [{ name: 'body', pivot: [150, 174], z: 1 }, { name: 'head', parent: 'body', pivot: [60, 140], z: 2 }, ...face('head', [60, 140], 3, ['face_neutral', 'face_hurt'])],
  },
  morcego: {
    asset: 'enemies/morcego', anchor: [120, 150], clips: 'voador', height: 1.0,
    parts: [
      { name: 'wing_back', pivot: [130, 86], z: 1 }, { name: 'body', pivot: [120, 130], z: 2 }, { name: 'wing_front', pivot: [110, 86], z: 3 },
      { name: 'head', parent: 'body', pivot: [120, 90], z: 4 }, ...face('head', [120, 90], 5, ['face_neutral', 'face_hurt']),
    ],
  },
  cuco: {
    asset: 'enemies/cuco', anchor: [140, 318], clips: 'cuco', height: 2.4, voice: 'tique',
    parts: [{ name: 'body', pivot: [140, 300], z: 1 }, { name: 'bird', parent: 'body', pivot: [124, 84], z: 2 }, ...face('bird', [124, 84], 3, ['face_neutral', 'face_angry', 'face_hurt'])],
  },
  colosso: {
    asset: 'enemies/colosso', anchor: [210, 412], clips: 'guardiao', height: 2.8, voice: 'gaspar',
    parts: [
      { name: 'body', pivot: [210, 400], z: 2 },
      { name: 'arm_l', parent: 'body', pivot: [116, 186], z: 1 },
      { name: 'head', parent: 'body', pivot: [210, 160], z: 4 },
      ...face('head', [210, 160], 5, ['face_neutral', 'face_angry', 'face_hurt']),
      { name: 'arm_r', parent: 'body', pivot: [304, 186], z: 6 },
    ],
  },
  faisca: npc('characters/faisca', 200, [100, 240], [100, 100], 'faisca'),
  castanho: npc('characters/castanho', 200, [100, 240], [100, 96], 'castanho'),
  lume: { ...npc('characters/lume', 160, [80, 182], [80, 84], 'lume'), anchor: [80, 232], height: 1.4 },

  vagalume: {
    asset: 'enemies/vagalume', anchor: [100, 150], clips: 'voador', height: 1.0, flip: -1, voice: 'rainha',
    parts: [
      { name: 'wing_back', pivot: [104, 76], z: 1 },
      { name: 'body', pivot: [106, 110], z: 2 },
      { name: 'glow', parent: 'body', pivot: [146, 126], z: 2.5, hidden: true, back: false, shadow: false },
      { name: 'wing_front', pivot: [90, 80], z: 3 },
      { name: 'head', parent: 'body', pivot: [72, 96], z: 4 },
      ...face('head', [72, 96], 5, ['face_neutral', 'face_hurt']),
    ],
  },
  galho: {
    asset: 'enemies/galho', anchor: [80, 194], clips: 'chao', height: 1.25,
    parts: [{ name: 'body', pivot: [80, 192], z: 1 }, ...face('body', [80, 192], 2, ['face_neutral', 'face_hurt'])],
  },
  lagarta: {
    asset: 'enemies/lagarta', anchor: [130, 152], clips: 'lagarta', height: 1.0, flip: -1,
    parts: [
      { name: 'tail', pivot: [200, 140], z: 1 },
      { name: 'body', pivot: [130, 140], z: 2 },
      { name: 'head', parent: 'body', pivot: [70, 110], z: 3 },
      ...face('head', [70, 110], 4, ['face_neutral', 'face_hurt']),
    ],
  },
  coruja: {
    asset: 'enemies/coruja', anchor: [100, 196], clips: 'voador', height: 1.25,
    parts: [
      { name: 'wing_back', pivot: [136, 90], z: 1 },
      { name: 'body', pivot: [100, 180], z: 2 },
      { name: 'lamp', parent: 'body', pivot: [100, 130], z: 3 },
      { name: 'wing_front', pivot: [64, 90], z: 4 },
      ...face('body', [100, 180], 5, ['face_neutral', 'face_hurt']),
    ],
  },
  tatu: {
    asset: 'enemies/tatu', anchor: [100, 162], clips: 'tatu', height: 1.0, flip: -1,
    parts: [
      { name: 'body', pivot: [100, 160], z: 1 },
      { name: 'head', parent: 'body', pivot: [44, 126], z: 2 },
      ...face('head', [44, 126], 3, ['face_neutral', 'face_hurt']),
    ],
  },
  guilhotina: {
    asset: 'enemies/guilhotina', anchor: [150, 256], clips: 'guilhotina', height: 2.0, voice: 'gaspar',
    parts: [
      { name: 'legs', pivot: [150, 200], z: 1 },
      { name: 'body', pivot: [150, 206], z: 2 },
      { name: 'blade', parent: 'body', pivot: [246, 118], z: 3 },
      ...face('body', [150, 206], 4, ['face_neutral', 'face_angry', 'face_hurt']),
    ],
  },
  mariposa_lampiao: {
    asset: 'enemies/mariposa_lampiao', anchor: [160, 214], clips: 'mariposa', height: 1.9, voice: 'rainha',
    parts: [
      { name: 'wing_back', pivot: [160, 120], z: 1 },
      { name: 'body', pivot: [160, 200], z: 2 },
      { name: 'wing_front', pivot: [160, 120], parent: 'body', z: 3 },
      { name: 'head', parent: 'body', pivot: [160, 70], z: 4 },
      ...face('head', [160, 70], 5, ['face_neutral', 'face_hurt']),
    ],
  },
  guardiao: {
    asset: 'enemies/guardiao', anchor: [200, 412], clips: 'guardiao', height: 2.7, voice: 'gaspar',
    parts: [
      { name: 'body', pivot: [200, 390], z: 2 },
      { name: 'arm_l', parent: 'body', pivot: [118, 200], z: 1 },
      { name: 'armor', parent: 'body', pivot: [200, 240], z: 3 },
      { name: 'head', parent: 'body', pivot: [200, 130], z: 4 },
      ...face('body', [200, 390], 5, ['face_neutral', 'face_angry', 'face_hurt']),
      { name: 'arm_r', parent: 'body', pivot: [282, 200], z: 6 },
    ],
  },
  traca: {
    asset: 'enemies/traca', anchor: [110, 156], clips: 'traca', height: 1.1, flip: -1, voice: 'rainha',
    parts: [
      { name: 'wing_back', pivot: [124, 104], z: 1 },
      { name: 'body', pivot: [100, 120], z: 2 },
      { name: 'wing_front', pivot: [96, 102], z: 3 },
      { name: 'head', parent: 'body', pivot: [56, 110], z: 4 },
      ...face('head', [56, 110], 5, ['face_neutral', 'face_hurt']),
    ],
  },
  clipe: {
    asset: 'enemies/clipe', anchor: [80, 192], clips: 'clipe', height: 1.2,
    parts: [
      { name: 'body', pivot: [80, 190], z: 1 },
      { name: 'tag', parent: 'body', pivot: [80, 118], z: 2 },
      ...face('tag', [80, 118], 3, ['face_neutral', 'face_hurt']),
    ],
  },
  borrao: {
    asset: 'enemies/borrao', anchor: [90, 150], clips: 'borrao', height: 0.95,
    parts: [
      { name: 'body', pivot: [90, 150], z: 1 },
      { name: 'gloss', parent: 'body', pivot: [90, 150], z: 2, back: false, shadow: false },
      ...face('body', [90, 150], 3, ['face_neutral', 'face_hurt']),
    ],
  },
  traca_rainha: {
    asset: 'enemies/traca_rainha', anchor: [200, 370], clips: 'rainha', height: 2.4, voice: 'rainha',
    parts: [
      { name: 'wing_back', pivot: [200, 176], z: 1 },
      { name: 'body', pivot: [200, 360], z: 2 },
      { name: 'wing_front', pivot: [200, 176], parent: 'body', z: 3 },
      { name: 'scepter', parent: 'body', pivot: [300, 250], z: 4 },
      { name: 'head', parent: 'body', pivot: [200, 146], z: 5 },
      ...face('head', [200, 146], 6, ['face_neutral', 'face_angry', 'face_hurt']),
      { name: 'armor', parent: 'body', pivot: [200, 230], z: 7, hidden: true },
    ],
  },
  // ---- Capítulo 4: Teatro dos Ecos
  veu: {
    asset: 'characters/veu', anchor: [110, 172], clips: 'andorinha', height: 1.2, voice: 'veu', flip: -1,
    parts: [
      { name: 'tail', pivot: [150, 126], z: 0 },
      { name: 'wing_back', pivot: [130, 100], z: 1 },
      { name: 'body', pivot: [112, 140], z: 2 },
      { name: 'acc_lv3', parent: 'body', pivot: [120, 130], z: 2.5, hidden: true },
      { name: 'wing_front', pivot: [108, 104], z: 3 },
      { name: 'head', parent: 'body', pivot: [80, 96], z: 6 },
      ...face('head', [80, 96], 7, ['face_neutral', 'face_happy', 'face_worried']),
      { name: 'mouth_talk', parent: 'head', pivot: [80, 96], z: 8, back: false, shadow: false },
      { name: 'acc_lv2', parent: 'head', pivot: [80, 96], z: 8.5, hidden: true },
    ],
  },
  cortina: npc('characters/cortina', 200, [100, 240], [100, 120], 'cortina'),
  ponto: npc('characters/ponto', 200, [100, 240], [100, 150], 'ponto'),
  lantejoula: npc('characters/lantejoula', 200, [100, 240], [100, 104], 'lantejoula'),
  fantoche: { asset: 'enemies/fantoche', anchor: [90, 236], clips: 'chao', height: 1.4, parts: [{ name: 'body', pivot: [90, 234], z: 1 }, ...face('body', [90, 234], 2, ['face_neutral', 'face_hurt'])] },
  leque: { asset: 'enemies/leque', anchor: [110, 252], clips: 'chao', height: 1.5, parts: [{ name: 'body', pivot: [110, 250], z: 1 }, ...face('body', [110, 250], 2, ['face_neutral', 'face_hurt'])] },
  sineta: { asset: 'enemies/sineta', anchor: [100, 226], clips: 'chao', height: 1.3, parts: [{ name: 'body', pivot: [100, 224], z: 1 }, ...face('body', [100, 224], 2, ['face_neutral', 'face_hurt'])] },
  holofote: {
    asset: 'enemies/holofote', anchor: [120, 206], clips: 'mariposa', height: 1.2,
    parts: [{ name: 'wing_back', pivot: [136, 80], z: 1 }, { name: 'body', pivot: [120, 190], z: 2 }, ...face('body', [120, 190], 3, ['face_neutral', 'face_hurt']), { name: 'wing_front', pivot: [90, 156], parent: 'body', z: 4 }],
  },
  mascara_riso: {
    asset: 'enemies/mascara_riso', anchor: [110, 200], clips: 'mariposa', height: 1.15,
    parts: [{ name: 'wing_back', pivot: [156, 104], z: 1 }, { name: 'body', pivot: [110, 190], z: 2 }, ...face('body', [110, 190], 3, ['face_neutral', 'face_hurt']), { name: 'wing_front', pivot: [66, 104], parent: 'body', z: 4 }],
  },
  eco: {
    asset: 'enemies/eco', anchor: [150, 372], clips: 'guardiao', height: 2.1, voice: 'eco',
    parts: [
      { name: 'body', pivot: [150, 360], z: 2 },
      { name: 'arm_l', parent: 'body', pivot: [104, 176], z: 1 },
      { name: 'head', parent: 'body', pivot: [150, 164], z: 3 },
      ...face('head', [150, 164], 4, ['face_neutral', 'face_angry', 'face_hurt']),
      { name: 'arm_r', parent: 'body', pivot: [196, 176], z: 5 },
    ],
  },
  contrarregra: {
    asset: 'enemies/contrarregra', anchor: [160, 414], clips: 'guardiao', height: 2.6, voice: 'gaspar',
    parts: [
      { name: 'body', pivot: [160, 400], z: 2 },
      { name: 'arm_l', parent: 'body', pivot: [110, 196], z: 1 },
      { name: 'head', parent: 'body', pivot: [160, 178], z: 3 },
      ...face('head', [160, 178], 4, ['face_neutral', 'face_angry', 'face_hurt']),
      { name: 'arm_r', parent: 'body', pivot: [210, 196], z: 5 },
    ],
  },
  mascara_dupla: {
    asset: 'enemies/mascara_dupla', anchor: [180, 432], clips: 'guardiao', height: 2.9, voice: 'eco',
    parts: [
      { name: 'body', pivot: [180, 420], z: 2 },
      { name: 'arm_l', parent: 'body', pivot: [124, 200], z: 1 },
      { name: 'head', parent: 'body', pivot: [180, 176], z: 3 },
      ...face('head', [180, 176], 4, ['face_neutral', 'face_riso', 'face_pranto', 'face_hurt']),
      { name: 'arm_r', parent: 'body', pivot: [236, 200], z: 5 },
    ],
  },
  // ---- Capítulo 5: Arquipélago de Tinta
  pinca: {
    asset: 'characters/pinca', anchor: [110, 186], clips: 'pinca', height: 1.0, voice: 'pinca',
    parts: [
      { name: 'legs', pivot: [110, 150], z: 1 },
      { name: 'body', pivot: [110, 150], z: 2 },
      { name: 'arm_back', parent: 'body', pivot: [168, 120], z: 0 },
      { name: 'acc_lv3', parent: 'body', pivot: [110, 146], z: 2.5, hidden: true },
      { name: 'head', parent: 'body', pivot: [110, 76], z: 3 },
      ...face('head', [110, 76], 4, ['face_neutral', 'face_happy', 'face_worried']),
      { name: 'mouth_talk', parent: 'body', pivot: [110, 76], z: 5, back: false, shadow: false },
      { name: 'acc_lv2', parent: 'head', pivot: [110, 76], z: 5.5, hidden: true },
      { name: 'arm_front', parent: 'body', pivot: [62, 116], z: 6 },
    ],
  },
  coral: npc('characters/coral', 200, [100, 240], [100, 128], 'coral'),
  saveiro: npc('characters/saveiro', 200, [100, 240], [110, 120], 'saveiro'),
  faroleiro: npc('characters/faroleiro', 200, [100, 240], [100, 128], 'faroleiro'),
  peixe_voador: {
    asset: 'enemies/peixe_voador', anchor: [110, 180], clips: 'mariposa', height: 1.0,
    parts: [{ name: 'wing_back', pivot: [120, 96], z: 1 }, { name: 'body', pivot: [110, 170], z: 2 }, ...face('body', [110, 170], 3, ['face_neutral', 'face_hurt']), { name: 'wing_front', pivot: [100, 124], parent: 'body', z: 4 }],
  },
  agua_viva: { asset: 'enemies/agua_viva', anchor: [100, 236], clips: 'chao', height: 1.4, parts: [{ name: 'body', pivot: [100, 234], z: 1 }, ...face('body', [100, 234], 2, ['face_neutral', 'face_hurt'])] },
  gota: { asset: 'enemies/gota', anchor: [90, 216], clips: 'chao', height: 1.2, parts: [{ name: 'body', pivot: [90, 214], z: 1 }, ...face('body', [90, 214], 2, ['face_neutral', 'face_hurt'])] },
  cavalo_marinho: { asset: 'enemies/cavalo_marinho', anchor: [110, 252], clips: 'chao', height: 1.5, parts: [{ name: 'body', pivot: [110, 250], z: 1 }, ...face('body', [110, 250], 2, ['face_neutral', 'face_hurt'])] },
  concha: { asset: 'enemies/concha', anchor: [110, 194], clips: 'chao', height: 1.1, parts: [{ name: 'body', pivot: [110, 192], z: 1 }, ...face('body', [110, 192], 2, ['face_neutral', 'face_hurt'])] },
  mata_borrao: {
    asset: 'enemies/mata_borrao', anchor: [160, 396], clips: 'guardiao', height: 2.4, voice: 'mata_borrao',
    parts: [
      { name: 'body', pivot: [160, 380], z: 2 },
      { name: 'arm_l', parent: 'body', pivot: [106, 182], z: 1 },
      { name: 'head', parent: 'body', pivot: [160, 166], z: 3 },
      ...face('head', [160, 166], 4, ['face_neutral', 'face_angry', 'face_hurt']),
      { name: 'arm_r', parent: 'body', pivot: [214, 182], z: 5 },
    ],
  },
  polvo: {
    asset: 'enemies/polvo', anchor: [170, 376], clips: 'guardiao', height: 2.4, voice: 'rainha',
    parts: [
      { name: 'body', pivot: [170, 370], z: 1 },
      { name: 'arm_l', parent: 'body', pivot: [124, 226], z: 1.5 },
      { name: 'head', parent: 'body', pivot: [170, 250], z: 3 },
      ...face('head', [170, 250], 4, ['face_neutral', 'face_angry', 'face_hurt']),
      { name: 'arm_r', parent: 'body', pivot: [216, 226], z: 5 },
    ],
  },
  leviata: {
    asset: 'enemies/leviata', anchor: [200, 436], clips: 'guardiao', height: 3.0, voice: 'leviata',
    parts: [
      { name: 'body', pivot: [200, 420], z: 2 },
      { name: 'arm_l', parent: 'body', pivot: [120, 270], z: 1 },
      { name: 'head', parent: 'body', pivot: [200, 170], z: 3 },
      ...face('head', [200, 170], 4, ['face_neutral', 'face_angry', 'face_hurt']),
      { name: 'arm_r', parent: 'body', pivot: [280, 270], z: 5 },
    ],
  },
  // ---- Capítulo 6: Ferrovia de Cristal
  turfa: {
    asset: 'characters/turfa', anchor: [120, 206], clips: 'turfa', height: 1.05, voice: 'turfa',
    parts: [
      { name: 'tail', pivot: [176, 150], z: 0 },
      { name: 'body', pivot: [120, 190], z: 1 },
      { name: 'acc_lv3', parent: 'body', pivot: [124, 130], z: 1.5, hidden: true },
      { name: 'head', parent: 'body', pivot: [96, 110], z: 2 },
      ...face('head', [96, 110], 3, ['face_neutral', 'face_happy', 'face_worried']),
      { name: 'mouth_talk', parent: 'head', pivot: [96, 110], z: 4, back: false, shadow: false },
      { name: 'acc_lv2', parent: 'head', pivot: [96, 110], z: 4.5, hidden: true },
      { name: 'arm_front', parent: 'body', pivot: [86, 140], z: 5 },
    ],
  },
  prata: npc('characters/prata', 200, [100, 240], [100, 130], 'prata'),
  apito: npc('characters/apito', 200, [100, 240], [100, 128], 'apito'),
  bitoca: npc('characters/bitoca', 200, [100, 240], [100, 134], 'bitoca'),
  bilhete: {
    asset: 'enemies/bilhete', anchor: [110, 190], clips: 'mariposa', height: 1.0,
    parts: [{ name: 'wing_back', pivot: [140, 88], z: 1 }, { name: 'body', pivot: [110, 160], z: 2 }, ...face('body', [110, 160], 3, ['face_neutral', 'face_hurt']), { name: 'wing_front', pivot: [80, 150], parent: 'body', z: 4 }],
  },
  faisca_trilho: {
    asset: 'enemies/faisca_trilho', anchor: [100, 190], clips: 'mariposa', height: 1.0,
    parts: [{ name: 'wing_back', pivot: [130, 100], z: 1 }, { name: 'body', pivot: [100, 180], z: 2 }, ...face('body', [100, 180], 3, ['face_neutral', 'face_hurt']), { name: 'wing_front', pivot: [70, 100], parent: 'body', z: 4 }],
  },
  parafuso: { asset: 'enemies/parafuso', anchor: [90, 236], clips: 'chao', height: 1.3, parts: [{ name: 'body', pivot: [90, 234], z: 1 }, ...face('body', [90, 234], 2, ['face_neutral', 'face_hurt'])] },
  carvao: { asset: 'enemies/carvao', anchor: [100, 174], clips: 'chao', height: 1.0, parts: [{ name: 'body', pivot: [100, 172], z: 1 }, ...face('body', [100, 172], 2, ['face_neutral', 'face_hurt'])] },
  lanterna_sinal: { asset: 'enemies/lanterna_sinal', anchor: [90, 254], clips: 'chao', height: 1.4, parts: [{ name: 'body', pivot: [90, 252], z: 1 }, ...face('body', [90, 252], 2, ['face_neutral', 'face_hurt'])] },
  fiscal: {
    asset: 'enemies/fiscal', anchor: [150, 396], clips: 'guardiao', height: 2.4, voice: 'apito',
    parts: [
      { name: 'body', pivot: [150, 380], z: 2 },
      { name: 'arm_l', parent: 'body', pivot: [100, 184], z: 1 },
      { name: 'head', parent: 'body', pivot: [156, 160], z: 3 },
      ...face('head', [156, 160], 4, ['face_neutral', 'face_angry', 'face_hurt']),
      { name: 'arm_r', parent: 'body', pivot: [200, 184], z: 5 },
    ],
  },
  cofre: {
    asset: 'enemies/cofre', anchor: [160, 372], clips: 'guardiao', height: 2.3, voice: 'gaspar',
    parts: [
      { name: 'body', pivot: [160, 360], z: 2 },
      { name: 'arm_l', parent: 'body', pivot: [74, 210], z: 1 },
      { name: 'head', parent: 'body', pivot: [160, 80], z: 3 },
      ...face('body', [160, 360], 4, ['face_neutral', 'face_angry', 'face_hurt']),
      { name: 'armor', parent: 'body', pivot: [160, 210], z: 5, hidden: true },
      { name: 'arm_r', parent: 'body', pivot: [246, 210], z: 6 },
    ],
  },
  locomotiva: {
    asset: 'enemies/locomotiva', anchor: [220, 410], clips: 'guardiao', height: 2.8, voice: 'locomotiva',
    parts: [
      { name: 'body', pivot: [220, 400], z: 2 },
      { name: 'arm_l', parent: 'body', pivot: [110, 360], z: 3 },
      { name: 'head', parent: 'body', pivot: [150, 240], z: 4 },
      ...face('head', [150, 240], 5, ['face_neutral', 'face_angry', 'face_hurt']),
      { name: 'arm_r', parent: 'body', pivot: [380, 240], z: 1 },
    ],
  },
  // ---- Capítulo 7: Montanha dos Espelhos
  prisma: {
    asset: 'characters/prisma', anchor: [110, 182], clips: 'turfa', height: 1.0, voice: 'prisma', flip: -1,
    parts: [
      { name: 'tail', pivot: [160, 120], z: 0 },
      { name: 'body', pivot: [112, 160], z: 1 },
      { name: 'acc_lv3', parent: 'body', pivot: [112, 156], z: 1.5, hidden: true },
      { name: 'head', parent: 'body', pivot: [76, 102], z: 2 },
      ...face('head', [76, 102], 3, ['face_neutral', 'face_happy', 'face_worried']),
      { name: 'mouth_talk', parent: 'head', pivot: [76, 102], z: 4, back: false, shadow: false },
      { name: 'acc_lv2', parent: 'head', pivot: [76, 102], z: 4.5, hidden: true },
      { name: 'arm_front', parent: 'body', pivot: [86, 140], z: 5 },
    ],
  },
  iglu: npc('characters/iglu', 200, [100, 240], [100, 130], 'iglu'),
  gelinha: npc('characters/gelinha', 200, [100, 240], [100, 142], 'gelinha'),
  quartzo: npc('characters/quartzo', 200, [100, 240], [100, 134], 'quartzo'),
  caco: {
    asset: 'enemies/caco', anchor: [100, 210], clips: 'mariposa', height: 1.0,
    parts: [{ name: 'wing_back', pivot: [130, 70], z: 1 }, { name: 'body', pivot: [100, 200], z: 2 }, ...face('body', [100, 200], 3, ['face_neutral', 'face_hurt']), { name: 'wing_front', pivot: [60, 160], parent: 'body', z: 4 }],
  },
  floco: {
    asset: 'enemies/floco', anchor: [110, 210], clips: 'mariposa', height: 1.0,
    parts: [{ name: 'wing_back', pivot: [160, 70], z: 1 }, { name: 'body', pivot: [110, 200], z: 2 }, ...face('body', [110, 200], 3, ['face_neutral', 'face_hurt']), { name: 'wing_front', pivot: [60, 150], parent: 'body', z: 4 }],
  },
  estalactite: {
    asset: 'enemies/estalactite', anchor: [90, 232], clips: 'mariposa', height: 1.3,
    parts: [{ name: 'wing_back', pivot: [120, 50], z: 1 }, { name: 'body', pivot: [90, 228], z: 2 }, ...face('body', [90, 228], 3, ['face_neutral', 'face_hurt']), { name: 'wing_front', pivot: [60, 50], parent: 'body', z: 4 }],
  },
  pinguim: { asset: 'enemies/pinguim', anchor: [90, 248], clips: 'chao', height: 1.3, parts: [{ name: 'body', pivot: [90, 246], z: 1 }, ...face('body', [90, 246], 2, ['face_neutral', 'face_hurt'])] },
  boneco_neve: { asset: 'enemies/boneco_neve', anchor: [100, 266], clips: 'chao', height: 1.6, parts: [{ name: 'body', pivot: [100, 264], z: 1 }, ...face('body', [100, 264], 2, ['face_neutral', 'face_hurt'])] },
  ieti: {
    asset: 'enemies/ieti', anchor: [160, 396], clips: 'guardiao', height: 2.6, voice: 'ieti',
    parts: [
      { name: 'body', pivot: [160, 380], z: 2 },
      { name: 'arm_l', parent: 'body', pivot: [100, 180], z: 1 },
      { name: 'armor', parent: 'body', pivot: [160, 230], z: 2.5, hidden: true },
      { name: 'head', parent: 'body', pivot: [160, 160], z: 3 },
      ...face('head', [160, 160], 4, ['face_neutral', 'face_angry', 'face_hurt']),
      { name: 'arm_r', parent: 'body', pivot: [220, 180], z: 5 },
    ],
  },
  espelho_falante: {
    asset: 'enemies/espelho_falante', anchor: [150, 396], clips: 'guardiao', height: 2.5, voice: 'eco',
    parts: [
      { name: 'body', pivot: [150, 380], z: 2 },
      { name: 'arm_l', parent: 'body', pivot: [70, 200], z: 1 },
      { name: 'head', parent: 'body', pivot: [150, 30], z: 3 },
      ...face('body', [150, 380], 4, ['face_neutral', 'face_angry', 'face_hurt']),
      { name: 'arm_r', parent: 'body', pivot: [230, 200], z: 5 },
    ],
  },
  regente: {
    asset: 'enemies/regente', anchor: [170, 432], clips: 'guardiao', height: 2.9, voice: 'regente',
    parts: [
      { name: 'body', pivot: [170, 420], z: 2 },
      { name: 'arm_l', parent: 'body', pivot: [120, 210], z: 1 },
      { name: 'head', parent: 'body', pivot: [170, 186], z: 3 },
      ...face('head', [170, 186], 4, ['face_neutral', 'face_angry', 'face_hurt']),
      { name: 'arm_r', parent: 'body', pivot: [220, 210], z: 5 },
    ],
  },
  // ---- Capítulo 8: Arquivo do Mundo
  odila: {
    asset: 'characters/odila', anchor: [100, 292], clips: 'npc', height: 1.9, voice: 'odila',
    parts: [
      { name: 'body', pivot: [100, 240], z: 1 },
      { name: 'presa', parent: 'body', pivot: [100, 230], z: 1.5, hidden: true },
      { name: 'head', parent: 'body', pivot: [100, 134], z: 2 },
      ...face('head', [100, 134], 3, ['face_neutral', 'face_happy']),
      { name: 'mouth_talk', parent: 'head', pivot: [100, 134], z: 4, back: false, shadow: false },
    ],
  },
  folio: npc('characters/folio', 200, [100, 240], [100, 146], 'folio'),
  grampo_vivo: { asset: 'enemies/grampo_vivo', anchor: [100, 216], clips: 'chao', height: 1.3, parts: [{ name: 'body', pivot: [100, 214], z: 1 }, ...face('body', [100, 214], 2, ['face_neutral', 'face_hurt'])] },
  cola: { asset: 'enemies/cola', anchor: [110, 176], clips: 'chao', height: 1.1, parts: [{ name: 'body', pivot: [110, 174], z: 1 }, ...face('body', [110, 174], 2, ['face_neutral', 'face_hurt'])] },
  borracha_viva: { asset: 'enemies/borracha_viva', anchor: [110, 176], clips: 'chao', height: 1.1, parts: [{ name: 'body', pivot: [110, 174], z: 1 }, ...face('body', [110, 174], 2, ['face_neutral', 'face_hurt'])] },
  agulha: {
    asset: 'enemies/agulha', anchor: [110, 180], clips: 'mariposa', height: 0.9,
    parts: [{ name: 'wing_back', pivot: [160, 96], z: 1 }, { name: 'body', pivot: [100, 170], z: 2 }, ...face('body', [100, 170], 3, ['face_neutral', 'face_hurt']), { name: 'wing_front', pivot: [158, 108], parent: 'body', z: 4 }],
  },
  etiqueta: {
    asset: 'enemies/etiqueta', anchor: [110, 190], clips: 'mariposa', height: 1.0,
    parts: [{ name: 'wing_back', pivot: [150, 60], z: 1 }, { name: 'body', pivot: [110, 170], z: 2 }, ...face('body', [110, 170], 3, ['face_neutral', 'face_hurt']), { name: 'wing_front', pivot: [70, 150], parent: 'body', z: 4 }],
  },
  tesourao: {
    asset: 'enemies/tesourao', anchor: [160, 396], clips: 'guardiao', height: 2.5, voice: 'rainha',
    parts: [
      { name: 'body', pivot: [160, 380], z: 2 },
      { name: 'arm_l', parent: 'body', pivot: [150, 170], z: 1 },
      { name: 'head', parent: 'body', pivot: [160, 176], z: 3 },
      ...face('head', [160, 176], 4, ['face_neutral', 'face_angry', 'face_hurt']),
      { name: 'arm_r', parent: 'body', pivot: [170, 170], z: 5 },
    ],
  },
  carimbo_mor: {
    asset: 'enemies/carimbo_mor', anchor: [160, 414], clips: 'guardiao', height: 2.4, voice: 'gaspar',
    parts: [
      { name: 'body', pivot: [160, 400], z: 2 },
      { name: 'arm_l', parent: 'body', pivot: [86, 262], z: 1 },
      { name: 'head', parent: 'body', pivot: [160, 210], z: 3 },
      ...face('head', [160, 210], 4, ['face_neutral', 'face_angry', 'face_hurt']),
      { name: 'arm_r', parent: 'body', pivot: [234, 262], z: 5 },
    ],
  },
  encadernador: {
    asset: 'enemies/encadernador', anchor: [200, 470], clips: 'guardiao', height: 3.2, voice: 'encadernador',
    parts: [
      { name: 'body', pivot: [200, 460], z: 2 },
      { name: 'arm_l', parent: 'body', pivot: [136, 206], z: 1 },
      { name: 'armor', parent: 'body', pivot: [200, 290], z: 2.5, hidden: true },
      { name: 'head', parent: 'body', pivot: [200, 170], z: 3 },
      ...face('head', [200, 170], 4, ['face_neutral', 'face_angry', 'face_hurt']),
      { name: 'arm_r', parent: 'body', pivot: [264, 206], z: 5 },
    ],
  },

  // ------------------------------------------------------------ 3D paper skeletons (Pirâmide, KayKit Skeletons CC0)
  esqueleto_papiro: { asset: 'modelo/esqueleto_papiro', anchor: [0, 0], parts: [], clips: 'humano', height: 1.7, model: { file: 'skeleton_minion', tint: '#fffaf0', weapons: [{ file: 'arma_axe', bone: 'handslotr' }] } },
  esqueleto_guarda: { asset: 'modelo/esqueleto_guarda', anchor: [0, 0], parts: [], clips: 'humano', height: 1.95, model: { file: 'skeleton_warrior', tint: '#fbf3e6', weapons: [{ file: 'arma_blade', bone: 'handslotr' }, { file: 'arma_shield_small_a', bone: 'handslotl' }] } },
  esqueleto_escriba: { asset: 'modelo/esqueleto_escriba', anchor: [0, 0], parts: [], clips: 'humano', height: 1.85, model: { file: 'skeleton_mage', tint: '#fffaf2', weapons: [{ file: 'arma_staff', bone: 'handslotr' }] } },
  esqueleto_ladino: { asset: 'modelo/esqueleto_ladino', anchor: [0, 0], parts: [], clips: 'humano', height: 1.75, model: { file: 'skeleton_rogue', tint: '#f8f1e6', weapons: [{ file: 'arma_blade', bone: 'handslotr' }] } },
};

// The alternate faces share the original eye line and puppet pivots.
for (const rig of Object.values(RIGS)) {
  const base = rig.parts.find(p => p.name === 'face_neutral');
  if (!base || !rig.asset.startsWith('characters/')) continue;
  for (const pose of ['blink','focus','shock','hurt','tired','proud','sad','angry','confused']) {
    rig.parts.push({ ...base, name: 'face_' + pose });
  }
}
RIGS.tomo.parts.push(
  { name: 'prop_bolsa', parent: 'body', pivot: [128,175], z: 6.5 },
  { name: 'prop_manto', parent: 'body', pivot: [91,132], z: -2 },
  { name: 'prop_rosa', parent: 'body', pivot: [100,165], z: 7 },
  { name: 'prop_diadem', parent: 'head', pivot: [100,48], z: 9 },
);
