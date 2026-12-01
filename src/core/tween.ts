/** Tweens and timers driven by the game loop, awaitable so cutscenes and battle beats read top-down. */

export type Ease = (t: number) => number;

export const ease = {
  linear: (t: number) => t,
  inQuad: (t: number) => t * t,
  outQuad: (t: number) => t * (2 - t),
  inOutQuad: (t: number) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
  outCubic: (t: number) => 1 - Math.pow(1 - t, 3),
  inCubic: (t: number) => t * t * t,
  inOutCubic: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outBack: (t: number) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  inBack: (t: number) => { const c = 1.70158; return (c + 1) * t * t * t - c * t * t; },
  outElastic: (t: number) => (t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
  outBounce: (t: number) => {
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  },
} satisfies Record<string, Ease>;

export type EaseName = keyof typeof ease;

interface Job { t: number; dur: number; step: (k: number) => void; done: () => void; ease: Ease; group: string }

export class Tweener {
  private jobs: Job[] = [];
  private timers: { at: number; done: () => void; group: string }[] = [];
  time = 0;

  /** Animate numeric props of `obj` to `to` over `dur` seconds. */
  to<T extends object>(obj: T, to: Partial<Record<keyof T, number>>, dur: number, e: EaseName = 'outQuad', group = 'world'): Promise<void> {
    const keys = Object.keys(to) as (keyof T)[];
    const from = keys.map((k) => obj[k] as unknown as number);
    return this.run(dur, (k) => {
      keys.forEach((key, i) => { (obj as Record<keyof T, number>)[key] = from[i] + ((to[key] as number) - from[i]) * k; });
    }, e, group);
  }

  /** Run an arbitrary step function k∈[0,1] over `dur`. */
  run(dur: number, step: (k: number) => void, e: EaseName = 'linear', group = 'world'): Promise<void> {
    return new Promise((done) => {
      if (dur <= 0) { step(1); done(); return; }
      step(0);
      this.jobs.push({ t: 0, dur, step, done, ease: ease[e], group });
    });
  }

  wait(sec: number, group = 'world'): Promise<void> {
    return new Promise((done) => this.timers.push({ at: this.time + sec, done, group }));
  }

  /** Cancel every job in a group (their promises resolve immediately at their final value). */
  finish(group: string): void {
    for (const j of this.jobs.filter((x) => x.group === group)) { j.step(1); j.done(); }
    this.jobs = this.jobs.filter((x) => x.group !== group);
    for (const t of this.timers.filter((x) => x.group === group)) t.done();
    this.timers = this.timers.filter((x) => x.group !== group);
  }

  update(dt: number): void {
    this.time += dt;
    const live: Job[] = [];
    const jobs = this.jobs;
    this.jobs = [];
    for (const j of jobs) {
      j.t += dt;
      const k = Math.min(1, j.t / j.dur);
      j.step(j.ease(k));
      if (k >= 1) j.done(); else live.push(j);
    }
    this.jobs.push(...live);
    if (this.timers.length) {
      const due = this.timers.filter((t) => t.at <= this.time);
      this.timers = this.timers.filter((t) => t.at > this.time);
      for (const t of due) t.done();
    }
  }
}

export const tw = new Tweener();
export const wait = (s: number): Promise<void> => tw.wait(s);
export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
export const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
