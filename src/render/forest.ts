/**
 * Forest dressing: low-poly bushes, rocks and grass tufts (KayKit Forest Nature Pack, CC0 — public/kaykit)
 * scattered along the back and front edges of the open forest rooms. They get the same cel shading and ink
 * outline as the other 3D set pieces so they sit with the paper sprites; grass and bushes nod in the breeze.
 * Purely decorative: nothing here blocks the player, and a room still works if the files fail to load.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { toon, inked } from './models';
import type { RoomDef, Rect } from '../data/rooms';

type Kind = 'bush' | 'rock' | 'grass';
const MODELS: Record<Kind, string[]> = {
  bush: ['Bush_1_E', 'Bush_2_D', 'Bush_3_B', 'Bush_4_C'],
  rock: ['Rock_1_E', 'Rock_2_B', 'Rock_3_C'],
  grass: ['Grass_1_A', 'Grass_2_B'],
};

const cache = new Map<string, Promise<THREE.BufferGeometry | null>>();
let tex: THREE.Texture | null = null;
const loader = new GLTFLoader();

function geometry(name: string): Promise<THREE.BufferGeometry | null> {
  let p = cache.get(name);
  if (!p) {
    p = loader.loadAsync(`${import.meta.env.BASE_URL}kaykit/${name}_Color1.gltf`).then((g) => {
      let geo: THREE.BufferGeometry | null = null;
      g.scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!geo && m.isMesh) {
          geo = m.geometry;
          const map = (m.material as THREE.MeshStandardMaterial).map;
          if (map && !tex) { tex = map; tex.magFilter = THREE.NearestFilter; }
        }
      });
      return geo;
    }).catch(() => null);
    cache.set(name, p);
  }
  return p;
}

/** Small deterministic PRNG so every visit to a room shows the same dressing. */
function rng(seed: string): () => number {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}

interface Spot { kind: Kind; x: number; z: number; s: number; ry: number }

const inside = (r: Rect, x: number, z: number, pad: number): boolean => x > r.x0 - pad && x < r.x1 + pad && z > r.z0 - pad && z < r.z1 + pad;

/** Where the dressing goes: a back band behind the walkable floor and a sparse front band near the camera. */
function layout(room: RoomDef): Spot[] {
  const r = rng(room.id);
  const out: Spot[] = [];
  const zBack = Math.min(...room.walk.map((w) => w.z0));
  const zFront = Math.max(...room.walk.map((w) => w.z1));
  const free = (x: number, z: number, pad: number): boolean =>
    !room.walk.some((w) => inside(w, x, z, 0.35)) &&
    !room.exits.some((e) => inside(e, x, z, 0.9)) &&
    !room.props.some((p) => Math.abs(p.x - x) < pad && Math.abs(p.z - z) < 1.2) &&
    !out.some((o) => Math.hypot(o.x - x, o.z - z) < 0.9);
  const [c0, c1] = room.cam;
  // back band: bushes and rocks between the floor's edge and the tree line
  for (let x = c0 - 9; x < c1 + 9; x += 1.4 + r() * 1.2) {
    const z = Math.min(zBack, -1.1) - 0.6 - r() * 1.6;
    const kind: Kind = r() < 0.6 ? 'bush' : r() < 0.6 ? 'rock' : 'grass';
    if (free(x, z, kind === 'grass' ? 0.6 : 1.1)) out.push({ kind, x, z, s: kind === 'bush' ? 0.7 + r() * 0.35 : kind === 'rock' ? 0.6 + r() * 0.5 : 1 + r() * 0.5, ry: r() * Math.PI * 2 });
  }
  // front band: a few grass tufts and pebbles right by the camera, small so they never hide the action
  for (let x = c0 - 8; x < c1 + 8; x += 2.2 + r() * 2.5) {
    const z = zFront + 0.4 + r() * 0.6;
    const kind: Kind = r() < 0.75 ? 'grass' : 'rock';
    if (free(x, z, 0.7)) out.push({ kind, x, z, s: kind === 'grass' ? 0.9 + r() * 0.4 : 0.22 + r() * 0.12, ry: r() * Math.PI * 2 });
  }
  return out;
}

export class ForestDressing {
  readonly group = new THREE.Group();
  private sway: { node: THREE.Object3D; x: number; amp: number }[] = [];

  constructor(room: RoomDef, light: boolean) {
    this.group.name = 'kaykit';
    const r = rng(`${room.id}:m`);
    let spots = layout(room);
    if (light) spots = spots.filter((_, i) => i % 2 === 0);
    for (const s of spots) {
      const list = MODELS[s.kind];
      const name = list[Math.floor(r() * list.length)];
      void geometry(name).then((geo) => {
        if (!geo) return;
        const mat = matFor(s.kind);
        const m = inked(new THREE.Mesh(geo, mat), s.kind === 'grass' ? 0.02 : 0.045);
        m.position.set(s.x, 0, s.z);
        m.rotation.y = s.ry;
        m.scale.setScalar(s.s);
        this.group.add(m);
        if (s.kind !== 'rock') this.sway.push({ node: m, x: s.x, amp: s.kind === 'grass' ? 0.09 : 0.025 });
      });
    }
  }

  /** Same stepped, gusty breeze as the paper trees. */
  update(ts: number): void {
    for (const b of this.sway) {
      const gust = Math.max(0, Math.sin(ts * 0.45 - b.x * 0.18)) ** 3;
      b.node.rotation.z = (Math.sin(ts * 1.9 + b.x * 0.9) * 0.4 + gust) * b.amp;
    }
  }

  dispose(): void { this.group.removeFromParent(); this.sway = []; }
}

const mats = new Map<Kind, THREE.Material>();
function matFor(kind: Kind): THREE.Material {
  let m = mats.get(kind);
  if (!m) {
    // the pack colours everything through one small palette texture; a slight warm tint ties it to the paper
    m = toon(kind === 'rock' ? '#efe4d6' : kind === 'bush' ? '#d8dcae' : '#e6e6bc', tex ?? undefined);
    mats.set(kind, m);
  }
  return m;
}

/** Open forest rooms (not the root caves) get the dressing. */
export const wantsForest = (room: RoomDef): boolean => room.stage === 'bosque' && !room.dark;
