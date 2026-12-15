/** Cut-out puppets: paper parts on pivots, animated by authored keyframe clips (src/data/anims.ts). */
import { game } from '../core/state';
import { costume, wearing } from '../core/costume';
import * as THREE from 'three';
import { unlockArt } from '../core/gallery';
import { PPU, asset, paperSprite } from './paper';
import { RIGS, type RigDef } from '../data/rigs';
import { CLIPS, type Clip, type Key } from '../data/anims';
import { tw } from '../core/tween';
import { ModelBody, modelClipLoops } from './model3d';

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
  readonly lean = new THREE.Group();     // secondary motion: lean into movement, squash & stretch (pivot at the feet)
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
  private age = Math.random()*3.8;
  private dress():void {
    if(this.id==='tomo') for(const name of costume) this.showProp(name,wearing(name,game.state.stats.nivel));
  }
  private talking = false;
  private talkT = 0;
  expression = 'neutral';
  private mouth: THREE.Object3D | null = null;
  private props = new Map<string, THREE.Object3D>();
  private turning = false;
  // clip cross-fade: pose captured when the clip changes, eased into the new clip
  private blendT = 0;
  private from = new Map<THREE.Object3D, [number, number, number, number, number]>();
  // secondary motion springs
  private lastX: number | null = null; private leanA = 0;
  private sq = 0; private sqV = 0;
  private headT = Math.random() * 6;
  // 3D paper model rigs (rig.model): the body is a skinned model, clips map to its animations
  private model: ModelBody | null = null;
  private mLen = 0; private mLoop = true;

  constructor(readonly id: string) {
    const rig = RIGS[id];
    if (!rig) throw new Error(`rig ausente: ${id}`);
    this.rig = rig;
    unlockArt(rig.asset);
    const a = rig.model ? null : asset(rig.asset);
    const [ax, ay] = rig.anchor;
    this.root.add(this.lean);
    this.lean.add(this.turn);
    this.turn.add(this.body);
    this.root.name = id;
    if (rig.model) {
      this.model = new ModelBody(rig.model, rig.height);
      this.body.add(this.model.group);
      this.model.group.rotation.y = 0.95; // three-quarter view, facing right
      this.play(rig.idle ?? 'idle');
      return;
    }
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
    this.dress();
    void a;
    this.turn.scale.x = rig.flip ?? 1;
    this.setExpression('neutral');
    if (this.mouth) this.mouth.visible = false;
    this.play(rig.idle ?? 'idle');
  }

  get name(): string { return this.clipName; }

  play(name: string, opts: { speed?: number; restart?: boolean; onEnd?: () => void } = {}): void {
    if (this.model) {
      if (name === this.clipName && !opts.restart) { this.speed = opts.speed ?? this.speed; return; }
      const sq = Puppet.SQUASH[name];
      if (sq) this.squash(sq);
      this.clipName = name; this.t = 0; this.speed = opts.speed ?? 1; this.onEnd = opts.onEnd ?? null;
      this.mLoop = modelClipLoops(name);
      // while the files are still loading, one-shots last a typical clip length so battle timing holds
      this.mLen = this.model.play(name, this.speed) || 0.7 / this.speed;
      return;
    }
    const set = CLIPS[this.rig.clips];
    let clip = set?.[name];
    if (!clip) {
      // closest authored motion for this body type (a moth has no 'stomp', a giant no 'dive'…)
      const alt = (FALLBACK[name] ?? []).find((n) => set?.[n]);
      if (alt) { clip = set[alt]; }
      else { console.warn('clip ausente', this.rig.clips, name); return; }
    }
    if (name === this.clipName && !opts.restart) { this.speed = opts.speed ?? this.speed; return; }
    if (this.clip && name !== this.clipName) {
      this.from.clear();
      for (const g of [this.body, ...[...this.joints.values()].map((j) => j.group)]) this.from.set(g, [g.rotation.z, g.position.x, g.position.y, g.scale.x, g.scale.y]);
      this.blendT = Puppet.BLEND;
    }
    const sq = Puppet.SQUASH[name];
    if (sq) this.squash(sq);
    this.clip = clip;
    this.clipName = name;
    this.t = 0;
    this.speed = opts.speed ?? 1;
    this.onEnd = opts.onEnd ?? null;
  }

  static readonly BLEND = 0.12;
  /** Automatic cartoon secondary motion per clip: crouch before, stretch into, flatten on impact. */
  static readonly SQUASH: Record<string, number> = {
    windup: 0.16, stamp_windup: 0.16, summon: 0.12,
    charge: -0.16, dive: -0.18, pounce: -0.18, swing: -0.12, throw: -0.12, mash: -0.1, spin: -0.1, stamp_air: -0.14,
    hit: 0.12, stamp_hit: 0.2, hurt: 0.26, hurt_ground: 0.26, ko: 0.22, flip: -0.14,
  };

  /** Spring impulse: positive squashes (landing), negative stretches (take-off). */
  squash(amount: number): void { this.sqV += amount * 14; }

  /** Play a one-shot clip and resolve when it ends. */
  /** Plays a one-shot and resolves when it ends. Never hangs: a missing clip, or one that fell back to a looping
   *  motion (e.g. 'unflip' → 'idle'), resolves after one pass, with a hard cap for anything else. */
  once(name: string, speed = 1): Promise<void> {
    return new Promise((res) => {
      let done = false;
      const fin = (): void => { if (!done) { done = true; res(); } };
      this.play(name, { speed, restart: true, onEnd: fin });
      const len = this.model ? this.mLen : this.clip ? this.clip.len / Math.max(0.01, speed) : 0;
      const looping = this.model ? this.mLoop : !!this.clip?.loop;
      void tw.wait(looping || !len ? Math.min(len || 0.4, 1.2) : len + 1.5).then(fin);
    });
  }

  setExpression(e: string): void {
    if (this.model) { this.expression = e; this.model.setEyes(e); return; }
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
    if (this.model) {
      const g = this.model.group, from = g.rotation.y, to = 0.95 * d;
      if (instant) g.rotation.y = to; else void tw.run(0.14, (k) => { g.rotation.y = from + (to - from) * k; });
      return;
    }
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
    if (!j && this.model) {
      const b = this.model.group.getObjectByName(name === 'head' ? 'head' : 'chest');
      if (b) return b.getWorldPosition(out);
      return this.root.getWorldPosition(out).add(new THREE.Vector3(0, this.rig.height * 0.6, 0));
    }
    return (j ? j.group : this.root).getWorldPosition(out);
  }

  update(dt: number): void {
    if (this.model) {
      this.model.update(dt);
      this.t += dt;
      if (!this.mLoop && this.onEnd && this.t >= this.mLen) { const cb = this.onEnd; this.onEnd = null; cb(); }
    }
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
      if (this.blendT > 0) {
        this.blendT = Math.max(0, this.blendT - dt);
        const k = 1 - smooth(1 - this.blendT / Puppet.BLEND); // weight of the old pose
        for (const [g, [r, px, py, sx, sy]] of this.from) {
          g.rotation.z += (r - g.rotation.z) * k;
          g.position.x += (px - g.position.x) * k; g.position.y += (py - g.position.y) * k;
          g.scale.x += (sx - g.scale.x) * k; g.scale.y += (sy - g.scale.y) * k;
        }
      }
    }
    // secondary motion: lean (smoothed), squash spring, head nod while talking
    const x = this.root.position.x;
    const vx = this.lastX === null || dt <= 0 ? 0 : (x - this.lastX) / dt;
    this.lastX = x;
    const target = THREE.MathUtils.clamp(-vx * 0.012, -0.07, 0.07);
    this.leanA += (target - this.leanA) * Math.min(1, dt * 8);
    this.lean.rotation.z = this.leanA;
    this.sqV += (-170 * this.sq - 13 * this.sqV) * Math.min(dt, 0.05);
    this.sq = THREE.MathUtils.clamp(this.sq + this.sqV * Math.min(dt, 0.05), -0.25, 0.3);
    this.lean.scale.set(1 + this.sq * 0.55, 1 - this.sq, 1);
    this.age+=dt;
    this.dress();
    if(this.faces.has('blink')) {
      const tired=this.id==='tomo' && game.state.stats.vigor<=game.state.stats.vigorMax/4;
      const pose=({hurt:'hurt',ko:'sad',victory:'proud',ready:tired?'tired':'focus',
        stamp:'angry',pena_strike:'angry',jump:'shock',shake:'confused',sleep:'blink'} as Record<string,string>)[this.clipName];
      const mood=this.talking ? this.expression : pose ?? (this.age%3.8<.13?'blink':tired && this.expression==='neutral'?'tired':this.expression);
      for(const [key,obj] of this.faces) obj.visible=key===mood;
      const cape=this.props.get('prop_manto');
      if(cape) cape.rotation.z=Math.sin(this.age*4)*.045-Math.min(.28,Math.abs(vx)*.036);
    }
    if (this.talking) {
      this.headT += dt;
      const h = this.joints.get('head')?.group;
      if (h) h.rotation.z += Math.sin(this.headT * 8.5) * 0.045;
    }
    if (this.talking && this.mouth) {
      this.talkT += dt;
      if (this.talkT > 0.11) { this.talkT = 0; this.mouth.visible = !this.mouth.visible; }
    }
  }

  dispose(): void { this.root.removeFromParent(); }
}
