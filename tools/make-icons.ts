/** Rasterizes the authored app icon (assets/icon/app.svg) into the PWA icon sizes under public/icons. */
import sharp from 'sharp';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const ROOT = join(import.meta.dirname, '..');
const svg = readFileSync(join(ROOT, 'assets/icon/app.svg'));
const out = join(ROOT, 'public/icons');
mkdirSync(out, { recursive: true });
for (const s of [192, 512]) await sharp(svg, { density: 300 }).resize(s, s).png().toFile(join(out, `icon-${s}.png`));
await sharp(svg, { density: 300 }).resize(180, 180).png().toFile(join(out, 'apple-touch-icon.png'));
console.log('[icons] 192, 512, 180 → public/icons');
