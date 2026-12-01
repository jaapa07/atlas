/** Dev helper: assemble a part-split asset as drawn (selected parts) into a PNG for visual review. */
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const ROOT = join(import.meta.dirname, '..');
const man = JSON.parse(readFileSync(join(ROOT, 'public/gen/manifest.json'), 'utf8'));
const [id, out, partsArg, bg] = process.argv.slice(2);
const a = man.assets[id];
const scale = 2;
const names = partsArg && partsArg !== 'all' ? partsArg.split(',') : Object.keys(a.parts);
const W = Math.ceil(a.w * scale) + 40, H = Math.ceil(a.h * scale) + 40;
const comps = names.map((n) => { const p = a.parts[n]; return { input: join(ROOT, 'public/gen', p.file), left: Math.round(p.x * scale) + 20, top: Math.round(p.y * scale) + 20 }; });
await sharp({ create: { width: W, height: H, channels: 4, background: bg ?? '#7f9c78' } }).composite(comps).png().toFile(out);
console.log('ok', out);
