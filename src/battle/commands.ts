/**
 * Action commands. Each is an HTML widget anchored near the actor, driven by the frame loop.
 * Grades: 'exato' (perfeito), 'ok', 'falha'. Windows widen with the precision option; 'assistida' auto-succeeds.
 */
import { input, type Btn } from '../core/input';
import { sfx } from '../core/audio';
import { game } from '../core/state';
import { ui, el, type Layer, btnLabels } from '../ui/ui';
import { icon } from '../ui/icons';
import { tr } from '../core/i18n';

export type Grade = 'exato' | 'ok' | 'falha';
export interface CmdResult { grade: Grade; value: number; hits?: number }
export type ScreenPos = () => { x: number; y: number };

const assisted = (): boolean => game.options.precision === 'assistida';
const widen = (): number => (game.options.precision === 'ampla' ? 1.8 : 1) * (game.state.equipped.includes('olho_coruja') ? 1.25 : 1);

function host(cls: string, at: ScreenPos, html: string): HTMLElement {
  const box = el('div', `cmd ${cls}`, html);
  const p = at();
  box.style.left = `${p.x}px`; box.style.top = `${p.y}px`;
  return box;
}

function runLayer<T>(box: HTMLElement, at: ScreenPos, tick: (dt: number, done: (r: T) => void) => void): Promise<T> {
  return new Promise((resolve) => {
    let finished = false;
    const layer: Layer = {
      blocking: true, el: box,
      update: (dt) => {
        if (finished) return;
        const p = at();
        box.style.left = `${p.x}px`; box.style.top = `${p.y}px`;
        tick(dt, (r) => { finished = true; setTimeout(() => ui.pop(layer), 260); box.classList.add('end'); resolve(r); });
      },
    };
    ui.push(layer);
    input.consume();
  });
}

/** 1 · Momento exato: press when the ring closes on the target. `lead` = seconds until impact. */
export function momento(at: ScreenPos, lead: number, label = 'Aperte no impacto!'): Promise<CmdResult> {
  const box = host('cmd-moment', at, `<div class="ring"></div><div class="core">${btnLabels('{a}')}</div><div class="cmd-label">${tr(label)}</div>`);
  const ring = box.querySelector('.ring') as HTMLElement;
  let t = 0;
  const ex = 0.065 * widen(), ok = 0.15 * widen();
  let pressedAt = -1;
  return runLayer<CmdResult>(box, at, (dt, done) => {
    t += dt;
    const k = Math.max(0, 1 - t / lead);
    ring.style.transform = `translate(-50%,-50%) scale(${1 + k * 2.2})`;
    ring.style.opacity = String(Math.min(1, t * 4));
    if (Math.abs(t - lead) < ex) box.classList.add('lit');
    else box.classList.remove('lit');
    if (assisted() && t >= lead) { box.classList.add('good'); done({ grade: 'exato', value: 1 }); return; }
    if (pressedAt < 0 && input.pressed('a')) {
      pressedAt = t;
      const d = Math.abs(t - lead);
      const grade: Grade = d <= ex ? 'exato' : d <= ok ? 'ok' : 'falha';
      box.classList.add(grade === 'falha' ? 'bad' : 'good');
      done({ grade, value: grade === 'falha' ? 0 : 1 });
      return;
    }
    if (t > lead + ok) { box.classList.add('bad'); done({ grade: 'falha', value: 0 }); }
  });
}

/** 2 · Segurar e soltar: hold A to fill the ink, release inside the marked band. */
export function segurar(at: ScreenPos, label = 'Segure e solte na faixa!'): Promise<CmdResult> {
  const zoneA = 0.7, zoneB = 0.9, exA = 0.78, exB = 0.84;
  const w = widen();
  const za = Math.max(0.4, 0.8 - (0.8 - zoneA) * w), zb = Math.min(0.99, 0.8 + (zoneB - 0.8) * w);
  const box = host('cmd-hold', at, `<div class="bar"><div class="zone" style="left:${za * 100}%;width:${(zb - za) * 100}%"></div><div class="zone ex" style="left:${exA * 100}%;width:${(exB - exA) * 100}%"></div><div class="fill"></div><div class="nib"></div></div><div class="cmd-label">${btnLabels('{a}')} ${tr(label)}</div>`);
  const fill = box.querySelector('.fill') as HTMLElement;
  const nib = box.querySelector('.nib') as HTMLElement;
  let v = 0, started = false, waitT = 0;
  return runLayer<CmdResult>(box, at, (dt, done) => {
    waitT += dt;
    if (assisted()) { v = Math.min(0.81, v + dt * 0.9); if (v >= 0.81) { box.classList.add('good'); done({ grade: 'exato', value: 1 }); } }
    else if (input.held('a')) {
      if (!started) sfx('pena_enche', { vol: 0.6 });
      started = true;
      v += dt * 0.85;
      if (v > 1.08) { box.classList.add('bad'); sfx('erro'); done({ grade: 'falha', value: 0.3 }); }
    } else if (started) {
      const grade: Grade = v >= exA && v <= exB ? 'exato' : v >= za && v <= zb ? 'ok' : 'falha';
      box.classList.add(grade === 'falha' ? 'bad' : 'good');
      done({ grade, value: v });
    } else if (waitT > 3) { box.classList.add('bad'); done({ grade: 'falha', value: 0 }); }
    fill.style.width = `${Math.min(100, v * 100)}%`;
    nib.style.left = `${Math.min(100, v * 100)}%`;
  });
}

const SEQ_POOL: Btn[] = ['a', 'b', 'x', 'y', 'up', 'down', 'left', 'right'];
const GLYPH: Partial<Record<Btn, string>> = { up: '↑', down: '↓', left: '←', right: '→' };

/** 3 · Sequência: press the shown stamps in order before the ink dries. */
export function sequencia(at: ScreenPos, n = 4, time = 3.2, seq?: Btn[]): Promise<CmdResult> {
  const keys: Btn[] = seq ?? Array.from({ length: n }, (_, i) => SEQ_POOL[(i * 3 + Math.floor(Math.random() * 8)) % SEQ_POOL.length]);
  const box = host('cmd-seq', at, `<div class="stamps">${keys.map((k) => `<span class="stamp">${GLYPH[k] ?? btnLabels(`{${k}}`).replace(/[[\]]/g, '')}</span>`).join('')}</div><div class="timer"><div class="tfill"></div></div><div class="cmd-label">${tr('Siga os carimbos!')}</div>`);
  const stamps = [...box.querySelectorAll('.stamp')] as HTMLElement[];
  const tfill = box.querySelector('.tfill') as HTMLElement;
  let i = 0, t = 0;
  const limit = time * widen();
  return runLayer<CmdResult>(box, at, (dt, done) => {
    t += dt;
    tfill.style.width = `${Math.max(0, 100 - (t / limit) * 100)}%`;
    stamps.forEach((s, j) => s.classList.toggle('cur', j === i));
    if (assisted() && t > 0.25 * (i + 1)) { stamps[i].classList.add('ok'); sfx('carimbo_ui'); i++; }
    else {
      const hit = SEQ_POOL.find((b) => input.pressed(b));
      if (hit) {
        if (hit === keys[i]) { stamps[i].classList.add('ok'); sfx('carimbo_ui'); i++; }
        else { stamps[i].classList.add('bad'); sfx('erro'); box.classList.add('bad'); done({ grade: 'falha', value: i / keys.length, hits: i }); return; }
      }
    }
    if (i >= keys.length) { box.classList.add('good'); done({ grade: t < limit * 0.6 ? 'exato' : 'ok', value: 1, hits: i }); return; }
    if (t > limit) { box.classList.add('bad'); done({ grade: 'falha', value: i / keys.length, hits: i }); }
  });
}

/** 4 · Alternância rápida: alternate ← → to fold the paper. */
export function alternar(at: ScreenPos, time = 2.4, label = 'Alterne ← → rápido!'): Promise<CmdResult> {
  const box = host('cmd-mash', at, `<div class="fold">${icon('sanfona')}</div><div class="bar"><div class="mark" style="left:50%"></div><div class="mark ex" style="left:85%"></div><div class="fill"></div></div><div class="cmd-label">${tr(label)}</div>`);
  const fill = box.querySelector('.fill') as HTMLElement;
  const fold = box.querySelector('.fold') as HTMLElement;
  let v = 0, t = 0, last: Btn | null = null;
  const need = 22 / widen();
  return runLayer<CmdResult>(box, at, (dt, done) => {
    t += dt;
    if (assisted()) v = Math.min(1, v + dt * 0.5);
    else for (const b of ['left', 'right'] as Btn[]) {
      if (input.pressed(b) && b !== last) { last = b; v = Math.min(1, v + 1 / need); sfx('dobra', { vol: 0.5 }); fold.classList.toggle('flip'); }
    }
    v = Math.max(0, v - dt * 0.06);
    fill.style.width = `${v * 100}%`;
    if (t >= time * (assisted() ? 0.8 : 1)) {
      const grade: Grade = v >= 0.85 ? 'exato' : v >= 0.5 ? 'ok' : 'falha';
      box.classList.add(grade === 'falha' ? 'bad' : 'good');
      done({ grade, value: v });
    }
  });
}

/** 5 · Mira: steer the compass reticle onto the drifting target and confirm. */
export function mira(at: ScreenPos, time = 3.6): Promise<CmdResult> {
  const box = host('cmd-aim', at, `<div class="field"><div class="target"><span></span></div><div class="reticle">${icon('bussola')}</div></div><div class="cmd-label">${tr('Mire e')} ${btnLabels('{a}')}!</div>`);
  const tgt = box.querySelector('.target') as HTMLElement;
  const ret = box.querySelector('.reticle') as HTMLElement;
  const R = 70;
  let rx = -55, ry = 40, vx = 0, vy = 0, t = 0;
  const ph = Math.random() * 6;
  return runLayer<CmdResult>(box, at, (dt, done) => {
    t += dt;
    const tx = Math.cos(t * 1.3 + ph) * 26, ty = Math.sin(t * 1.9 + ph) * 18;
    const ax = input.axis();
    vx += ax.x * 900 * dt; vy += ax.y * 900 * dt;
    vx *= Math.pow(0.02, dt); vy *= Math.pow(0.02, dt);
    if (assisted()) { rx += (tx - rx) * Math.min(1, dt * 6); ry += (ty - ry) * Math.min(1, dt * 6); }
    else { rx += vx * dt; ry += vy * dt; }
    rx = Math.max(-R, Math.min(R, rx)); ry = Math.max(-R * 0.7, Math.min(R * 0.7, ry));
    tgt.style.transform = `translate(${tx}px, ${ty}px)`;
    ret.style.transform = `translate(${rx}px, ${ry}px)`;
    const d = Math.hypot(rx - tx, ry - ty);
    box.classList.toggle('lit', d < 9 * widen());
    const fire = input.pressed('a') || t >= time || (assisted() && t > 1.2);
    if (fire) {
      const grade: Grade = d < 9 * widen() ? 'exato' : d < 24 * widen() ? 'ok' : 'falha';
      box.classList.add(grade === 'falha' ? 'bad' : 'good');
      done({ grade, value: Math.max(0, 1 - d / 60) });
    }
  });
}

/** Defense: press A when the hit lands. Pressing too early locks you out for that hit. */
export function defesa(at: ScreenPos, lead: number, tight = 1): Promise<Grade> {
  const box = host('cmd-defend', at, `<div class="shield">${icon('defender')}</div><div class="cmd-label">${btnLabels('{a}')}</div>`);
  let t = 0, locked = false;
  const ex = 0.06 * widen() * tight, ok = 0.14 * widen() * tight;
  return runLayer<Grade>(box, at, (dt, done) => {
    t += dt;
    box.classList.toggle('lit', Math.abs(t - lead) < ok);
    if (assisted() && t >= lead) { done('exato'); return; }
    if (!locked && input.pressed('a')) {
      const d = t - lead;
      if (d < -ok) { locked = true; box.classList.add('locked'); sfx('erro', { vol: 0.4 }); }
      else { const g: Grade = Math.abs(d) <= ex ? 'exato' : Math.abs(d) <= ok ? 'ok' : 'falha'; done(g); return; }
    }
    if (t > lead + ok) done('falha');
  });
}

/** Técnica de Atlas "Chuva de Recortes": five stars close in one after another. */
export async function chuva(at: ScreenPos): Promise<CmdResult> {
  let hits = 0;
  for (let i = 0; i < 5; i++) {
    const off = { x: (i - 2) * 46, y: (i % 2 ? -30 : 10) };
    const r = await momento(() => { const p = at(); return { x: p.x + off.x, y: p.y + off.y }; }, 0.55 - i * 0.04, `${i + 1}/5`);
    if (r.grade !== 'falha') hits++;
  }
  return { grade: hits === 5 ? 'exato' : hits >= 3 ? 'ok' : 'falha', value: hits / 5, hits };
}

/** Catch (eraser) or dodge (tack) something the audience throws. */
export function pegar(at: ScreenPos, lead: number, dodge: boolean): Promise<Grade> {
  return momento(at, lead, dodge ? 'Desvie!' : 'Pegue!').then((r) => r.grade);
}
