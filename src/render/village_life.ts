/**
 * Village life: the little paper creatures that make the Vila feel inhabited. Pigeons peck around the
 * square and burst into the air when Tomo walks up (or stamps nearby), then glide back later; butterflies
 * flutter around the flower pots; a flock of ink birds crosses the sky now and then; chimneys puff smoke.
 * Everything is built from flat card discs with an ink outline, like the paper clouds.
 */
import * as THREE from 'three';

type Area = { x0: number; x1: number; z0: number; z1: number };
export interface LifeDef {
  pigeons?: { n: number; area: Area; kind?: 'pombo' | 'gaivota' };
  butterflies?: [number, number][];    // flower spots (x, z) they hover around
  smoke?: [number, number, number][];   // chimney tops (x, y, z)
  birds?: boolean;                       // a flock crossing the sky now and then
}

export const LIFE: Record<string, LifeDef> = {
  praca: {
    pigeons: { n: 7, area: { x0: -9, x1: 9, z0: 0.6, z1: 4 } },
    butterflies: [[-10.6, -1.0], [10.8, -1.0], [-11.8, 4.3], [12, 4.4]],
    smoke: [[8.65, 4.42, -3.3]],
    birds: true,
  },
  cais: {
    pigeons: { n: 5, area: { x0: -9.5, x1: 10, z0: 0.2, z1: 4 }, kind: 'gaivota' },
    butterflies: [[-3.6, -0.6]],
    birds: true,
  },
  rua: {
    pigeons: { n: 4, area: { x0: -10, x1: 2, z0: 0.6, z1: 4 } },
    butterflies: [[5.2, -1.1], [-3.8, -1.0]],
    birds: true,
  },
  largo: {
    pigeons: { n: 5, area: { x0: -9, x1: 9, z0: 0.8, z1: 4 } },
    butterflies: [[-11.2, -1.2], [11.4, -1.2]],
    birds: true,
  },
  castelo_patio: {
    pigeons: { n: 4, area: { x0: -7, x1: 7, z0: 0.8, z1: 3.8 } },
    birds: true,
  },
};

const INK = '#3b2b22';
const DISC = new THREE.CircleGeometry(1, 18);
const TRI = (() => { const s = new THREE.Shape(); s.moveTo(0, 0.5); s.lineTo(1, 0); s.lineTo(0, -0.5); s.lineTo(0, 0.5); return new THREE.ShapeGeometry(s); })();
const PLANE = new THREE.PlaneGeometry(1, 1);

function mat(color: string): THREE.MeshBasicMaterial { return new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, fog: false }); }

/** A card shape with an ink rim: the ink copy sits just behind and a touch bigger. */
function card(parent: THREE.Object3D, geo: THREE.BufferGeometry, paper: THREE.Material, ink: THREE.Material, sx: number, sy: number, x: number, y: number, z = 0, rim = 0.022, rot = 0): THREE.Mesh {
  const back = new THREE.Mesh(geo, ink); back.scale.set(sx + rim, sy + rim, 1); back.position.set(x, y, z); back.rotation.z = rot;
  const front = new THREE.Mesh(geo, paper); front.scale.set(sx, sy, 1); front.position.set(x, y, z + 0.004); front.rotation.z = rot;
  parent.add(back, front);
  return front;
}

interface Bird {
  g: THREE.Group; body: THREE.Group; head: THREE.Group; wing: THREE.Group; shadow: THREE.Mesh;
  x: number; y: number; z: number; vx: number; vy: number; vz: number; dir: number;
  st: 'chao' | 'anda' | 'bica' | 'voa' | 'fora' | 'pousa';
  t: number; tx: number; tz: number; ph: number; delay: number;
  from: THREE.Vector3; land: number;
}
interface Fly { g: THREE.Group; l: THREE.Object3D; r: THREE.Object3D; ax: number; az: number; ph: number; lift: number }
interface Puff { m: THREE.Group; mats: THREE.MeshBasicMaterial[]; age: number; x: number; y: number; z: number; on: boolean }
interface SkyBird { g: THREE.Group; l: THREE.Object3D; r: THREE.Object3D; dx: number; dy: number; ph: number }

export class VillageLife {
  readonly group = new THREE.Group();
  private birds: Bird[] = [];
  private flies: Fly[] = [];
  private puffs: Puff[] = [];
  private chimneys: { x: number; y: number; z: number; t: number }[] = [];
  private flock: SkyBird[] = [];
  private flockX = 0; private flockT = 4; private flockDir = 1;
  private sky: { y: number; z: number; s: number } | null;
  private area: Area | null = null;
  private xr: [number, number];
  private t = 0;
  private ink = mat(INK);
  private mats: THREE.Material[] = [this.ink];

  constructor(def: LifeDef, xr: [number, number], sky: { y: number; z: number; s: number } | null, light: boolean) {
    this.xr = xr; this.sky = sky;
    if (def.pigeons) {
      this.area = def.pigeons.area;
      const n = light ? Math.ceil(def.pigeons.n / 2) : def.pigeons.n;
      for (let i = 0; i < n; i++) this.birds.push(this.makeBird(def.pigeons.kind ?? 'pombo', i));
    }
    const palettes = [['#ffd34d', '#f2a33a'], ['#fffaf0', '#e8d9b8'], ['#f39a4a', '#d9622b'], ['#f3a6c8', '#e070a4'], ['#9fd3f2', '#5aa7d8']];
    (def.butterflies ?? []).forEach(([x, z], i) => {
      const k = light ? 1 : 2;
      for (let j = 0; j < k; j++) this.flies.push(this.makeFly(x, z, palettes[(i * 2 + j) % palettes.length], i * 3.1 + j * 1.7));
    });
    for (const [x, y, z] of def.smoke ?? []) {
      this.chimneys.push({ x, y, z, t: Math.random() });
      for (let i = 0; i < 7; i++) this.puffs.push(this.makePuff());
    }
    if (def.birds && sky) {
      const n = light ? 3 : 5;
      for (let i = 0; i < n; i++) this.flock.push(this.makeSkyBird(i));
      this.flockT = 2 + Math.random() * 5;
    }
    this.update(0, []);
  }

  // ------------------------------------------------------------------ building

  private makeBird(kind: 'pombo' | 'gaivota', i: number): Bird {
    const pal = kind === 'gaivota'
      ? { body: '#fbf8f0', wing: '#b9c2c9', head: '#ffffff', neck: '#ffffff', beak: '#f2b33d' }
      : [{ body: '#a7adb8', wing: '#7d8594', head: '#8e96a3', neck: '#7fa89a', beak: '#e6a65a' },
        { body: '#c9b8a4', wing: '#9a8670', head: '#b3a08b', neck: '#8fae9b', beak: '#e6a65a' },
        { body: '#e9e4da', wing: '#b8b1a3', head: '#d8d2c6', neck: '#a5c2b1', beak: '#e6a65a' }][i % 3];
    const m = (c: string): THREE.MeshBasicMaterial => { const x = mat(c); this.mats.push(x); return x; };
    const ink = this.ink;
    const g = new THREE.Group();
    const body = new THREE.Group(); g.add(body);
    // legs
    for (const lx of [-0.03, 0.04]) { const leg = new THREE.Mesh(PLANE, m('#d0705a')); leg.scale.set(0.022, 0.09, 1); leg.position.set(lx, 0.045, -0.01); body.add(leg); }
    card(body, TRI, m(pal.wing), ink, 0.14, 0.12, -0.13, 0.17, 0, 0.03, Math.PI); // tail
    card(body, DISC, m(pal.body), ink, 0.17, 0.11, 0, 0.17);
    const head = new THREE.Group(); head.position.set(0.12, 0.22, 0.01); body.add(head);
    card(head, DISC, m(pal.neck), ink, 0.07, 0.07, -0.02, 0.0);
    card(head, DISC, m(pal.head), ink, 0.065, 0.065, 0.03, 0.06);
    card(head, TRI, m(pal.beak), ink, 0.06, 0.035, 0.085, 0.055, 0.01, 0.018);
    const eye = new THREE.Mesh(DISC, ink); eye.scale.setScalar(0.013); eye.position.set(0.05, 0.075, 0.02); head.add(eye);
    const wing = new THREE.Group(); wing.position.set(0.02, 0.2, 0.02); body.add(wing);
    card(wing, DISC, m(pal.wing), ink, 0.12, 0.06, -0.06, 0, 0, 0.02);
    const shadow = new THREE.Mesh(DISC, new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.16, depthWrite: false }));
    this.mats.push(shadow.material as THREE.Material);
    shadow.rotation.x = -Math.PI / 2; shadow.scale.set(0.16, 0.07, 1);
    this.group.add(g, shadow);
    const s = kind === 'gaivota' ? 1.6 : 1.3;
    g.scale.setScalar(s);
    const b: Bird = { g, body, head, wing, shadow, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, dir: Math.random() < 0.5 ? -1 : 1, st: 'chao', t: Math.random() * 2, tx: 0, tz: 0, ph: Math.random() * 10, delay: 0, from: new THREE.Vector3(), land: 0 };
    const p = this.spot(null);
    b.x = p[0]; b.z = p[1];
    return b;
  }

  private makeFly(ax: number, az: number, pal: string[], ph: number): Fly {
    const g = new THREE.Group();
    const wm = mat(pal[0]), wm2 = mat(pal[1]); this.mats.push(wm, wm2);
    const wingOf = (side: number): THREE.Object3D => {
      const w = new THREE.Group();
      card(w, DISC, wm, this.ink, 0.075, 0.06, side * 0.07, 0.03, 0, 0.016);
      card(w, DISC, wm2, this.ink, 0.05, 0.04, side * 0.055, -0.04, -0.002, 0.014);
      g.add(w);
      return w;
    };
    const l = wingOf(-1), r = wingOf(1);
    const bodyM = new THREE.Mesh(DISC, this.ink); bodyM.scale.set(0.015, 0.06, 1); bodyM.position.z = 0.01; g.add(bodyM);
    this.group.add(g);
    return { g, l, r, ax, az, ph, lift: 0 };
  }

  private makePuff(): Puff {
    const m = new THREE.Group();
    const back = new THREE.MeshBasicMaterial({ color: '#6b5b52', transparent: true, depthWrite: false, fog: false });
    const front = new THREE.MeshBasicMaterial({ color: '#f4f0e6', transparent: true, depthWrite: false, fog: false });
    const b = new THREE.Mesh(DISC, back); b.scale.setScalar(1.08);
    const f = new THREE.Mesh(DISC, front); f.position.z = 0.004;
    const f2 = new THREE.Mesh(DISC, front); f2.scale.setScalar(0.6); f2.position.set(0.55, 0.25, 0.006);
    const b2 = new THREE.Mesh(DISC, back); b2.scale.setScalar(0.66); b2.position.set(0.55, 0.25, 0.002);
    m.add(b, b2, f, f2);
    m.visible = false;
    this.mats.push(back, front);
    this.group.add(m);
    return { m, mats: [back, front], age: 0, x: 0, y: 0, z: 0, on: false };
  }

  private makeSkyBird(i: number): SkyBird {
    const g = new THREE.Group();
    const half = (side: number): THREE.Object3D => {
      const p = new THREE.Group();
      const seg = new THREE.Mesh(PLANE, this.ink); seg.scale.set(0.34, 0.045, 1); seg.position.x = side * 0.17;
      p.add(seg); g.add(p);
      return p;
    };
    const l = half(-1), r = half(1);
    g.visible = false;
    this.group.add(g);
    const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
    return { g, l, r, dx: -row * 1.1, dy: i === 0 ? 0 : side * row * 0.4, ph: i * 0.7 };
  }

  /** A free spot on the floor away from (px, pz). */
  private spot(avoid: [number, number] | null): [number, number] {
    const a = this.area!;
    for (let k = 0; k < 12; k++) {
      const x = a.x0 + Math.random() * (a.x1 - a.x0), z = a.z0 + Math.random() * (a.z1 - a.z0);
      if (!avoid || Math.hypot(x - avoid[0], z - avoid[1]) > 3.5) return [x, z];
    }
    return [a.x0, a.z1];
  }

  // ------------------------------------------------------------------ behaviour

  /** Something loud happened at (x, z): every bird close enough takes off. */
  scare(x: number, z: number, r: number): void {
    for (const b of this.birds) {
      if (b.st === 'voa' || b.st === 'fora' || b.st === 'pousa') continue;
      const d = Math.hypot(b.x - x, b.z - z);
      if (d < r) this.takeOff(b, x, d * 0.06 + Math.random() * 0.12);
    }
  }

  private takeOff(b: Bird, fromX: number, delay = 0): void {
    b.st = 'voa'; b.delay = delay;
    b.dir = b.x >= fromX ? 1 : -1;
    b.vx = b.dir * (2.2 + Math.random() * 1.6); b.vy = 2.4 + Math.random() * 1.2; b.vz = -0.8 - Math.random();
  }

  update(dt: number, threats: { x: number; z: number }[]): void {
    this.t += dt;
    const t = this.t;
    for (const b of this.birds) this.updateBird(b, dt, threats);
    for (const f of this.flies) {
      const near = threats.some((p) => Math.hypot(p.x - f.g.position.x, p.z - f.g.position.z) < 1.3);
      f.lift += ((near ? 1.2 : 0) - f.lift) * Math.min(1, dt * 2);
      const tt = t * 0.6 + f.ph;
      f.g.position.set(f.ax + Math.sin(tt * 1.3) * 0.9 + Math.sin(tt * 3.1) * 0.15, 0.85 + f.lift + Math.sin(tt * 2.2) * 0.3 + Math.sin(tt * 7) * 0.05, f.az + 0.6 + Math.cos(tt * 0.9) * 0.45);
      const flap = 0.25 + 0.75 * Math.abs(Math.cos(t * 13 + f.ph));
      f.l.scale.x = flap; f.r.scale.x = flap;
      f.g.rotation.z = Math.sin(tt * 1.3) * 0.25;
    }
    // chimney smoke: a puff every half second, rising, swelling and fading
    for (const c of this.chimneys) {
      c.t -= dt;
      if (c.t <= 0) {
        c.t = 0.55 + Math.random() * 0.3;
        const p = this.puffs.find((q) => !q.on);
        if (p) { p.on = true; p.age = 0; p.x = c.x + (Math.random() - 0.5) * 0.08; p.y = c.y; p.z = c.z; p.m.visible = true; }
      }
    }
    for (const p of this.puffs) {
      if (!p.on) continue;
      p.age += dt;
      const k = p.age / 3.4;
      if (k >= 1) { p.on = false; p.m.visible = false; continue; }
      p.m.position.set(p.x + k * 0.9 + Math.sin(p.age * 2 + p.x) * 0.06, p.y + k * 1.9, p.z);
      p.m.scale.setScalar(0.1 + k * 0.32);
      const o = k < 0.12 ? k / 0.12 : 1 - (k - 0.12) / 0.88;
      p.mats[0].opacity = o * 0.55; p.mats[1].opacity = o * 0.92;
    }
    this.updateFlock(dt);
  }

  private updateBird(b: Bird, dt: number, threats: { x: number; z: number }[]): void {
    b.ph += dt;
    let bob = 0, peck = 0, flap = 0, tilt = 0;
    switch (b.st) {
      case 'chao': case 'anda': case 'bica': {
        const th = threats.find((p) => Math.hypot(p.x - b.x, p.z - b.z) < 1.7);
        if (th) {
          this.takeOff(b, th.x);
          // the neighbours startle too
          for (const o of this.birds) if (o !== b && (o.st === 'chao' || o.st === 'anda' || o.st === 'bica') && Math.hypot(o.x - b.x, o.z - b.z) < 1.6) this.takeOff(o, th.x, 0.1 + Math.random() * 0.3);
          break;
        }
        b.t -= dt;
        if (b.st === 'anda') {
          const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz);
          if (d < 0.05 || b.t <= 0) { b.st = 'chao'; b.t = 0.4 + Math.random() * 1.2; }
          else { const v = Math.min(d, 0.55 * dt); b.x += (dx / d) * v; b.z += (dz / d) * v; b.dir = dx >= 0 ? 1 : -1; bob = Math.abs(Math.sin(b.ph * 14)) * 0.035; }
        } else if (b.st === 'bica') {
          peck = Math.max(0, Math.sin(b.ph * 11)) ** 2;
          if (b.t <= 0) { b.st = 'chao'; b.t = 0.3 + Math.random(); }
        } else if (b.t <= 0) {
          const r = Math.random();
          if (r < 0.45) { b.st = 'bica'; b.t = 0.8 + Math.random() * 1.6; }
          else if (r < 0.9) {
            const a = this.area!;
            b.st = 'anda'; b.t = 3;
            b.tx = Math.min(a.x1, Math.max(a.x0, b.x + (Math.random() - 0.5) * 2.2));
            b.tz = Math.min(a.z1, Math.max(a.z0, b.z + (Math.random() - 0.5) * 1.2));
          } else { b.dir = -b.dir; b.t = 0.5 + Math.random(); }
        }
        break;
      }
      case 'voa': {
        if (b.delay > 0) { b.delay -= dt; peck = 0; break; }
        b.vy += 0.8 * dt;
        b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
        flap = Math.sin(b.ph * 32); tilt = 0.35;
        if (b.y > 7 || b.x < this.xr[0] - 12 || b.x > this.xr[1] + 12) { b.st = 'fora'; b.t = 6 + Math.random() * 9; b.g.visible = false; b.shadow.visible = false; }
        break;
      }
      case 'fora': {
        b.t -= dt;
        if (b.t <= 0) {
          const p = threats[0] ? [threats[0].x, threats[0].z] as [number, number] : null;
          const [x, z] = this.spot(p);
          if (p && Math.hypot(x - p[0], z - p[1]) < 3.5) { b.t = 2; break; }
          b.tx = x; b.tz = z; b.dir = Math.random() < 0.5 ? -1 : 1;
          b.from.set(x - b.dir * 5, 5.5, z - 1.5);
          b.land = 0; b.st = 'pousa'; b.g.visible = true; b.shadow.visible = true;
        }
        break;
      }
      case 'pousa': {
        b.land = Math.min(1, b.land + dt / 1.8);
        const e = 1 - (1 - b.land) ** 2;
        b.x = b.from.x + (b.tx - b.from.x) * e; b.z = b.from.z + (b.tz - b.from.z) * e;
        b.y = b.from.y * (1 - b.land) ** 1.6;
        flap = Math.sin(b.ph * (b.land > 0.8 ? 30 : 14)); tilt = 0.18 * (1 - b.land);
        if (b.land >= 1) { b.st = 'chao'; b.y = 0; b.t = 0.6; }
        break;
      }
    }
    if (b.st === 'chao' || b.st === 'anda' || b.st === 'bica') b.y = 0;
    b.g.position.set(b.x, b.y + bob, b.z);
    b.g.scale.x = Math.abs(b.g.scale.y) * b.dir;
    b.body.rotation.z = tilt;
    b.head.rotation.z = -peck * 0.9;
    b.head.position.y = 0.22 - peck * 0.06;
    const flying = b.st === 'voa' || b.st === 'pousa';
    b.wing.rotation.z = flying ? flap * 0.9 + 0.3 : 0;
    b.wing.scale.y = flying ? 1.5 : 1;
    b.shadow.position.set(b.x, 0.02, b.z + 0.02);
    const sh = Math.max(0.3, 1 - b.y / 5);
    b.shadow.scale.set(0.16 * sh, 0.07 * sh, 1);
  }

  private updateFlock(dt: number): void {
    if (!this.flock.length || !this.sky) return;
    const sky = this.sky, x0 = (this.xr[0] - 14) * sky.s, x1 = (this.xr[1] + 14) * sky.s;
    if (this.flockT > 0) {
      this.flockT -= dt;
      if (this.flockT <= 0) { this.flockDir = Math.random() < 0.5 ? 1 : -1; this.flockX = this.flockDir > 0 ? x0 : x1; }
      else { for (const f of this.flock) f.g.visible = false; return; }
    }
    this.flockX += this.flockDir * 2.4 * sky.s * dt;
    for (const f of this.flock) {
      f.g.visible = true;
      f.g.position.set(this.flockX + f.dx * this.flockDir * sky.s, sky.y + f.dy * sky.s + Math.sin(this.t * 1.5 + f.ph) * 0.08 * sky.s, sky.z + 0.3);
      f.g.scale.setScalar(sky.s * 1.7);
      const a = 0.25 + Math.sin(this.t * 7 + f.ph) * 0.35;
      f.l.rotation.z = -a; f.r.rotation.z = a;
    }
    if ((this.flockDir > 0 && this.flockX > x1 + 3) || (this.flockDir < 0 && this.flockX < x0 - 3)) this.flockT = 9 + Math.random() * 12;
  }

  dispose(): void {
    this.group.removeFromParent();
    for (const m of this.mats) m.dispose();
  }
}
