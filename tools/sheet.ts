/** Dev helper: tile several PNGs into one review sheet. */
import sharp from 'sharp';
const [out, ...files] = process.argv.slice(2);
const H = 300;
const imgs = await Promise.all(files.map(async (f) => { const b = await sharp(f).resize({ height: H }).png().toBuffer(); const m = await sharp(b).metadata(); return { b, w: m.width! }; }));
const W = imgs.reduce((s, i) => s + i.w + 10, 10);
let x = 10; const comps = imgs.map((i) => { const c = { input: i.b, left: x, top: 10 }; x += i.w + 10; return c; });
await sharp({ create: { width: W, height: H + 20, channels: 4, background: '#6f8c6a' } }).composite(comps).png().toFile(out);
