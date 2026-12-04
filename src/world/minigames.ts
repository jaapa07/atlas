/**
 * Minigames run from scripts (`{ minigame: ... }` steps):
 *  - Collect ("coleta"): tokens appear around the room and Tomo has a few seconds to grab them all.
 *    Movement, jumping and running work; enemies, exits and talking are paused while the clock runs.
 *  - Rhythm ("ritmo"): notes slide along a track; press Ⓐ when one crosses the ring. Hit `need` to win.
 *  - Target ("alvo"): paper targets pop up for a moment around the room; Carimbo (stamp) next to one to score.
 * Each returns 'run' while playing and 'win' | 'lose' when over; the world resolves the script step.
 */
import * as THREE from 'three';
import { paperSprite } from '../render/paper';
import { sfx } from '../core/audio';
import { el, markup } from '../ui/ui';
import { input } from '../core/input';

export type MgResult = 'run' | 'win' | 'lose';
type Spot = [number, number] | [number, number, number];

function hudEl(cls: string): HTMLElement {
  const h = el('div', `mg-hud ${cls}`);
  document.body.appendChild(h);
  return h;
}

/** Seeded pseudo-random, so each minigame instance always plays the same pattern. */
function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 10000) / 10000; };
}

export class CollectGame {
  private tokens: { node: THREE.Object3D; x: number; z: number; y: number; got: boolean }[] = [];
  private left: number;
  private intro = 1.2;
  private hud: HTMLElement;
  constructor(group: THREE.Group, spots: Spot[], time: number, sprite = 'scenery/objetos/estrela', private title = 'Pegue tudo!', groundAt: (x: number, z: number) => number = () => 0) {
    this.left = time;
    for (const s of spots) {
      const y = s[2] ?? groundAt(s[0], s[1]);
      const n = paperSprite(sprite, 'main');
      n.scale.setScalar(0.5);
      n.position.set(s[0], y + 0.45, s[1]);
      group.add(n);
      this.tokens.push({ node: n, x: s[0], z: s[1], y, got: false });
    }
    this.hud = hudEl('mg-collect');
    this.draw();
  }
  private draw(): void {
    const got = this.tokens.filter((t) => t.got).length;
    this.hud.innerHTML = `<b>${markup(this.title)}</b><span class="mg-time${this.left < 5 ? ' low' : ''}">⏱ ${Math.max(0, this.left).toFixed(1)}s</span><span class="mg-count">${got}/${this.tokens.length}</span>${this.intro > 0 ? '<i class="mg-go">Já!</i>' : ''}`;
  }
  update(dt: number, pos: THREE.Vector3): MgResult {
    this.intro -= dt;
    this.left -= dt;
    const t = performance.now() / 1000;
    for (const k of this.tokens) {
      if (k.got) continue;
      k.node.rotation.y = t * 2.4;
      k.node.position.y = k.y + 0.45 + Math.sin(t * 3 + k.x) * 0.08;
      if (Math.hypot(k.x - pos.x, k.z - pos.z) < 0.8 && Math.abs(k.y - pos.y) < 1.2) { k.got = true; k.node.removeFromParent(); sfx('folha'); }
    }
    this.draw();
    if (this.tokens.every((k) => k.got)) return 'win';
    if (this.left <= 0) return 'lose';
    return 'run';
  }
  /** Seconds left when finished (for best-time records). */
  get remaining(): number { return Math.max(0, this.left); }
  dispose(): void { for (const k of this.tokens) k.node.removeFromParent(); this.hud.remove(); }
}

export class RhythmGame {
  private notes: { t: number; el: HTMLElement; done: boolean }[] = [];
  private clock = -1.5; // lead-in
  private hits = 0;
  private misses = 0;
  private hud: HTMLElement;
  private track: HTMLElement;
  private info: HTMLElement;
  private readonly travel = 2.0; // seconds a note takes from the right edge to the ring
  constructor(count: number, bpm: number, private need: number, title = 'Ritmo!', seed = 7) {
    const r = rng(seed + count * 31 + bpm);
    const beat = 60 / bpm;
    let t = 0;
    for (let i = 0; i < count; i++) { t += beat * (r() < 0.25 ? 2 : r() < 0.2 ? 0.5 : 1); this.notes.push({ t, el: el('i', 'mg-note'), done: false }); }
    this.hud = hudEl('mg-rhythm');
    this.hud.innerHTML = `<b>${markup(title)}</b><span class="mg-help">${markup(`Aperte *${input.label('a')}* quando a bolinha passar no círculo`)}</span>`;
    this.track = el('div', 'mg-track');
    this.track.appendChild(el('span', 'mg-ring'));
    for (const n of this.notes) this.track.appendChild(n.el);
    this.info = el('div', 'mg-info');
    this.hud.append(this.track, this.info);
    this.drawInfo();
  }
  private drawInfo(): void { this.info.textContent = `${this.hits}/${this.need}`; this.info.classList.toggle('ok', this.hits >= this.need); }
  private flash(cls: string): void { this.track.classList.remove('hit', 'miss', 'exato'); void this.track.offsetWidth; this.track.classList.add(cls); }
  update(dt: number, press: boolean): MgResult {
    this.clock += dt;
    const W = 0.12, X = 0.055;
    for (const n of this.notes) {
      const d = n.t - this.clock;
      n.el.style.left = `${12 + (d / this.travel) * 88}%`;
      n.el.style.opacity = d > this.travel ? '0' : n.done ? '0' : '1';
      if (!n.done && d < -W) { n.done = true; this.misses++; this.flash('miss'); }
    }
    if (press && this.clock > 0) {
      const next = this.notes.filter((n) => !n.done).sort((a, b) => Math.abs(a.t - this.clock) - Math.abs(b.t - this.clock))[0];
      if (next && Math.abs(next.t - this.clock) <= W) {
        next.done = true; this.hits++;
        const exato = Math.abs(next.t - this.clock) <= X;
        sfx(exato ? 'exato' : 'acerto'); this.flash(exato ? 'exato' : 'hit');
      } else { sfx('erro', { vol: 0.4 }); this.flash('miss'); }
      this.drawInfo();
    }
    if (this.notes.every((n) => n.done)) return this.hits >= this.need ? 'win' : 'lose';
    if (this.notes.length - this.misses < this.need) return 'lose';
    return 'run';
  }
  get score(): number { return this.hits; }
  dispose(): void { this.hud.remove(); }
}

export class TargetGame {
  private targets: { node: THREE.Object3D; x: number; z: number; y: number; t: number; alive: boolean }[] = [];
  private spawnT = 0.6;
  private left: number;
  private hits = 0;
  private hud: HTMLElement;
  private r: () => number;
  constructor(private group: THREE.Group, private spots: Spot[], time: number, private need: number, private sprite = 'scenery/objetos/placa_pressao', private title = 'Carimbe os alvos!', private groundAt: (x: number, z: number) => number = () => 0, seed = 11) {
    this.left = time;
    this.r = rng(seed + spots.length);
    this.hud = hudEl('mg-collect');
    this.draw();
  }
  private draw(): void {
    this.hud.innerHTML = `<b>${markup(this.title)}</b><span class="mg-time${this.left < 5 ? ' low' : ''}">⏱ ${Math.max(0, this.left).toFixed(1)}s</span><span class="mg-count${this.hits >= this.need ? ' ok' : ''}">${this.hits}/${this.need}</span>`;
  }
  /** Tomo stamped at `front`: knock down a live target there. */
  stamp(front: THREE.Vector3): boolean {
    for (const k of this.targets) if (k.alive && Math.hypot(k.x - front.x, k.z - front.z) < 1.0) { k.alive = false; k.node.removeFromParent(); this.hits++; sfx('acerto'); this.draw(); return true; }
    return false;
  }
  update(dt: number): MgResult {
    this.left -= dt;
    this.spawnT -= dt;
    const live = this.targets.filter((k) => k.alive);
    if (this.spawnT <= 0 && live.length < 3) {
      this.spawnT = 0.7 + this.r() * 0.6;
      const free = this.spots.filter((s) => !live.some((k) => k.x === s[0] && k.z === s[1]));
      const s = free[Math.floor(this.r() * free.length)];
      if (s) {
        const y = s[2] ?? this.groundAt(s[0], s[1]);
        const n = paperSprite(this.sprite, 'main'); n.scale.setScalar(0.7); n.position.set(s[0], y + 0.05, s[1]);
        this.group.add(n); this.targets.push({ node: n, x: s[0], z: s[1], y, t: 2.6, alive: true });
        sfx('popup', { vol: 0.5 });
      }
    }
    for (const k of this.targets) {
      if (!k.alive) continue;
      k.t -= dt;
      k.node.position.y = k.y + 0.05 + Math.min(0.3, (2.6 - k.t) * 0.6) + Math.sin(performance.now() / 120) * 0.02;
      if (k.t <= 0) { k.alive = false; k.node.removeFromParent(); }
    }
    this.draw();
    if (this.hits >= this.need) return 'win';
    if (this.left <= 0) return 'lose';
    return 'run';
  }
  dispose(): void { for (const k of this.targets) k.node.removeFromParent(); this.hud.remove(); }
}
