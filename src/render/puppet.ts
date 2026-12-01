/** Cut-out puppets: paper parts on pivots, animated by authored keyframe clips (src/data/anims.ts). */
import * as THREE from 'three';
import { unlockArt } from '../core/gallery';
import { PPU, asset, paperSprite } from './paper';
import { RIGS, type RigDef } from '../data/rigs';
import { CLIPS, type Clip, type Key } from '../data/anims';
import { tw } from '../core/tween';

interface Joint { name: string; group: THREE.Group; base: THREE.Vector2 }

const smooth = (k: number): number => k * k * (3 - 2 * k);

function sample(track: Key[], t: number): [number, number, number, number, number] {
  const def = (k: Key): [number, number, number, number, number] => [k[1] ?? 0, k[2] ?? 0, k[3] ?? 0, k[4] ?? 1, k[5] ?? 1];
  if (t <= track[0][0]) return def(track[0]);
  for (let i = 0; i < track.length - 1; i++) {
    const a = track[i], b = track[i + 1];
    if (t >= a[0] && t <= b[0]) {
      const k = smooth((t - a[0]) / Math.max(1e-6, b[0] - a[0]));
      const va = def(a), vb = def(b);
      return va.map((v, j) => v + (vb[j] - v) * k) as [number, number, number, number, number];
    }
  }
  return def(track[track.length - 1]);
}

/** When a body type has no clip of that name, the closest one it does have. */
const FALLBACK: Record<string, string[]> = {
  dive: ['pounce', 'swing', 'windup'], pounce: ['dive', 'swing', 'windup'], swing: ['pounce', 'dive', 'windup'], stomp: ['swing', 'pounce', 'windup'],
  summon: ['rage', 'swing', 'windup'], rage: ['swing', 'windup'], charge: ['windup'], walk: ['idle'], run: ['walk', 'idle'], talk: ['idle'],
  grounded: ['hurt'], hurt_ground: ['hurt'], flip: ['hurt'], flipped: ['hurt'], unflip: ['idle'], ready: ['idle'], victory: ['idle'], surprise: ['hurt', 'idle'],
};

export class Puppet {
  readonly root = new THREE.Group();     // world placement
  readonly turn = new THREE.Group();     // flip-turn
  readonly body = new THREE.Group();     // clip root transform
  readonly rig: RigDef;
  private joints = new Map<string, Joint>();
  private faces = new Map<string, THREE.Object3D>();
  private clip: Clip | null = null;
  private clipName = '';
  private t = 0;
  private speed = 1;
  private onEnd: (() => void) | null = null;
  facing = 1;
  private talking = false;
  private talkT = 0;
  expression = 'neutral';
  private mouth: THREE.Object3D | null = null;
  private props = new Map<string, THREE.Object3D>();
  private turning = false;

  constructor(readonly id: string) {
    const rig = RIGS[id];
    if (!rig) throw new Error(`rig ausente: ${id}`);
    this.rig = rig;
    unlockArt(rig.asset);
    const a = asset(rig.asset);
    const [ax, ay] = rig.anchor;
    this.root.add(this.turn);
    this.turn.add(this.body);
    this.root.name = id;
    // build joints in declaration order (parents first)
    for (const p of rig.parts) {
      const g = new THREE.Group();
      g.name = p.name;
      const parent = p.parent ? this.joints.get(p.parent) : null;
      const [px, py] = p.pivot;
      const pv = parent ? parent.base : new THREE.Vector2(ax, ay);
      g.position.set((px - pv.x) / PPU, -(py - pv.y) / PPU, 0);
      (parent ? parent.group : this.body).add(g);
      const spr = paperSprite(rig.asset, p.name, { anchor: [px, py], back: p.back ?? true, shadow: p.shadow ?? true });
      // depth layering independent of hierarchy (all groups sit at z=0)
      spr.position.z = p.z * 0.006;
      g.add(spr);
      this.joints.set(p.name, { name: p.name, group: g, base: new THREE.Vector2(px, py) });
      if (p.name.startsWith('face_')) this.faces.set(p.name.slice(5), g);
      if (p.name === 'mouth_talk') this.mouth = g;
      if (p.name.startsWith('prop_') || p.hidden) { this.props.set(p.name, g); g.visible = false; }
    }
    void a;
    this.turn.scale.x = rig.flip ?? 1;
    this.setExpression('neutral');
    if (this.mouth) this.mouth.visible = false;
    this.play(rig.idle ?? 'idle');
  }

  get name(): string { return this.clipName; }

  play(name: string, opts: { speed?: number; restart?: boolean; onEnd?: () => void } = {}): void {
    const set = CLIPS[this.rig.clips];
    let clip = set?.[name];
    if (!clip) {
      // closest authored motion for this body type (a moth has no 'stomp', a giant no 'dive'…)
      const alt = (FALLBACK[name] ?? []).find((n) => set?.[n]);
      if (alt) { clip = set[alt]; }
      else { console.warn('clip ausente', this.rig.clips, name); return; }
    }
    if (name === this.clipName && !opts.restart) { this.speed = opts.speed ?? this.speed; return; }
    this.clip = clip;
    this.clipName = name;
    this.t = 0;
    this.speed = opts.speed ?? 1;
    this.onEnd = opts.onEnd ?? null;
  }

  /** Play a one-shot clip and resolve when it ends. */
  once(name: string, speed = 1): Promise<void> {
    return new Promise((res) => this.play(name, { speed, restart: true, onEnd: res }));
  }

  setExpression(e: string): void {
    if (!this.faces.has(e)) e = this.faces.has('neutral') ? 'neutral' : [...this.faces.keys()][0];
    this.expression = e;
    for (const [k, f] of this.faces) f.visible = k === e;
  }

  showProp(name: string, v: boolean): void { const p = this.props.get(name); if (p) p.visible = v; }

  talk(on: boolean): void { this.talking = on; if (!on && this.mouth) this.mouth.visible = false; }

  /** Flip to face a direction with the paper-turn (edge shows mid-way). */
  face(dir: number, instant = false): void {
    const d = dir < 0 ? -1 : 1;
    if (d === this.facing || this.turning) return;
    this.facing = d;
    if (instant) { this.turn.scale.x = d * (this.rig.flip ?? 1); return; }
    this.turning = true;
    const target = d * (this.rig.flip ?? 1);
    void tw.run(0.06, (k) => { this.turn.rotation.y = (Math.PI / 2) * k; }).then(() => {
      this.turn.scale.x = target;
      return tw.run(0.06, (k) => { this.turn.rotation.y = (Math.PI / 2) * (1 - k); });
    }).then(() => { this.turning = false; });
  }

  joint(name: string): THREE.Group | undefined { return this.joints.get(name)?.group; }

  /** World-space position of a joint (for effects / UI anchors). */
  jointWorld(name: string, out = new THREE.Vector3()): THREE.Vector3 {
    const j = this.joints.get(name);
    return (j ? j.group : this.root).getWorldPosition(out);
  }

  update(dt: number): void {
    if (this.clip) {
      this.t += dt * this.speed;
      if (this.t >= this.clip.len) {
        if (this.clip.loop) this.t %= this.clip.len;
        else {
          this.t = this.clip.len;
          const cb = this.onEnd; this.onEnd = null;
          if (cb) cb();
        }
      }
      const t = this.t;
      for (const [name, j] of this.joints) {
        const tr = this.clip.tracks[name];
        const g = j.group;
        const rest = g.userData.rest ?? (g.userData.rest = g.position.clone());
        if (!tr) { g.rotation.z = 0; g.position.copy(rest); g.scale.set(1, 1, 1); continue; }
        const [r, dx, dy, sx, sy] = sample(tr, t);
        g.rotation.z = THREE.MathUtils.degToRad(r);
        g.position.set(rest.x + dx / PPU, rest.y - dy / PPU, rest.z);
        g.scale.set(sx, sy, 1);
      }
      const root = this.clip.tracks.root;
      if (root) {
        const [r, dx, dy, sx, sy] = sample(root, t);
        this.body.rotation.z = THREE.MathUtils.degToRad(r);
        this.body.position.set(dx / PPU, -dy / PPU, 0);
        this.body.scale.set(sx, sy, 1);
      } else { this.body.rotation.z = 0; this.body.position.set(0, 0, 0); this.body.scale.set(1, 1, 1); }
    }
    if (this.talking && this.mouth) {
      this.talkT += dt;
      if (this.talkT > 0.11) { this.talkT = 0; this.mouth.visible = !this.mouth.visible; }
    }
  }

  dispose(): void { this.root.removeFromParent(); }
}
