/**
 * 3D "paper" characters: rigged low-poly models (KayKit Skeletons, CC0 — public/kaykit/esqueletos) dressed to sit
 * in the cut-paper world. Every surface is cel-shaded with faceted normals (folded-card look), carries an ink
 * outline that follows the skinning, and the animation runs "on twos" (stepped poses) like stop-motion paper.
 * Models load lazily; a Puppet with a model rig shows nothing until its files arrive (usually well before battle).
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { toon } from './models';

export interface ModelSpec {
  file: string;                       // public/kaykit/esqueletos/<file>.glb
  tint?: string;                      // multiplies the palette texture (paper colouring)
  weapons?: { file: string; bone: string }[];
  hide?: string[];                    // mesh names to leave out
}

const BASE = (): string => `${import.meta.env.BASE_URL}kaykit/esqueletos/`;
const loader = new GLTFLoader();
const files = new Map<string, Promise<THREE.Group | null>>();
let clips: Promise<THREE.AnimationClip[]> | null = null;

function file(name: string): Promise<THREE.Group | null> {
  let p = files.get(name);
  if (!p) { p = loader.loadAsync(`${BASE()}${name}.glb`).then((g) => g.scene).catch(() => null); files.set(name, p); }
  return p;
}
function animations(): Promise<THREE.AnimationClip[]> {
  clips ??= Promise.all(['anim_general', 'anim_movementbasic'].map((n) => loader.loadAsync(`${BASE()}${n}.glb`).then((g) => g.animations).catch(() => [])))
    .then((l) => l.flat());
  return clips;
}

/** Start fetching everything a model needs (call when a room or battle will show it). */
export function preloadModel(spec: ModelSpec): void {
  void file(spec.file); void animations();
  for (const w of spec.weapons ?? []) void file(w.file);
}

// ------------------------------------------------------------------ paper materials

const INK = new THREE.Color('#2a2230');
/** Ink outline that works on skinned meshes: the hull is pushed out along the normal before skinning. */
function inkMaterial(width: number): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = vec3(position) + normalize(normal) * ${width.toFixed(4)};`);
  };
  m.customProgramCacheKey = () => `ink-${width}`;
  return m;
}
const mats = new Map<string, THREE.Material>();
function paperMat(src: THREE.Material, tint: string): THREE.Material {
  const old = src as THREE.MeshStandardMaterial;
  const key = `${old.name}:${tint}`;
  let m = mats.get(key);
  if (!m) {
    if (old.name === 'Glow') m = new THREE.MeshBasicMaterial({ color: old.emissive?.getHex() ? old.emissive : new THREE.Color('#8fe3ff'), map: old.map });
    else m = toon(tint, old.map ?? undefined, { emissive: '#1c1914' });
    mats.set(key, m);
  }
  return m;
}
/** Folded-card shading: one normal per triangle (keeps skin attributes). */
function faceted(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const n = g.index ? g.toNonIndexed() : g.clone();
  n.computeVertexNormals();
  return n;
}

function paperize(root: THREE.Object3D, spec: ModelSpec, ink: number): void {
  const meshes: THREE.Mesh[] = [];
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh); });
  for (const m of meshes) {
    if (spec.hide?.includes(m.name)) { m.visible = false; continue; }
    const smoothGeo = m.geometry;
    m.geometry = faceted(smoothGeo);
    m.material = paperMat(m.material as THREE.Material, spec.tint ?? '#fff6e6');
    m.castShadow = true; m.receiveShadow = false;
    m.frustumCulled = false;
    if ((m.material as THREE.Material).type === 'MeshBasicMaterial') continue; // glowing eyes: no outline
    const sk = m as THREE.SkinnedMesh;
    let o: THREE.Mesh;
    if (sk.isSkinnedMesh) {
      const so = new THREE.SkinnedMesh(smoothGeo, inkMaterial(ink));
      so.bind(sk.skeleton, sk.bindMatrix);
      o = so;
    } else o = new THREE.Mesh(smoothGeo, inkMaterial(ink));
    o.frustumCulled = false;
    o.position.copy(m.position); o.quaternion.copy(m.quaternion); o.scale.copy(m.scale);
    m.parent!.add(o);
  }
}

// ------------------------------------------------------------------ clip mapping

/** Puppet clip names → model animations (first one the rig has wins). Loop flag per puppet clip. */
const MAP: Record<string, [string[], boolean]> = {
  idle: [['Idle_A'], true], ready: [['Idle_B', 'Idle_A'], true], talk: [['Idle_B'], true],
  walk: [['Walking_A'], true], run: [['Running_A'], true], charge: [['Running_A'], true], rage: [['Running_A'], true],
  windup: [['Jump_Start'], false], stamp_windup: [['Jump_Start'], false],
  pounce: [['Throw'], false], dive: [['Throw'], false], swing: [['Throw'], false], hit: [['Throw'], false], splash: [['Use_Item'], false],
  throw: [['Throw'], false], spin: [['Throw'], false], mash: [['Throw'], false], stamp_hit: [['Throw'], false],
  summon: [['Use_Item', 'Interact'], false], victory: [['Interact'], false],
  hurt: [['Hit_A'], false], hurt_ground: [['Hit_A'], false], surprise: [['Hit_A'], false],
  flip: [['Death_B'], false], flipped: [['Death_B_Pose'], true], grounded: [['Death_B_Pose'], true], unflip: [['Spawn_Ground'], false],
  ko: [['Death_A'], false], land: [['Jump_Land'], false], appear: [['Spawn_Ground'], false],
};
export const modelClipLoops = (name: string): boolean => MAP[name]?.[1] ?? true;

const STEP = 1 / 15; // poses per second: stop-motion paper

export class ModelBody {
  readonly group = new THREE.Group();
  private mixer: THREE.AnimationMixer | null = null;
  private actions = new Map<string, THREE.AnimationAction>();
  private current: THREE.AnimationAction | null = null;
  private pending: string | null = 'idle';
  private acc = 0;
  private eyes: THREE.MeshBasicMaterial[] = [];
  private eyeBase = new THREE.Color();
  ready = false;

  constructor(spec: ModelSpec, height: number) {
    preloadModel(spec);
    void Promise.all([file(spec.file), animations(), Promise.all((spec.weapons ?? []).map((w) => file(w.file)))]).then(([scene, anims, weapons]) => {
      if (!scene) return;
      const m = cloneSkinned(scene);
      (spec.weapons ?? []).forEach((w, i) => { const src = weapons[i]; const bone = m.getObjectByName(w.bone); if (src && bone) bone.add(src.clone()); });
      m.updateMatrixWorld(true);
      // normalise height to the rig's, feet on the ground
      const box = new THREE.Box3().setFromObject(m);
      const k = height / Math.max(0.01, box.max.y - box.min.y);
      paperize(m, spec, 0.028 / k);
      m.scale.setScalar(k);
      m.position.y = -box.min.y * k;
      m.traverse((o) => {
        const mm = (o as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
        if (mm && mm.type === 'MeshBasicMaterial' && mm.side !== THREE.BackSide && !this.eyes.includes(mm)) {
          // each puppet gets its own eye material so expressions do not leak between skeletons
          const own = mm.clone(); (o as THREE.Mesh).material = own; this.eyes.push(own); this.eyeBase.copy(own.color);
        }
      });
      this.group.add(m);
      this.mixer = new THREE.AnimationMixer(m);
      for (const c of anims) this.actions.set(c.name, this.mixer.clipAction(c));
      this.ready = true;
      if (this.pending) this.play(this.pending);
    });
  }

  /** Starts the mapped animation and returns its length in seconds (0 while loading). */
  play(name: string, speed = 1): number {
    const [cands, loop] = MAP[name] ?? [['Idle_A'], true];
    if (!this.mixer) { this.pending = name; return 0; }
    this.pending = null;
    const a = cands.map((c) => this.actions.get(c)).find(Boolean) ?? this.actions.get('Idle_A');
    if (!a) return 0;
    a.reset();
    a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    a.clampWhenFinished = !loop;
    a.timeScale = speed;
    if (this.current && this.current !== a) a.crossFadeFrom(this.current, 0.1, false);
    a.play();
    this.current = a;
    return a.getClip().duration / Math.max(0.01, speed);
  }

  setEyes(mood: string): void {
    for (const e of this.eyes) e.color.copy(mood === 'hurt' || mood === 'angry' ? new THREE.Color('#ff6a4d') : this.eyeBase);
  }

  update(dt: number): void {
    if (!this.mixer) return;
    this.acc += dt;
    if (this.acc >= STEP) { this.mixer.update(this.acc); this.acc = 0; }
  }
}

// ------------------------------------------------------------------ catalogue portraits

const portraits = new Map<string, Promise<string>>();
/** Renders the model once, transparent, into a data URL for the HTML catalogue. */
export function modelPortrait(spec: ModelSpec, height: number): Promise<string> {
  const key = spec.file;
  let p = portraits.get(key);
  if (!p) {
    p = new Promise<string>((res) => {
      const body = new ModelBody(spec, height);
      const tick = (): void => {
        if (!body.ready) { setTimeout(tick, 120); return; }
        body.play('idle'); body.update(0.5);
        const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
        r.setSize(256, 320, false);
        const scene = new THREE.Scene();
        scene.add(new THREE.HemisphereLight('#fff6e6', '#7a6a5a', 1.6));
        const sun = new THREE.DirectionalLight('#ffffff', 1.8); sun.position.set(2, 4, 5); scene.add(sun);
        body.group.rotation.y = 0.55;
        scene.add(body.group);
        const cam = new THREE.PerspectiveCamera(30, 256 / 320, 0.1, 50);
        cam.position.set(0, height * 0.55, height * 3.1); cam.lookAt(0, height * 0.5, 0);
        r.render(scene, cam);
        const url = r.domElement.toDataURL('image/png');
        r.dispose(); r.forceContextLoss();
        res(url);
      };
      tick();
    });
    portraits.set(key, p);
  }
  return p;
}
