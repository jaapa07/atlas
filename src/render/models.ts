/**
 * Low-poly 3D set pieces, built from three.js primitives with authored tiling textures (assets/art/textures).
 * They are cel-shaded (MeshToonMaterial, 4 light bands) and carry an ink outline (inverted hull) so they sit
 * with the cut-paper world: the castle, its arch, the throne hall and tower, and the village trees are 3D;
 * everything else stays paper. Room data keeps naming the old sprites; MODEL_FOR_SPRITE upgrades them.
 */
import * as THREE from 'three';
import { mergeVertices, mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { part, paperSprite } from './paper';
import type { PropDef } from '../data/rooms';
import { MODEL_IDS } from '../data/model_ids';
import { EXTRA_BUILDERS } from './extras';

const INK = '#2a2230';

/** Sprite ids that are now drawn as 3D models. */
export const MODEL_FOR_SPRITE: Record<string, string> = {
  'scenery/vila/arvore': 'arvore',
  'scenery/vila/arvore_b': 'arvore_b',
  'scenery/vila/pinheiro': 'pinheiro',
  'scenery/bosque/arvore_musgo': 'arvore_musgo',
  'scenery/deserto/palmeira': 'palmeira',
  'scenery/espelhos/pinheiro_gelo': 'pinheiro_gelo',
  'scenery/vila/castelo': 'castelo_colina',
  'scenery/castelo/fachada': 'castelo_fachada',
  'scenery/castelo/arco': 'arco_castelo',
  'scenery/castelo/trono': 'trono',
};

// ------------------------------------------------------------------ materials

let gradient: THREE.DataTexture | null = null;
function toonRamp(): THREE.DataTexture {
  if (gradient) return gradient;
  const levels = [96, 160, 215, 255];
  const data = new Uint8Array(levels.length * 4);
  levels.forEach((v, i) => data.set([v, v, v, 255], i * 4));
  gradient = new THREE.DataTexture(data, levels.length, 1, THREE.RGBAFormat);
  gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
  gradient.generateMipmaps = false;
  gradient.needsUpdate = true;
  return gradient;
}

const texCache = new Map<string, THREE.Texture>();
/** A tiling texture: `perUnit` = how many tiles per world unit (UVs of boxes run 0..1 per face, so pass the face size). */
export function tiled(id: string, rx: number, ry: number): THREE.Texture {
  const key = `${id}:${rx.toFixed(2)}:${ry.toFixed(2)}`;
  let t = texCache.get(key);
  if (t) return t;
  t = part(`textures/${id}`).tex.clone();
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.needsUpdate = true;
  texCache.set(key, t);
  return t;
}

/** Cel-shaded material. `flat` is honoured by the geometry (faceted normals: see facet()), not the material. */
export function toon(color: string, map?: THREE.Texture, opts: { emissive?: string; flat?: boolean; side?: THREE.Side } = {}): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({ color, map: map ?? null, gradientMap: toonRamp(), emissive: opts.emissive ?? '#000000', side: opts.side ?? THREE.FrontSide });
}
/** One normal per triangle, so the cel bands follow the facets (cut-paper polyhedra). */
function facet(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const n = g.index ? g.toNonIndexed() : g;
  n.computeVertexNormals();
  return n;
}
const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
export const glow = (color: string): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });

/** Adds an ink outline: the same geometry, slightly larger, drawn from behind in ink. */
export function inked<T extends THREE.Mesh>(m: T, w = 0.035): T {
  m.geometry.computeBoundingBox();
  const b = m.geometry.boundingBox!;
  const size = b.getSize(new THREE.Vector3());
  const c = b.getCenter(new THREE.Vector3());
  const o = new THREE.Mesh(m.geometry, inkMat);
  const k = (v: number): number => (v > 1e-3 ? 1 + (2 * w) / v : 1);
  o.scale.set(k(size.x), k(size.y), k(size.z));
  // scale around the geometry's own centre
  o.position.set(c.x * (1 - o.scale.x), c.y * (1 - o.scale.y), c.z * (1 - o.scale.z));
  m.add(o);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

export function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, outline = 0.035): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return outline > 0 ? inked(m, outline) : (m.castShadow = true, m.receiveShadow = true, m);
}

/** Box with stone texture scaled to its size (≈ one texture tile per `tile` units). */
export function stoneBox(w: number, h: number, d: number, x: number, y: number, z: number, tex = 'pedra', tile = 2.2, color = '#ffffff'): THREE.Mesh {
  const mats = [
    toon(color, tiled(tex, d / tile, h / tile)), toon(color, tiled(tex, d / tile, h / tile)),
    toon(color, tiled(tex, w / tile, d / tile)), toon(color, tiled(tex, w / tile, d / tile)),
    toon(color, tiled(tex, w / tile, h / tile)), toon(color, tiled(tex, w / tile, h / tile)),
  ];
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
  m.position.set(x, y, z);
  return inked(m);
}

/** Stone block for room geometry (castle platforms). */
export function stoneBlock(w: number, h: number, d: number, x: number, y: number, z: number): THREE.Mesh { return stoneBox(w, h, d, x, y, z, 'pedra', 1.6); }

/** Flat shape with an arched opening, extruded backwards from z=0 (its front face). */
function archGeo(outerW: number, outerH: number, holeW: number, holeH: number, depth: number): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(-outerW / 2, 0); s.lineTo(outerW / 2, 0); s.lineTo(outerW / 2, outerH); s.lineTo(-outerW / 2, outerH); s.lineTo(-outerW / 2, 0);
  const r = holeW / 2, springing = holeH - r;
  const h = new THREE.Path();
  h.moveTo(-r, 0); h.lineTo(-r, springing); h.absarc(0, springing, r, Math.PI, 0, true); h.lineTo(r, 0); h.lineTo(-r, 0);
  s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 14 });
  g.translate(0, 0, -depth);
  return g;
}

/** Arched window: frame + lit glass + mullions; front face at z=0. */
function archWindow(w: number, h: number, glass: string, frameTex = 'pedra_clara'): THREE.Group {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(archGeo(w + 0.5, h + 0.35, w, h, 0.22), toon('#ffffff', tiled(frameTex, 0.45, 0.45)));
  g.add(inked(frame, 0.025));
  const r = w / 2;
  const sh = new THREE.Shape(); sh.moveTo(-r, 0); sh.lineTo(-r, h - r); sh.absarc(0, h - r, r, Math.PI, 0, true); sh.lineTo(r, 0); sh.lineTo(-r, 0);
  const pane = new THREE.Mesh(new THREE.ShapeGeometry(sh, 12), glow(glass));
  pane.position.z = -0.18;
  g.add(pane);
  const bar = toon('#3a2a22');
  g.add(mesh(new THREE.BoxGeometry(0.07, h, 0.05), bar, 0, h / 2, -0.15, 0));
  g.add(mesh(new THREE.BoxGeometry(w, 0.07, 0.05), bar, 0, h * 0.55, -0.15, 0));
  return g;
}

export function banner(w: number, h: number, color = '#c23b2e'): THREE.Group {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, -h); s.lineTo(0, -h + w * 0.35); s.lineTo(-w / 2, -h); s.lineTo(-w / 2, 0);
  const cloth = new THREE.Mesh(new THREE.ShapeGeometry(s), toon(color, undefined, { side: THREE.DoubleSide }));
  g.add(inked(cloth, 0.03));
  const disc = new THREE.Mesh(new THREE.CircleGeometry(w * 0.26, 20), toon('#f0c33c', undefined, { side: THREE.DoubleSide }));
  disc.position.set(0, -h * 0.32, 0.01);
  g.add(disc);
  const star = new THREE.Mesh(new THREE.CircleGeometry(w * 0.12, 4), toon('#c23b2e', undefined, { side: THREE.DoubleSide }));
  star.position.set(0, -h * 0.32, 0.02);
  g.add(star);
  g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, w + 0.3, 8), toon('#c9a043'), 0, 0.02, 0.02, 0.02).rotateZ(Math.PI / 2));
  return g;
}

export function torch(lights: boolean): THREE.Group {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.55, 8), toon('#5a3a24'), 0, 0, 0.1, 0.02));
  g.add(mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.18, 8), toon('#33393f'), 0, 0.3, 0.1, 0.02));
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.36, 8), glow('#ffb24a'));
  flame.position.set(0, 0.56, 0.1);
  flame.name = 'flame';
  g.add(flame);
  if (lights) { const l = new THREE.PointLight('#ffb35a', 5, 6, 1.6); l.position.set(0, 0.7, 0.5); g.add(l); }
  return g;
}

function flag(color = '#d8443a'): THREE.Group {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2, 6), toon('#5a3a24'), 0, 0.6, 0, 0.02));
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.9, -0.2); s.lineTo(0, -0.45); s.lineTo(0, 0);
  const f = new THREE.Mesh(new THREE.ShapeGeometry(s), toon(color, undefined, { side: THREE.DoubleSide }));
  f.position.set(0.04, 1.18, 0);
  f.name = 'flagcloth';
  g.add(inked(f, 0.02));
  return g;
}

/** Deterministic lumpy blob (faceted foliage). */
function blob(r: number, seed: number, color: string): THREE.Mesh {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(r, 1);
  g.deleteAttribute('normal'); g.deleteAttribute('uv');
  g = mergeVertices(g);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + seed * 4.1) * 43758.5453;
    const k = 1 + ((n - Math.floor(n)) - 0.5) * 0.28;
    p.setXYZ(i, x * k, y * k * 0.92, z * k);
  }
  return inked(new THREE.Mesh(facet(g), toon(color)), 0.04);
}

// ------------------------------------------------------------------ trees

function tree(kind: 'arvore' | 'arvore_b'): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.3, 1.9, 9), toon('#ffffff', tiled('casca', 2, 2)));
  trunk.position.y = 0.95;
  g.add(inked(trunk));
  const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 0.8, 6), toon('#7a4f2c'));
  b1.position.set(0.32, 1.55, 0); b1.rotation.z = -0.7; g.add(inked(b1, 0.02));
  const greens = kind === 'arvore' ? ['#4f7d3f', '#6c9a4c', '#5f8a40', '#7fae55'] : ['#3f6e35', '#5c8d44', '#78a852', '#4e8040'];
  const lumps: [number, number, number, number][] = kind === 'arvore'
    ? [[0, 2.45, 0, 1.0], [-0.7, 2.05, 0.15, 0.78], [0.72, 2.12, -0.05, 0.82], [0.1, 2.95, -0.1, 0.72], [-0.2, 2.3, 0.55, 0.6]]
    : [[0, 2.5, 0, 1.15], [-0.95, 2.15, 0.1, 0.85], [0.95, 2.2, 0, 0.9], [-0.35, 3.1, -0.1, 0.8], [0.45, 3.05, 0.2, 0.75], [0, 2.2, 0.7, 0.7]];
  lumps.forEach(([x, y, z, r], i) => { const b = blob(r, i + (kind === 'arvore' ? 1 : 11), greens[i % greens.length]); b.position.set(x, y, z); g.add(b); });
  if (kind === 'arvore_b') {
    const red = toon('#d8443a');
    const dots: [number, number, number][] = [[-0.9, 2.5, 0.6], [0.8, 2.7, 0.7], [0.1, 3.3, 0.6], [-0.4, 2.0, 0.85], [1.2, 2.1, 0.4], [-1.25, 2.0, 0.3]];
    for (const [x, y, z] of dots) g.add(mesh(new THREE.SphereGeometry(0.1, 8, 6), red, x, y, z, 0.02));
  }
  return g;
}

function pine(): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.8, 8), toon('#ffffff', tiled('casca', 1, 1)));
  trunk.position.y = 0.4;
  g.add(inked(trunk));
  const tiers: [number, number, number, string][] = [[1.2, 1.3, 1.1, '#2f5e3e'], [0.98, 1.15, 1.75, '#3c7048'], [0.76, 1.0, 2.35, '#4c8252'], [0.52, 0.85, 2.9, '#5e955c']];
  tiers.forEach(([r, h, y, c]) => { const m = new THREE.Mesh(facet(new THREE.ConeGeometry(r, h, 8)), toon(c)); m.position.y = y; m.rotation.y = y; g.add(inked(m, 0.04)); });
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), new THREE.MeshToonMaterial({ color: '#f0c33c', emissive: '#7a5a10', gradientMap: toonRamp() }));
  star.position.y = 3.45;
  g.add(inked(star, 0.02));
  return g;
}

/** Old mossy forest tree (Bosque das Lanternas): thick trunk with roots, dark canopy, hanging moss. */
function mossTree(): THREE.Group {
  const g = new THREE.Group();
  const bark = toon('#d9c9b0', tiled('casca', 2, 2));
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 2.4, 9), bark);
  trunk.position.y = 1.2; trunk.rotation.z = 0.04;
  g.add(inked(trunk));
  // roots spreading into the ground
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const r = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.9, 6), bark);
    r.position.set(Math.cos(a) * 0.38, 0.12, Math.sin(a) * 0.38);
    r.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25);
    g.add(inked(r, 0.02));
  }
  for (const [x, y, rz, len] of [[0.42, 2.05, -0.9, 0.95], [-0.4, 1.85, 0.95, 0.85]] as const) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.13, len, 6), bark);
    b.position.set(x, y, 0.05); b.rotation.z = rz; g.add(inked(b, 0.02));
  }
  // moss patches on the bark
  const moss = toon('#8fb04a');
  for (const [y, a] of [[0.55, 0.4], [1.3, -0.6], [1.9, 0.9]] as const) {
    const m = new THREE.Mesh(facet(new THREE.SphereGeometry(0.16, 6, 4)), moss);
    m.scale.set(1.3, 0.55, 0.6);
    m.position.set(Math.sin(a) * 0.3, y, Math.cos(a) * 0.3);
    m.rotation.y = a;
    g.add(inked(m, 0.015));
  }
  const greens = ['#2f5a35', '#3d6b3a', '#4a7a3c', '#365f38', '#58884a'];
  const lumps: [number, number, number, number][] = [[0, 3.15, 0, 1.15], [-0.95, 2.75, 0.1, 0.9], [0.98, 2.8, -0.05, 0.95], [-0.35, 3.75, -0.1, 0.85], [0.5, 3.7, 0.15, 0.8], [0.1, 2.75, 0.75, 0.75], [-1.3, 2.4, -0.2, 0.6]];
  lumps.forEach(([x, y, z, r], i) => { const b = blob(r, i + 31, greens[i % greens.length]); b.position.set(x, y, z); g.add(b); });
  // strands of hanging moss under the canopy
  const strand = toon('#a6c162');
  for (const [x, z, len] of [[-1.0, 0.55, 0.8], [-0.45, 0.85, 0.6], [0.35, 0.8, 0.95], [0.95, 0.5, 0.7], [1.35, 0.2, 0.55], [-1.5, 0.1, 0.6]] as const) {
    const c = new THREE.Mesh(facet(new THREE.ConeGeometry(0.07, len, 4)), strand);
    c.rotation.x = Math.PI; // point down
    c.position.set(x, 2.25 - len / 2, z);
    g.add(inked(c, 0.012));
  }
  return g;
}

/** Desert palm: stacked trunk rings leaning over, a crown of jagged folded fronds and coconuts. */
function palm(): THREE.Group {
  const g = new THREE.Group();
  const ring = [toon('#b9874f'), toon('#a0723f')];
  let x = 0, y = 0;
  const n = 9;
  for (let i = 0; i < n; i++) {
    const k = i / n;
    const seg = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.15 - k * 0.04, 0.19 - k * 0.04, 0.38, 7)), ring[i % 2]);
    x = Math.sin(k * 1.3) * 0.55; y = 0.19 + i * 0.35;
    seg.position.set(x, y, 0);
    seg.rotation.z = -Math.cos(k * 1.3) * 0.2;
    g.add(inked(seg, 0.02));
  }
  const top = new THREE.Vector3(x, y + 0.2, 0);
  // jagged leaf outline (one half-frond is mirrored by DoubleSide + rotation)
  const leaf = new THREE.Shape();
  leaf.moveTo(0, 0);
  const L = 1.7;
  for (let i = 1; i <= 8; i++) { const t = i / 8; leaf.lineTo(L * t, 0.22 * Math.sin(Math.PI * t) + (i % 2 ? 0.06 : -0.02)); }
  for (let i = 7; i >= 1; i--) { const t = i / 8; leaf.lineTo(L * t, -0.22 * Math.sin(Math.PI * t) - (i % 2 ? 0.06 : -0.02)); }
  leaf.lineTo(0, 0);
  const leafGeo = new THREE.ShapeGeometry(leaf);
  // bend the frond downward along its length
  const pos = leafGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) { const lx = pos.getX(i); pos.setZ(i, -0.28 * (lx / L) ** 2 * L); }
  leafGeo.computeVertexNormals();
  const greens = [toon('#4f8a3c', undefined, { side: THREE.DoubleSide }), toon('#6aa24a', undefined, { side: THREE.DoubleSide })];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const f = new THREE.Mesh(leafGeo, greens[i % 2]);
    const holder = new THREE.Group();
    holder.position.copy(top);
    holder.rotation.y = a;
    f.rotation.x = -Math.PI / 2 + 0.25; // lies outward, drooping
    f.rotation.y = 0.35;
    holder.add(inked(f, 0.02));
    g.add(holder);
  }
  const nut = toon('#6b4a2a');
  for (const [dx, dz] of [[0.14, 0.12], [-0.12, 0.14], [0.02, -0.16]] as const) g.add(mesh(facet(new THREE.IcosahedronGeometry(0.13, 0)), nut, top.x + dx, top.y - 0.18, dz, 0.015));
  return g;
}

/** Snowy pine (Montanha dos Espelhos): blue-green tiers capped with snow. */
function snowPine(): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.8, 8), toon('#ffffff', tiled('casca', 1, 1)));
  trunk.position.y = 0.4;
  g.add(inked(trunk));
  const snow = toon('#f4f8ff');
  const tiers: [number, number, number, string][] = [[1.15, 1.3, 1.1, '#2f5a5a'], [0.94, 1.15, 1.75, '#3a6a68'], [0.72, 1.0, 2.35, '#4a7c76'], [0.5, 0.85, 2.9, '#5a8d86']];
  tiers.forEach(([r, h, y, c]) => {
    const m = new THREE.Mesh(facet(new THREE.ConeGeometry(r, h, 8)), toon(c)); m.position.y = y; m.rotation.y = y; g.add(inked(m, 0.04));
    const cap = new THREE.Mesh(facet(new THREE.ConeGeometry(r * 0.62, h * 0.45, 8)), snow); cap.position.y = y + h * 0.3; cap.rotation.y = y + 0.2; g.add(inked(cap, 0.02));
  });
  return g;
}

// ------------------------------------------------------------------ castle

/** Castle front seen from its courtyard; origin at the gate's ground line, front face at z=0. */
function castleFront(opts: { lights: boolean } = { lights: true }): THREE.Group {
  const g = new THREE.Group();
  const H = 4.3, D = 1.3, GW = 2.2, GH = 3.1;
  // curtain wall in three pieces around the gate
  g.add(stoneBox(5.9, H, D, -4.55, H / 2, -D / 2));
  g.add(stoneBox(5.9, H, D, 4.55, H / 2, -D / 2));
  g.add(stoneBox(3.2, H - 3.5, D, 0, 3.5 + (H - 3.5) / 2, -D / 2));
  // gate: arched frame in light stone, the tunnel, raised portcullis, open doors, warm light beyond
  const frame = new THREE.Mesh(archGeo(3.2, 3.5, GW, GH, D + 0.15), toon('#ffffff', tiled('pedra_clara', 0.5, 0.5)));
  frame.position.z = 0.08;
  g.add(inked(frame, 0.03));
  const key = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.2), toon('#f0c33c'));
  key.position.set(0, 3.25, 0.12);
  g.add(inked(key, 0.02));
  const tunnelFloor = new THREE.Mesh(new THREE.PlaneGeometry(GW, D + 0.2), toon('#8f8270'));
  tunnelFloor.rotation.x = -Math.PI / 2; tunnelFloor.position.set(0, 0.012, -D / 2);
  g.add(tunnelFloor);
  const beyond = new THREE.Mesh(new THREE.PlaneGeometry(GW, GH), glow('#f6d48a'));
  beyond.position.set(0, GH / 2, -D - 0.05);
  g.add(beyond);
  const iron = toon('#4a5058');
  for (let i = -4; i <= 4; i++) g.add(mesh(new THREE.BoxGeometry(0.06, 0.7, 0.06), iron, i * 0.24, GH - 0.45, -0.35, 0.015));
  g.add(mesh(new THREE.BoxGeometry(GW, 0.07, 0.07), iron, 0, GH - 0.3, -0.35, 0.015));
  const wood = toon('#ffffff', tiled('madeira', 1, 2));
  for (const sx of [-1, 1]) {
    const door = mesh(new THREE.BoxGeometry(1.05, 2.5, 0.12), wood, 0, 1.25, 0);
    const hinge = new THREE.Group();
    hinge.position.set(sx * (GW / 2 - 0.05), 0, -0.25);
    door.position.x = -sx * 0.52;
    hinge.add(door);
    hinge.rotation.y = sx * 1.5; // swung open into the tunnel
    g.add(hinge);
  }
  // battlements
  for (let x = -7.2; x <= 7.21; x += 0.95) if (Math.abs(x) > 0.2 || true) g.add(stoneBox(0.55, 0.55, D, x, H + 0.27, -D / 2, 'pedra', 2.2));
  // towers
  for (const sx of [-1, 1]) {
    const tw = new THREE.Group();
    tw.position.set(sx * 8.5, 0, -0.9);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 6.2, 18), toon('#ffffff', tiled('pedra', 4.2, 2.8)));
    body.position.y = 3.1;
    tw.add(inked(body));
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.72, 0.35, 18), toon('#ffffff', tiled('pedra_clara', 4, 0.3)));
    ring.position.y = 6.25;
    tw.add(inked(ring, 0.025));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.95, 2.9, 18), toon('#ffffff', tiled('telhado', 3, 2)));
    roof.position.y = 7.85;
    tw.add(inked(roof));
    const f = flag(); f.position.y = 9.25; tw.add(f);
    const win = archWindow(0.55, 1.0, '#fbe27a'); win.position.set(0, 3.6, 1.62); tw.add(win);
    const win2 = archWindow(0.45, 0.8, '#fbe27a'); win2.position.set(0, 1.5, 1.62); tw.add(win2);
    g.add(tw);
  }
  // keep behind the wall
  g.add(stoneBox(6.2, 7.4, 2.2, 0, 3.7, -3.6));
  for (let x = -2.8; x <= 2.81; x += 0.93) g.add(stoneBox(0.5, 0.5, 2.2, x, 7.65, -3.6));
  for (const sx of [-1, 1]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 8.6, 14), toon('#ffffff', tiled('pedra', 2.2, 3.6)));
    t.position.set(sx * 3.3, 4.3, -3.2);
    g.add(inked(t));
    const r = new THREE.Mesh(new THREE.ConeGeometry(1.05, 2.2, 14), toon('#ffffff', tiled('telhado', 2, 1.5)));
    r.position.set(sx * 3.3, 9.7, -3.2);
    g.add(inked(r));
  }
  const kw = archWindow(0.9, 1.5, '#fbe27a'); kw.position.set(0, 5.2, -2.48); g.add(kw);
  // windows and banners on the curtain wall
  for (const sx of [-1, 1]) {
    const w = archWindow(0.7, 1.2, '#fbe27a'); w.position.set(sx * 5.9, 2.0, 0.02); g.add(w);
    const b = banner(0.95, 2.0); b.position.set(sx * 3.55, 3.95, 0.05); g.add(b);
    const t = torch(opts.lights); t.position.set(sx * 1.95, 2.5, 0.02); g.add(t);
  }
  return g;
}

/** The castle far away on its hill (village backdrops). Roughly the footprint of the old paper drawing. */
function castleHill(): THREE.Group {
  const g = new THREE.Group();
  const hill = new THREE.Mesh(facet(new THREE.SphereGeometry(4.2, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2)), toon('#7fa86a'));
  hill.scale.set(1, 0.42, 0.55);
  g.add(inked(hill, 0.05));
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.4), toon('#c9b494', undefined, { side: THREE.DoubleSide }));
  path.position.set(0, 1.0, 1.9); path.rotation.x = -0.62;
  g.add(path);
  const c = castleFront({ lights: false });
  c.scale.setScalar(0.36);
  c.position.set(0, 1.6, 0.6);
  g.add(c);
  return g;
}

/** The stone arch at the back of the Largo that leads up to the castle; opening 1.6 wide, front at z=0. */
function castleArch(): THREE.Group {
  const g = new THREE.Group();
  const a = new THREE.Mesh(archGeo(3.0, 3.6, 1.6, 2.9, 0.7), toon('#ffffff', tiled('pedra_clara', 0.5, 0.5)));
  g.add(inked(a, 0.03));
  const cap = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.3, 0.9), toon('#ffffff', tiled('pedra', 1.5, 0.3)));
  cap.position.set(0, 3.75, -0.35);
  g.add(inked(cap, 0.03));
  for (let x = -1.4; x <= 1.41; x += 0.7) g.add(stoneBox(0.38, 0.38, 0.9, x, 4.08, -0.35));
  const b = banner(0.6, 1.1); b.position.set(0, 3.55, 0.06); g.add(b);
  for (const sx of [-1, 1]) { const t = torch(false); t.position.set(sx * 1.25, 2.1, 0.02); g.add(t); }
  const step = (w: number, y: number, z: number): THREE.Mesh => stoneBox(w, 0.08, 0.5, 0, y, z, 'pedra_clara', 1.5);
  g.add(step(2.2, 0.04, 0.3));
  return g;
}

function throne(): THREE.Group {
  const g = new THREE.Group();
  const gold = toon('#e0bf62'), purple = toon('#6a3f8c');
  g.add(stoneBox(3.2, 0.22, 1.8, 0, 0.11, 0, 'pedra_clara', 1.5));
  g.add(stoneBox(2.5, 0.22, 1.3, 0, 0.33, -0.1, 'pedra_clara', 1.5));
  g.add(mesh(new THREE.BoxGeometry(1.4, 0.5, 0.95), gold, 0, 0.7, -0.15));
  g.add(mesh(new THREE.BoxGeometry(1.2, 0.14, 0.8), purple, 0, 1.0, -0.12));
  const s = new THREE.Shape(); s.moveTo(-0.7, 0); s.lineTo(0.7, 0); s.lineTo(0.7, 1.9); s.lineTo(0, 2.6); s.lineTo(-0.7, 1.9); s.lineTo(-0.7, 0);
  const back = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false }), gold);
  back.position.set(0, 0.9, -0.7);
  g.add(inked(back, 0.03));
  const s2 = new THREE.Shape(); s2.moveTo(-0.5, 0); s2.lineTo(0.5, 0); s2.lineTo(0.5, 1.65); s2.lineTo(0, 2.15); s2.lineTo(-0.5, 1.65); s2.lineTo(-0.5, 0);
  const pad = new THREE.Mesh(new THREE.ExtrudeGeometry(s2, { depth: 0.06, bevelEnabled: false }), purple);
  pad.position.set(0, 1.05, -0.47);
  g.add(pad);
  for (const sx of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.18, 0.5, 0.9), gold, sx * 0.72, 1.15, -0.15));
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), new THREE.MeshToonMaterial({ color: '#f0c33c', emissive: '#6a4a00', gradientMap: toonRamp() }));
  gem.position.set(0, 3.65, -0.55);
  g.add(inked(gem, 0.02));
  return g;
}

/** Throne hall shell: back wall with pillars, stained-glass windows, banners, alcove and a chandelier. */
function hall(): THREE.Group {
  const g = new THREE.Group();
  const Z = -4.1;
  g.add(stoneBox(30, 7, 0.6, 0, 3.5, Z - 0.3));
  for (const sx of [-1, 1]) g.add(stoneBox(0.6, 7, 10, sx * 14.2, 3.5, 0.6));
  // cornice
  g.add(stoneBox(30, 0.35, 0.9, 0, 6.6, Z - 0.1, 'pedra_clara', 1.5));
  // pillars
  for (const x of [-11.8, -7.6, -3.4, 3.4, 7.6, 11.8]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 5.8, 14), toon('#ffffff', tiled('pedra_clara', 1, 2.6)));
    p.position.set(x, 3.1, Z + 0.45);
    g.add(inked(p));
    g.add(stoneBox(1.0, 0.35, 1.0, x, 0.17, Z + 0.45, 'pedra_clara', 1.2));
    g.add(stoneBox(1.0, 0.35, 1.0, x, 6.1, Z + 0.45, 'pedra_clara', 1.2));
  }
  // stained glass between pillars
  for (const x of [-9.7, -5.5, 5.5, 9.7]) {
    const w = archWindow(1.4, 3.0, x < 0 ? '#8ec0e4' : '#a9d39a'); w.position.set(x, 1.9, Z + 0.02); g.add(w);
    const lamp = torch(false); lamp.position.set(x, 1.2, Z + 0.05); g.add(lamp);
  }
  // alcove behind the throne, with a purple curtain and the compass
  const alc = new THREE.Mesh(archGeo(4.6, 6.0, 3.4, 5.4, 0.3), toon('#ffffff', tiled('pedra_clara', 0.45, 0.45)));
  alc.position.set(0, 0, Z + 0.06);
  g.add(inked(alc, 0.03));
  const curtain = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 5.4), toon('#5a2f7a'));
  curtain.position.set(0, 2.7, Z - 0.2);
  g.add(curtain);
  const compass = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), toon('#f0c33c'));
  compass.position.set(0, 4.3, Z - 0.17); g.add(compass);
  const needle = new THREE.Mesh(new THREE.CircleGeometry(0.42, 4), toon('#c23b2e'));
  needle.scale.set(0.35, 1, 1); needle.position.set(0, 4.3, Z - 0.16); g.add(needle);
  for (const sx of [-1, 1]) { const b = banner(1.0, 2.6); b.position.set(sx * 1.85 + sx * 0.6, 5.9, Z + 0.06); g.add(b); }
  // chandelier
  const ch = new THREE.Group();
  ch.position.set(0, 5.4, -1.6);
  const ringM = toon('#c9a043');
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.07, 8, 28), ringM); ring.rotation.x = Math.PI / 2; ch.add(inked(ring, 0.02));
  ch.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.2, 4), ringM, 0, 1.1, 0, 0));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ch.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.25, 6), toon('#f4ecd6'), Math.cos(a) * 1.1, 0.15, Math.sin(a) * 1.1, 0.015));
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 6), glow('#ffc65a')); f.position.set(Math.cos(a) * 1.1, 0.36, Math.sin(a) * 1.1); f.name = 'flame'; ch.add(f);
  }
  const cl = new THREE.PointLight('#ffcf7a', 14, 14, 1.4); cl.position.y = 0.2; ch.add(cl);
  g.add(ch);
  return g;
}

/** Tower room: stone wall with a big round window over the village, beams and a stone mezzanine face. */
function towerRoom(): THREE.Group {
  const g = new THREE.Group();
  const Z = -4.1;
  g.add(stoneBox(30, 7.5, 0.6, 0, 3.75, Z - 0.3));
  for (const sx of [-1, 1]) g.add(stoneBox(0.6, 7.5, 10, sx * 14.2, 3.75, 0.6));
  // round window: frame ring, sky, the village below
  const win = new THREE.Group(); win.position.set(-1.5, 3.6, Z + 0.02);
  const sky = new THREE.Mesh(new THREE.CircleGeometry(1.75, 40), glow('#bfe0f2')); win.add(sky);
  const hillM = glow('#7fa86a');
  const hs = new THREE.Shape(); hs.moveTo(-1.75, -1.75); hs.lineTo(-1.75, -0.4); hs.quadraticCurveTo(-0.6, -0.1, 0.2, -0.45); hs.quadraticCurveTo(1.0, -0.8, 1.75, -0.35); hs.lineTo(1.75, -1.75); hs.lineTo(-1.75, -1.75);
  const hillMesh = new THREE.Mesh(new THREE.ShapeGeometry(hs), hillM); hillMesh.position.z = 0.01; win.add(hillMesh);
  const roofs = glow('#d8443a');
  for (const [x, y] of [[-0.9, -0.55], [-0.3, -0.62], [0.5, -0.7], [1.1, -0.55]]) { const r = new THREE.Mesh(new THREE.CircleGeometry(0.16, 3), roofs); r.position.set(x, y, 0.02); r.rotation.z = Math.PI / 2; win.add(r); }
  const frame = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.26, 10, 40), toon('#ffffff', tiled('pedra_clara', 4, 0.4)));
  frame.position.z = 0.08; win.add(inked(frame, 0.025));
  win.add(mesh(new THREE.BoxGeometry(3.6, 0.1, 0.08), toon('#3a2a22'), 0, 0, 0.06, 0));
  win.add(mesh(new THREE.BoxGeometry(0.1, 3.6, 0.08), toon('#3a2a22'), 0, 0, 0.06, 0));
  g.add(win);
  // beams
  const wood = toon('#ffffff', tiled('madeira', 6, 0.4));
  g.add(mesh(new THREE.BoxGeometry(29, 0.45, 0.6), wood, 0, 6.6, Z + 0.4));
  for (const x of [-9, -4.5, 4.5, 9]) g.add(mesh(new THREE.BoxGeometry(0.45, 6.4, 0.5), toon('#ffffff', tiled('madeira', 0.3, 4)), x, 3.2, Z + 0.35));
  for (const x of [-11.5, 2.2]) { const t = torch(true); t.position.set(x, 2.6, Z + 0.1); g.add(t); }
  const b = banner(0.9, 2.2, '#3f63a8'); b.position.set(-6.8, 5.6, Z + 0.06); g.add(b);
  return g;
}


// ------------------------------------------------------------------ house interiors

/** Shell of a village house: back and side walls (`wall` texture), a wainscot and ceiling beams. Room is 16 wide. */
export function houseShell(wall: string, wainscot: string, tint = '#ffffff'): THREE.Group {
  const g = new THREE.Group();
  const Z = -3.3, W = 17;
  g.add(stoneBox(W, 5.4, 0.4, 0, 2.7, Z - 0.2, wall, 1.6, tint));
  for (const sx of [-1, 1]) g.add(stoneBox(0.4, 5.4, 9.5, sx * (W / 2 + 0.2), 2.7, 1.4, wall, 1.6, tint));
  g.add(stoneBox(W, 1.1, 0.12, 0, 0.55, Z + 0.06, wainscot, 1.2));
  g.add(stoneBox(W, 0.14, 0.16, 0, 1.15, Z + 0.1, 'madeira', 1));
  const beam = toon('#ffffff', tiled('madeira', 6, 0.3));
  for (const z of [-2.6, -0.4]) g.add(mesh(new THREE.BoxGeometry(W, 0.3, 0.35), beam, 0, 5.2, z));
  return g;
}

/** Square window with wooden frame, sky, sill and two curtains; front face at z=0. */
export function houseWindow(w: number, h: number, sky = '#bfe0f2', curtain = '#c9584a'): THREE.Group {
  const g = new THREE.Group();
  const view = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glow(sky)); view.position.set(0, 0, -0.06); g.add(view);
  const hill = new THREE.Mesh(new THREE.CircleGeometry(w * 0.7, 20, 0, Math.PI), glow('#8cb85e')); hill.position.set(0, -h / 2, -0.05); hill.scale.y = 0.45; g.add(hill);
  const wood = toon('#ffffff', tiled('madeira', 0.3, 1));
  g.add(mesh(new THREE.BoxGeometry(w + 0.3, 0.15, 0.2), wood, 0, h / 2 + 0.07, 0));
  g.add(mesh(new THREE.BoxGeometry(w + 0.5, 0.15, 0.35), wood, 0, -h / 2 - 0.07, 0.08));
  for (const sx of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.15, h, 0.2), wood, sx * (w / 2 + 0.07), 0, 0));
  g.add(mesh(new THREE.BoxGeometry(0.08, h, 0.08), wood, 0, 0, 0, 0.015));
  g.add(mesh(new THREE.BoxGeometry(w, 0.08, 0.08), wood, 0, 0, 0, 0.015));
  const cloth = toon(curtain, undefined, { side: THREE.DoubleSide });
  for (const sx of [-1, 1]) {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.32, h + 0.3), cloth);
    c.position.set(sx * (w / 2 + 0.05), 0, 0.14); g.add(inked(c, 0.02));
  }
  g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, w + 0.9, 6), toon('#c9a043'), 0, h / 2 + 0.25, 0.16, 0.01).rotateZ(Math.PI / 2));
  return g;
}

export function fireplace(lights: boolean): THREE.Group {
  const g = new THREE.Group();
  g.add(stoneBox(0.6, 2.2, 0.7, -1.15, 1.1, 0, 'tijolo', 0.9));
  g.add(stoneBox(0.6, 2.2, 0.7, 1.15, 1.1, 0, 'tijolo', 0.9));
  g.add(stoneBox(2.9, 0.6, 0.7, 0, 2.5, 0, 'tijolo', 0.9));
  g.add(mesh(new THREE.BoxGeometry(3.2, 0.16, 0.9), toon('#ffffff', tiled('madeira', 2, 0.3)), 0, 2.88, 0.05));
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.2), toon('#2a1a12')); hole.position.set(0, 1.1, -0.3); g.add(hole);
  g.add(stoneBox(3.0, 0.12, 1.1, 0, 0.06, 0.2, 'tijolo', 0.9));
  // logs and fire
  const log = toon('#ffffff', tiled('casca', 1, 0.5));
  for (const [x, r] of [[-0.25, 0.4], [0.25, -0.4]] as const) { const l = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.9, 8), log, x, 0.18, -0.05, 0.02); l.rotation.set(0, r, Math.PI / 2); g.add(l); }
  const fire = [['#ffb24a', 0.28, 0.75, 0], ['#ff7a2a', 0.2, 0.55, -0.25], ['#ffd56a', 0.15, 0.45, 0.25]] as const;
  for (const [c, r, h, x] of fire) { const f = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), glow(c)); f.position.set(x, 0.25 + h / 2, 0); f.name = 'fire'; g.add(f); }
  if (lights) { const l = new THREE.PointLight('#ff9a4a', 9, 9, 1.6); l.position.set(0, 0.9, 0.9); l.name = 'fire'; g.add(l); }
  // on the mantel: a clock and two cups
  g.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 20), toon('#f4ecd6'), 0, 3.3, 0.05).rotateX(Math.PI / 2));
  g.add(mesh(new THREE.BoxGeometry(0.03, 0.2, 0.02), toon('#2a2230'), 0, 3.36, 0.13, 0));
  for (const x of [-1.1, 1.1]) g.add(mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.2, 10), toon('#3f63a8'), x, 3.06, 0.05, 0.015));
  return g;
}

export function table(w: number, d: number, cloth?: string): THREE.Group {
  const g = new THREE.Group();
  const wood = toon('#ffffff', tiled('madeira', 1, 0.4));
  g.add(mesh(new THREE.BoxGeometry(w, 0.12, d), wood, 0, 0.9, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.1, 0.84, 0.1), wood, sx * (w / 2 - 0.12), 0.42, sz * (d / 2 - 0.12), 0.015));
  if (cloth) { const c = mesh(new THREE.BoxGeometry(w * 0.7, 0.02, d + 0.1), toon(cloth), 0, 0.97, 0, 0.012); g.add(c); }
  return g;
}

export function chair(): THREE.Group {
  const g = new THREE.Group();
  const wood = toon('#ffffff', tiled('madeira', 0.5, 0.5));
  g.add(mesh(new THREE.BoxGeometry(0.55, 0.08, 0.55), wood, 0, 0.5, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.07, 0.5, 0.07), wood, sx * 0.22, 0.25, sz * 0.22, 0.012));
  g.add(mesh(new THREE.BoxGeometry(0.55, 0.6, 0.07), wood, 0, 0.85, -0.24));
  return g;
}

/** Shelf on legs with plates or jars. */
export function cupboard(w: number, h: number, items: 'pratos' | 'potes' | 'livros'): THREE.Group {
  const g = new THREE.Group();
  const wood = toon('#ffffff', tiled('madeira', 1, 1.5));
  g.add(mesh(new THREE.BoxGeometry(w, h, 0.5), wood, 0, h / 2, -0.05));
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.2, h - 0.3), toon('#6a4226')); back.position.set(0, h / 2, 0.21); g.add(back);
  const n = Math.round(h / 0.65);
  for (let i = 1; i < n; i++) g.add(mesh(new THREE.BoxGeometry(w - 0.1, 0.06, 0.45), wood, 0, (h / n) * i, 0.02, 0.012));
  const cols = ['#3f63a8', '#c23b2e', '#f0c33c', '#6fb3a6', '#f4ecd6'];
  for (let i = 0; i < n; i++) {
    const y = (h / n) * i + 0.1;
    for (let k = 0; k < Math.floor(w / 0.32); k++) {
      const x = -w / 2 + 0.25 + k * 0.32, c = toon(cols[(i * 3 + k) % cols.length]);
      if (items === 'pratos') g.add(mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 16), c, x, y + 0.16, 0.12, 0.012).rotateX(Math.PI / 2 - 0.25));
      else if (items === 'potes') g.add(mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.26, 10), c, x, y + 0.13, 0.12, 0.012));
      else g.add(mesh(new THREE.BoxGeometry(0.1, 0.36 + ((k * 7) % 3) * 0.05, 0.3), c, x, y + 0.19, 0.08, 0.012));
    }
  }
  return g;
}

export function stove(): THREE.Group {
  const g = new THREE.Group();
  const iron = toon('#3a3f47');
  g.add(mesh(new THREE.BoxGeometry(1.5, 1.0, 0.8), iron, 0, 0.5, 0));
  g.add(mesh(new THREE.BoxGeometry(0.9, 0.5, 0.05), toon('#22262c'), 0, 0.45, 0.41, 0.012));
  const glowDoor = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.18), glow('#ff9a4a')); glowDoor.position.set(0, 0.45, 0.44); glowDoor.name = 'flame'; g.add(glowDoor);
  g.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.4, 10), iron, 0.5, 2.2, -0.2));
  const pot = mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.38, 14), toon('#c9784a'), -0.3, 1.2, 0.05); g.add(pot);
  g.add(mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 14), toon('#8a5a3b'), -0.3, 1.41, 0.05, 0.012));
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.12 - i * 0.02, 8, 6), glow('#f4f8fb')); p.position.set(-0.3 + i * 0.08, 1.65 + i * 0.25, 0.05); p.name = 'flame'; g.add(p); }
  return g;
}

export function hangingLamp(lights: boolean): THREE.Group {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.2, 4), toon('#2a2230'), 0, 0.6, 0, 0));
  g.add(mesh(new THREE.ConeGeometry(0.45, 0.4, 16, 1, true), toon('#3f63a8', undefined, { side: THREE.DoubleSide }), 0, 0, 0, 0.02));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), glow('#fff1b8')); bulb.position.y = -0.15; bulb.name = 'flame'; g.add(bulb);
  if (lights) { const l = new THREE.PointLight('#ffe0a0', 8, 10, 1.5); l.position.y = -0.4; g.add(l); }
  return g;
}

/** Dona Biscoita's house (Pipoca's family): wallpaper, fireplace, kitchen corner, dining table. */
function houseBiscoita(): THREE.Group {
  const g = houseShell('papel_parede', 'madeira');
  const f = fireplace(true); f.position.set(0, 0, -2.85); g.add(f);
  const w1 = houseWindow(1.8, 1.6); w1.position.set(-4.4, 2.7, -3.05); g.add(w1);
  const w2 = houseWindow(1.4, 1.4, '#bfe0f2', '#6fb3a6'); w2.position.set(6.6, 2.8, -3.05); g.add(w2);
  const st = stove(); st.position.set(4.3, 0, -2.6); g.add(st);
  const cb = cupboard(1.6, 2.6, 'pratos'); cb.position.set(6.6, 0, -2.75); g.add(cb);
  const t = table(2.4, 1.1, '#f4ecd6'); t.position.set(-4.4, 0, -1.95); g.add(t);
  for (const x of [-5.3, -3.5]) { const c = chair(); c.position.set(x, 0, -2.55); g.add(c); }
  const bread = mesh(new THREE.SphereGeometry(0.22, 12, 8), toon('#d9a45a'), -4.4, 1.12, -1.95, 0.015); bread.scale.y = 0.6; g.add(bread);
  const shelf = cupboard(1.4, 3.2, 'livros'); shelf.position.set(-7.3, 0, -2.75); g.add(shelf);
  const lamp = hangingLamp(true); lamp.position.set(-4.4, 3.9, -1.9); g.add(lamp);
  return g;
}

/** Seu Gaspar's cabin by the docks: planks, portholes, a ship's wheel, an aquarium and hats of newspaper. */
function houseGaspar(): THREE.Group {
  const g = houseShell('madeira', 'madeira', '#d9b48a');
  const sea = '#4f86c6';
  for (const x of [-4.5, 4.5]) {
    const p = new THREE.Group(); p.position.set(x, 2.8, -3.05);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.7, 28), glow(sea)); p.add(glass);
    const wave = new THREE.Mesh(new THREE.CircleGeometry(0.7, 28, Math.PI, Math.PI), glow('#2f5f96')); wave.position.z = 0.01; wave.scale.y = 0.5; p.add(wave);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.12, 10, 28), toon('#c9a043')); ring.position.z = 0.05; p.add(inked(ring, 0.02));
    g.add(p);
  }
  // ship's wheel on the wall
  const wheel = new THREE.Group(); wheel.position.set(0, 3.1, -3.0);
  const wood = toon('#ffffff', tiled('madeira', 1, 0.3));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 8, 28), toon('#8a5a34')); wheel.add(inked(rim, 0.02));
  for (let i = 0; i < 8; i++) { const sp = mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 6), toon('#8a5a34'), 0, 0, 0.02, 0.015); sp.rotation.z = (i / 8) * Math.PI; wheel.add(sp); }
  wheel.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 12), toon('#c9a043'), 0, 0, 0.05, 0.015).rotateX(Math.PI / 2));
  g.add(wheel);
  // aquarium on a cabinet
  const aq = new THREE.Group(); aq.position.set(-6.4, 0, -2.6);
  aq.add(mesh(new THREE.BoxGeometry(1.8, 0.9, 0.8), wood, 0, 0.45, 0));
  const water = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 0.6), new THREE.MeshBasicMaterial({ color: '#7fc0e8', transparent: true, opacity: 0.55 })); water.position.y = 1.36; aq.add(water);
  aq.add(mesh(new THREE.BoxGeometry(1.64, 0.06, 0.64), toon('#3a3f47'), 0, 1.84, 0, 0.012));
  for (const [x, y, c] of [[-0.4, 1.3, '#f08a2a'], [0.3, 1.5, '#f0c33c'], [0.1, 1.15, '#d8443a']] as const) {
    const fish = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), toon(c)); fish.scale.set(1.6, 0.9, 0.6); fish.position.set(x, y, 0.05); fish.name = 'flame'; aq.add(fish);
  }
  g.add(aq);
  // hats of folded newspaper on a shelf
  const sh = new THREE.Group(); sh.position.set(-0.2, 1.9, -2.95);
  sh.add(mesh(new THREE.BoxGeometry(2.6, 0.08, 0.4), wood, 0, 0, 0.1));
  for (const x of [-0.9, 0, 0.9]) { const hat = mesh(new THREE.ConeGeometry(0.32, 0.4, 4), toon('#efe9da'), x, 0.24, 0.12, 0.015); hat.rotation.y = Math.PI / 4; hat.scale.z = 0.4; sh.add(hat); }
  g.add(sh);
  const bed = new THREE.Group(); bed.position.set(5.6, 0, -2.3);
  bed.add(mesh(new THREE.BoxGeometry(2.6, 0.5, 1.4), wood, 0, 0.25, 0));
  bed.add(mesh(new THREE.BoxGeometry(2.4, 0.25, 1.3), toon('#3f63a8'), 0, 0.62, 0.02));
  bed.add(mesh(new THREE.BoxGeometry(0.6, 0.22, 0.9), toon('#f4ecd6'), 0.85, 0.85, 0));
  bed.add(mesh(new THREE.BoxGeometry(0.12, 1.1, 1.4), wood, 1.3, 0.55, 0));
  g.add(bed);
  for (const x of [2.4, -3.0]) { const b = mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.95, 14), toon('#ffffff', tiled('madeira', 2, 1)), x, 0.48, -2.6); g.add(b); }
  const lamp = hangingLamp(true); lamp.position.set(0, 3.9, -1.6); g.add(lamp);
  return g;
}

// ------------------------------------------------------------------ Cidade Suspensa interiors

/** A paper kite pinned to a wall (diamond + cross sticks + tail); front face at z=0. */
export function wallKite(color: string, size = 0.9): THREE.Group {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(0, size * 0.6); s.lineTo(size * 0.42, 0); s.lineTo(0, -size * 0.75); s.lineTo(-size * 0.42, 0); s.lineTo(0, size * 0.6);
  g.add(inked(new THREE.Mesh(new THREE.ShapeGeometry(s), toon(color, undefined, { side: THREE.DoubleSide })), 0.025));
  const stick = toon('#8a5a34');
  g.add(mesh(new THREE.BoxGeometry(0.03, size * 1.35, 0.03), stick, 0, -size * 0.07, 0.02, 0));
  g.add(mesh(new THREE.BoxGeometry(size * 0.84, 0.03, 0.03), stick, 0, 0, 0.02, 0));
  for (let i = 0; i < 4; i++) { const b = mesh(new THREE.BoxGeometry(0.12, 0.06, 0.01), toon(i % 2 ? '#f0c33c' : '#e2483a'), (i % 2 ? 0.06 : -0.04), -size * 0.85 - i * 0.2, 0.01, 0); b.rotation.z = i % 2 ? 0.4 : -0.4; g.add(b); }
  return g;
}

/** Cork board with pinned notes. */
export function corkBoard(w: number, h: number): THREE.Group {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(w, h, 0.08), toon('#c79a62'), 0, 0, 0, 0.025));
  const cols = ['#f4ecd6', '#fff3c0', '#d6ecf7', '#f8d6d0'];
  for (let i = 0; i < 5; i++) {
    const n = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.26, h * 0.3), toon(cols[i % cols.length], undefined, { side: THREE.DoubleSide }));
    n.position.set(-w * 0.32 + (i % 3) * w * 0.32, i < 3 ? h * 0.2 : -h * 0.2, 0.05); n.rotation.z = ((i * 37) % 11 - 5) * 0.03; g.add(n);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), toon('#c23b2e')); pin.position.set(n.position.x, n.position.y + h * 0.12, 0.08); g.add(pin);
  }
  return g;
}

/** The Rabiola's kite workshop: kites on every wall, a workbench, paint jars and a notice board. */
function atelieRabiola(): THREE.Group {
  const g = houseShell('papel_parede', 'madeira', '#e3f0f6');
  const kites: [number, number, string][] = [[-7.0, 3.6, '#e2483a'], [-2.8, 3.9, '#f0c33c'], [1.8, 3.5, '#3f63a8'], [6.6, 3.8, '#6fb3a6'], [4.2, 4.2, '#c23b2e']];
  for (const [x, y, c] of kites) { const k = wallKite(c); k.position.set(x, y, -3.04); k.rotation.z = (x % 3) * 0.08; g.add(k); }
  const w = houseWindow(1.6, 1.4, '#cfe8f6', '#f0c33c'); w.position.set(0.2, 2.6, -3.05); g.add(w);
  const board = corkBoard(2.0, 1.3); board.position.set(-5.2, 2.2, -3.0); g.add(board);
  const bench = table(2.6, 1.0); bench.position.set(-1.6, 0, -2.4); g.add(bench);
  const half = wallKite('#f4ecd6', 0.8); half.position.set(-1.6, 1.0, -2.4); half.rotation.x = -Math.PI / 2; g.add(half);
  for (const [x, c] of [[-2.6, '#e2483a'], [-0.6, '#3f63a8']] as const) g.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 12), toon(c), x, 1.06, -2.2, 0.015));
  const jars = cupboard(1.4, 2.6, 'potes'); jars.position.set(-7.0, 0, -2.75); g.add(jars);
  for (const x of [5.4, 6.6]) { const sp = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 14), toon('#f0c33c'), x, 0.25, -2.6, 0.02); g.add(sp); }
  // compass rose painted on the floor around the plates
  const rose = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.35, 32), glow('#c9a043')); rose.rotation.x = -Math.PI / 2; rose.position.set(3.6, 0.02, 1.5); g.add(rose);
  const lamp = hangingLamp(true); lamp.position.set(-1.6, 3.9, -1.6); g.add(lamp);
  return g;
}

/** Prefeitura dos Ventos: pale stone hall, the great wind bell, portraits of past mayors and a pinned city map. */
function prefeituraFole(): THREE.Group {
  const g = houseShell('pedra_clara', 'madeira', '#eef1f4');
  const wood = toon('#ffffff', tiled('madeira', 1, 0.4));
  // bell on a wooden frame
  const bell = new THREE.Group(); bell.position.set(0, 0, -2.5);
  for (const sx of [-1, 1]) bell.add(mesh(new THREE.BoxGeometry(0.2, 3.6, 0.2), wood, sx * 1.1, 1.8, 0));
  bell.add(mesh(new THREE.BoxGeometry(2.6, 0.22, 0.26), wood, 0, 3.6, 0));
  const pts = [[0.05, 0], [0.4, 0.05], [0.55, 0.5], [0.62, 1.0], [0.9, 1.35], [0.95, 1.45]].reverse().map(([x, y]) => new THREE.Vector2(x, -y));
  const cup = mesh(new THREE.LatheGeometry(pts, 20), toon('#c9a043', undefined, { side: THREE.DoubleSide }), 0, 3.5, 0, 0.03); bell.add(cup);
  bell.add(mesh(new THREE.SphereGeometry(0.14, 10, 8), toon('#8a5a34'), 0, 2.15, 0, 0.015));
  g.add(bell);
  // portraits
  for (const [x, c] of [[-6.6, '#9c2a44'], [-5.4, '#3f63a8'], [-4.2, '#6f8f55']] as const) {
    const fr = mesh(new THREE.BoxGeometry(0.9, 1.1, 0.08), toon('#c9a043'), x, 2.8, -3.02, 0.02); g.add(fr);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), toon(c)); pic.position.set(x, 2.8, -2.97); g.add(pic);
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.2, 14), toon('#f4ecd6')); face.position.set(x, 2.9, -2.96); g.add(face);
  }
  // city map
  const map = corkBoard(2.4, 1.6); map.position.set(5.2, 2.6, -3.0); g.add(map);
  const desk = table(2.2, 1.0, '#3f63a8'); desk.position.set(5.2, 0, -2.3); g.add(desk);
  const c = chair(); c.position.set(5.2, 0, -1.6); c.rotation.y = Math.PI; g.add(c);
  for (const x of [-2.6, 2.6]) { const b = banner(0.8, 2.0, '#bcd3df'); b.position.set(x, 4.6, -3.0); g.add(b); }
  // bellows organ: a row of paper pipes over a small keyboard
  const organ = new THREE.Group(); organ.position.set(-2.6, 0, -2.7);
  organ.add(mesh(new THREE.BoxGeometry(1.6, 0.9, 0.6), wood, 0, 0.45, 0));
  organ.add(mesh(new THREE.BoxGeometry(1.4, 0.08, 0.3), toon('#f4ecd6'), 0, 0.94, 0.18, 0.012));
  for (let i = 0; i < 7; i++) { const h = 0.9 + Math.sin(i / 6 * Math.PI) * 0.9; organ.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, h, 10), toon('#c9a043'), -0.6 + i * 0.2, 0.9 + h / 2, -0.15, 0.015)); }
  g.add(organ);
  const lamp = hangingLamp(true); lamp.position.set(0, 4.2, -1.2); g.add(lamp);
  return g;
}

/** Bri's house: windsocks with labels, a hammock-bed and a round window full of sky. */
function casaBri(): THREE.Group {
  const g = houseShell('papel_parede', 'madeira', '#f6e2c8');
  for (const [x, y, c] of [[-6.2, 3.4, '#e2483a'], [-4.6, 3.8, '#f0c33c'], [-3.0, 3.3, '#3f63a8']] as const) {
    const sock = new THREE.Group(); sock.position.set(x, y, -2.7);
    sock.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.7, 6), toon('#8a5a34'), 0, 0, -0.2, 0).rotateX(Math.PI / 2));
    for (let i = 0; i < 3; i++) { const r = 0.28 - i * 0.07; const ring = mesh(new THREE.CylinderGeometry(r, r - 0.07, 0.35, 12, 1, true), toon(i % 2 ? '#f4ecd6' : c, undefined, { side: THREE.DoubleSide }), 0.2 + i * 0.35, -0.1 - i * 0.05, 0.1, 0.015); ring.rotation.z = Math.PI / 2 + 0.2; sock.add(ring); }
    g.add(sock);
  }
  const win = new THREE.Group(); win.position.set(0.6, 2.8, -3.05);
  win.add(new THREE.Mesh(new THREE.CircleGeometry(0.85, 28), glow('#cfe8f6')));
  const cloud = new THREE.Mesh(new THREE.CircleGeometry(0.3, 16), glow('#ffffff')); cloud.position.set(-0.2, -0.1, 0.01); cloud.scale.y = 0.55; win.add(cloud);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.12, 10, 28), toon('#8a5a34')); ring.position.z = 0.05; win.add(inked(ring, 0.02));
  g.add(win);
  const bed = new THREE.Group(); bed.position.set(5.4, 0, -2.3);
  const wood = toon('#ffffff', tiled('madeira', 1, 0.4));
  bed.add(mesh(new THREE.BoxGeometry(2.4, 0.5, 1.3), wood, 0, 0.25, 0));
  bed.add(mesh(new THREE.BoxGeometry(2.2, 0.25, 1.2), toon('#e2483a'), 0, 0.62, 0.02));
  bed.add(mesh(new THREE.BoxGeometry(0.55, 0.2, 0.8), toon('#f4ecd6'), -0.8, 0.84, 0));
  g.add(bed);
  const shelf = cupboard(1.2, 2.2, 'livros'); shelf.position.set(2.6, 0, -2.75); g.add(shelf);
  const lamp = hangingLamp(true); lamp.position.set(-1.0, 3.9, -1.6); g.add(lamp);
  return g;
}

// ------------------------------------------------------------------ Serra das Dobras

/** Rock ledge for climbing rooms: layered stone block with a grass cap (one per platform). */
export function rockBlock(w: number, h: number, d: number, x: number, y: number, z: number): THREE.Group {
  const g = new THREE.Group();
  g.add(stoneBox(w, h, d, x, y, z, 'rocha', 1.6));
  const cap = mesh(new THREE.BoxGeometry(w + 0.12, 0.14, d + 0.12), toon('#7fa86a'), x, y + h / 2 + 0.05, z, 0.025);
  g.add(cap);
  for (let i = 0; i < Math.floor(w / 0.9); i++) {
    const tuft = new THREE.Mesh(facet(new THREE.ConeGeometry(0.12, 0.3, 5)), toon('#5f8a40'));
    tuft.position.set(x - w / 2 + 0.4 + i * 0.9, y + h / 2 + 0.25, z + d / 2 - 0.05);
    g.add(inked(tuft, 0.015));
  }
  return bake(g);
}

function boulder(): THREE.Group {
  const g = new THREE.Group();
  const a = blob(0.9, 21, '#9a9080'); a.position.set(0, 0.6, 0); a.scale.set(1.3, 0.8, 1); g.add(a);
  const b = blob(0.55, 22, '#8a8070'); b.position.set(0.95, 0.35, 0.2); g.add(b);
  const moss = blob(0.35, 23, '#7fa86a'); moss.position.set(-0.4, 1.15, 0.2); moss.scale.y = 0.45; g.add(moss);
  return g;
}

/** The Mago Jabuti's observatory on the summit: round stone tower, copper dome with a slit and a brass telescope. */
function observatory(): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 3.4, 24), toon('#ffffff', tiled('pedra', 7, 1.6)));
  base.position.y = 1.7; g.add(inked(base));
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(2.62, 2.62, 0.3, 24), toon('#ffffff', tiled('pedra_clara', 6, 0.3)));
  ring.position.y = 3.5; g.add(inked(ring, 0.025));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon('#5f9e8f'));
  dome.position.y = 3.6; g.add(inked(dome));
  const slit = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.6, 0.3), toon('#1c2648'));
  slit.position.set(0, 4.6, 2.0); slit.rotation.x = -0.75; g.add(slit);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 2.6, 14), toon('#c9a043'));
  tube.position.set(0, 5.4, 1.4); tube.rotation.x = -0.9; g.add(inked(tube, 0.025));
  const door = new THREE.Mesh(archGeo(1.6, 2.3, 1.1, 2.0, 0.2), toon('#ffffff', tiled('pedra_clara', 0.5, 0.5)));
  door.position.set(0, 0, 2.55); g.add(inked(door, 0.02));
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.0), glow('#3a3a6a')); inside.position.set(0, 1.0, 2.4); g.add(inside);
  for (const [x, y] of [[-1.4, 2.2], [1.4, 2.2]]) { const w = archWindow(0.45, 0.8, '#fbe27a'); w.position.set(x, y, 2.45); w.rotation.y = x < 0 ? -0.5 : 0.5; g.add(w); }
  const vane = flag('#f0c33c'); vane.position.set(0.9, 5.7, -0.4); g.add(vane);
  return g;
}

/** A big faceted mountain for the Serra backdrops, with a snow cap. */
function mountain(): THREE.Group {
  const g = new THREE.Group();
  const m = new THREE.Mesh(facet(new THREE.ConeGeometry(6, 9, 7, 2)), toon('#8f8574')); m.position.y = 4.5; g.add(inked(m, 0.05));
  const snow = new THREE.Mesh(facet(new THREE.ConeGeometry(2.3, 3.4, 7)), toon('#f4f8fb')); snow.position.y = 7.3; g.add(inked(snow, 0.03));
  const m2 = new THREE.Mesh(facet(new THREE.ConeGeometry(4, 6, 6)), toon('#9a9080')); m2.position.set(5.5, 3, -1.5); g.add(inked(m2, 0.04));
  return g;
}

// ------------------------------------------------------------------ baking (few draw calls on phones)

const canonMats = new Map<string, THREE.Material>();
const baseTex = new Map<string, THREE.Texture>();
/** One shared material per look: texture repeat moves into the UVs, so pieces can be merged. */
function canonical(m: THREE.Material): THREE.Material {
  if (m === inkMat) return m;
  if (m instanceof THREE.MeshToonMaterial) {
    let map: THREE.Texture | null = null;
    if (m.map) {
      const src = m.map.source.uuid;
      map = baseTex.get(src) ?? null;
      if (!map) { map = m.map.clone(); map.repeat.set(1, 1); map.needsUpdate = true; baseTex.set(src, map); }
    }
    const key = `t|${m.color.getHexString()}|${m.emissive.getHexString()}|${m.side}|${map?.source.uuid ?? ''}`;
    let c = canonMats.get(key);
    if (!c) { c = new THREE.MeshToonMaterial({ color: m.color, emissive: m.emissive, side: m.side, map, gradientMap: toonRamp() }); canonMats.set(key, c); }
    return c;
  }
  if (m instanceof THREE.MeshBasicMaterial) {
    const key = `b|${m.color.getHexString()}|${m.side}|${m.transparent ? m.opacity : 1}`;
    let c = canonMats.get(key);
    if (!c) { c = new THREE.MeshBasicMaterial({ color: m.color, side: m.side, transparent: m.transparent, opacity: m.opacity }); canonMats.set(key, c); }
    return c;
  }
  return m;
}

function scaleUv(g: THREE.BufferGeometry, from: number, count: number, rx: number, ry: number): void {
  const uv = g.attributes.uv as THREE.BufferAttribute | undefined;
  if (!uv || (rx === 1 && ry === 1)) return;
  for (let i = from; i < from + count; i++) uv.setXY(i, uv.getX(i) * rx, uv.getY(i) * ry);
}

const isLive = (o: THREE.Object3D): boolean => o.name === 'flame' || o.name === 'fire' || o.name === 'flagcloth' || (o as THREE.Light).isLight === true;

/** Merges every static mesh of a model into one mesh per material; flames, flags and lights stay live. */
function bake(root: THREE.Group): THREE.Group {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert();
  const buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const live: THREE.Object3D[] = [];
  const visit = (o: THREE.Object3D): void => {
    for (const c of [...o.children]) {
      if (isLive(c)) { live.push(c); continue; }
      const m = c as THREE.Mesh;
      if (m.isMesh) {
        let g = m.geometry.clone();
        if (g.index) g = g.toNonIndexed();
        if (!g.attributes.normal) g.computeVertexNormals();
        if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        if (Array.isArray(m.material) && g.groups.length) {
          for (const gr of g.groups) { const mm = mats[gr.materialIndex ?? 0] as THREE.MeshToonMaterial; if (mm.map) scaleUv(g, gr.start, gr.count, mm.map.repeat.x, mm.map.repeat.y); }
        } else { const mm = mats[0] as THREE.MeshToonMaterial; if (mm.map) scaleUv(g, 0, g.attributes.position.count, mm.map.repeat.x, mm.map.repeat.y); }
        g.clearGroups();
        g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
        for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
        const target = canonical(mats[0]);
        (buckets.get(target) ?? buckets.set(target, []).get(target)!).push(g);
      }
      visit(c);
    }
  };
  visit(root);
  const keepers = live.map((o) => { const mat = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld); return { o, mat }; });
  root.clear();
  for (const [mat, list] of buckets) {
    const merged = mergeGeometries(list, false);
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, mat);
    mesh.castShadow = mat !== inkMat; mesh.receiveShadow = mat !== inkMat;
    root.add(mesh);
  }
  for (const { o, mat } of keepers) { mat.decompose(o.position, o.quaternion, o.scale); root.add(o); }
  return root;
}

const BUILDERS: Record<string, () => THREE.Group> = {
  arvore: () => tree('arvore'), arvore_b: () => tree('arvore_b'), pinheiro: pine, arvore_musgo: mossTree, palmeira: palm, pinheiro_gelo: snowPine,
  castelo_fachada: () => castleFront(), castelo_colina: castleHill, arco_castelo: castleArch, trono: throne,
  salao_castelo: hall, torre_castelo: towerRoom,
  casa_biscoita: houseBiscoita, casa_gaspar: houseGaspar, atelie_rabiola: atelieRabiola, prefeitura_fole: prefeituraFole, casa_bri: casaBri,
  pedregulho: boulder, observatorio: observatory, montanha: mountain,
};

Object.assign(BUILDERS, EXTRA_BUILDERS);

const baked = new Map<string, THREE.Group>();
export function hasModel(id: string): boolean { return id in BUILDERS; }
// every listed id has a builder (checked at load in dev)
if (import.meta.env?.DEV) for (const id of MODEL_IDS) if (!(id in BUILDERS)) console.error('modelo sem construtor', id);
export function buildModel(id: string): THREE.Group {
  const b = BUILDERS[id];
  if (!b) throw new Error(`modelo ausente: ${id}`);
  let tpl = baked.get(id);
  if (!tpl) { tpl = bake(b()); baked.set(id, tpl); }
  const g = tpl.clone(true); // geometry and materials are shared between instances
  g.name = id;
  g.userData.model = id;
  return g;
}

/** Room prop node: a 3D model when the prop (or its sprite) has one, otherwise the cut-paper sprite parts. */
export function propNode(p: PropDef, visiblePart: (name: string) => boolean = () => true): THREE.Group {
  const modelId = p.model ?? MODEL_FOR_SPRITE[p.sprite];
  let g: THREE.Group;
  if (modelId) g = buildModel(modelId);
  else {
    g = new THREE.Group();
    (p.parts ?? ['main']).forEach((name, i) => {
      const spr = paperSprite(p.sprite, name, { back: true });
      spr.name = name;
      spr.position.z = i * 0.006; // later parts sit a hair in front: coplanar layers never fight
      spr.visible = visiblePart(name);
      g.add(spr);
    });
  }
  const s = p.s ?? 1;
  g.scale.set(p.flip ? -s : s, s, s);
  g.position.set(p.x, p.y ?? 0, p.z);
  return g;
}

/** Flames and flags inside a model, collected once so the per-frame animation stays cheap. */
export function animatedParts(root: THREE.Object3D): THREE.Object3D[] {
  const out: THREE.Object3D[] = [];
  root.traverse((o) => { if (o.name === 'flame' || o.name === 'fire' || o.name === 'flagcloth') out.push(o); });
  return out;
}
export function animateParts(list: THREE.Object3D[], t: number): void {
  for (const o of list) {
    if (o.name === 'flame' || o.name === 'fire') o.scale.set(1 + Math.sin(t * 17 + o.id) * 0.08, 1 + Math.sin(t * 13 + o.id * 1.7) * 0.14, 1);
    else o.rotation.y = Math.sin(t * 3 + o.id) * 0.25;
  }
}
