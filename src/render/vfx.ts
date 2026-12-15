/** Spawns authored effect sprites as camera-facing paper particles. */
import { game,effectiveQuality } from '../core/state';
import * as THREE from 'three';
import { VFX } from '../data/vfx';
import { PPU, part } from './paper';
import { sfx } from '../core/audio';

interface P { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; vel: THREE.Vector3; life: number; t: number; size: number; sizeEnd: number; spin: number; gravity: number; rise: number; pop: boolean; fadeAt: number; aspect: number }

const geoCache = new THREE.PlaneGeometry(1, 1);

export class Vfx {
  private ps: P[] = [];
  constructor(private scene: THREE.Scene, private camera: THREE.Camera) {}

  setScene(scene: THREE.Scene, camera: THREE.Camera): void { this.clear(); this.scene = scene; this.camera = camera; }

  spawn(id: string, at: THREE.Vector3, opts: { scale?: number; dir?: number } = {}): void {
    const d = VFX[id];
    if (!d) { console.warn('vfx ausente', id); return; }
    if (d.sound) sfx(d.sound);
    const k = opts.scale ?? 1;
    const lite=effectiveQuality(game.options.quality)==='leve';
    const count=d.count===1?1:Math.min((lite?60:180)-this.ps.length,Math.ceil(d.count*(lite?.5:1)));
    for (let i = 0; i < count; i++) {
      const [assetId, partName] = d.sprites[i % d.sprites.length].split(':');
      const pt = part(assetId, partName);
      const mat = new THREE.MeshBasicMaterial({ map: pt.tex, transparent: true, depthWrite: false, alphaTest: 0.02 });
      const mesh = new THREE.Mesh(geoCache, mat);
      mesh.renderOrder = 10;
      const aspect = pt.w / pt.h;
      const dir = (opts.dir ?? d.dir ?? Math.PI / 2) + (Math.random() - 0.5) * (d.spread ?? 0);
      const sp = d.speed ? d.speed[0] + Math.random() * (d.speed[1] - d.speed[0]) : 0;
      mesh.position.copy(at);
      if (d.count > 1 && !d.speed) mesh.position.x += (Math.random() - 0.5) * 0.3;
      this.scene.add(mesh);
      this.ps.push({
        mesh, mat, vel: new THREE.Vector3(Math.cos(dir) * sp, Math.sin(dir) * sp, (Math.random() - 0.5) * sp * 0.4),
        life: d.life * (0.85 + Math.random() * 0.3), t: 0, size: d.size * k, sizeEnd: d.sizeEnd ?? 1,
        spin: (Math.random() - 0.5) * 2 * (d.spin ?? 0), gravity: d.gravity ?? 0, rise: d.rise ?? 0,
        pop: !!d.pop, fadeAt: d.fadeAt ?? 0.7, aspect,
      });
      void PPU;
    }
  }

  update(dt: number): void {
    const q = this.camera.quaternion;
    this.ps = this.ps.filter((p) => {
      p.t += dt;
      const k = p.t / p.life;
      if (k >= 1) { p.mesh.removeFromParent(); p.mat.dispose(); return false; }
      p.vel.y += p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.position.y += p.rise * dt;
      p.mesh.quaternion.copy(q);
      p.mesh.rotateZ(p.spin * p.t);
      let s = p.size * (1 + (p.sizeEnd - 1) * k);
      if (p.pop) s *= k < 0.15 ? (k / 0.15) * 1.25 : k < 0.25 ? 1.25 - ((k - 0.15) / 0.1) * 0.25 : 1;
      const w = p.aspect >= 1 ? s : s * p.aspect, h = p.aspect >= 1 ? s / p.aspect : s;
      p.mesh.scale.set(w, h, 1);
      p.mat.opacity = k < p.fadeAt ? 1 : 1 - (k - p.fadeAt) / (1 - p.fadeAt);
      return true;
    });
  }

  clear(): void { for (const p of this.ps) { p.mesh.removeFromParent(); p.mat.dispose(); } this.ps = []; }
}
