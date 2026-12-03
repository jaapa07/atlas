/**
 * Ambient paper bits: each place has its own little cut-outs drifting through the air (leaves in the woods,
 * snow on the mountain, sand in the desert, dust indoors…). They tumble like paper (flat side, then edge)
 * and are one instanced mesh, so the whole effect is a single draw call even on phones.
 */
import * as THREE from 'three';

type Shape = 'leaf' | 'rect' | 'dot';
interface Preset {
  n: number; shape: Shape; size: [number, number]; colors: string[];
  vel: [number, number, number];   // base drift (x, y, z) per second
  flutter: number;                  // side-to-side sway amplitude
  spin: number;                     // tumbling speed
  opacity: number;
  glow?: boolean;                   // additive: sparks, spores, glitter
}

export const AMBIENT: Record<string, Preset> = {
  petalas: { n: 22, shape: 'leaf', size: [0.16, 0.11], colors: ['#f6c9d0', '#fff6e8', '#f3b5c0', '#ffe3a8'], vel: [0.35, -0.28, 0], flutter: 0.35, spin: 2.2, opacity: 0.95 },
  poeira: { n: 30, shape: 'dot', size: [0.045, 0.045], colors: ['#fff1cf', '#ffe2a6'], vel: [0.04, 0.06, 0], flutter: 0.08, spin: 0, opacity: 0.55, glow: true },
  folhas: { n: 30, shape: 'leaf', size: [0.22, 0.13], colors: ['#7fae4e', '#c9a13b', '#d9772e', '#a7c45a'], vel: [0.25, -0.45, 0], flutter: 0.45, spin: 2.6, opacity: 1 },
  esporos: { n: 30, shape: 'dot', size: [0.06, 0.06], colors: ['#d8f57a', '#fff3a0'], vel: [0.02, 0.18, 0], flutter: 0.15, spin: 0, opacity: 0.7, glow: true },
  areia: { n: 42, shape: 'rect', size: [0.08, 0.04], colors: ['#e7c78c', '#d6ad6a', '#f2dcaa'], vel: [1.5, -0.05, 0], flutter: 0.12, spin: 5, opacity: 0.85 },
  confete: { n: 28, shape: 'rect', size: [0.12, 0.07], colors: ['#e9573f', '#f6bb42', '#4fc1e9', '#a0d468', '#ffffff'], vel: [0.5, -0.2, 0], flutter: 0.4, spin: 4, opacity: 1 },
  brilho: { n: 28, shape: 'dot', size: [0.055, 0.055], colors: ['#ffd76a', '#fff3c4'], vel: [0, -0.22, 0], flutter: 0.18, spin: 0, opacity: 0.8, glow: true },
  espuma: { n: 20, shape: 'dot', size: [0.07, 0.07], colors: ['#ffffff', '#d7f0ff'], vel: [0.6, 0.05, 0], flutter: 0.2, spin: 0, opacity: 0.75 },
  bolhas: { n: 22, shape: 'dot', size: [0.08, 0.08], colors: ['#bfe6ff', '#e8f7ff'], vel: [0, 0.35, 0], flutter: 0.2, spin: 0, opacity: 0.55, glow: true },
  fuligem: { n: 26, shape: 'rect', size: [0.06, 0.06], colors: ['#ffb347', '#ff7f3f', '#5b5148'], vel: [0.2, 0.45, 0], flutter: 0.25, spin: 3, opacity: 0.85, glow: true },
  neve: { n: 60, shape: 'dot', size: [0.08, 0.08], colors: ['#ffffff', '#d6e4f5', '#bcd0e8'], vel: [0.15, -0.55, 0], flutter: 0.3, spin: 0, opacity: 0.95 },
  cristal: { n: 26, shape: 'rect', size: [0.065, 0.065], colors: ['#cfefff', '#ffffff', '#b9d9ff'], vel: [0, -0.15, 0], flutter: 0.2, spin: 3, opacity: 0.8, glow: true },
  papel: { n: 22, shape: 'rect', size: [0.14, 0.18], colors: ['#f4ead2', '#e9dcbc', '#fffaf0'], vel: [0.15, -0.3, 0], flutter: 0.35, spin: 1.6, opacity: 1 },
};

/** Which paper bits float in a room, from its ground texture. */
export function ambientFor(ground: string): string | null {
  const g = ground.split('/').pop() ?? '';
  if (/chao_(cais|praca|rua|largo)$/.test(g)) return 'petalas';
  if (/chao_(porao|camara|madeira|castelo|piramide)$/.test(g)) return 'poeira';
  if (/chao_(trilha|aldeia|lagoa)$/.test(g)) return 'folhas';
  if (/chao_raiz$/.test(g)) return 'esporos';
  if (/chao_(dunas|oasis)$/.test(g)) return 'areia';
  if (/chao_(cidade|ilhas)$/.test(g)) return 'confete';
  if (/chao_teatro$/.test(g)) return 'brilho';
  if (/chao_(porto|ilhas_tinta|tres)$/.test(g)) return 'espuma';
  if (/chao_gruta$/.test(g)) return 'bolhas';
  if (/chao_(estacao|tunel|vagao)$/.test(g)) return 'fuligem';
  if (/chao_neve$/.test(g)) return 'neve';
  if (/chao_salao$/.test(g)) return 'cristal';
  if (/chao_arquivo/.test(g)) return 'papel';
  return null;
}

function geometry(shape: Shape, w: number, h: number): THREE.BufferGeometry {
  if (shape === 'dot') return new THREE.CircleGeometry(w, 7);
  if (shape === 'rect') return new THREE.PlaneGeometry(w * 2, h * 2);
  // a leaf / petal: pointed oval
  const s = new THREE.Shape();
  s.moveTo(-w, 0); s.quadraticCurveTo(0, h * 1.6, w, 0); s.quadraticCurveTo(0, -h * 1.6, -w, 0);
  return new THREE.ShapeGeometry(s, 5);
}

export class Ambient {
  readonly mesh: THREE.InstancedMesh;
  private p: Preset;
  private pos: Float32Array; private ph: Float32Array;
  private box: { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number };
  private t = 0;
  private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private v = new THREE.Vector3(); private one = new THREE.Vector3(1, 1, 1);

  constructor(kind: string, xr: [number, number], light: boolean) {
    this.p = AMBIENT[kind];
    const n = Math.max(4, Math.round(this.p.n * (light ? 0.5 : 1)));
    this.box = { x0: xr[0] - 9, x1: xr[1] + 9, y0: 0, y1: 6, z0: -3.5, z1: 4.6 };
    const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: this.p.opacity, depthWrite: false, blending: this.p.glow ? THREE.AdditiveBlending : THREE.NormalBlending, fog: false });
    this.mesh = new THREE.InstancedMesh(geometry(this.p.shape, this.p.size[0], this.p.size[1]), mat, n);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 5;
    this.pos = new Float32Array(n * 3); this.ph = new Float32Array(n);
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      this.spawn(i, true);
      this.ph[i] = Math.random() * 100;
      this.mesh.setColorAt(i, c.set(this.p.colors[i % this.p.colors.length]));
    }
    this.update(0);
  }

  private spawn(i: number, anywhere: boolean): void {
    const b = this.box, [vx, vy] = this.p.vel;
    const r = (a: number, z: number): number => a + Math.random() * (z - a);
    let x = r(b.x0, b.x1), y = r(b.y0, b.y1);
    if (!anywhere) {
      // re-enter from the side the drift comes from
      if (Math.abs(vy) >= Math.abs(vx) * 0.5) y = vy < 0 ? b.y1 : b.y0;
      else x = vx > 0 ? b.x0 : b.x1;
    }
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = r(b.z0, b.z1);
  }

  update(dt: number): void {
    this.t += dt;
    const p = this.p, b = this.box, t = this.t, n = this.mesh.count;
    for (let i = 0; i < n; i++) {
      const ph = this.ph[i], k = 0.7 + ((ph * 7.13) % 0.6); // each bit drifts at its own pace
      let x = this.pos[i * 3], y = this.pos[i * 3 + 1], z = this.pos[i * 3 + 2];
      x += (p.vel[0] * k + Math.sin(t * 1.3 + ph) * p.flutter) * dt;
      y += (p.vel[1] * k + Math.cos(t * 1.9 + ph) * p.flutter * 0.35) * dt;
      z += (p.vel[2] + Math.sin(t * 0.7 + ph * 2) * p.flutter * 0.3) * dt;
      this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
      if (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1 || z < b.z0 - 0.5 || z > b.z1 + 0.5) { this.spawn(i, false); continue; }
      // paper tumbling: flat face, thin edge, flat again
      this.e.set(p.spin ? t * p.spin * 0.6 + ph : 0, p.spin ? Math.sin(t * p.spin * 0.4 + ph) * 1.2 : 0, p.spin ? t * p.spin * 0.25 + ph : 0);
      const tw = p.glow ? 0.75 + Math.sin(t * 5 + ph) * 0.25 : 1; // glints twinkle
      this.m.compose(this.v.set(x, y, z), this.q.setFromEuler(this.e), this.one.setScalar(tw));
      this.mesh.setMatrixAt(i, this.m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}

/**
 * Paper clouds: cut-out puffs (white card with an ink edge) pinned in front of the sky, drifting sideways
 * "on twos" like a toy-theater backdrop. Each cloud is a few discs over slightly larger ink discs, so the
 * outline only shows on the outside.
 */
export class PaperClouds {
  readonly group = new THREE.Group();
  private clouds: { g: THREE.Group; speed: number; bob: number }[] = [];
  private x0: number; private x1: number; private t = 0;

  constructor(xr: [number, number], y: number, z: number, n = 4, tint = '#fffaf0', scale = 1) {
    this.x0 = (xr[0] - 12) * scale; this.x1 = (xr[1] + 12) * scale;
    const paper = new THREE.MeshBasicMaterial({ color: tint, fog: false });
    const ink = new THREE.MeshBasicMaterial({ color: '#3b2b22', fog: false });
    const disc = new THREE.CircleGeometry(1, 20);
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group();
      const puffs = 3 + (i % 3);
      for (let k = 0; k < puffs; k++) {
        const r = 0.45 + ((k * 37 + i * 13) % 10) / 22, px = (k - (puffs - 1) / 2) * 0.62, py = k % 2 ? 0.18 : 0;
        const back = new THREE.Mesh(disc, ink); back.scale.setScalar(r + 0.06); back.position.set(px, py, 0);
        const front = new THREE.Mesh(disc, paper); front.scale.setScalar(r); front.position.set(px, py, 0.01);
        g.add(back, front);
      }
      // a flat underside, like a cloud cut with scissors
      const base = new THREE.Mesh(new THREE.PlaneGeometry(puffs * 0.62, 0.5), paper); base.position.set(0, -0.2, 0.012); g.add(base);
      const baseInk = new THREE.Mesh(new THREE.PlaneGeometry(puffs * 0.62 + 0.1, 0.06), ink); baseInk.position.set(0, -0.46, 0.005); g.add(baseInk);
      const s = (0.8 + (i % 3) * 0.2) * scale;
      g.scale.setScalar(s);
      g.position.set(this.x0 + ((i + 0.5) / n) * (this.x1 - this.x0) + (Math.random() - 0.5) * 3, y + ((i % 3) - 1) * 0.5 * scale, z + i * 0.02);
      g.renderOrder = -1;
      this.group.add(g);
      this.clouds.push({ g, speed: 0.12 + (i % 3) * 0.05, bob: Math.random() * 6 });
    }
  }

  update(dt: number): void {
    this.t += dt;
    const ts = Math.floor(this.t * 8) / 8; // gently stepped, like a paper prop pulled on a string
    for (const c of this.clouds) {
      c.g.position.x += c.speed * dt * (this.x1 - this.x0) / 50;
      if (c.g.position.x > this.x1) c.g.position.x = this.x0;
      c.g.rotation.z = Math.sin(ts * 0.8 + c.bob) * 0.03;
    }
  }

  dispose(): void {
    this.group.removeFromParent();
    this.group.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); } });
  }
}
