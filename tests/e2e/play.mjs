// Playtest de ponta a ponta (Playwright): novo jogo → intro → Praça → Rua → Oficina (Pena) → redesenhar o rasgo →
// batalha tutorial (comandos reais) → salvar no Marcador → recarregar a página → conferir que o estado voltou.
// Uso: npm run build && npm run e2e   (sobe o `vite preview` sozinho na porta 4180)
// Requer o Playwright instalado (o mesmo usado para os screenshots). Parâmetros: E2E_TS=3 para máquinas sem GPU.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const PORT = 4180;
const TS = process.env.E2E_TS ?? '3';
const SHOTS = new URL('./shots/', import.meta.url).pathname;
mkdirSync(SHOTS, { recursive: true });

const server = process.env.ATLAS_HTML ? null : spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview','--host','127.0.0.1', '--port', String(PORT), '--strictPort'], { stdio: 'inherit' });
const fail = (msg) => { console.error(`✗ ${msg}`); process.exitCode = 1; };
const ok = (msg) => console.log(`✓ ${msg}`);

try {
  await new Promise((r) => setTimeout(r, 2500));
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox','--disable-accelerated-2d-canvas','--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await browser.newPage({ locale: 'pt-BR', viewport: { width: 960, height: 540 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  // start from a clean slate once; the reload later must keep the save
  await p.addInitScript(() => { try { if (!sessionStorage.getItem('e2e')) { localStorage.clear(); sessionStorage.setItem('e2e', '1'); } } catch { /* ignore */ } });
  await p.goto(process.env.ATLAS_HTML ? process.env.ATLAS_HTML + '?ts=' + TS + '&noenc' : `http://127.0.0.1:${PORT}/?ts=${TS}&noenc`); // sem encontros no mapa: a batalha verificada é a do tutorial, que é roteirizada

  const state = () => p.evaluate(() => { const a = window.atlas; return a && a.world ? { mode: a.mode, room: a.world.room?.id, x: a.world.pos.x, z: a.world.pos.z, busy: a.world.busy } : { mode: a?.mode }; });
  const ui = () => p.evaluate(() => !!document.querySelector('.balloon, .card-screen, .tutorial, .victory-card, .menu'));
  const tap = async (k = 'Space') => { await p.keyboard.down(k); await p.waitForTimeout(60); await p.keyboard.up(k); };
  /** Press A while any dialogue/card/menu/battle keeps the world busy (up to maxMs). */
  const advance = async (maxMs = 120000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < maxMs) {
      const s = await state();
      if (!(await ui()) && !s.busy && s.mode !== 'battle') { await p.waitForTimeout(600); if (!(await ui()) && !(await state()).busy) return; }
      if (await ui()) await tap(); else await p.waitForTimeout(200);
      await p.waitForTimeout(300);
    }
  };
  /** Walks to (x, z) one axis at a time; near the target it pulses the key so low frame rates don't overshoot. */
  const walkTo = async (x, z, maxMs = 180000) => {
    const t0 = Date.now();
    const keys = ['KeyA', 'KeyD', 'KeyW', 'KeyS'];
    const release = async () => { for (const k of keys) await p.keyboard.up(k); };
    const room0 = (await state()).room;
    while (Date.now() - t0 < maxMs) {
      const s = await state();
      if (s.room !== room0) { await release(); return s; }
      if (s.mode === 'battle') { await release(); await fight(); }
      if (s.busy || (await ui())) { await release(); await advance(30000); const s2 = await state(); if (s2.room !== room0) return s2; continue; }
      const dx = x - s.x, dz = z - s.z;
      if (Math.abs(dx) <= 0.3 && Math.abs(dz) <= 0.3) break;
      const far = Math.abs(dx) > 1.2 || Math.abs(dz) > 1.2;
      // far away: walk diagonally (slides along obstacles); close: one axis at a time in short pulses
      const press = far
        ? [Math.abs(dx) > 0.3 ? (dx > 0 ? 'KeyD' : 'KeyA') : null, Math.abs(dz) > 0.3 ? (dz > 0 ? 'KeyS' : 'KeyW') : null].filter(Boolean)
        : [Math.abs(dz) > 0.3 ? (dz > 0 ? 'KeyS' : 'KeyW') : (dx > 0 ? 'KeyD' : 'KeyA')];
      await release();
      for (const k of press) await p.keyboard.down(k);
      await p.waitForTimeout(far ? 200 : 60);
      for (const k of press) await p.keyboard.up(k);
    }
    await release();
    if (process.env.E2E_DEBUG) console.log('walkTo fim', x, z, JSON.stringify(await state()));
    return state();
  };
  /** Plays a battle reacting to every command widget with real timing. */
  const fight = async (maxMs = 300000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < maxMs) {
      const s = await p.evaluate(() => {
        const a = window.atlas; const q = (x) => document.querySelector(x);
        return { mode: a.mode, menu: !!q('.menu, .radial, .target-pin, .balloon, .victory-card, .card-screen, .tutorial'), lit: !!q('.cmd-moment.lit, .cmd-defend.lit, .cmd-aim.lit'), hold: !!q('.cmd-hold:not(.end)'), seq: [...document.querySelectorAll('.cmd-seq:not(.end) .stamp:not(.ok)')].map((e) => e.textContent)[0] ?? null, mash: !!q('.cmd-mash:not(.end)') };
      });
      if (s.mode !== 'battle' && !s.menu) return 'fim';
      if (s.lit) { await tap(); continue; }
      if (s.hold) { await p.keyboard.down('Space'); while ((await p.evaluate(() => { const f = document.querySelector('.cmd-hold .fill'); return f ? parseFloat(f.style.width || '0') : 999; })) < 79) await p.waitForTimeout(8); await p.keyboard.up('Space'); continue; }
      if (s.seq) { await tap({ '↑': 'KeyW', '↓': 'KeyS', '←': 'KeyA', '→': 'KeyD' }[s.seq] ?? 'Space'); continue; }
      if (s.mash) { await tap('KeyA'); await tap('KeyD'); continue; }
      if (s.menu) {
        // on Tomo's card wheel prefer the Pena: it works on fliers and spiky foes alike
        const onCarimbo = await p.evaluate(() => /Carimbo/.test(document.querySelector('.radial .rcard.on')?.textContent ?? ''));
        if (onCarimbo) { await tap('KeyD'); await p.waitForTimeout(150); }
        await tap(); await p.waitForTimeout(250); continue;
      }
      await p.waitForTimeout(30);
    }
    return 'tempo esgotado';
  };

  await p.waitForSelector('.menu-title-screen', { timeout: 60000 });
  ok('tela de título');
  await tap('Enter');
  await p.waitForTimeout(3000);
  await advance(240000);
  let s = await state();
  if (s.mode === 'world') ok(`intro concluída na sala ${s.room}`); else fail(`intro: modo ${s.mode}`);

  await walkTo(13.2, 2); await p.waitForTimeout(2500); await advance(30000);
  await walkTo(13.2, 2); await p.waitForTimeout(2500); await advance(30000);
  s = await state();
  if (s.room === 'rua') ok('Praça → Rua'); else fail(`esperava a Rua, está em ${s.room}`);

  const flag = (f) => p.evaluate((k) => window.atlas.game.state.flags[k] ?? 0, f);
  for (let i = 0; i < 3 && !(await flag('pena')); i++) {
    await walkTo(-4.5, -0.3); await tap('KeyW'); await tap('KeyE'); await p.waitForTimeout(800); await advance(90000);
  }
  if (await flag('pena')) ok('Oficina: Pena de Cartógrafo recebida'); else {
    fail('Oficina: sem a Pena'); await p.screenshot({ path: `${SHOTS}oficina_falhou.png` });
    if (process.env.E2E_DEBUG) console.log(await p.evaluate(() => { const w = window.atlas.world; const x = w.pos.x, z = w.pos.z, y = w.pos.y; return JSON.stringify({ x, y, z, up: w.walkable(x, z - 0.3, y), blockers: w.blockers.filter((b) => Math.abs((b.x0 + b.x1) / 2 - x) < 3 && Math.abs((b.z0 + b.z1) / 2 - z) < 3), actors: [...w.actors.keys()], penaT: w.penaT }); }));
  }
  await walkTo(5.0, 1.8);
  await p.keyboard.down('KeyK'); await p.waitForTimeout(6000); await p.keyboard.up('KeyK');
  await advance(30000);
  if (await flag('ponte_rua')) ok('Pena redesenhou a ponte do rasgo'); else fail('rasgo não foi redesenhado');
  await p.screenshot({ path: `${SHOTS}ponte.png` });
  await walkTo(9.4, 1.8); await p.waitForTimeout(500);
  await advance(8000);
  const res = await fight();
  await advance(60000);
  s = await state();
  if (res === 'fim' && s.mode === 'world' && (await flag('tutorial_batalha'))) ok('batalha tutorial vencida'); else fail(`batalha: ${res}, modo ${s.mode}, flag ${await flag('tutorial_batalha')}`);
  await p.screenshot({ path: `${SHOTS}depois_batalha.png` });

  // segue para o Largo da Biblioteca e salva no Marcador
  await advance(20000);
  for (let i = 0; i < 3 && (await state()).room !== 'largo'; i++) { await walkTo(13.2, 2); await p.waitForTimeout(2500); await advance(60000); }
  s = await state();
  if (s.room === 'largo') ok('Rua → Largo da Biblioteca'); else { fail(`esperava o Largo, está em ${s.room} (${s.x?.toFixed(1)}, ${s.z?.toFixed(1)})`); await p.screenshot({ path: `${SHOTS}largo_falhou.png` }); }
  await walkTo(6.6, 1.2);
  if (process.env.E2E_DEBUG) { console.log('antes de salvar', JSON.stringify(await state())); await p.screenshot({ path: `${SHOTS}antes_salvar.png` }); }
  await tap('KeyE'); await p.waitForTimeout(1200);
  await tap('Enter'); await p.waitForTimeout(1500); await advance(10000);
  const room = (await state()).room;
  const slotBefore = await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('atlas.save')));
  await p.reload();
  await p.waitForSelector('.menu-title-screen', { timeout: 60000 });
  const hasContinue = await p.evaluate(() => /Continuar/.test(document.querySelector('.menu-title-screen')?.textContent ?? ''));
  if (slotBefore.length && hasContinue) ok(`caderno salvo (${slotBefore.join(', ')}) e "Continuar" disponível após recarregar`); else fail(`salvamento: chaves ${JSON.stringify(slotBefore)}, continuar=${hasContinue}`);
  await tap('Enter'); await p.waitForTimeout(800); await tap('Enter'); await p.waitForTimeout(4000);
  const back = await state();
  if (slotBefore.length && back.room === room && back.mode === 'world') ok(`recarregado de volta em ${back.room}`); else fail(`recarregar: esperava ${room} a partir do caderno salvo, veio ${back.room}`);
  if (errors.length) fail(`erros na página: ${errors.slice(0, 3).join(' | ')}`); else ok('sem erros de JavaScript na página');
  await browser.close();
} catch (e) {
  fail(String(e?.stack ?? e));
} finally {
  server?.kill();
}
