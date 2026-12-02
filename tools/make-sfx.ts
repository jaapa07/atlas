/**
 * Authored SFX recipes, synthesized ONCE at build time and saved as OGG files (assets/sfx).
 * Deterministic: every recipe uses a seeded RNG, so rebuilding gives the same files.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const SR = 44100;
const OUT = join(import.meta.dirname, '..', 'assets/sfx');

type Buf = Float32Array;
const len = (s: number): number => Math.max(1, Math.round(s * SR));

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------------------------------------------------------------- generators
function tone(dur: number, f0: number, f1 = f0, wave: 'sine' | 'tri' | 'sq' | 'saw' = 'sine', curve = 1): Buf {
  const b = new Float32Array(len(dur));
  let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const k = Math.pow(i / b.length, curve);
    const f = f0 + (f1 - f0) * k;
    ph += f / SR;
    const x = ph % 1;
    b[i] = wave === 'sine' ? Math.sin(2 * Math.PI * x) : wave === 'tri' ? 1 - 4 * Math.abs(x - 0.5) : wave === 'sq' ? (x < 0.5 ? 0.7 : -0.7) : 2 * x - 1;
  }
  return b;
}
function noise(dur: number, seed: number): Buf { const r = rng(seed); const b = new Float32Array(len(dur)); for (let i = 0; i < b.length; i++) b[i] = r() * 2 - 1; return b; }

// ---------------------------------------------------------------- processors
function env(b: Buf, a: number, d: number, curve = 2): Buf {
  const A = len(a), n = b.length;
  for (let i = 0; i < n; i++) {
    const g = i < A ? i / A : Math.pow(Math.max(0, 1 - (i - A) / Math.max(1, len(d))), curve);
    b[i] *= g;
  }
  return b;
}
function lp(b: Buf, fc: number | ((k: number) => number)): Buf {
  let y = 0;
  for (let i = 0; i < b.length; i++) {
    const f = typeof fc === 'number' ? fc : fc(i / b.length);
    const a = 1 - Math.exp((-2 * Math.PI * f) / SR);
    y += a * (b[i] - y); b[i] = y;
  }
  return b;
}
function hp(b: Buf, fc: number): Buf {
  const a = Math.exp((-2 * Math.PI * fc) / SR);
  let px = 0, py = 0;
  for (let i = 0; i < b.length; i++) { const y = a * (py + b[i] - px); px = b[i]; py = y; b[i] = y; }
  return b;
}
function bp(b: Buf, f: number | ((k: number) => number), q = 2): Buf {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < b.length; i++) {
    const fc = typeof f === 'number' ? f : f(i / b.length);
    const w = (2 * Math.PI * fc) / SR, al = Math.sin(w) / (2 * q), c = Math.cos(w);
    const b0 = al, a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
    const y = (b0 * b[i] - b0 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = b[i]; y2 = y1; y1 = y; b[i] = y;
  }
  return b;
}
function gain(b: Buf, g: number): Buf { for (let i = 0; i < b.length; i++) b[i] *= g; return b; }
function mix(total: number, ...parts: [Buf, number][]): Buf {
  const out = new Float32Array(len(total));
  for (const [p, at] of parts) { const o = len(at); for (let i = 0; i < p.length && o + i < out.length; i++) out[o + i] += p[i]; }
  return out;
}
function bursts(total: number, seed: number, count: number, f: [number, number], dur: [number, number], vol = 1): Buf {
  const r = rng(seed);
  const parts: [Buf, number][] = [];
  for (let i = 0; i < count; i++) {
    const d = dur[0] + r() * (dur[1] - dur[0]);
    const at = r() * (total - d);
    const fc = f[0] + r() * (f[1] - f[0]);
    parts.push([gain(env(bp(noise(d, seed * 31 + i), fc, 1.4), 0.002, d * 0.9, 3), (0.4 + r() * 0.6) * vol), at]);
  }
  return mix(total, ...parts);
}
function normalize(b: Buf, peak = 0.85): Buf { let m = 0; for (const v of b) m = Math.max(m, Math.abs(v)); if (m > 0) gain(b, peak / m); return b; }
function vibrato(b: Buf, rate: number, depth: number): Buf {
  const out = new Float32Array(b.length);
  for (let i = 0; i < b.length; i++) { const d = depth * SR * (1 + Math.sin((2 * Math.PI * rate * i) / SR)) / 2; const j = i - d; const j0 = Math.floor(j); out[i] = j0 >= 0 && j0 + 1 < b.length ? b[j0] + (b[j0 + 1] - b[j0]) * (j - j0) : 0; }
  return out;
}

// ---------------------------------------------------------------- building blocks
const thump = (f = 90, d = 0.25): Buf => env(tone(d, f * 1.8, f, 'sine', 0.3), 0.002, d, 3);
const click = (seed: number, f = 3000, d = 0.03): Buf => env(hp(noise(d, seed), f), 0.0005, d, 4);
const swoosh = (d: number, seed: number, f0: number, f1: number): Buf => env(bp(noise(d, seed), (k) => f0 + (f1 - f0) * k, 0.9), d * 0.35, d * 0.65, 2);
const blip = (f: number, d = 0.06, wave: 'sine' | 'tri' | 'sq' = 'tri', f1 = f): Buf => env(tone(d, f, f1, wave), 0.004, d, 2);
const chime = (f: number, d = 0.6): Buf => mix(d, [env(tone(d, f, f, 'sine'), 0.003, d, 3), 0], [gain(env(tone(d, f * 2.01, f * 2.01, 'sine'), 0.003, d * 0.6, 3), 0.4), 0], [gain(env(tone(d, f * 3.98, f * 3.98, 'sine'), 0.002, d * 0.3, 3), 0.15), 0]);
const arp = (fs: number[], step: number, d = 0.5): Buf => mix(step * fs.length + d, ...fs.map((f, i) => [chime(f, d), i * step] as [Buf, number]));
const crumple = (d: number, seed: number, n = 40): Buf => bursts(d, seed, n, [1500, 6500], [0.006, 0.03]);
const N = (m: number): number => 440 * Math.pow(2, (m - 69) / 12);

// ---------------------------------------------------------------- recipes
const R: Record<string, () => Buf> = {
  // UI
  ui_move: () => mix(0.07, [blip(N(84), 0.05, 'tri'), 0], [gain(click(3, 5000, 0.01), 0.3), 0]),
  ui_ok: () => mix(0.16, [blip(N(79), 0.06), 0], [blip(N(86), 0.08), 0.05]),
  ui_back: () => mix(0.14, [blip(N(81), 0.05), 0], [blip(N(74), 0.07), 0.045]),
  ui_page: () => gain(swoosh(0.22, 11, 1800, 5200), 0.8),
  carimbo_ui: () => mix(0.12, [thump(160, 0.1), 0], [click(5, 2500, 0.02), 0]),
  erro: () => mix(0.22, [env(tone(0.09, 200, 180, 'sq'), 0.003, 0.08), 0], [env(tone(0.1, 160, 140, 'sq'), 0.003, 0.09), 0.1]),
  fichario: () => mix(0.35, [swoosh(0.25, 21, 1500, 4000), 0], [thump(120, 0.12), 0.18], [click(9, 3000, 0.02), 0.19]),
  // movement
  passo: () => gain(env(bp(noise(0.06, 31), 1200, 1.2), 0.002, 0.05, 3), 0.7),
  passo_madeira: () => mix(0.08, [gain(thump(140, 0.06), 0.5), 0], [gain(env(bp(noise(0.05, 37), 900, 1.5), 0.002, 0.04), 0.5), 0]),
  pulo: () => mix(0.2, [gain(swoosh(0.16, 41, 900, 2600), 0.7), 0], [gain(blip(N(72), 0.1, 'sine', N(79)), 0.25), 0]),
  aterrissa: () => mix(0.16, [thump(110, 0.12), 0], [gain(crumple(0.1, 43, 10), 0.5), 0]),
  // paper & tools
  carimbo: () => mix(0.32, [thump(85, 0.28), 0], [click(51, 1800, 0.04), 0], [gain(crumple(0.12, 52, 12), 0.35), 0.01]),
  pagina: () => mix(0.5, [swoosh(0.42, 61, 1200, 6000), 0], [gain(crumple(0.3, 62, 14), 0.25), 0.05]),
  encontro_pagina: () => mix(0.6, [swoosh(0.5, 63, 900, 7000), 0], [gain(blip(N(76), 0.12, 'tri', N(88)), 0.35), 0]),
  livro_abre: () => mix(0.9, [thump(70, 0.3), 0], [swoosh(0.6, 71, 600, 3800), 0.12], [gain(crumple(0.4, 72, 20), 0.3), 0.2]),
  livro_fecha: () => mix(0.6, [swoosh(0.35, 73, 3800, 700), 0], [thump(65, 0.35), 0.3], [click(74, 1500, 0.05), 0.3]),
  popup: () => mix(0.25, [swoosh(0.16, 81, 1200, 4800), 0], [gain(blip(N(79), 0.06, 'tri', N(91)), 0.3), 0.1], [click(82, 3000, 0.02), 0.14]),
  pena_risca: () => gain(env(bp(noise(0.7, 91), (k) => 2400 + Math.sin(k * 40) * 900, 3), 0.05, 0.65, 1), 0.8),
  pena_enche: () => gain(env(tone(1.0, 220, 660, 'tri'), 0.05, 0.95, 0.5), 0.25),
  pena_golpe: () => mix(0.35, [swoosh(0.25, 93, 4000, 900), 0], [gain(bp(env(noise(0.2, 94), 0.002, 0.18), 2600, 4), 1.2), 0.05]),
  restaura: () => mix(1.4, [gain(env(bp(noise(1.0, 95), (k) => 1500 + k * 3000, 3), 0.1, 0.9, 1), 0.6), 0], [gain(arp([N(72), N(76), N(79), N(84), N(88)], 0.12, 0.8), 0.6), 0.35]),
  caixote: () => mix(0.5, [thump(100, 0.2), 0], [gain(crumple(0.4, 101, 50), 0.9), 0], [click(102, 1200, 0.05), 0.01]),
  folha: () => gain(arp([N(88), N(93)], 0.06, 0.35), 0.7),
  nanquim: () => mix(0.5, [gain(env(tone(0.25, 300, 900, 'sine', 0.5), 0.005, 0.24), 0.5), 0], [gain(env(tone(0.15, 500, 1400, 'sine', 0.4), 0.005, 0.14), 0.4), 0.18]),
  bau: () => mix(0.6, [env(tone(0.35, 120, 160, 'saw'), 0.02, 0.3), 0], [click(111, 2000, 0.03), 0.3], [thump(140, 0.15), 0.33]),
  item_raro: () => gain(mix(1.2, [arp([N(72), N(76), N(79), N(84)], 0.09, 0.6), 0], [gain(chime(N(91), 0.9), 0.6), 0.36]), 0.9),
  marcador: () => gain(arp([N(77), N(81), N(84), N(89)], 0.08, 0.7), 0.8),
  salvou: () => mix(0.8, [thump(120, 0.2), 0], [gain(arp([N(84), N(88), N(91)], 0.08, 0.5), 0.7), 0.1]),
  placa: () => mix(0.3, [thump(130, 0.2), 0], [env(tone(0.12, 600, 400, 'sq'), 0.002, 0.1), 0.02]),
  acerto_puzzle: () => gain(arp([N(76), N(80), N(83), N(88)], 0.1, 0.6), 0.9),
  porta: () => mix(0.6, [env(lp(noise(0.4, 121), 700), 0.05, 0.35), 0], [thump(90, 0.2), 0.35]),
  portao: () => mix(1.2, [gain(env(bp(noise(1.0, 123), (k) => 500 + k * 600, 6), 0.1, 0.9), 1.2), 0], [thump(70, 0.35), 0.8], [click(124, 2500, 0.05), 0.82]),
  assobio: () => gain(env(tone(1.1, 1900, 500, 'sine', 1.4), 0.05, 1.05, 0.6), 0.5),
  apito_trem: () => mix(1.2, [gain(tone(1, N(74), N(73), 'tri'), 0.3), 0], [gain(tone(1, N(78), N(77), 'tri'), 0.26), 0], [gain(swoosh(1, 301, 1800, 5200), 0.12), 0]),
  baque: () => mix(0.6, [thump(70, 0.4), 0], [gain(crumple(0.4, 131, 40), 0.7), 0.01]),
  asas: () => gain(bursts(0.6, 133, 14, [400, 1200], [0.03, 0.05]), 1),
  casulo: () => mix(1.0, [gain(env(lp(noise(0.9, 141), (k) => 200 + Math.sin(k * 30) * 120), 0.1, 0.8), 1.4), 0], [gain(crumple(0.8, 142, 30), 0.4), 0.1]),
  rainha_grito: () => gain(env(vibrato(mix(0.9, [tone(0.9, 520, 380, 'saw'), 0], [gain(tone(0.9, 780, 560, 'sq'), 0.4), 0]), 18, 0.004), 0.03, 0.85, 1.4), 0.5),
  chefe_titulo: () => mix(1.4, [thump(55, 0.8), 0], [gain(env(tone(1.2, N(45), N(45), 'saw'), 0.02, 1.1), 0.25), 0], [gain(env(tone(1.2, N(52), N(52), 'saw'), 0.02, 1.1), 0.2), 0]),
  // battle
  encontro: () => mix(0.4, [blip(N(84), 0.08, 'sq'), 0], [blip(N(88), 0.08, 'sq'), 0.08], [blip(N(91), 0.12, 'sq'), 0.16]),
  acerto: () => mix(0.3, [thump(110, 0.18), 0], [gain(crumple(0.14, 151, 18), 0.8), 0], [click(152, 2400, 0.03), 0]),
  bloqueio: () => mix(0.25, [env(tone(0.16, 900, 880, 'sq'), 0.001, 0.15), 0], [click(153, 3000, 0.02), 0]),
  exato: () => mix(0.9, [thump(95, 0.25), 0], [gain(arp([N(84), N(88), N(91), N(96)], 0.05, 0.6), 0.8), 0.02]),
  dano: () => mix(0.4, [thump(80, 0.3), 0], [gain(crumple(0.3, 161, 40), 0.8), 0], [gain(env(tone(0.2, 400, 200, 'sq'), 0.002, 0.18), 0.25), 0]),
  defesa: () => mix(0.3, [gain(swoosh(0.12, 163, 3000, 1500), 0.6), 0], [blip(N(76), 0.12, 'tri'), 0.02]),
  defesa_perfeita: () => mix(0.6, [chime(N(88), 0.5), 0], [chime(N(95), 0.5), 0.05], [click(164, 4000, 0.03), 0]),
  mola: () => gain(env(vibrato(tone(0.35, 300, 900, 'tri'), 22, 0.002), 0.005, 0.33), 0.5),
  queda: () => mix(0.5, [env(tone(0.3, 900, 200, 'sine', 0.6), 0.005, 0.28), 0], [thump(90, 0.2), 0.28]),
  derrota_inimigo: () => mix(0.7, [gain(crumple(0.5, 171, 60), 0.9), 0], [env(tone(0.4, 700, 150, 'tri'), 0.005, 0.38), 0]),
  chefe_cai: () => mix(1.6, [gain(crumple(1.2, 173, 120), 1), 0], [thump(55, 0.9), 0.2], [gain(env(tone(1.2, 500, 80, 'saw', 0.7), 0.01, 1.15), 0.3), 0]),
  flash: () => gain(mix(0.4, [chime(N(96), 0.3), 0], [chime(N(100), 0.3), 0.04]), 0.6),
  respingo: () => mix(0.45, [env(lp(noise(0.3, 181), 900), 0.005, 0.28), 0], [gain(env(tone(0.2, 200, 600, 'sine'), 0.005, 0.18), 0.4), 0]),
  grampeia: () => mix(0.25, [click(183, 1500, 0.04), 0], [env(tone(0.06, 1800, 1200, 'sq'), 0.001, 0.05), 0.02], [thump(160, 0.08), 0]),
  armadura: () => mix(0.6, [env(tone(0.5, 700, 700, 'sq'), 0.005, 0.45), 0], [gain(env(tone(0.5, 1050, 1050, 'sq'), 0.005, 0.45), 0.5), 0.05]),
  armadura_quebra: () => mix(0.8, [gain(crumple(0.4, 191, 40), 0.6), 0], [chime(N(84), 0.6), 0], [chime(N(79), 0.6), 0.08], [chime(N(74), 0.6), 0.16]),
  holofote_pega: () => gain(mix(0.7, [env(tone(0.25, 880, 880, 'sq'), 0.005, 0.2), 0], [env(tone(0.3, 660, 660, 'sq'), 0.005, 0.25), 0.28]), 0.45),
  veu: () => gain(mix(0.9, [chime(N(88), 0.6), 0], [chime(N(92), 0.6), 0.1], [chime(N(95), 0.6), 0.2], [env(bp(noise(0.8, 911), 5000, 3), 0.2, 0.6), 0]), 0.6),
  plateia: () => gain(bursts(0.9, 193, 60, [900, 3200], [0.02, 0.06]), 0.8),
  margem_cheia: () => gain(arp([N(72), N(76), N(79), N(84), N(88), N(91)], 0.06, 0.7), 0.9),
  fuga: () => mix(0.6, ...[0, 1, 2, 3].map((i) => [passoLike(197 + i), i * 0.1] as [Buf, number]), [swoosh(0.3, 199, 2000, 600), 0.3]),
  sanfona: () => mix(0.8, ...[0, 1, 2, 3, 4].map((i) => [gain(swoosh(0.12, 201 + i, 900 + i * 300, 2500 + i * 300), 0.7), i * 0.08] as [Buf, number]), [thump(80, 0.3), 0.42]),
  rumo: () => mix(0.6, [gain(env(tone(0.45, 600, 2400, 'tri', 0.6), 0.01, 0.43), 0.4), 0], [chime(N(93), 0.4), 0.3]),
  chuva: () => gain(mix(1.4, ...[0, 1, 2, 3, 4, 5, 6].map((i) => [chime(N(84 + [0, 4, 7, 12, 16, 19, 24][i]), 0.6), i * 0.07] as [Buf, number]), [gain(crumple(1.2, 209, 80), 0.4), 0]), 0.8),
  cura: () => gain(mix(0.8, [chime(N(84), 0.5), 0], [chime(N(88), 0.5), 0.08], [chime(N(91), 0.6), 0.16]), 0.7),
  arremesso: () => gain(swoosh(0.3, 211, 1200, 3600), 0.8),
  investida: () => mix(0.45, [gain(swoosh(0.3, 221, 600, 2400), 0.8), 0], [gain(bursts(0.3, 222, 10, [300, 900], [0.02, 0.04]), 0.7), 0]),
  bloco: () => mix(0.6, [thump(70, 0.35), 0], [gain(env(lp(noise(0.45, 223), 500), 0.02, 0.4), 1.2), 0.05]),
  ferrolho_trava: () => mix(0.5, [click(225, 1800, 0.04), 0], [env(tone(0.12, 1100, 900, 'sq'), 0.001, 0.1), 0.03], [chime(N(84), 0.4), 0.08]),
  corte: () => mix(0.5, [gain(swoosh(0.22, 227, 6000, 1500), 1), 0], [env(tone(0.3, 2400, 2000, 'saw'), 0.002, 0.28), 0.02], [click(228, 2500, 0.03), 0.2]),
  dobra: () => mix(0.1, [gain(swoosh(0.07, 213, 2000, 3800), 0.7), 0], [click(214, 2500, 0.01), 0.05]),
};

function passoLike(seed: number): Buf { return gain(env(bp(noise(0.06, seed), 1200, 1.2), 0.002, 0.05, 3), 0.7); }

// pencil "voices": a quick scribble + a pitched blip per character, three variations each
const VOICES: Record<string, { f: number; wave: 'sine' | 'tri' | 'sq'; scrib: number; vib?: number }> = {
  tomo: { f: N(67), wave: 'tri', scrib: 0.3 },
  rosinha: { f: N(81), wave: 'tri', scrib: 0.15, vib: 9 },
  gaspar: { f: N(55), wave: 'sq', scrib: 0.4 },
  tecla: { f: N(72), wave: 'tri', scrib: 0.3 },
  pipoca: { f: N(84), wave: 'sine', scrib: 0.2 },
  capivara: { f: N(52), wave: 'tri', scrib: 0.25, vib: 3 },
  biscoita: { f: N(76), wave: 'sine', scrib: 0.3, vib: 5 },
  jabuti: { f: N(46), wave: 'tri', scrib: 0.2, vib: 2 },
  brochura: { f: N(64), wave: 'sine', scrib: 0.35, vib: 6 },
  rainha: { f: N(58), wave: 'sq', scrib: 0.2, vib: 14 },
  ferrolho: { f: N(52), wave: 'tri', scrib: 0.45 },
  faisca: { f: N(70), wave: 'sine', scrib: 0.25, vib: 7 },
  castanho: { f: N(76), wave: 'tri', scrib: 0.35 },
  lume: { f: N(88), wave: 'sine', scrib: 0.15, vib: 10 },
  fennec: { f: N(77), wave: 'tri', scrib: 0.3 },
  clepsidra: { f: N(60), wave: 'sine', scrib: 0.3, vib: 5 },
  dromo: { f: N(50), wave: 'tri', scrib: 0.4, vib: 4 },
  tique: { f: N(86), wave: 'tri', scrib: 0.2 },
  andorinha: { f: N(91), wave: 'sine', scrib: 0.15, vib: 12 },
  rabiola: { f: N(74), wave: 'tri', scrib: 0.3 },
  fole: { f: N(48), wave: 'sq', scrib: 0.3, vib: 3 },
  bri: { f: N(84), wave: 'tri', scrib: 0.2 },
  // Capítulo 4
  veu: { f: N(83), wave: 'sine', scrib: 0.1, vib: 5 },
  cortina: { f: N(66), wave: 'sine', scrib: 0.3, vib: 4 },
  ponto: { f: N(90), wave: 'tri', scrib: 0.4 },
  lantejoula: { f: N(79), wave: 'sine', scrib: 0.25 },
  eco: { f: N(46), wave: 'sq', scrib: 0.1, vib: 18 },
  // Capítulo 5
  pinca: { f: N(73), wave: 'sq', scrib: 0.45 },
  coral: { f: N(57), wave: 'sine', scrib: 0.3, vib: 3 },
  saveiro: { f: N(62), wave: 'tri', scrib: 0.4 },
  faroleiro: { f: N(69), wave: 'sine', scrib: 0.25, vib: 6 },
  mata_borrao: { f: N(50), wave: 'tri', scrib: 0.5, vib: 2 },
  leviata: { f: N(40), wave: 'sq', scrib: 0.2, vib: 8 },
  // Capítulo 6
  turfa: { f: N(60), wave: 'tri', scrib: 0.55 },
  prata: { f: N(78), wave: 'sine', scrib: 0.2, vib: 4 },
  apito: { f: N(53), wave: 'sq', scrib: 0.35 },
  bitoca: { f: N(75), wave: 'tri', scrib: 0.4 },
  locomotiva: { f: N(38), wave: 'sq', scrib: 0.6, vib: 2 },
  // Capítulo 7
  prisma: { f: N(85), wave: 'sine', scrib: 0.2, vib: 11 },
  iglu: { f: N(52), wave: 'sine', scrib: 0.35, vib: 5 },
  gelinha: { f: N(87), wave: 'tri', scrib: 0.2 },
  quartzo: { f: N(71), wave: 'tri', scrib: 0.3, vib: 3 },
  ieti: { f: N(43), wave: 'sq', scrib: 0.5, vib: 4 },
  regente: { f: N(55), wave: 'sine', scrib: 0.15, vib: 14 },
  // Capítulo 8
  odila: { f: N(63), wave: 'sine', scrib: 0.4, vib: 5 },
  folio: { f: N(58), wave: 'tri', scrib: 0.5, vib: 3 },
  encadernador: { f: N(36), wave: 'sq', scrib: 0.3, vib: 6 },
};
for (const [who, v] of Object.entries(VOICES)) {
  [0, 2, -2].forEach((semi, i) => {
    R[`voz_${who}_${i + 1}`] = () => {
      let b = env(tone(0.07, v.f * Math.pow(2, semi / 12), v.f * Math.pow(2, (semi - 1) / 12), v.wave), 0.004, 0.065, 2);
      if (v.vib) b = vibrato(b, v.vib * 3, 0.0008);
      return mix(0.08, [gain(b, 0.6), 0], [gain(env(bp(noise(0.05, 300 + i * 7 + v.f), 3500, 2), 0.002, 0.045), v.scrib), 0]);
    };
  });
}

function wav(b: Buf): Buffer {
  const n = b.length, buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(b[i] * 32767))), 44 + i * 2);
  return buf;
}

mkdirSync(OUT, { recursive: true });
const tmp = join(tmpdir(), 'atlas-sfx');
mkdirSync(tmp, { recursive: true });
let n = 0;
const only = process.argv.slice(2);
for (const [id, make] of Object.entries(R)) {
  if (only.length && !only.some((o) => id.startsWith(o))) continue;
  const b = normalize(make(), id.startsWith('voz_') ? 0.6 : id.startsWith('ui_') ? 0.55 : 0.85);
  // tiny fade-out to avoid clicks
  for (let i = 0; i < Math.min(200, b.length); i++) b[b.length - 1 - i] *= i / 200;
  const w = join(tmp, `${id}.wav`);
  writeFileSync(w, wav(b));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', w, '-c:a', 'libvorbis', '-q:a', '5', join(OUT, `${id}.ogg`)]);
  n++;
}
rmSync(tmp, { recursive: true, force: true });
console.log(`[sfx] ${n} efeitos → assets/sfx`);
