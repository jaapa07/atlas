/**
 * SVG → WebP pipeline.
 *
 * Every authored SVG under assets/art is rendered once here. Files may split into
 * cut-out parts: a part is a top-level block written as
 *   <g id="p:NAME" ...> ... </g><!--/p:NAME-->
 * and is exported on its own, cropped to its bounds, with its offset recorded so the
 * runtime can reassemble the puppet exactly as drawn.
 *
 * The root <svg> may carry data-atlas="border:6;grain:1;scale:2" to tune the
 * white cut-paper border (px at output scale), the paper grain multiply and the scale.
 *
 * Output: public/gen/*.webp + public/gen/manifest.json
 */
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(import.meta.dirname, '..');
const SRC = join(ROOT, 'assets/art');
const OUT = join(ROOT, 'public/gen');
const MANIFEST = join(OUT, 'manifest.json');
const VERSION = 7; // bump to force a full rebuild when the pipeline changes

export interface PartEntry { file: string; x: number; y: number; w: number; h: number }
export interface AssetEntry { w: number; h: number; hash: string; parts: Record<string, PartEntry> }
export interface Manifest { version: number; assets: Record<string, AssetEntry> }

interface Opts { border: number; grain: number; scale: number; pad: number; tile: number; polish: number }

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (name.endsWith('.svg')) out.push(p);
  }
  return out.sort();
}

function parseOpts(svg: string): Opts {
  const o: Opts = { border: 6, grain: 1, scale: 2, pad: 0, tile: 0, polish: 1 };
  const m = svg.match(/data-atlas="([^"]*)"/);
  if (m) for (const kv of m[1].split(';')) {
    const [k, v] = kv.split(':').map((s) => s.trim());
    if (k && v !== undefined && k in o) (o as unknown as Record<string, number>)[k] = Number(v);
  }
  return o;
}

function viewBox(svg: string): { w: number; h: number } {
  const m = svg.match(/viewBox="\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s*"/);
  if (!m) throw new Error('svg without viewBox');
  return { w: Number(m[3]), h: Number(m[4]) };
}

function splitParts(svg: string): { name: string; svg: string; border?: number }[] {
  const re = /<g id="p:([\w]+)"[\s\S]*?<\/g><!--\/p:\1-->/g;
  const first = svg.search(/<g id="p:/);
  if (first < 0) return [{ name: 'main', svg }];
  const prefix = svg.slice(0, first);
  const parts: { name: string; svg: string; border?: number }[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(svg))) {
    const b = m[0].slice(0, m[0].indexOf('>')).match(/data-border="(\d+)"/);
    parts.push({ name: m[1], svg: `${prefix}${m[0]}</svg>`, border: b ? Number(b[1]) : undefined });
  }
  return parts;
}

let grainTile: { data: Buffer; w: number; h: number } | null = null;
function grain(): { data: Buffer; w: number; h: number } {
  if (grainTile) return grainTile;
  const svg = readFileSync(join(SRC, 'paper/grain_fiber.svg'), 'utf8');
  const r = new Resvg(svg, { fitTo: { mode: 'original' } }).render();
  grainTile = { data: Buffer.from(r.pixels), w: r.width, h: r.height };
  return grainTile;
}

/** Dilate an alpha mask with a disk, giving the scissor-cut white margin. */
function dilate(alpha: Uint8Array, w: number, h: number, r: number): Uint8Array {
  if (r <= 0) return alpha;
  const out = new Uint8Array(w * h);
  // horizontal pass with run lengths per row offset of the disk
  const offs: number[] = [];
  for (let dy = -r; dy <= r; dy++) offs.push(Math.floor(Math.sqrt(r * r - dy * dy)));
  // precompute horizontal max for each half-width k used
  const widths = [...new Set(offs)];
  const hmax = new Map<number, Uint8Array>();
  for (const k of widths) {
    const buf = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        let m = 0;
        const x0 = Math.max(0, x - k), x1 = Math.min(w - 1, x + k);
        for (let xx = x0; xx <= x1; xx++) { const a = alpha[row + xx]; if (a > m) { m = a; if (m === 255) break; } }
        buf[row + x] = m;
      }
    }
    hmax.set(k, buf);
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let m = 0;
      for (let i = 0; i < offs.length; i++) {
        const yy = y + i - r;
        if (yy < 0 || yy >= h) continue;
        const a = hmax.get(offs[i])![yy * w + x];
        if (a > m) { m = a; if (m === 255) break; }
      }
      out[y * w + x] = m;
    }
  }
  return out;
}

/** 3×3 box blur, enough to anti-alias the dilated cut line. */
function boxBlur(a: Uint8Array, w: number, h: number): Uint8Array {
  const out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0, n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
      s += a[yy * w + xx]; n++;
    }
    out[y * w + x] = Math.round(s / n);
  }
  return out;
}

const INK = [42, 34, 48];

function polish(src: Buffer, alpha: Uint8Array, w: number, h: number, o: Opts): void {
  const d = Math.max(3, Math.round(4 * o.scale));
  const at = (x: number, y: number): number => (x < 0 || y < 0 || x >= w || y >= h ? 0 : alpha[y * w + x] / 255);
  let lit: Uint8Array = new Uint8Array(w * h), shade: Uint8Array = new Uint8Array(w * h);
  let top = h, bot = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = alpha[y * w + x] / 255;
    if (a <= 0) continue;
    if (y < top) top = y; if (y > bot) bot = y;
    lit[y * w + x] = Math.round(255 * a * (1 - at(x - d, y - d)));
    shade[y * w + x] = Math.round(255 * a * (1 - at(x + d, y + d)));
  }
  for (let k = 0; k < 3; k++) { lit = boxBlur(lit, w, h); shade = boxBlur(shade, w, h); }
  const span = Math.max(1, bot - top);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!alpha[i]) continue;
    let r = src[i * 4], g = src[i * 4 + 1], b = src[i * 4 + 2];
    const L = 0.299 * r + 0.587 * g + 0.114 * b;
    const dark = L < 70; // ink lines stay ink
    const sat = dark ? 1 : 1.24;
    r = L + (r - L) * sat; g = L + (g - L) * sat; b = L + (b - L) * sat;
    const t = (y - top) / span, tone = dark ? 1 : 1.08 - 0.2 * t;
    r *= tone; g *= tone; b *= tone;
    if (!dark) {
      const l = (lit[i] / 255) * 0.55, s = (shade[i] / 255) * 0.28;
      r = (r + (255 - r) * l) * (1 - s); g = (g + (255 - g) * l) * (1 - s); b = (b + (255 - b) * l) * (1 - s);
    }
    src[i * 4] = Math.max(0, Math.min(255, r)); src[i * 4 + 1] = Math.max(0, Math.min(255, g)); src[i * 4 + 2] = Math.max(0, Math.min(255, b));
  }
}

async function renderPart(svg: string, o: Opts, outFile: string): Promise<{ x: number; y: number; w: number; h: number; pw: number; ph: number } | null> {
  if (o.polish > 0 && !o.tile) svg = svg.replace(/stroke-width(="|:\s*)([\d.]+)/g, (_m, q: string, v: string) => `stroke-width${q}${(Number(v) * 1.3).toFixed(2)}`);
  const r = new Resvg(svg, { fitTo: { mode: 'zoom', value: o.scale }, shapeRendering: 2, textRendering: 1 }).render();
  const W = r.width, H = r.height;
  const px = Buffer.from(r.pixels);
  // bounds of visible pixels
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (px[(y * W + x) * 4 + 3] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) return null;
  const pad = o.tile ? 0 : o.border + 3 + o.pad; // tile:1 → exact edges for repeating 3D textures
  const cx0 = x0 - pad, cy0 = y0 - pad;
  const cw = x1 - x0 + 1 + pad * 2, ch = y1 - y0 + 1 + pad * 2;
  const src = Buffer.alloc(cw * ch * 4);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const sx = cx0 + x, sy = cy0 + y;
    if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
    px.copy(src, (y * cw + x) * 4, (sy * W + sx) * 4, (sy * W + sx) * 4 + 4);
  }
  // premultiplied → straight alpha
  for (let i = 0; i < cw * ch; i++) {
    const a = src[i * 4 + 3];
    if (a > 0 && a < 255) for (let c = 0; c < 3; c++) src[i * 4 + c] = Math.min(255, Math.round((src[i * 4 + c] * 255) / a));
  }
  const alpha = new Uint8Array(cw * ch);
  for (let i = 0; i < cw * ch; i++) alpha[i] = src[i * 4 + 3];
  // "polished" look: bold ink contour round the silhouette, livelier colour, a glossy rim light up-left,
  // a soft shade down-right and a top-to-bottom tone so every cut-out reads as a rounded, glossy sticker
  if (o.polish > 0 && !o.tile) polish(src, alpha, cw, ch, o);
  const ink = o.polish > 0 && !o.tile && o.border > 0 ? boxBlur(dilate(alpha, cw, ch, Math.max(3, Math.round(2.6 * o.scale))), cw, ch) : null;
  const mask = dilate(alpha, cw, ch, o.border);
  // soften the cut edge a touch
  const soft = o.border > 0 ? boxBlur(mask, cw, ch) : mask;
  const g = o.grain > 0 ? grain() : null;
  const out = Buffer.alloc(cw * ch * 4);
  const paper = [251, 248, 238];
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const i = y * cw + x;
    const a = src[i * 4 + 3] / 255;
    const ma = Math.max(soft[i] / 255, a);
    const ia = ink ? ink[i] / 255 : 0;
    const bg0 = paper[0] * (1 - ia) + INK[0] * ia, bg1 = paper[1] * (1 - ia) + INK[1] * ia, bg2 = paper[2] * (1 - ia) + INK[2] * ia;
    let r0 = bg0 * (1 - a) + src[i * 4] * a;
    let g0 = bg1 * (1 - a) + src[i * 4 + 1] * a;
    let b0 = bg2 * (1 - a) + src[i * 4 + 2] * a;
    if (o.border <= 0) { r0 = src[i * 4]; g0 = src[i * 4 + 1]; b0 = src[i * 4 + 2]; }
    if (g) {
      const gi = (((y + cy0 + 37) % g.h) * g.w + ((x + cx0 + 11) % g.w)) * 4;
      const v = g.data[gi] / 255; // 0..1, mid ~0.5
      const k = 1 + (v - 0.5) * 0.22 * o.grain;
      r0 *= k; g0 *= k; b0 *= k;
    }
    out[i * 4] = Math.max(0, Math.min(255, r0));
    out[i * 4 + 1] = Math.max(0, Math.min(255, g0));
    out[i * 4 + 2] = Math.max(0, Math.min(255, b0));
    out[i * 4 + 3] = Math.round((o.border > 0 ? ma : a) * 255);
  }
  await sharp(out, { raw: { width: cw, height: ch, channels: 4 } }).webp({ quality: 90, alphaQuality: 95, effort: 4 }).toFile(outFile);
  return { x: cx0 / o.scale, y: cy0 / o.scale, w: cw / o.scale, h: ch / o.scale, pw: cw, ph: ch };
}

async function main(): Promise<void> {
  mkdirSync(OUT, { recursive: true });
  const prev: Manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : { version: 0, assets: {} };
  const fresh = prev.version === VERSION;
  const man: Manifest = { version: VERSION, assets: {} };
  const files = walk(SRC).filter((f) => !f.includes('/paper/grain_'));
  let built = 0;
  for (const f of files) {
    const id = relative(SRC, f).replace(/\.svg$/, '').replaceAll('\\', '/');
    const text = readFileSync(f, 'utf8');
    const hash = createHash('sha1').update(text).digest('hex').slice(0, 12);
    const old = prev.assets[id];
    if (fresh && old && old.hash === hash && Object.values(old.parts).every((p) => existsSync(join(OUT, p.file)))) {
      man.assets[id] = old;
      continue;
    }
    const o = parseOpts(text);
    if (/(^|\/)(chao_[\w]*|ceu[\w]*|mar|fundo[\w]*)$|^textures\/|^paper\//.test(id)) o.polish = 0;
    const vb = viewBox(text);
    const entry: AssetEntry = { w: vb.w, h: vb.h, hash, parts: {} };
    for (const part of splitParts(text)) {
      const file = `${id.replaceAll('/', '__')}${part.name === 'main' ? '' : '.' + part.name}.webp`;
      const res = await renderPart(part.svg, part.border === undefined ? o : { ...o, border: part.border }, join(OUT, file));
      if (!res) throw new Error(`${id}:${part.name} rendered empty`);
      entry.parts[part.name] = { file, x: res.x, y: res.y, w: res.w, h: res.h };
    }
    man.assets[id] = entry;
    built++;
  }
  writeFileSync(MANIFEST, JSON.stringify(man));
  console.log(`[rasterize] ${files.length} svg, ${built} rebuilt → public/gen`);
}

main().catch((e) => { console.error(e); process.exit(1); });
