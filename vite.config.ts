import { defineConfig, type Plugin } from 'vite';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

/**
 * Writes dist/sw.js after the build: the app shell and every texture are cached on install, everything else (art, music, sfx)
 * is cached as it is first used, and "Baixar para jogar offline" fetches the whole list on demand.
 */
function serviceWorker(): Plugin {
  let outDir = 'dist';
  return {
    name: 'atlas-sw',
    apply: 'build',
    configResolved(c) { outDir = c.build.outDir; },
    closeBundle() {
      const files: string[] = [];
      const walk = (d: string): void => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else files.push(relative(outDir, p).split('\\').join('/')); } };
      walk(outDir);
      const all = files.filter((f) => f !== 'sw.js').sort();
      const hash = createHash('sha1');
      for (const f of all) hash.update(f).update(readFileSync(join(outDir, f)));
      const version = hash.digest('hex').slice(0, 10);
      const shell = ['./', ...all.filter((f) => /^(index\.html|manifest\.webmanifest|icons\/|gen\/)|^assets\/.*\.(js|css|woff2)$/.test(f))];
      writeFileSync(join(outDir, 'sw.js'), `/* Atlas das Dobras — service worker (gerado no build) */
const VERSION = ${JSON.stringify(version)};
const PREFIX = 'atlas-' + self.registration.scope + '-';
const CACHE = PREFIX + VERSION;
const SHELL = ${JSON.stringify(shell)};
const ALL = ${JSON.stringify(all)};
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') { e.respondWith(fetch(r).catch(() => caches.match('./', { ignoreSearch: true, ignoreVary: true }))); return; }
  const keep = (res) => { if (res.ok && res.status === 200) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(r, copy)); } return res; };
  // content-hashed build files never change: cache first. Everything else (art manifest, textures, audio) can
  // change under the same name between builds: network first, the cache is only the offline fallback.
  if (new URL(r.url).pathname.includes('/assets/')) { e.respondWith(caches.match(r, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit || fetch(r).then(keep))); return; } // Vite hashes every file in assets/
  e.respondWith(fetch(r).then(keep).catch(() => caches.match(r, { ignoreSearch: true, ignoreVary: true })));
});
self.addEventListener('message', (e) => {
  if (!e.data || e.data.type !== 'cache-all') return;
  e.waitUntil((async()=>{
  const c = await caches.open(CACHE);
  let done = 0, failed = 0;
  for (const f of ALL) { try { if (!(await c.match(f))) await c.add(f); } catch (_) { failed++; } done++; if (done % 50 === 0 || done === ALL.length) e.source && e.source.postMessage({ type: 'cache-progress', done, failed, total: ALL.length }); }
  })());
});
`);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [serviceWorker()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1500,
    assetsInlineLimit: 0,
  },
  server: { host: true },
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
} as never);
