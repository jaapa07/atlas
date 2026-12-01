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
  tecla: npc('characters/tecla', 200, [100, 240], [100, 130], 'tecla'),
  pipoca: { ...npc('characters/pipoca', 160, [80, 182], [80, 126], 'pipoca'), anchor: [80, 234], height: 1.4 },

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
};
