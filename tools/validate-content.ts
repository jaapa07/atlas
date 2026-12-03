/**
 * Content validator — runs in `npm run build` and fails on any broken reference:
 * sprites/parts in the raster manifest, rigs, clips, scripts, items, techniques, tutorials,
 * enemies, rooms, music, SFX, VFX and icons referenced by data or by code.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ROOMS } from '../src/data/rooms';
import { hasModelId } from '../src/data/model_ids';
import { RIGS } from '../src/data/rigs';
import { CLIPS } from '../src/data/anims';
import { SCRIPTS } from '../src/data/scripts';
import { ITEMS, KEY_ITEMS } from '../src/data/items';
import { TECHNIQUES } from '../src/data/techniques';
import { TUTORIALS } from '../src/data/tutorials';
import { ENEMIES } from '../src/data/enemies';
import { VFX } from '../src/data/vfx';
import { ICONS } from '../src/ui/icons';
import { BADGES } from '../src/data/badges';
import { QUESTS } from '../src/data/quests';
import { SHOPS } from '../src/data/shops';
import { PARTNERS } from '../src/data/partners';
import type { Step } from '../src/data/script';
import { TOWER } from '../src/data/tower';
import { RECIPES } from '../src/data/recipes';
import { MUSIC as MUSIC_LIST } from '../src/data/music';

const ROOT = join(import.meta.dirname, '..');
const errors: string[] = [];
const err = (m: string): void => { errors.push(m); };

const manPath = join(ROOT, 'public/gen/manifest.json');
if (!existsSync(manPath)) { console.error('manifesto ausente: rode npm run assets'); process.exit(1); }
const man = JSON.parse(readFileSync(manPath, 'utf8')) as { assets: Record<string, { parts: Record<string, unknown> }> };
const hasPart = (id: string, part = 'main'): boolean => !!man.assets[id]?.parts[part];
const need = (id: string, part: string | undefined, where: string): void => { if (!hasPart(id, part ?? 'main')) err(`${where}: sprite ${id}:${part ?? 'main'} não existe`); };

const files = (dir: string, ext: string): Set<string> => new Set(existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(ext)).map((f) => f.replace(ext, '')) : []);
const MUSIC = files(join(ROOT, 'assets/music/out'), '.ogg');
const SFX = files(join(ROOT, 'assets/sfx'), '.ogg');

// ---------------------------------------------------------------- rigs & clips
for (const [id, rig] of Object.entries(RIGS)) {
  if (rig.model) {
    // 3D paper model: its files must ship in public/, clips are mapped in model3d.ts
    for (const f of [rig.model.file, ...(rig.model.weapons ?? []).map((w) => w.file)]) if (!existsSync(join(ROOT, 'public/kaykit/esqueletos', `${f}.glb`))) err(`rig ${id}: modelo ${f}.glb ausente`);
    continue;
  }
  for (const p of rig.parts) {
    need(rig.asset, p.name, `rig ${id}`);
    if (p.parent && !rig.parts.some((q) => q.name === p.parent)) err(`rig ${id}: pai ${p.parent} inexistente`);
  }
  const set = CLIPS[rig.clips];
  if (!set) err(`rig ${id}: conjunto de clipes ${rig.clips} inexistente`);
  else if (!set[rig.idle ?? 'idle']) err(`rig ${id}: clipe idle ausente`);
  if (rig.voice) for (let i = 1; i <= 3; i++) if (!SFX.has(`voz_${rig.voice}_${i}`)) err(`rig ${id}: voz voz_${rig.voice}_${i} ausente`);
  for (const [cn, clip] of Object.entries(set ?? {})) for (const tr of Object.keys(clip.tracks)) {
    if (tr !== 'root' && !rig.parts.some((p) => p.name === tr) && !['arm_l', 'arm_r', 'leg_l', 'leg_r', 'scarf_tail', 'body', 'head', 'star', 'disc', 'wing_back', 'wing_front', 'tag', 'scepter'].includes(tr)) err(`clipe ${rig.clips}.${cn}: trilha ${tr} sem parte`);
  }
}

// ---------------------------------------------------------------- scripts
const actorsKnown = new Set(['tomo', 'rosinha', 'narrador', ...Object.keys(RIGS), ...Object.values(ROOMS).flatMap((r) => r.npcs.map((n) => n.id))]);
const clipOk = (rigId: string | undefined, clip: string): boolean => !rigId || !!CLIPS[RIGS[rigId]?.clips]?.[clip];
function checkSteps(steps: Step[], where: string, actors: Map<string, string>): void {
  for (const s of steps) {
    if ('say' in s) { if (!actors.has(s.say) && !actorsKnown.has(s.say)) err(`${where}: fala de ator desconhecido ${s.say}`); }
    else if ('choice' in s) { if (s.choice.length !== s.branches.length) err(`${where}: escolha com ramos faltando`); s.branches.forEach((b) => checkSteps(b, where, actors)); }
    else if ('goto' in s) { if (!ROOMS[s.goto]) err(`${where}: sala ${s.goto} inexistente`); }
    else if ('spawn' in s) { if (!RIGS[s.rig]) err(`${where}: rig ${s.rig} inexistente`); actors.set(s.spawn, s.rig); if (s.clip && !clipOk(s.rig, s.clip)) err(`${where}: clipe ${s.clip} inexistente para ${s.rig}`); }
    else if ('battle' in s) { for (const e of s.battle) if (!ENEMIES[e]) err(`${where}: inimigo ${e} inexistente`); if (s.music && !MUSIC.has(s.music)) err(`${where}: música ${s.music} ausente`); }
    else if ('anim' in s) { const rig = actors.get(s.anim) ?? (s.anim === 'tomo' ? 'tomo' : s.anim === 'rosinha' ? 'rosinha' : undefined); if (!clipOk(rig, s.clip)) err(`${where}: clipe ${s.clip} inexistente para ${s.anim}`); }
    else if ('give' in s) { if (!ITEMS[s.give] && !KEY_ITEMS[s.give]) err(`${where}: item ${s.give} inexistente`); }
    else if ('technique' in s) { if (!TECHNIQUES[s.technique]) err(`${where}: técnica ${s.technique} inexistente`); }
    else if ('music' in s) { if (s.music && !MUSIC.has(s.music)) err(`${where}: música ${s.music} ausente`); }
    else if ('sfx' in s) { if (!SFX.has(s.sfx)) err(`${where}: sfx ${s.sfx} ausente`); }
    else if ('vfx' in s) { if (!VFX[s.vfx]) err(`${where}: vfx ${s.vfx} inexistente`); }
    else if ('tutorial' in s) { if (!TUTORIALS[s.tutorial]) err(`${where}: tutorial ${s.tutorial} inexistente`); }
    else if ('if' in s) { checkSteps(s.then, where, actors); if (s.else) checkSteps(s.else, where, actors); }
    else if ('badge' in s) { if (!BADGES[s.badge]) err(`${where}: emblema ${s.badge}`); }
    else if ('shop' in s) { if (!SHOPS[s.shop]) err(`${where}: loja ${s.shop}`); }
    else if ('quest' in s) { if (!QUESTS[s.quest]) err(`${where}: pedido ${s.quest}`); }
    else if ('partner' in s) { if (!PARTNERS[s.partner]) err(`${where}: parceiro ${s.partner}`); }
  }
}

const referenced = new Set<string>();
for (const [id, room] of Object.entries(ROOMS)) {
  const w = `sala ${id}`;
  need(room.ground, 'main', w);
  need(room.backdrop.id, 'main', w);
  if (!MUSIC.has(room.music)) err(`${w}: música ${room.music} ausente`);
  const groundSvg = join(ROOT, 'assets/art', `${room.ground}.svg`);
  if (!existsSync(groundSvg) || !readFileSync(groundSvg, 'utf8').includes('id="outline"')) err(`${w}: chão sem #outline`);
  for (const p of room.props) { if (p.model) { if (!hasModelId(p.model)) err(`${w}: modelo ${p.model} não existe`); continue; } for (const part of p.parts ?? ['main']) need(p.sprite, part, `${w} prop`); }
  const actors = new Map<string, string>();
  for (const n of room.npcs) { if (!RIGS[n.rig]) err(`${w}: rig ${n.rig}`); actors.set(n.id, n.rig); referenced.add(n.talk); }
  for (const e of room.enemies) for (const p of e.party) if (!ENEMIES[p]) err(`${w}: inimigo ${p}`);
  for (const x of room.exits) if (!ROOMS[x.to]) err(`${w}: saída para ${x.to} inexistente`);
  for (const o of room.objects) {
    if (o.kind === 'inspect' || o.kind === 'trigger') referenced.add(o.script);
    if (o.kind === 'door') { if (o.script) referenced.add(o.script); if (o.locked) referenced.add(o.locked); if (o.to && !ROOMS[o.to]) err(`${w}: porta para ${o.to}`); }
    if (o.kind === 'gate' && !ROOMS[o.to]) err(`${w}: portão para ${o.to}`);
    if (o.kind === 'chest') { if (o.script) referenced.add(o.script); if (o.item && !ITEMS[o.item] && !KEY_ITEMS[o.item]) err(`${w}: baú com item ${o.item}`); if (o.technique && !TECHNIQUES[o.technique]) err(`${w}: baú com técnica ${o.technique}`); }
    if (o.kind === 'tear' && o.fix === 'escada' && !o.ramp) err(`${w}: rasgo de escada sem rampa`);
    if (o.kind === 'chest' && o.badge && !BADGES[o.badge]) err(`${w}: baú com emblema ${o.badge}`);
    if (o.kind === 'pickup') { if (!ITEMS[o.item] && !KEY_ITEMS[o.item]) err(`${w}: coletável ${o.item}`); const [a, pp] = o.sprite.split(':'); need(a, pp, `${w} coletável`); }
    if ((o.kind === 'latch' || o.kind === 'weight') && o.script) referenced.add(o.script);
  }
  if (room.onEnter) referenced.add(room.onEnter.script);
  if (room.puzzle) { referenced.add(room.puzzle.script); for (const id2 of room.puzzle.order) if (!room.objects.some((o) => o.id === id2)) err(`${w}: placa ${id2} do enigma não existe`); }
  for (const [sid, steps] of Object.entries(SCRIPTS)) checkSteps(steps, `roteiro ${sid}`, new Map(actors));
}

// scripts named directly in code
const codeFiles: string[] = [];
const walk = (d: string): void => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.ts')) codeFiles.push(p); } };
walk(join(ROOT, 'src'));
const code = codeFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
for (const m of code.matchAll(/SCRIPTS(?:\.(\w+)|\['(\w+)'\])/g)) referenced.add(m[1] ?? m[2]);
for (const s of referenced) if (!SCRIPTS[s]) err(`roteiro ${s} referenciado mas inexistente`);
for (const m of code.matchAll(/sfx\('([\w]+)'/g)) if (!SFX.has(m[1])) err(`código: sfx ${m[1]} ausente`);
for (const m of code.matchAll(/(?:audio\.play|audio\.swap)\('([\w]+)'/g)) if (!MUSIC.has(m[1])) err(`código: música ${m[1]} ausente`);
for (const m of code.matchAll(/vfx\.spawn\('([\w]+)'/g)) if (!VFX[m[1]]) err(`código: vfx ${m[1]} inexistente`);
for (const m of code.matchAll(/paperSprite\('([\w/]+)',\s*'(\w+)'/g)) need(m[1], m[2], 'código');
for (const m of code.matchAll(/icon\('(\w+)'\)/g)) if (!ICONS[m[1]]) err(`código: ícone ${m[1]} inexistente`);

// data cross refs
for (const [id, v] of Object.entries(VFX)) for (const sp of v.sprites) { const [a, p] = sp.split(':'); need(a, p, `vfx ${id}`); }
for (const [id, e] of Object.entries(ENEMIES)) { if (!RIGS[e.rig]) err(`inimigo ${id}: rig ${e.rig}`); for (const [d] of e.drops ?? []) if (!ITEMS[d]) err(`inimigo ${id}: drop ${d}`); }
for (const [id, it] of Object.entries({ ...ITEMS, ...KEY_ITEMS })) if (!ICONS[it.icon]) err(`item ${id}: ícone ${it.icon}`);
for (const [id, t] of Object.entries(TECHNIQUES)) if (!ICONS[t.icon]) err(`técnica ${id}: ícone ${t.icon}`);

for (const sh of Object.values(SHOPS)) { for (const i of sh.items) if (!ITEMS[i]) err(`loja ${sh.id}: item ${i}`); for (const b of sh.badges) if (!BADGES[b]) err(`loja ${sh.id}: emblema ${b}`); }
for (const q of Object.values(QUESTS)) { for (const i of Object.keys(q.reward.items ?? {})) if (!ITEMS[i] && !KEY_ITEMS[i]) err(`pedido ${q.id}: item ${i}`); if (q.reward.badge && !BADGES[q.reward.badge]) err(`pedido ${q.id}: emblema ${q.reward.badge}`); }
for (const p of Object.values(PARTNERS)) { if (!RIGS[p.rig]) err(`parceiro ${p.id}: rig`); for (const part of Object.values(p.levelPart ?? {})) need(RIGS[p.rig].asset, part, `parceiro ${p.id}`); }

// post-game: tower floors, Ateliê recipes and the sound gallery
if (TOWER.length !== 50) err(`torre: ${TOWER.length} páginas (esperado 50)`);
TOWER.forEach((f, i) => { for (const e of f.party) if (!ENEMIES[e]) err(`torre página ${i + 1}: inimigo ${e}`); if (f.music && !MUSIC.has(f.music)) err(`torre página ${i + 1}: música ${f.music}`); for (const it of Object.keys(f.reward?.items ?? {})) if (!ITEMS[it]) err(`torre página ${i + 1}: item ${it}`); if (f.reward?.badge && !BADGES[f.reward.badge]) err(`torre página ${i + 1}: emblema ${f.reward.badge}`); });
for (const r of RECIPES) { for (const it of Object.keys(r.needs)) if (!ITEMS[it] && !KEY_ITEMS[it]) err(`receita ${r.id}: ingrediente ${it}`); if (r.gives.item && !ITEMS[r.gives.item]) err(`receita ${r.id}: produto ${r.gives.item}`); if (r.gives.badge && !BADGES[r.gives.badge]) err(`receita ${r.id}: emblema ${r.gives.badge}`); }
for (const m of MUSIC_LIST) if (!MUSIC.has(m.id)) err(`galeria de som: faixa ${m.id} sem arquivo`);
for (const id of MUSIC) if (!MUSIC_LIST.some((m) => m.id === id)) err(`galeria de som: faixa ${id} fora da lista`);

// placeholders are forbidden in delivered content
for (const f of codeFiles) {
  const t = readFileSync(f, 'utf8');
  if (/\b(TODO|FIXME)\b/.test(t) || /lorem ipsum|placeholder/i.test(t)) err(`${f.replace(ROOT + '/', '')}: contém marcador de placeholder/TODO`);
}

if (errors.length) {
  console.error(`[validate] ${errors.length} problema(s):\n - ${errors.join('\n - ')}`);
  process.exit(1);
}
console.log(`[validate] ok · ${Object.keys(ROOMS).length} salas · ${Object.keys(SCRIPTS).length} roteiros · ${Object.keys(RIGS).length} rigs · ${SFX.size} sfx · ${MUSIC.size} músicas · ${Object.keys(man.assets).length} artes`);
