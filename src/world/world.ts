import { Landscape } from '../render/landscape';
/** Exploration: builds rooms from data, moves Tomo through the diorama, runs interactions and scripts. */
import * as THREE from 'three';
import { View } from '../render/view';
import { Puppet } from '../render/puppet';
import { Vfx } from '../render/vfx';
import { paperSprite, paperGround, paperBackdrop, paperDecal, asset, PPU, part } from '../render/paper';
import { ROOMS, type RoomDef, type ObjDef, type PropDef, type Rect, type EnemySpawn } from '../data/rooms';
import { ENEMIES } from '../data/enemies';
import { SCRIPTS } from '../data/scripts';
import { DRESSING } from '../data/dressing';
import { SEARCHABLE, EMPTY_LINES, lootFor, REGION_TIER, searchReach, SEARCH_RADIUS, searchKey, legacySearchKey } from '../data/search';
import { STAR_HIDDEN, STAR_TOTAL, STAR_PICKUPS } from '../data/stars';
import { tr, getLang } from '../core/i18n';
import { propNode, animatedParts, animateParts, stoneBlock, rockBlock, toon, inked } from '../render/models';
import type { Exit } from '../data/rooms';
import type { Step } from '../data/script';
import { RIGS } from '../data/rigs';
import { ITEMS, KEY_ITEMS } from '../data/items';
import { TECHNIQUES, ATLAS_TECHNIQUES } from '../data/techniques';
import { input, RUN_PUSH } from '../core/input';
import { audio, sfx } from '../core/audio';
import { game, flag, setFlag, effectiveQuality } from '../core/state';
import { test } from '../core/cond';
import { tw, wait, clamp, lerp } from '../core/tween';
import { ui, say, card, tutorial, toast, fade, el, markup, btnLabels, menu } from '../ui/ui';
import { atelieMenu } from '../ui/menus';
import { TOWER } from '../data/tower';
import { CHALLENGES } from '../data/arena';
import { count, checkAchievements } from '../core/achievements';
import { RESPAWN_ROOMS } from '../data/hunts';
import { Ambient, ambientFor, PaperClouds } from '../render/ambient';
import { LIFE, VillageLife } from '../render/village_life';
import { ForestDressing, wantsForest } from '../render/forest';
import { newHunts, recordKills } from '../core/hunts';
import { rollElite, goldify, type EliteTrait } from '../core/elite';
import { marcosFor } from '../battle/rules';
import { CollectGame, RhythmGame, TargetGame } from './minigames';
import { icon } from '../ui/icons';
import { hud } from '../ui/hud';
import { partner, joinPartner, levelUpPartner, healParty, hasBadge, tomoPower, setPartnerHp } from '../core/party';
import { PARTNERS } from '../data/partners';
import { BADGES } from '../data/badges';
import { QUESTS } from '../data/quests';
import { shopMenu, questBoard, onPartnerChanged } from '../ui/menus';

const TOUCH_SCREEN = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const OPEN_AIR = new Set(['petalas', 'folhas', 'areia', 'confete', 'espuma', 'neve']);
const CLOUD_Y = 0.6; // clouds float at this height on screen (normalized: 1 = top edge)
const SEA_WAVES: [number, number, number][] = [[-9, -3.4, 1.3], [-2.5, -4.4, 1.5], [4, -3.3, 1.3], [10, -4.6, 1.6]];
const TREE_SPRITES = /\/(arvore|arvore_b|pinheiro|arvore_musgo|palmeira|pinheiro_gelo)$/;

export type BattleResult = 'win' | 'lose' | 'flee';
export type ArenaRule = 'sem_tecnicas' | 'sem_itens' | 'intocavel' | 'sozinho' | 'fragil';
export interface BattleReq { rules?: ArenaRule[]; turns?: number; party: string[]; stage: string; elite?: EliteTrait; boss?: boolean; music?: string; tutorial?: boolean; noFlee?: boolean; firstStrike?: boolean | Strike; enemyFirst?: boolean }
/** How Tomo opened the fight on the map: Carimbo (X), jumping on the foe, or a Pena swing (B; safe on spikes). */
export type Strike = 'carimbo' | 'pulo' | 'pena';

interface Actor { id: string; puppet: Puppet; rig: string; talk?: string; x: number; z: number; wander?: { pts: [number, number][]; i: number; wait: number }; greet?: number }
interface MapEnemy { spawn: { id: string; party: string[]; patrol?: [number, number][] }; puppet: Puppet; elite?: EliteTrait; x: number; z: number; t: number; leg: number; stun: number; chasing: boolean }
interface TearRt { def: Extract<ObjDef, { kind: 'tear' }>; hole: THREE.Object3D; fixMesh: THREE.Object3D | null; fixed: boolean }
interface ObjRt { def: ObjDef; node: THREE.Object3D | null; done: boolean; extra?: Record<string, unknown> }

/** Ground decal stretched to lx × lz world units (local axes). */
function fitDecal(id: string, lx: number, lz: number): THREE.Object3D {
  const a = asset(id);
  const m = paperDecal(id, 'main', lx);
  const natZ = (a.h / PPU) * (lx / (a.w / PPU));
  m.scale.z = lz / natZ;
  return m;
}

/** Test tooling: `?noenc` disables map encounters so traversal/puzzle runs don't depend on battle timing. */
const NOENC = typeof location !== 'undefined' && new URLSearchParams(location.search).has('noenc');
const RADIUS = 0.34;
const STEP = 0.42;
const GRAV = -24;
const JUMP_V = 7.4;

/** Creatures that roam a region (no bosses), for respawned groups. */
const regionPools = new Map<string, string[]>();
function mixedParty(e: EnemySpawn, room: RoomDef): string[] {
  let pool = regionPools.get(room.region);
  if (!pool) {
    pool = [...new Set(Object.values(ROOMS).filter((r) => r.region === room.region).flatMap((r) => r.enemies.flatMap((x) => x.party)))]
      .filter((id) => ENEMIES[id] && !ENEMIES[id].boss && !ENEMIES[id].miniboss);
    regionPools.set(room.region, pool);
  }
  // early chapters keep their authored groups; mixing starts after Capítulo 4 (tier 6+: Arquipélago onward)
  if (pool.length < 2 || (ENEMIES[e.party[0]]?.tier ?? 1) < 6) return e.party;
  // stable for this visit, different on the next one
  let h = Math.imul(game.state.visits + 1, 2654435761);
  for (const c of e.id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const rnd = (): number => { h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h >>> 0) % 10000) / 10000; };
  const size = Math.max(2, e.party.length);
  const out = [e.party[0]];
  while (out.length < size) {
    const pick = pool[Math.floor(rnd() * pool.length)];
    if (out.filter((x) => x === pick).length < 2) out.push(pick);
  }
  return out;
}

export class World {
  readonly scene = new THREE.Scene();
  room!: RoomDef;
  private roomGroup = new THREE.Group();
  readonly vfx: Vfx;
  player!: Puppet;
  pos = new THREE.Vector3();
  private vy = 0;
  private grounded = true;
  private coyote = 0; // a jump still counts for a moment after walking off a ledge
  rosinha: Puppet | null = null;
  private rosPos = new THREE.Vector3();
  buddy: Puppet | null = null;               // active partner following on the ground
  private buddyPos = new THREE.Vector3();
  private buddyBusy = false;
  private blocks = new Map<string, { node: THREE.Object3D; x: number; z: number; rect: Rect }>();
  actors = new Map<string, Actor>();
  private enemies: MapEnemy[] = [];
  private objs: ObjRt[] = [];
  private tears: TearRt[] = [];
  private props = new Map<string, THREE.Group>();
  private blockers: Rect[] = [];
  private sway: { node: THREE.Object3D; kind: string; ph: number; base: THREE.Vector3 }[] = [];
  private lights: THREE.PointLight[] = [];
  private drives: { node: THREE.Object3D; d: NonNullable<PropDef['drive']>; x: number; y: number; t: number; stopped: boolean }[] = [];
  private exitMarks: { e: Exit; sign?: THREE.Group; arrows: THREE.Group }[] = [];
  private trees: { p: PropDef; node: THREE.Group; key: string }[] = [];
  private animParts: THREE.Object3D[] = [];
  private searchables: { p: PropDef; node: THREE.Group; key: string; k: number; kind: string }[] = [];
  private searchK = 0;
  private landscape?: Landscape;
  private ambient: Ambient | null = null;
  private life: VillageLife | null = null;
  private clouds: PaperClouds | null = null;
  private forest: ForestDressing | null = null;
  private event: { kind: 'mascate' | 'fonte'; x: number; z: number; node: THREE.Object3D; puppet?: Puppet; used: boolean } | null = null;
  private lastEventVisit = -99;
  private breeze: { node: THREE.Object3D; rot: number; x: number; s: number }[] = [];
  private shaking = new Set<THREE.Object3D>();
  private treeT = new Map<string, number>(); // last shake (play time), survives room changes
  busy = false;
  active = false;
  private camFocus: THREE.Vector3 | null = null;
  private camPos = new THREE.Vector3(0, 7, 14);
  private camLook = new THREE.Vector3();
  private prompt: HTMLElement;
  private penaBar: HTMLElement;
  private penaT = 0;
  private stampCd = 0;
  private idleT = 0;
  private hinted = false;
  private triggerInside = new Set<string>();
  private plateSeq: string[] = [];
  onBattle: (req: BattleReq) => Promise<BattleResult> = async () => 'win';
  onChapterEnd: (n: number) => Promise<void> = async () => {};
  onGameOver: () => Promise<void> = async () => {};

  constructor(private view: View) {
    this.vfx = new Vfx(this.scene, view.camera);
    this.scene.add(this.roomGroup);
    this.prompt = el('div', 'prompt');
    this.penaBar = el('div', 'pena-bar', '<div class="pena-fill"></div>');
    ui.root.appendChild(this.prompt);
    ui.root.appendChild(this.penaBar);
    onPartnerChanged(() => this.respawnBuddy());
  }

  private respawnBuddy(): void {
    if (this.buddy) { const old = [...this.actors.entries()].find(([, a]) => a.puppet === this.buddy); if (old) this.actors.delete(old[0]); this.buddy.dispose(); this.buddy = null; }
    this.spawnBuddy();
  }

  // =============================================================== room building

  load(roomId: string, spawn: [number, number], face = 1): void {
    if (!game.state.seen.includes(roomId)) game.state.seen.push(roomId);
    const room = ROOMS[roomId];
    if (!room) throw new Error(`sala ausente ${roomId}`);
    this.room = room;
    game.state.room = roomId;
    game.state.visits++;
    // Release geometry buffers from the previous scene. Shared textures stay cached.
    this.roomGroup.traverse(o => { if(o instanceof THREE.Mesh && !(o instanceof THREE.SkinnedMesh)) o.geometry.dispose(); });
    this.roomGroup.removeFromParent();
    this.roomGroup = new THREE.Group();
    this.scene.clear();
    this.scene.add(this.roomGroup);
    this.vfx.setScene(this.scene, this.view.camera);
    this.ambient?.dispose(); this.ambient = null; this.life?.dispose(); this.life = null; this.clouds?.dispose(); this.clouds = null; this.forest?.dispose(); this.forest = null; this.breeze = []; this.shaking.clear();
    const amb = ambientFor(room.ground);
    if (amb) { this.ambient = new Ambient(amb, room.cam, effectiveQuality(game.options.quality) === 'leve'); this.scene.add(this.ambient.mesh); }
    this.actors.clear(); this.enemies = []; this.event = null; this.objs = []; this.tears = []; this.props.clear(); this.blockers = []; this.sway = []; this.lights = []; this.drives = []; this.exitMarks = []; this.trees = []; this.animParts = []; this.searchables = []; this.searchK = 0;
    this.triggerInside.clear(); this.plateSeq = []; this.idleT = 0; this.hinted = false; this.blocks.clear(); this.buddy = null; this.buddyBusy = false; if (this.veilT > 0) { this.veilT = 0; this.setVeiled(false); } setFlag('veu_ativo', 0);

    // light & atmosphere
    if (room.dark) {
      this.scene.background = new THREE.Color('#1c140e');
      this.scene.fog = new THREE.Fog('#1c140e', 22, 46);
      View.light(this.scene, { warm: '#ffcf8a', ambient: 0.75, key: 1.25, dark: true });
    } else {
      this.scene.background = new THREE.Color('#cfe0e8');
      this.scene.fog = new THREE.Fog('#e8e0c8', 30, 70);
      View.light(this.scene, { warm: '#ffe6bb', ambient: 1.1, key: 2.2 });
    }

    // ground + backdrop (+ sea)
    const ground = paperGround(room.ground);
    this.roomGroup.add(ground);
    const bd = paperBackdrop(room.backdrop.id, room.backdrop.w);
    bd.position.set(0, room.backdrop.y + (bd.userData.height as number) / 2, room.backdrop.z);
    this.roomGroup.add(bd);
    this.landscape?.dispose();
    this.landscape=new Landscape(room,effectiveQuality(game.options.quality)==="leve",!room.dark && OPEN_AIR.has(amb ?? ""));
    this.roomGroup.add(this.landscape.group);
    // the ink sea of the Archipelago gets the same cut-out waves as the village quay
    if (typeof room.sea === 'string') for (const [x, z, s] of SEA_WAVES) this.addProp({ sprite: 'scenery/vila/onda', x, z, s, sway: 'onda' } as PropDef);
    if (typeof room.sea === 'string') {
      const sea = paperBackdrop(room.sea, 70);
      sea.rotation.x = -Math.PI / 2;
      sea.position.set(0, -0.35, 2);
      sea.scale.y = 2.2;
      this.roomGroup.add(sea);
      this.sway.push({ node: sea, kind: 'onda', ph: 0, base: sea.position.clone() });
    } else if (room.sea) {
      const sea = paperBackdrop('scenery/vila/mar', 90);
      sea.rotation.x = -Math.PI / 2;
      sea.position.set(0, -0.45, -8);
      sea.scale.y = 3.2;
      this.roomGroup.add(sea);
    } else {
      // the diorama sits on the cartographer's desk
      const desk = paperBackdrop('batalha/mesa', 80);
      desk.rotation.x = -Math.PI / 2;
      desk.position.set(0, -0.6, 4);
      desk.material = new THREE.MeshStandardMaterial({ map: part('batalha/mesa').tex, roughness: 0.85, color: room.dark ? '#8a7a68' : '#ffffff' });
      desk.receiveShadow = true;
      this.roomGroup.add(desk);
    }

    // props
    const dress = DRESSING[room.id];
    const props = [...room.props, ...(dress?.props ?? [])];
    for (const p of props) this.addProp(p);
    for (const p of props) if (p.block) this.blockers.push({ x0: p.x - p.block[0] / 2, x1: p.x + p.block[0] / 2, z0: p.z - p.block[1] / 2, z1: p.z + p.block[1] / 2, ...(p.blockIf ? { while: p.blockIf } : {}) } as Rect);

    // platforms: cardboard boxes with plank tops
    for (const pf of room.platforms ?? []) {
      if (room.platformMat === 'rocha') { this.roomGroup.add(rockBlock(pf.x1 - pf.x0, pf.h, pf.z1 - pf.z0, (pf.x0 + pf.x1) / 2, pf.h / 2, (pf.z0 + pf.z1) / 2)); continue; }
      if (room.platformMat === 'pedra') { this.roomGroup.add(stoneBlock(pf.x1 - pf.x0, pf.h, pf.z1 - pf.z0, (pf.x0 + pf.x1) / 2, pf.h / 2, (pf.z0 + pf.z1) / 2)); continue; }
      const geo = new THREE.BoxGeometry(pf.x1 - pf.x0, pf.h, pf.z1 - pf.z0);
      const top = part(room.ground);
      const tex = top.tex.clone(); tex.needsUpdate = true;
      tex.repeat.set((pf.x1 - pf.x0) / 26, (pf.z1 - pf.z0) / 10);
      const mats = [new THREE.MeshStandardMaterial({ color: '#7a5a3c', roughness: 1 }), new THREE.MeshStandardMaterial({ color: '#7a5a3c' }),
        new THREE.MeshStandardMaterial({ map: tex }), new THREE.MeshStandardMaterial({ color: '#5e4430' }),
        new THREE.MeshStandardMaterial({ color: '#8d6b47' }), new THREE.MeshStandardMaterial({ color: '#5e4430' })];
      const m = new THREE.Mesh(geo, mats);
      m.position.set((pf.x0 + pf.x1) / 2, pf.h / 2, (pf.z0 + pf.z1) / 2);
      m.castShadow = true; m.receiveShadow = true;
      this.roomGroup.add(m);
      // front edge trim in ink
      const trim = new THREE.Mesh(new THREE.BoxGeometry(pf.x1 - pf.x0 + 0.02, 0.06, 0.06), new THREE.MeshBasicMaterial({ color: '#2a2230' }));
      trim.position.set((pf.x0 + pf.x1) / 2, pf.h, pf.z1);
      this.roomGroup.add(trim);
    }

    // objects
    for (const o of [...room.objects, ...(dress?.objects ?? []), ...(STAR_PICKUPS[room.id] ?? [])]) this.addObject(o);
    this.addExitMarks();

    // npcs
    for (const n of room.npcs) {
      if (!test(n.cond) || n.id === game.state.guest) continue; // a guest walks with Tomo, not in their usual spot
      const pup = new Puppet(n.rig);
      pup.root.position.set(n.x, 0, n.z);
      if (n.face) pup.face(n.face);
      for (const [part, cond] of Object.entries(n.props ?? {})) pup.showProp(part, test(cond));
      this.roomGroup.add(pup.root);
      this.popIn(pup.root, 0.35);
      this.actors.set(n.id, { id: n.id, puppet: pup, rig: n.rig, talk: n.talk, x: n.x, z: n.z, ...(n.wander ? { wander: { pts: [[n.x, n.z], ...n.wander], i: 1, wait: 1 + Math.random() * 2 } } : {}) });
    }

    // enemies on the map
    for (let e of room.enemies) {
      if (!test(e.cond)) continue;
      if (game.state.collected.includes(`inimigo:${e.id}`)) {
        // beaten groups come back after a few rooms (hunts and Folhas); saves from before this start the clock now
        const at = game.state.beaten[e.id] ??= game.state.visits;
        if (game.state.visits - at < RESPAWN_ROOMS) continue;
        e = { ...e, party: mixedParty(e, room) }; // the group that comes back is a new mix of the region's creatures
      }
      const lead = e.party[0];
      const pup = new Puppet(ENEMIES[lead]?.rig ?? lead);
      if (ENEMIES[lead]?.scale && ENEMIES[lead].scale !== 1) pup.root.scale.setScalar(ENEMIES[lead].scale!);
      pup.root.position.set(e.x, 0, e.z);
      pup.play('walk');
      this.roomGroup.add(pup.root);
      // now and then the group is led by a golden elite (never before the first battle tutorial, never a boss)
      const elite = flag('tutorial_batalha') && !ENEMIES[lead]?.boss && !ENEMIES[lead]?.miniboss ? rollElite(Math.random, (hasBadge('trofeu_dourado') ? 2 : 1) * (game.state.mode === 'dificil' ? 1.5 : 1) * ((ENEMIES[lead]?.tier ?? 1) >= 4 ? 1.5 : 1)) : undefined;
      if (elite) { pup.root.scale.setScalar(1.15); goldify(pup.root); setTimeout(() => goldify(pup.root), 1500); }
      this.enemies.push({ spawn: e, puppet: pup, x: e.x, z: e.z, t: Math.random() * 3, leg: 0, stun: 0, chasing: false, elite });
    }
    // Caçadas: announce the ones this chapter opened (after the tutorial battle, never during the intro)
    if (flag('tutorial_batalha')) {
      const nh = newHunts();
      if (nh.length === 1) toast(`Nova caçada: *${nh[0].title}* (veja no Diário)`, 'diario');
      else if (nh.length > 1) toast(`${nh.length} novas caçadas no Diário`, 'diario');
    }

    // player
    this.player = new Puppet('tomo');
    this.pos.set(spawn[0], this.groundAt(spawn[0], spawn[1]), spawn[1]);
    this.player.root.position.copy(this.pos);
    this.player.face(face, true);
    this.roomGroup.add(this.player.root);
    this.vy = 0; this.grounded = true;
    // rosinha
    this.rosinha = null;
    if (flag('rosinha')) this.spawnRosinha();
    this.spawnBuddy();

    // candle lights
    if (room.dark) {
      for (const p of room.props.filter((q) => q.sway === 'chama')) {
        const l = new THREE.PointLight('#ffb24a', 9, 9, 1.6);
        l.position.set(p.x, (p.y ?? 0) + 1.6, p.z + 0.4);
        this.roomGroup.add(l);
        this.lights.push(l);
      }
    }
    if (wantsForest(room)) { this.forest = new ForestDressing(room, effectiveQuality(game.options.quality) === 'leve'); this.roomGroup.add(this.forest.group); }
    this.snapCamera();
    // open-air rooms get paper clouds drifting in front of the sky, placed where the camera sees the top band
    let skyAt: { y: number; z: number; s: number } | null = null;
    if (!room.dark && OPEN_AIR.has(amb ?? '')) {
      const zc = room.backdrop.z + 0.5;
      const ray = new THREE.Raycaster();
      this.view.camera.updateMatrixWorld();
      ray.setFromCamera(new THREE.Vector2(0, CLOUD_Y), this.view.camera);
      const k = (zc - ray.ray.origin.z) / ray.ray.direction.z;
      const yc = ray.ray.origin.y + ray.ray.direction.y * k;
      const sc = Math.max(0.6, (this.view.camera.position.z - zc) / 26); // far skies get bigger clouds
      this.clouds = new PaperClouds(room.cam, yc, zc, effectiveQuality(game.options.quality) === 'leve' ? 3 : 5, amb === 'areia' ? '#fff4dc' : '#fffaf0', sc);
      this.roomGroup.add(this.clouds.group);
      if (LIFE[room.id]) {
        ray.setFromCamera(new THREE.Vector2(0, 0.86), this.view.camera); // birds fly in the strip of open sky at the very top
        skyAt = { y: ray.ray.origin.y + ray.ray.direction.y * ((zc - ray.ray.origin.z) / ray.ray.direction.z), z: zc, s: sc };
      }
    }
    // the Vila is lived in: pigeons, butterflies, birds in the sky, chimney smoke
    if (LIFE[room.id]) { this.life = new VillageLife(LIFE[room.id], room.cam, skyAt, effectiveQuality(game.options.quality) === 'leve'); this.roomGroup.add(this.life.group); }
    this.rollEvent(room, spawn[0]);
    checkAchievements();
    hud.setRoom(room.name);
  }

  /** Random encounters on the map (outdoors, after the first battle): a travelling merchant, a gust of Folhas, a lost chest, an ink spring. */
  private rollEvent(room: RoomDef, spawnX: number): void {
    if (!flag('tutorial_batalha') || room.dark || room.region === 'vila' || !/ceu/.test(room.backdrop.id) || (room.onEnter && test(room.onEnter.cond))) return;
    if (game.state.visits - this.lastEventVisit < 4 || Math.random() > 0.15) return;
    this.lastEventVisit = game.state.visits;
    count('eventos');
    const w = room.walk[0];
    const [c0, c1] = room.cam;
    let x = 0;
    for (let i = 0; i < 12; i++) { x = c0 - 4 + Math.random() * (c1 - c0 + 8); if (Math.abs(x - spawnX) > 3 && x > w.x0 + 1 && x < w.x1 - 1) break; }
    const z = w.z0 + 0.8 + Math.random() * Math.max(0.2, (w.z1 - w.z0) - 1.6);
    const roll = Math.random();
    const kinds = game.state.chapter >= 2 && !this.actors.has('dromo') ? ['mascate', 'rajada', 'bau', 'fonte'] : ['rajada', 'bau', 'fonte'];
    const kind = kinds[Math.floor(roll * kinds.length)];
    const tag = `ev${game.state.visits}`;
    if (kind === 'rajada') {
      // a gust blows a trail of Folhas across the floor
      for (let i = 0; i < 5; i++) this.addObject({ kind: 'leaf', id: `${tag}_f${i}`, x: clamp(x - 2 + i, w.x0 + 0.6, w.x1 - 0.6), z: clamp(z + Math.sin(i * 1.7) * 0.8, w.z0 + 0.4, w.z1 - 0.4), n: 2 });
      this.vfx.spawn('folha', new THREE.Vector3(x, 1.2, z), { scale: 1.6 });
      toast('Uma rajada espalhou *Folhas* pelo caminho!', 'folhas');
    } else if (kind === 'bau') {
      const loot = Object.values(ITEMS).filter((it) => it.price > 0 && it.price <= 40 + game.state.chapter * 10);
      const it = loot[Math.floor(Math.random() * loot.length)];
      this.addObject({ kind: 'chest', id: `${tag}_bau`, x, z: Math.min(z, w.z1 - 1), item: it?.id, n: 1 });
      toast('Um *baú perdido* apareceu por aqui!', 'atlas');
    } else if (kind === 'fonte') {
      const g = paperSprite('scenery/objetos/nanquim', 'main', { back: true });
      g.scale.setScalar(1.8);
      g.position.set(x, 0, z);
      this.roomGroup.add(g);
      this.event = { kind: 'fonte', x, z, node: g, used: false };
      toast('Brotou uma *fonte de nanquim*! Toque nela.', 'nanquim');
    } else {
      const pup = new Puppet('dromo');
      pup.root.position.set(x, 0, z);
      pup.face(spawnX < x ? -1 : 1, true);
      this.roomGroup.add(pup.root);
      this.popIn(pup.root, 0.3);
      this.event = { kind: 'mascate', x, z, node: pup.root, puppet: pup, used: false };
      this.actors.set('dromo', { id: 'dromo', puppet: pup, rig: 'dromo', x, z });
      toast('Um *mascate* está de passagem com preços baixos!', 'folhas');
    }
  }

  private async useEvent(): Promise<void> {
    const ev = this.event;
    if (!ev || ev.used) return;
    this.busy = true;
    try {
      if (ev.kind === 'fonte') {
        ev.used = true;
        const st = game.state.stats;
        st.tinta = st.tintaMax; st.vigor = Math.min(st.vigorMax, st.vigor + 5);
        sfx('cura'); this.vfx.spawn('brilho', new THREE.Vector3(ev.x, 1, ev.z), { scale: 1.4 });
        toast('Tinta cheia e +5 de Vigor!', 'tinta');
        hud.refresh();
        await tw.run(0.5, (k) => { ev.node.scale.setScalar(1.8 * (1 - k) + 0.01); });
        ev.node.visible = false;
      } else {
        // the merchant: three random wares at 30% off, once per visit each
        const pool = Object.values(ITEMS).filter((it) => it.price > 0);
        const ware = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
        await say('dromo', 'dromo', 'Mascate de passagem! Três coisinhas, preço de estrada. Leva?', 'neutral', this.anchorFor('dromo'), (on) => ev.puppet?.talk(on));
        const bought = new Set<string>();
        for (;;) {
          const f = game.state.stats.folhas;
          const v = await menu(ware.map((it) => { const pr = Math.ceil(it.price * 0.7); return { label: it.name, value: it.id, icon: it.icon, right: `${pr}`, rightIcon: 'folhas', desc: `${it.desc} <i>(${tr('de')} ${it.price})</i>`, disabled: f < pr || bought.has(it.id) }; }), { title: `Mascate · [[ic:folhas]] ${f}`, cls: 'menu-shop' });
          if (!v) break;
          const it = ITEMS[v];
          game.state.stats.folhas -= Math.ceil(it.price * 0.7);
          game.state.items[v] = (game.state.items[v] ?? 0) + 1;
          bought.add(v); sfx('folha'); hud.refresh();
          toast(`Comprou *${it.name}*.`, it.icon);
        }
      }
    } finally { this.busy = false; }
  }

  private addProp(p: PropDef): void {
    const g = propNode(p, (name) => !p.partIf?.[name] || test(p.partIf[name]));
    if (p.fireIf) g.traverse((o) => { if (o.name === 'fire') o.visible = test(p.fireIf); });
    this.animParts.push(...animatedParts(g));
    if (p.lie) g.rotation.x = -Math.PI / 2;
    if (p.rot) g.rotation.z = p.rot;
    this.roomGroup.add(g);
    if (p.drive) {
      if (p.drive.x1 < p.drive.x0) g.scale.x = -Math.abs(g.scale.x);
      g.position.x = p.drive.stop !== undefined ? p.drive.x0 + (p.drive.x1 - p.drive.x0) * 0.25 : p.x;
      this.drives.push({ node: g, d: p.drive, x: g.position.x, y: g.position.y, t: 0, stopped: false });
    }
    if (p.id) this.props.set(p.id, g);
    // things standing inside an exit would make you leave the room to reach them: they stay decoration
    if (SEARCHABLE.test(p.sprite) && !p.id) { const k = this.searchK++; if (!this.nearExit(p.x, p.z)) this.searchables.push({ p, node: g, key: searchKey(this.room.id, p), k, kind: p.sprite.split('/').pop()! }); }
    if (TREE_SPRITES.test(p.sprite) && !p.y && p.z > -4 && !this.nearExit(p.x, p.z)) this.trees.push({ p, node: g, key: `arvore:${this.room.id}:${this.trees.length}` });
    if (p.sway) this.sway.push({ node: g, kind: p.sway, ph: Math.random() * 6, base: g.position.clone() });
    // every tree leans with the wind (standing ones only; fallen logs and drives stay put)
    if (TREE_SPRITES.test(p.sprite) && !p.lie && !p.drive) this.breeze.push({ node: g, rot: g.rotation.z, x: p.x, s: p.s ?? 1 });
    this.popIn(g, p.pop ?? 0.2);
  }

  /** Already searched: the stable key, or the index key older saves used. */
  private searched(s: { key: string; k: number }): boolean {
    const legacy = legacySearchKey(this.room.id, s.k);
    return game.state.collected.includes(s.key) || (!!legacy && game.state.collected.includes(legacy));
  }

  private nearExit(x: number, z: number): boolean {
    return this.room.exits.some((e) => x >= e.x0 - 0.7 && x <= e.x1 + 0.7 && z >= e.z0 - 0.7 && z <= e.z1 + 0.7);
  }

  /** Paper pop-up: pieces stand up from the page when a room opens. */
  private popIn(node: THREE.Object3D, delay: number): void {
    const rx = node.rotation.x;
    node.rotation.x = rx - Math.PI / 2;
    node.visible = false;
    void tw.wait(delay * 0.9 + 0.05).then(() => {
      node.visible = true;
      return tw.run(0.42, (k) => { node.rotation.x = rx - (Math.PI / 2) * (1 - k); }, 'outBack');
    });
  }

  private addObject(o: ObjDef): void {
    const done = game.state.collected.includes(`obj:${o.id}`);
    const rt: ObjRt = { def: o, node: null, done };
    switch (o.kind) {
      case 'leaf': case 'ink': {
        if (done) break;
        const id = o.kind === 'leaf' ? 'scenery/objetos/folha' : 'scenery/objetos/nanquim';
        const g = paperSprite(id, 'main');
        g.scale.setScalar(o.kind === 'leaf' ? 0.7 : 0.85);
        g.position.set(o.x, (o.y ?? 0) + (o.kind === 'leaf' ? 0.35 : 0), o.z);
        this.roomGroup.add(g); rt.node = g;
        this.sway.push({ node: g, kind: 'pickup', ph: Math.random() * 6, base: g.position.clone() });
        break;
      }
      case 'crate': {
        if (done) break;
        const g = paperSprite('scenery/vila/caixote', 'main');
        g.scale.setScalar(0.9);
        g.position.set(o.x, 0, o.z);
        this.roomGroup.add(g); rt.node = g;
        this.blockers.push({ x0: o.x - 0.45, x1: o.x + 0.45, z0: o.z - 0.4, z1: o.z + 0.4 });
        rt.extra = { blocker: this.blockers[this.blockers.length - 1] };
        this.popIn(g, 0.3);
        break;
      }
      case 'chest': {
        const g = new THREE.Group();
        const box = paperSprite('scenery/objetos/bau', 'box');
        const lid = new THREE.Group();
        const lidSpr = paperSprite('scenery/objetos/bau', 'lid', { anchor: [110, 92] });
        lid.add(lidSpr);
        lid.position.set(0, (200 - 92) / PPU, -0.01);
        g.add(box, lid);
        if (done) lid.rotation.x = -1.2;
        g.position.set(o.x, o.y ?? 0, o.z);
        g.scale.setScalar(0.85);
        this.roomGroup.add(g); rt.node = g; rt.extra = { lid };
        this.blockers.push({ x0: o.x - 0.6, x1: o.x + 0.6, z0: o.z - 0.35, z1: o.z + 0.35 });
        this.popIn(g, 0.4);
        break;
      }
      case 'bookmark': {
        const g = paperSprite('scenery/objetos/marcador', 'main');
        g.position.set(o.x, 0, o.z);
        this.roomGroup.add(g); rt.node = g;
        this.sway.push({ node: g, kind: 'marcador', ph: 0, base: g.position.clone() });
        this.popIn(g, 0.35);
        break;
      }
      case 'plate': {
        const g = new THREE.Group();
        const base = paperDecal('scenery/objetos/placa_pressao', 'base', 1.15);
        const up = paperDecal('scenery/objetos/placa_pressao', 'up', 1.15); up.name = 'up';
        const down = paperDecal('scenery/objetos/placa_pressao', 'down', 1.15); down.name = 'down';
        const arrow = paperDecal('scenery/objetos/placa_pressao', `arrow_${o.arrow}`, 1.15);
        base.position.y = 0.012; up.position.y = 0.06; down.position.y = 0.025; arrow.position.y = 0.075;
        down.visible = false;
        g.add(base, up, down, arrow);
        g.position.set(o.x, 0, o.z);
        this.roomGroup.add(g); rt.node = g; rt.extra = { up, down, arrow, pressed: false };
        if (flag(this.room.puzzle?.solved ?? '')) { up.visible = false; down.visible = true; arrow.position.y = 0.04; rt.extra.pressed = true; }
        break;
      }
      case 'tear': {
        const fixed = !!(o.done && flag(o.done));
        const hole = fitDecal('scenery/objetos/rasgo', o.rot ? o.d : o.w, o.rot ? o.w : o.d);
        hole.position.set(o.x, 0.015, o.z);
        if (o.rot) hole.rotation.y = o.rot;
        this.roomGroup.add(hole);
        const tr: TearRt = { def: o, hole, fixMesh: null, fixed };
        if (fixed) { hole.visible = false; tr.fixMesh = this.buildFix(o, false); }
        this.tears.push(tr);
        break;
      }
      case 'block': {
        const px = flag(`pos:${o.id}:x`) ? flag(`pos:${o.id}:x`) / 100 : o.x;
        const g = paperSprite('scenery/bosque/bloco', 'main');
        g.position.set(px, 0, o.z);
        this.roomGroup.add(g); rt.node = g;
        const rect = { x0: px - 0.55, x1: px + 0.55, z0: o.z - 0.5, z1: o.z + 0.5 };
        this.blockers.push(rect);
        this.blocks.set(o.id, { node: g, x: px, z: o.z, rect });
        this.popIn(g, 0.3);
        break;
      }
      case 'weight': {
        const g = new THREE.Group();
        const base = paperDecal('scenery/objetos/placa_pressao', 'base', 1.3);
        const up = paperDecal('scenery/objetos/placa_pressao', 'up', 1.3);
        const down = paperDecal('scenery/objetos/placa_pressao', 'down', 1.3);
        base.position.y = 0.012; up.position.y = 0.06; down.position.y = 0.025;
        const on = flag(o.done) > 0;
        up.visible = !on; down.visible = on;
        g.add(base, up, down);
        g.position.set(o.x, 0, o.z);
        this.roomGroup.add(g); rt.node = g; rt.extra = { up, down };
        break;
      }
      case 'latch': {
        const g = new THREE.Group();
        const base = paperSprite('scenery/bosque/alavanca', 'base');
        const closed = paperSprite('scenery/bosque/alavanca', 'closed');
        const open = paperSprite('scenery/bosque/alavanca', 'open');
        const on = flag(o.done) > 0;
        rt.done = on;
        closed.visible = !on; open.visible = on;
        g.add(base, closed, open);
        g.scale.setScalar(0.8);
        g.position.set(o.x, this.groundAt(o.x, o.z), o.z);
        this.roomGroup.add(g); rt.node = g; rt.extra = { closed, open };
        this.blockers.push({ x0: o.x - 0.5, x1: o.x + 0.5, z0: o.z - 0.3, z1: o.z + 0.3 });
        this.popIn(g, 0.3);
        break;
      }
      case 'glyph': {
        const g = new THREE.Group();
        const hidden = paperDecal('scenery/deserto/inscricao', 'hidden', 1.6);
        const shown = paperDecal('scenery/deserto/inscricao', 'shown', 1.6);
        hidden.position.y = 0.02; shown.position.y = 0.025;
        const on = flag(o.done) > 0;
        hidden.visible = !on; shown.visible = on; rt.done = on;
        g.add(hidden, shown);
        g.position.set(o.x, this.groundAt(o.x, o.z), o.z);
        this.roomGroup.add(g); rt.node = g; rt.extra = { hidden, shown };
        break;
      }
      case 'dig': {
        const g = new THREE.Group();
        const whole = paperSprite('scenery/ferrovia/parede_papelao', 'inteira');
        const holed = paperSprite('scenery/ferrovia/parede_papelao', 'furada');
        g.add(whole, holed);
        const on = flag(o.done) > 0;
        whole.visible = !on; holed.visible = on; rt.done = on;
        const w = o.w ?? 2.4;
        g.scale.setScalar(w / 2.1);
        g.position.set(o.x, this.groundAt(o.x, o.z), o.z);
        this.roomGroup.add(g); rt.node = g; rt.extra = { whole, holed };
        this.blockers.push({ x0: o.x - w / 2, x1: o.x + w / 2, z0: o.z - 0.35, z1: o.z + 0.35, while: `!${o.done}` } as Rect & { while: string });
        this.popIn(g, 0.25);
        break;
      }
      case 'prism': {
        const g = paperSprite('scenery/espelhos/prisma_pedestal', 'main');
        g.scale.setScalar(0.7);
        g.position.set(o.x, this.groundAt(o.x, o.z), o.z);
        this.roomGroup.add(g); rt.node = g;
        this.blockers.push({ x0: o.x - 0.35, x1: o.x + 0.35, z0: o.z - 0.25, z1: o.z + 0.25 });
        this.sway.push({ node: g, kind: 'marcador', ph: 0, base: g.position.clone() });
        this.popIn(g, 0.3);
        break;
      }
      case 'ferry': {
        const g = paperSprite('scenery/arquipelago/poste_cais', 'main');
        g.scale.setScalar(0.55);
        g.position.set(o.x, this.groundAt(o.x, o.z), o.z - 0.2);
        this.roomGroup.add(g); rt.node = g;
        this.blockers.push({ x0: o.x - 0.2, x1: o.x + 0.2, z0: o.z - 0.35, z1: o.z - 0.05 });
        this.popIn(g, 0.3);
        break;
      }
      case 'spot': {
        const g = new THREE.Group();
        const r = o.r ?? 1.4;
        const disc = paperDecal('scenery/teatro/luz_holofote', 'main', r * 2);
        disc.position.y = 0.03;
        g.add(disc);
        const off = !!o.until && test(o.until);
        rt.done = off; g.visible = !off;
        g.position.set(o.x, this.groundAt(o.x, o.z), o.z);
        this.roomGroup.add(g); rt.node = g;
        break;
      }
      case 'pickup': {
        if (done) { rt.done = true; break; }
        const [aid, part] = o.sprite.split(':');
        const g = paperSprite(aid, part ?? 'main');
        g.scale.setScalar(0.6);
        g.visible = test(o.cond); // re-checked every frame: a quest can reveal it while Tomo is in the room
        g.position.set(o.x, (o.y ?? 0) + 0.3, o.z);
        this.roomGroup.add(g); rt.node = g;
        this.sway.push({ node: g, kind: 'pickup', ph: Math.random() * 6, base: g.position.clone() });
        break;
      }
      case 'gate': {
        if (!flag(o.open)) { const r = { x0: o.x - 1.2, x1: o.x + 1.2, z0: o.z - 0.4, z1: o.z + 0.4, gateOf: o.open }; this.blockers.push(r); }
        break;
      }
      case 'door': case 'inspect': case 'trigger':
        break;
    }
    this.objs.push(rt);
  }

  private buildFix(o: Extract<ObjDef, { kind: 'tear' }>, animate: boolean): THREE.Object3D {
    if (o.fix === 'ponte') {
      const m = fitDecal('scenery/objetos/ponte', o.rot ? o.d : o.w, o.rot ? o.w : o.d);
      m.position.set(o.x, 0.03, o.z);
      if (o.rot) m.rotation.y = o.rot;
      this.roomGroup.add(m);
      if (animate) { const sx = m.scale.x; m.scale.x = 0.01; void tw.run(0.7, (k) => { m.scale.x = Math.max(0.01, k * sx); }, 'outBack'); }
      return m;
    }
    const g = paperSprite('scenery/objetos/escada', 'main');
    const r = o.ramp!;
    const a = asset('scenery/objetos/escada');
    const k = (r.x1 - r.x0 + 0.3) / (a.w / PPU);
    g.scale.set(k, (r.h1 + 0.05) / (a.h / PPU), 1);
    g.position.set((r.x0 + r.x1) / 2, 0, r.z1 - 0.05);
    this.roomGroup.add(g);
    if (animate) this.popIn(g, 0);
    return g;
  }

  spawnBuddy(): void {
    const p = partner();
    if (!p || this.buddy) return;
    const pup = new Puppet(p.def.rig);
    for (const [lv, part] of Object.entries(p.def.levelPart ?? {})) pup.showProp(part, p.level >= Number(lv));
    pup.root.scale.setScalar(0.85);
    this.buddyPos.set(this.pos.x - this.player.facing * 1.2, this.pos.y, this.pos.z + 0.35);
    pup.root.position.copy(this.buddyPos);
    pup.face(this.player.facing, true);
    this.roomGroup.add(pup.root);
    this.buddy = pup;
    this.actors.set(p.def.id, { id: p.def.id, puppet: pup, rig: p.def.rig, x: this.buddyPos.x, z: this.buddyPos.z });
  }

  private updateBuddy(dt: number): void {
    if (!this.buddy || this.buddyBusy || this.buddy.root.userData.scripted) return;
    const tx = this.pos.x - this.player.facing * 1.25, tz = this.pos.z + 0.35;
    const dx = tx - this.buddyPos.x, dz = tz - this.buddyPos.z, d = Math.hypot(dx, dz);
    if (d > 0.25) {
      const sp = Math.min(d * 3, 7);
      this.buddyPos.x += (dx / d) * sp * dt; this.buddyPos.z += (dz / d) * sp * dt;
      this.buddy.play(sp > 4.5 ? 'run' : 'walk');
      if (Math.abs(dx) > 0.15) this.buddy.face(dx);
    } else this.buddy.play('idle');
    this.buddyPos.y = lerp(this.buddyPos.y, this.groundAt(this.buddyPos.x, this.buddyPos.z), Math.min(1, dt * 10));
    this.buddy.root.position.copy(this.buddyPos);
  }

  /** Partner verb: Ferrolho charges ahead, pushing blocks and tripping latches across gaps. */
  private partnerTarget(): string | null {
    const p = partner();
    if (!p || !this.buddy) return null;
    const dir = this.player.facing;
    if (p.def.id === 'andorinha') {
      const g = this.objs.find((o) => {
        const d = o.def;
        if (d.kind !== 'gap' || this.pos.z < d.z0 || this.pos.z > d.z1) return false;
        return (dir > 0 && this.pos.x < d.x0 && d.x0 - this.pos.x < 1.4) || (dir < 0 && this.pos.x > d.x1 && this.pos.x - d.x1 < 1.4);
      });
      return g ? g.def.id : null;
    }
    if (p.def.id === 'prisma') {
      const pr = this.objs.find((o) => o.def.kind === 'prism' && Math.hypot(o.def.x - this.pos.x, o.def.z - this.pos.z) < 2.0);
      return pr ? pr.def.id : null;
    }
    if (p.def.id === 'turfa') {
      const d = this.objs.find((o) => o.def.kind === 'dig' && !o.done && Math.abs(o.def.x - this.pos.x) < 2.4 && Math.abs(o.def.z - this.pos.z) < 1.6);
      return d ? d.def.id : null;
    }
    if (p.def.id === 'pinca') {
      const f = this.objs.find((o) => o.def.kind === 'ferry' && test(o.def.cond) && Math.hypot(o.def.x - this.pos.x, o.def.z - this.pos.z) < 1.6);
      return f ? f.def.id : null;
    }
    if (p.def.id === 'veu') {
      if (this.veilT > 0) return null;
      const sp = this.objs.find((o) => o.def.kind === 'spot' && !o.done && Math.hypot((o.node?.position.x ?? 0) - this.pos.x, (o.node?.position.z ?? 0) - this.pos.z) < 7);
      return sp ? sp.def.id : null;
    }
    if (p.def.id === 'fennec') {
      const g = this.objs.find((o) => o.def.kind === 'glyph' && !o.done && Math.hypot(o.def.x - this.pos.x, o.def.z - this.pos.z) < 2.4);
      return g ? g.def.id : null;
    }
    const latch = this.objs.find((o) => o.def.kind === 'latch' && !o.done && Math.sign(o.def.x - this.pos.x) === dir && Math.abs(o.def.x - this.pos.x) < 6.5 && Math.abs(o.def.z - this.pos.z) < 1.1);
    if (latch) return latch.def.id;
    const block = [...this.blocks.entries()].find(([, b]) => Math.sign(b.x - this.pos.x) === dir && Math.abs(b.x - this.pos.x) < 2.2 && Math.abs(b.z - this.pos.z) < 0.9);
    return block ? block[0] : null;
  }

  /** Fennec reads a hidden inscription: reveals bridges, doors, chests. */
  private async fennecRead(): Promise<boolean> {
    const id = this.partnerTarget();
    const o = this.objs.find((x) => x.def.id === id);
    if (!o || !this.buddy) return false;
    const d = o.def as Extract<ObjDef, { kind: 'glyph' }>;
    this.busy = true; this.buddyBusy = true;
    const bud = this.buddy;
    const to = new THREE.Vector3(d.x - 0.7, this.groundAt(d.x, d.z), d.z + 0.2);
    bud.play('run');
    bud.face(to.x - bud.root.position.x);
    const from = bud.root.position.clone();
    await tw.run(0.4, (k) => { this.buddyPos.lerpVectors(from, to, k); bud.root.position.copy(this.buddyPos); });
    bud.face(1);
    bud.play('read');
    sfx('pena_risca');
    await wait(0.9);
    const ex = o.extra as { hidden: THREE.Object3D; shown: THREE.Object3D };
    ex.hidden.visible = false; ex.shown.visible = true;
    o.done = true;
    game.state.collected.push(`obj:${d.id}`);
    setFlag(d.done);
    sfx('restaura');
    this.vfx.spawn('brilho', new THREE.Vector3(d.x, 0.6, d.z), { scale: 1.4 });
    this.refreshProps();
    bud.play('victory');
    await wait(0.6);
    if (d.script) await this.run(SCRIPTS[d.script]);
    bud.play('idle');
    this.buddyBusy = false; this.busy = false;
    return true;
  }

  /** Prisma turns the prism: the whole room spins a quarter turn and shows its other face (alternate layout). */
  private async spinRoom(): Promise<boolean> {
    const id = this.partnerTarget();
    const o = this.objs.find((x) => x.def.id === id);
    if (!o || !this.buddy) return false;
    const d = o.def as Extract<ObjDef, { kind: 'prism' }>;
    this.busy = true; this.buddyBusy = true;
    const bud = this.buddy;
    bud.play('spin');
    sfx('flash'); sfx('dobra');
    this.vfx.spawn('brilho', new THREE.Vector3(d.x, 2.2, d.z), { scale: 2 });
    const g = this.roomGroup;
    const pivot = new THREE.Vector3(this.pos.x, 0, this.pos.z);
    const spin = (a: number): void => { g.position.set(pivot.x - Math.cos(a) * pivot.x + Math.sin(a) * pivot.z, 0, pivot.z - Math.sin(a) * pivot.x - Math.cos(a) * pivot.z); g.rotation.y = a; };
    await tw.run(0.4, (k) => spin(k * Math.PI / 2), 'inQuad');
    setFlag(d.flag, flag(d.flag) ? 0 : 1);
    this.refreshProps();
    sfx('restaura');
    await tw.run(0.4, (k) => spin(-Math.PI / 2 + k * Math.PI / 2), 'outQuad');
    g.rotation.y = 0; g.position.set(0, 0, 0);
    // if the new layout put a wall where Tomo stands, nudge him to the nearest free spot
    if (!this.walkable(this.pos.x, this.pos.z, this.pos.y)) {
      for (let r = 0.3; r < 3; r += 0.3) {
        const c = [[r, 0], [-r, 0], [0, r], [0, -r]].find(([dx, dz]) => this.walkable(this.pos.x + dx, this.pos.z + dz, this.pos.y));
        if (c) { this.pos.x += c[0]; this.pos.z += c[1]; this.player.root.position.copy(this.pos); break; }
      }
    }
    bud.play('victory');
    await wait(0.4);
    bud.play('idle');
    this.buddyBusy = false; this.busy = false;
    return true;
  }

  /** Turfa tunnels through a cardboard wall. */
  private async dig(): Promise<boolean> {
    const id = this.partnerTarget();
    const o = this.objs.find((x) => x.def.id === id);
    if (!o || !this.buddy) return false;
    const d = o.def as Extract<ObjDef, { kind: 'dig' }>;
    this.busy = true; this.buddyBusy = true;
    const bud = this.buddy;
    const side = Math.sign(this.pos.z - d.z) || 1;
    const to = new THREE.Vector3(d.x, 0, d.z + side * 0.7);
    bud.play('run');
    const from = bud.root.position.clone();
    await tw.run(0.4, (k) => { this.buddyPos.lerpVectors(from, to, k); bud.root.position.copy(this.buddyPos); });
    bud.play('charge');
    for (let i = 0; i < 4; i++) { sfx('baque', { rate: 0.9 + i * 0.08 }); this.vfx.spawn('poeira', new THREE.Vector3(d.x + (Math.random() - 0.5), 0.6, d.z + side * 0.3), { scale: 1.2 }); this.view.shake(0.08, 0.15); await wait(0.22); }
    const ex = o.extra as { whole: THREE.Object3D; holed: THREE.Object3D };
    ex.whole.visible = false; ex.holed.visible = true;
    o.done = true;
    game.state.collected.push(`obj:${d.id}`);
    setFlag(d.done);
    sfx('restaura');
    bud.play('victory');
    await wait(0.5);
    if (d.script) await this.run(SCRIPTS[d.script]);
    bud.play('idle');
    this.buddyBusy = false; this.busy = false;
    return true;
  }

  /** Pinça grows into a raft-crab and carries the group across the ink to the paired dock. */
  private async ferry(): Promise<boolean> {
    const id = this.partnerTarget();
    const o = this.objs.find((x) => x.def.id === id);
    if (!o || !this.buddy) return false;
    const d = o.def as Extract<ObjDef, { kind: 'ferry' }>;
    this.busy = true; this.buddyBusy = true;
    const bud = this.buddy;
    const from = this.pos.clone();
    const to = new THREE.Vector3(d.to[0], 0, d.to[1]);
    sfx('dobra');
    bud.play('windup', { restart: true });
    await tw.run(0.35, (k) => { bud.root.position.lerpVectors(this.buddyPos, from, k); bud.root.scale.setScalar(1 + k * 0.9); });
    sfx('respingo');
    this.player.play('idle');
    bud.play('walk');
    bud.face(to.x - from.x);
    const len = from.distanceTo(to);
    await tw.run(len / 3.2, (k) => {
      this.pos.lerpVectors(from, to, k);
      const bob = Math.sin(k * Math.PI * 6) * 0.06;
      bud.root.position.copy(this.pos).setY(-0.25 + bob);
      this.pos.y = 0.55 + bob;
      this.player.root.position.copy(this.pos);
      if (Math.random() < 0.05) this.vfx.spawn('respingo', this.pos.clone().setY(0.1), { scale: 0.5 });
    }, 'inOutQuad');
    this.pos.y = this.groundAt(to.x, to.z);
    this.player.play('land', { restart: true, onEnd: () => this.player.play('idle') }); this.player.squash(0.22);
    sfx('aterrissa');
    await tw.run(0.3, (k) => bud.root.scale.setScalar(1.9 - k * 0.9));
    bud.root.scale.setScalar(1);
    this.buddyPos.copy(this.pos).add(new THREE.Vector3(-0.8 * Math.sign(to.x - from.x || 1), 0, 0));
    bud.root.position.copy(this.buddyPos);
    bud.play('idle');
    this.buddyBusy = false; this.busy = false;
    return true;
  }

  /** Véu wraps Tomo in her wings: unseen by spotlights and map enemies for a few seconds. */
  private veilT = 0;
  private async veil(): Promise<boolean> {
    if (!this.buddy || this.veilT > 0) return false;
    this.veilT = hasBadge('luz_baixa') ? 12 : 6;
    sfx('veu');
    this.buddy.play('shut');
    this.vfx.spawn('brilho', this.pos.clone().setY(1), { scale: 1.6 });
    this.setVeiled(true);
    setFlag('veu_ativo', 1);
    toast('Véu: ninguém vê vocês por alguns segundos!', 'equipe');
    return true;
  }
  private setVeiled(on: boolean): void {
    for (const pup of [this.player, this.buddy]) pup?.root.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m && 'opacity' in m) { m.transparent = true; m.opacity = on ? 0.55 : 1; } });
  }

  private updateSpots(dt: number, ctl: boolean): void {
    if (this.veilT > 0) { this.veilT -= dt; if (this.veilT <= 0) { this.veilT = 0; this.setVeiled(false); setFlag('veu_ativo', 0); sfx('dobra'); this.buddy?.play('idle'); } }
    this.spotT += dt;
    for (const o of this.objs) {
      const d = o.def;
      if (d.kind !== 'spot' || !o.node) continue;
      const off = !!d.until && test(d.until);
      if (off !== o.done) { o.done = off; o.node.visible = !off; }
      if (off) continue;
      const ph = this.spotT * (d.speed ?? 0.6) + (d.phase ?? 0);
      o.node.position.x = d.x + Math.sin(ph) * d.w;
      o.node.position.z = d.z + Math.sin(ph * 0.5) * (d.dz ?? 0);
      if (ctl && this.veilT <= 0 && this.pos.y < 1.2 && Math.hypot(o.node.position.x - this.pos.x, o.node.position.z - this.pos.z) < (d.r ?? 1.4) * (game.options.precision === 'assistida' ? 0.5 : game.options.precision === 'ampla' ? 0.65 : 0.8)) { void this.guard(this.caught(d)); return; }
    }
  }
  private spotT = 0;

  private async caught(d: Extract<ObjDef, { kind: 'spot' }>): Promise<void> {
    this.busy = true;
    sfx('holofote_pega');
    this.player.play('surprise', { restart: true });
    toast('Pego pelo holofote! De volta à coxia…', 'alvo');
    await wait(0.6);
    await fade(true, 0.35);
    this.pos.set(d.reset[0], this.groundAt(d.reset[0], d.reset[1]), d.reset[1]);
    this.player.root.position.copy(this.pos);
    this.buddyPos.copy(this.pos).add(new THREE.Vector3(-0.8, 0, 0));
    if (this.buddy) this.buddy.root.position.copy(this.buddyPos);
    this.player.play('idle');
    await fade(false, 0.35);
    this.busy = false;
  }

  /** Pipa grabs Tomo's scarf and glides over a gap to the next island. */
  private async glide(): Promise<boolean> {
    const id = this.partnerTarget();
    const o = this.objs.find((x) => x.def.id === id);
    if (!o || !this.buddy) return false;
    const d = o.def as Extract<ObjDef, { kind: 'gap' }>;
    const dir = this.player.facing;
    this.busy = true; this.buddyBusy = true;
    const bud = this.buddy;
    const from = this.pos.clone();
    const to = new THREE.Vector3(dir > 0 ? d.x1 + 0.9 : d.x0 - 0.9, 0, from.z);
    sfx('asas');
    bud.play('glide');
    await tw.run(0.3, (k) => { bud.root.position.lerpVectors(this.buddyPos, from.clone().add(new THREE.Vector3(0, 2.1, 0)), k); });
    this.player.play('fall');
    sfx('pulo');
    await tw.run(Math.abs(to.x - from.x) / 5, (k) => {
      this.pos.lerpVectors(from, to, k);
      this.pos.y = Math.sin(k * Math.PI) * 1.2;
      this.player.root.position.copy(this.pos);
      bud.root.position.copy(this.pos.clone().add(new THREE.Vector3(0, 2.1, 0)));
    }, 'inOutQuad');
    this.pos.y = 0;
    this.player.play('land', { restart: true, onEnd: () => this.player.play('idle') }); this.player.squash(0.22);
    sfx('aterrissa');
    this.buddyPos.copy(this.pos);
    bud.play('idle');
    this.buddyBusy = false; this.busy = false;
    return true;
  }

  private async partnerAction(): Promise<boolean> {
    const p = partner();
    if (p?.def.guest) { toast(`*${p.def.name}* está aqui só para ajudar nas batalhas desta missão.`, 'equipe'); return true; }
    if (p?.def.id === 'andorinha') return this.glide();
    if (p?.def.id === 'fennec') return this.fennecRead();
    if (p?.def.id === 'veu') return this.veil();
    if (p?.def.id === 'pinca') return this.ferry();
    if (p?.def.id === 'turfa') return this.dig();
    if (p?.def.id === 'prisma') return this.spinRoom();
    if (!p || !this.buddy || p.def.id !== 'ferrolho') return false;
    const dir = this.player.facing;
    // latch within reach in front (can be across a gap)
    const latch = this.objs.find((o) => o.def.kind === 'latch' && !o.done && Math.sign(o.def.x - this.pos.x) === dir && Math.abs(o.def.x - this.pos.x) < 6.5 && Math.abs(o.def.z - this.pos.z) < 1.1);
    const block = [...this.blocks.entries()].find(([, b]) => Math.sign(b.x - this.pos.x) === dir && Math.abs(b.x - this.pos.x) < 2.2 && Math.abs(b.z - this.pos.z) < 0.9);
    if (!latch && !block) return false;
    this.busy = true; this.buddyBusy = true;
    const bud = this.buddy;
    bud.face(dir);
    const start = this.pos.clone().setX(this.pos.x + dir * 0.6);
    bud.root.position.copy(start); this.buddyPos.copy(start);
    await bud.once('windup');
    sfx('investida');
    bud.play('charge');
    if (block) {
      const [id, b] = block;
      const contact = b.x - dir * 0.95;
      await tw.run(Math.abs(contact - start.x) / 9, (k) => { this.buddyPos.x = start.x + (contact - start.x) * k; bud.root.position.x = this.buddyPos.x; });
      // slide the block up to 2 units until something blocks it
      let nx = b.x;
      for (let i = 0; i < 8; i++) {
        const tx2 = nx + dir * 0.25;
        const others = this.blockers.filter((r) => r !== b.rect);
        const free = this.room.walk.some((r) => this.inRect(r, tx2, b.z, -0.5)) && !others.some((r) => this.inRect(r, tx2, b.z, 0.45)) && !this.tears.some((t) => !t.fixed && Math.abs(t.def.x - tx2) < t.def.w / 2 + 0.4 && Math.abs(t.def.z - b.z) < t.def.d / 2);
        if (!free) break;
        nx = tx2;
      }
      bud.play('hit', { restart: true });
      sfx('bloco');
      this.view.shake(0.1, 0.2);
      const x0 = b.x;
      await tw.run(0.35, (k) => { b.x = x0 + (nx - x0) * k; b.node.position.x = b.x; b.rect.x0 = b.x - 0.55; b.rect.x1 = b.x + 0.55; }, 'outQuad');
      setFlag(`pos:${id}:x`, Math.round(b.x * 100));
      this.vfx.spawn('poeira', new THREE.Vector3(b.x, 0.2, b.z));
      await this.checkWeights();
    } else if (latch) {
      const d = latch.def as Extract<ObjDef, { kind: 'latch' }>;
      const stop = d.x - dir * 0.9;
      // charge leaps across gaps when needed
      await tw.run(Math.abs(stop - start.x) / 8, (k) => { this.buddyPos.x = start.x + (stop - start.x) * k; this.buddyPos.y = Math.sin(k * Math.PI) * 0.8; bud.root.position.copy(this.buddyPos); });
      bud.play('hit', { restart: true });
      sfx('ferrolho_trava');
      this.view.shake(0.12, 0.2);
      latch.done = true;
      game.state.collected.push(`obj:${d.id}`);
      const ex = latch.extra as { closed: THREE.Object3D; open: THREE.Object3D };
      ex.closed.visible = false; ex.open.visible = true;
      setFlag(d.done);
      this.refreshProps();
      await wait(0.4);
      if (d.script) await this.run(SCRIPTS[d.script]);
      // hop back
      await tw.run(0.5, (k) => { this.buddyPos.x = stop + (start.x - dir * 0.6 - stop) * k; this.buddyPos.y = Math.sin(k * Math.PI) * 0.8; bud.root.position.copy(this.buddyPos); });
    }
    bud.play('idle');
    this.buddyBusy = false; this.busy = false;
    return true;
  }

  private async checkWeights(): Promise<void> {
    for (const o of this.objs) {
      const d = o.def;
      if (d.kind !== 'weight' || flag(d.done)) continue;
      if ([...this.blocks.values()].some((b) => Math.hypot(b.x - d.x, b.z - d.z) < 0.7)) {
        setFlag(d.done);
        sfx('placa'); sfx('acerto_puzzle');
        const ex = o.extra as { up: THREE.Object3D; down: THREE.Object3D };
        ex.up.visible = false; ex.down.visible = true;
        this.refreshProps();
        if (d.script) await this.run(SCRIPTS[d.script]);
      }
    }
  }

  /** Re-evaluate conditional prop parts (lanterns lighting up, gates opening…). */
  /** Every way out gets a signpost and paper arrows on the floor; closed paths show a ribbon and a padlock. */
  private addExitMarks(): void {
    for (const e of this.room.exits) {
      const cx = (e.x0 + e.x1) / 2, cz = (e.z0 + e.z1) / 2;
      const side = Math.abs(cx) > 10.5 && cz > -1.5 && cz < 4.5 ? Math.sign(cx) : 0;
      const arrows = new THREE.Group();
      const deco = paperSprite('scenery/objetos/seta_chao', 'main', { back: true });
      arrows.add(deco);
      arrows.rotation.x = -Math.PI / 2;
      arrows.scale.setScalar(0.62);
      let sign: THREE.Group | undefined;
      if (side) {
        arrows.position.set(cx - side * 1.55, 0.03, cz);
        if (side < 0) arrows.rotation.z = Math.PI;
        sign = new THREE.Group();
        for (const [i, n] of ['post', 'fechada'].entries()) { const sp = paperSprite('scenery/objetos/saida', n, { back: true }); sp.name = n; sp.position.z = i * 0.006; sign.add(sp); }
        sign.scale.set(side * 0.8, 0.8, 0.8);
        sign.position.set(cx - side * 1.35, 0, Math.min(-1.5, Math.min(...this.room.walk.map((w) => w.z0)) - 0.2));
        this.roomGroup.add(sign);
        this.popIn(sign, 0.35);
      } else if (cz < 0) {
        arrows.position.set(cx, 0.03, e.z1 + 0.75); arrows.rotation.z = Math.PI / 2;
      } else {
        arrows.position.set(cx, 0.03, e.z0 - 0.75); arrows.rotation.z = -Math.PI / 2;
      }
      this.roomGroup.add(arrows);
      this.exitMarks.push({ e, sign, arrows });
    }
    this.refreshExitMarks();
  }

  private refreshExitMarks(): void {
    for (const m of this.exitMarks) {
      const open = !m.e.cond || test(m.e.cond);
      m.arrows.visible = open;
      const f = m.sign?.getObjectByName('fechada'); if (f) f.visible = !open;
    }
  }

  /** Trains roll along their track, ease into the stop, wait, and loop round from the far side. */
  private updateDrives(dt: number): void {
    for (const v of this.drives) {
      const { d } = v;
      const dir = Math.sign(d.x1 - d.x0) || 1;
      if (v.t > 0) { v.t -= dt; v.node.position.y = v.y; continue; }
      const toStop = d.stop !== undefined && !v.stopped ? (d.stop - v.x) * dir : Infinity;
      const fromStop = d.stop !== undefined && v.stopped ? Math.abs(v.x - d.stop) : Infinity;
      const k = clamp(Math.min(toStop, fromStop) / 5, 0.12, 1);
      v.x += dir * d.speed * k * dt;
      if (d.stop !== undefined && !v.stopped && (d.stop - v.x) * dir <= 0.02) { v.x = d.stop; v.stopped = true; v.t = d.wait ?? 4; if (Math.abs(v.x - this.pos.x) < 16) sfx('apito_trem'); }
      if ((v.x - d.x1) * dir > 0) { v.x = d.x0; v.stopped = false; v.t = d.stop === undefined ? (d.wait ?? 3) : 2; }
      v.node.position.x = v.x;
      v.node.position.y = v.y + Math.abs(Math.sin(tw.time * 14 + v.x)) * 0.025;
    }
  }

  refreshProps(): void {
    this.refreshExitMarks();
    // latches opened by a script follow their flag
    for (const o of this.objs) if (o.def.kind === 'latch' && !o.done && flag(o.def.done)) {
      o.done = true;
      const ex = o.extra as { closed: THREE.Object3D; open: THREE.Object3D } | undefined;
      if (ex) { ex.closed.visible = false; ex.open.visible = true; }
    }
    for (const p of this.room.props) {
      if (p.id && p.fireIf) this.props.get(p.id)?.traverse((o) => { if (o.name === 'fire') o.visible = test(p.fireIf); });
      if (!p.id || !p.partIf) continue;
      const g = this.props.get(p.id);
      for (const [part, cond] of Object.entries(p.partIf)) { const n = g?.getObjectByName(part); if (n) n.visible = test(cond); }
    }
    // gate blockers follow their flags
    this.blockers = this.blockers.filter((b) => !(b as Rect & { gateOf?: string }).gateOf || !flag((b as Rect & { gateOf?: string }).gateOf!));
  }

  spawnRosinha(): void {
    if (this.rosinha) return;
    this.rosinha = new Puppet('rosinha');
    this.rosinha.root.scale.setScalar(0.72);
    this.rosPos.set(this.pos.x - 1, 1.7, this.pos.z - 0.2);
    this.rosinha.root.position.copy(this.rosPos);
    this.roomGroup.add(this.rosinha.root);
    this.actors.set('rosinha', { id: 'rosinha', puppet: this.rosinha, rig: 'rosinha', x: this.rosPos.x, z: this.rosPos.z });
  }

  // =============================================================== physics helpers

  private inRect(r: Rect, x: number, z: number, m = 0): boolean { return x >= r.x0 - m && x <= r.x1 + m && z >= r.z0 - m && z <= r.z1 + m; }

  groundAt(x: number, z: number): number {
    let h = 0;
    for (const p of this.room.platforms ?? []) if (this.inRect(p, x, z)) h = Math.max(h, p.h);
    for (const t of this.tears) {
      const r = t.def.ramp;
      if (t.fixed && r && this.inRect(r, x, z)) h = Math.max(h, r.h0 + (r.h1 - r.h0) * clamp((x - r.x0) / (r.x1 - r.x0), 0, 1));
    }
    return h;
  }

  private walkable(x: number, z: number, y: number): boolean {
    const onRamp = this.tears.some((t) => { const r = t.def.ramp; return t.fixed && r && x >= r.x0 && x <= r.x1 + RADIUS && z >= r.z0 + RADIUS * 0.5 && z <= r.z1 + 0.4; }); // ramps reach forward into the main floor
    // keep a margin from the floor's edge, measured against the union of the walk rects so joints
    // (a back path meeting the main floor) stay passable
    const m = RADIUS * 0.5;
    const onFloor = (px: number, pz: number): boolean => this.room.walk.some((r) => this.inRect(r, px, pz));
    if (!onRamp && !(onFloor(x, z) && onFloor(x - m, z) && onFloor(x + m, z) && onFloor(x, z - m) && onFloor(x, z + m))) return false;
    for (const b of this.blockers) if (this.inRect(b, x, z, RADIUS) && (!(b as Rect & { while?: string }).while || test((b as Rect & { while?: string }).while))) return false;
    for (const t of this.tears) {
      if (t.fixed || t.def.fix !== 'ponte') continue;
      const o = t.def;
      const w = o.w, d = o.d;
      if (x > o.x - w / 2 + 0.15 && x < o.x + w / 2 - 0.15 && z > o.z - d / 2 && z < o.z + d / 2) return false;
    }
    if (this.groundAt(x, z) > y + STEP) return false;
    return true;
  }

  // =============================================================== update

  update(dt: number): void {
    const ctl = this.active && !this.busy && !ui.blocking;
    if (ctl) this.control(dt); else { this.prompt.classList.remove('on'); this.penaBar.classList.remove('on'); }
    this.physics(dt);
    this.updateMinigame(dt);
    this.updateEnemies(dt, ctl && !this.mgOn);
    this.updateSpots(dt, ctl);
    this.updateRosinha(dt);
    this.updateBuddy(dt);
    this.updateTownsfolk(dt);
    for (const a of this.actors.values()) a.puppet.update(dt);
    for (const e of this.enemies) e.puppet.update(dt);
    if (this.life) this.life.update(dt, [{ x: this.pos.x, z: this.pos.z }, ...[...this.actors.values()].filter((a) => a.wander || a.puppet === this.buddy).map((a) => ({ x: a.puppet.root.position.x, z: a.puppet.root.position.z }))]);
    this.player.update(dt);
    this.animateSway(dt);
    this.landscape?.update(dt,this.view.camera.position.x,this.pos,this.groundAt(this.pos.x,this.pos.z));
    this.updateDrives(dt);
    this.updateCamera(dt);
    this.vfx.update(dt);
    if (ctl && !this.mgOn) { this.checkTriggers(); this.checkPickups(); this.checkExits(); }
    game.state.playTime += dt;
  }

  private control(dt: number): void {
    const ax = input.axis();
    const run = input.held('run') || input.touchPush() >= RUN_PUSH;
    const speed = run ? 6.6 : 4.4;
    const mv = Math.hypot(ax.x, ax.y);
    if (this.penaT > 0) { /* drawing: locked in place */ }
    else if (mv > 0.15) {
      this.idleT = 0;
      const nx = this.pos.x + ax.x * speed * dt, nz = this.pos.z + ax.y * speed * dt * 0.85;
      if (this.walkable(nx, nz, this.pos.y)) { this.pos.x = nx; this.pos.z = nz; }
      else if (this.walkable(nx, this.pos.z, this.pos.y)) this.pos.x = nx;
      else if (this.walkable(this.pos.x, nz, this.pos.y)) this.pos.z = nz;
      if (Math.abs(ax.x) > 0.2) this.player.face(ax.x);
      if (this.grounded) this.player.play(run ? 'run' : 'walk');
      if (this.grounded && Math.random() < dt * (run ? 4 : 1.6)) sfx(this.room.region === 'porao' || this.room.region === 'teatro' || this.room.region === 'ferrovia' ? 'passo_madeira' : 'passo', { vol: 0.35 });
    } else if (this.grounded && !['land', 'stamp_hit', 'surprise'].includes(this.player.name)) { this.player.play('idle'); this.idleT += dt; }

    this.coyote = this.grounded ? 0.12 : Math.max(0, this.coyote - dt);
    if (input.pressed('a') && this.coyote > 0 && this.vy <= 0.01 && this.penaT === 0) {
      this.vy = JUMP_V; this.grounded = false; this.coyote = 0;
      this.player.play('jump', { restart: true, onEnd: () => this.player.play('fall') }); this.player.squash(-0.16);
      sfx('pulo');
    }
    if (this.stampCd > 0) this.stampCd -= dt;
    if (input.pressed('x') && this.grounded && this.stampCd <= 0) { if (this.mgTarget) this.mgStamp(); else if (!this.mgOn) this.interactOrStamp(); }
    if (this.mgOn) { this.updatePrompt(); return; }
    if (input.pressed('y')) { void this.guard(this.partnerAction().then((ok) => { if (!ok) return this.hint(); })); }
    this.penaControl(dt);
    this.updatePrompt();
    if (this.idleT > 60 && !this.hinted) { this.hinted = true; void this.hint(); }
  }

  private physics(dt: number): void {
    const gh = this.groundAt(this.pos.x, this.pos.z);
    if (!this.grounded || this.pos.y > gh + 0.001) {
      this.vy += GRAV * dt;
      this.pos.y += this.vy * dt;
      if (this.pos.y <= gh) {
        this.pos.y = gh;
        if (!this.grounded) { this.grounded = true; this.vy = 0; this.player.play('land', { restart: true, onEnd: () => this.player.play('idle') }); this.player.squash(0.22); sfx('aterrissa', { vol: 0.6 }); this.vfx.spawn('poeira', this.pos.clone().setY(gh + 0.1), { scale: 0.6 }); }
        this.vy = 0;
      } else this.grounded = false;
    } else if (this.grounded) this.pos.y = gh; // walking up ramps
    this.player.root.position.copy(this.pos);
  }

  // ------------------------------------------------------------- interact / stamp / pena

  private nearest(): { kind: string; label: string; act: () => Promise<void> } | null {
    const px = this.pos.x, pz = this.pos.z;
    let best: { d: number; kind: string; label: string; act: () => Promise<void> } | null = null;
    const consider = (d: number, r: number, kind: string, label: string, act: () => Promise<void>): void => {
      if (d < r && (!best || d < best.d)) best = { d, kind, label, act };
    };
    for (const a of this.actors.values()) {
      if (!a.talk) continue;
      const p = a.puppet.root.position;
      consider(Math.hypot(p.x - px, p.z - pz), 1.8, 'talk', 'Conversar', () => this.talkTo(a));
    }
    for (const o of this.objs) {
      const d = o.def;
      if (d.kind === 'trigger' || d.kind === 'tear' || d.kind === 'leaf' || d.kind === 'ink' || d.kind === 'plate' || d.kind === 'crate' || d.kind === 'gap') continue;
      if ('y' in d && d.y !== undefined && Math.abs(this.pos.y - d.y) > 0.6) continue;
      const dist = Math.hypot(d.x - px, d.z - pz);
      if (d.kind === 'chest' && !o.done) consider(dist, 1.3, 'chest', 'Abrir', () => this.openChest(o));
      if (d.kind === 'bookmark') consider(dist, 1.3, 'save', 'Salvar', () => this.bookmark());
      if (d.kind === 'inspect' && test(d.cond)) consider(dist, d.r ?? 1.2, 'look', 'Examinar', () => this.run(SCRIPTS[d.script]));
      if (d.kind === 'door') consider(Math.hypot((d.x - px) / Math.max(1, (d.w ?? 1)), d.z - pz), 1.2, 'door', 'Entrar', () => this.useDoor(d));
      if (d.kind === 'gate') consider(dist, 1.6, 'door', flag(d.open) ? 'Passar' : 'Examinar', () => this.useGate(d));
    }
    if (this.event && !this.event.used) {
      const ev = this.event;
      consider(Math.hypot(ev.x - px, ev.z - pz), 1.6, ev.kind === 'mascate' ? 'talk' : 'look', ev.kind === 'mascate' ? 'Comprar' : 'Tocar', () => this.useEvent());
    }
    for (const s of this.searchables) {
      if (this.searched(s) || Math.abs((s.p.y ?? 0) - this.pos.y) > 1.2) continue;
      consider(searchReach(s.p, px, pz, this.room.walk), SEARCH_RADIUS, 'search', 'Revistar', () => this.searchProp(s));
    }
    for (const t of this.trees) {
      const dz = Math.max(0, pz - t.p.z - 0.9); // trees stand at the back edge: reach them from the floor in front
      if (pz > t.p.z) consider(Math.hypot(t.p.x - px, dz), 1.9, 'tree', 'Bater na árvore', () => this.shakeTree(t));
    }
    return best;
  }

  /** Rummage through a barrel, crate, shelf…: once per save, fixed outcome per prop. */
  private async searchProp(s: { p: PropDef; node: THREE.Group; key: string; k: number; kind: string }): Promise<void> {
    this.busy = true;
    this.player.face(s.p.x - this.pos.x);
    this.player.play('stamp_hit', { restart: true, onEnd: () => this.player.play('idle') });
    sfx(s.kind === 'estante' || s.kind.includes('livro') || s.kind === 'arquivo' ? 'pagina' : 'caixote', { vol: 0.6 });
    const n0 = s.node.rotation.z;
    await tw.run(0.45, (k) => { s.node.rotation.z = n0 + Math.sin(k * Math.PI * 5) * 0.05 * (1 - k); });
    game.state.collected.push(s.key);
    const at = new THREE.Vector3(s.p.x, (s.p.y ?? 0) + 1.0, s.p.z + 0.4);
    const star = STAR_HIDDEN.find((h) => h.room === this.room.id && h.k === s.k);
    const loot = star ? { kind: 'estrela' as const } : lootFor(this.room.id, s.k, REGION_TIER[this.room.region] ?? 1);
    if (loot.kind === 'estrela') {
      sfx('item_raro'); this.vfx.spawn('dourados', at, { scale: 1.1 });
      this.giveItem('estrela', 1, true);
      toast(`Uma *Estrela de Papel*! (${game.state.items.estrela ?? 0}/${STAR_TOTAL})`, 'atlas');
    } else if (loot.kind === 'folhas') {
      game.state.stats.folhas += loot.n; sfx('folha'); this.vfx.spawn('folha', at);
      toast(`Achou ${loot.n} Folhas!`, 'folhas'); hud.refresh();
    } else if (loot.kind === 'item' && ITEMS[loot.id]) {
      this.vfx.spawn('brilho', at); this.giveItem(loot.id, 1);
    } else {
      const lines = EMPTY_LINES[s.kind] ?? ['Nada aqui.'];
      toast(lines[s.k % lines.length]);
    }
    this.busy = false;
  }

  /** Shake a tree: leaves fall, and Folhas or a small item drop. First shake of each tree always pays; afterwards it refills every 90 s. */
  private async shakeTree(t: { p: PropDef; node: THREE.Group; key: string }): Promise<void> {
    this.busy = true;
    this.player.face(t.p.x - this.pos.x);
    this.player.play('stamp_hit', { restart: true, onEnd: () => this.player.play('idle') });
    await wait(0.18);
    sfx('folha'); sfx('baque', { vol: 0.5 }); this.view.shake(0.08);
    const s = t.p.s ?? 1;
    const top = new THREE.Vector3(t.p.x, 2.2 * s, t.p.z + 0.3);
    this.shaking.add(t.node);
    void tw.run(0.9, (k) => { t.node.rotation.z = Math.sin(k * Math.PI * 7) * 0.13 * (1 - k); t.node.scale.y = Math.abs(t.node.scale.x) * (1 - Math.sin(k * Math.PI * 7) * 0.04 * (1 - k)); }).then(() => this.shaking.delete(t.node));
    for (let i = 0; i < 5; i++) this.vfx.spawn('folha', top.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.6 * s, Math.random() * 0.8, 0)));
    await wait(0.45);
    const st = game.state;
    const first = !st.collected.includes(t.key);
    const last = this.treeT.get(t.key);
    const ready = first || last === undefined || st.playTime - last > 90;
    if (ready) this.treeT.set(t.key, st.playTime); // shaking while it refills doesn't restart the wait
    const drop = this.pos.clone().setY(this.pos.y + 0.8);
    if (!ready) { toast('A árvore ainda está balançando. Volte daqui a pouco.'); this.busy = false; return; }
    if (first) st.collected.push(t.key);
    const r = Math.random();
    const folhas = first ? 2 + Math.floor(Math.random() * 3) : r < 0.5 ? 1 + Math.floor(Math.random() * 2) : 0;
    const pool = st.chapter >= 4 ? ['cha', 'tinteiro', 'bolinha', 'bolo_fuba', 'cha_mate', 'confete'] : ['cha', 'borracha', 'bolinha', 'tinteiro', 'bolo_fuba'];
    const item = (first ? Math.random() < 0.45 : Math.random() < 0.15) ? pool[Math.floor(Math.random() * pool.length)] : null;
    if (folhas) { st.stats.folhas += folhas; sfx('folha'); this.vfx.spawn('folha', drop); toast(folhas > 1 ? `+${folhas} Folhas` : `+${folhas} Folha`, 'folhas'); hud.refresh(); }
    if (item && ITEMS[item]) { this.vfx.spawn('brilho', drop); this.giveItem(item, 1); }
    if (!folhas && !item) toast('Só caíram folhas secas.');
    this.busy = false;
  }

  private updatePrompt(): void {
    const n = this.nearest();
    let label = '';
    let ic = '';
    if (n) { label = n.label; ic = n.kind === 'talk' ? 'examinar' : n.kind === 'save' ? 'salvar' : n.kind === 'tree' ? 'folhas' : n.kind === 'search' ? 'examinar' : 'seta'; }
    const p = partner();
    if (!n && p && this.buddy && !label) {
      if (this.partnerTarget()) { label = `${btnLabels('{y}')} ${p.def.name}: ${p.def.verb}`; ic = 'equipe'; }
    }
    // a foe close by: how to start the fight ahead (spiky ones only take the Pena)
    if (!label && flag('pena')) {
      const e = this.enemies.find((x) => x.stun <= 0 && Math.hypot(x.x - this.pos.x, x.z - this.pos.z) < 2.6);
      if (e) {
        const spiky = ENEMIES[e.spawn.party[0]]?.spiky && !hasBadge('sola_grossa');
        label = spiky ? `Espinhos! ${btnLabels('{b}')} *Pena* sem se ferir` : `${btnLabels('{a}')} pule em cima · ${btnLabels('{b}')} *Pena*`;
        ic = 'pena';
      }
    }
    const tear = this.nearTear();
    if (!n && tear && flag('pena')) { label = `Segure ${btnLabels('{b}')} · Pena (${tear.def.cost} Nanquim)`; ic = 'pena'; }
    if (!label) {
      let best = 2.6;
      for (const e of this.room.exits) {
        const cx = clamp((e.x0 + e.x1) / 2, -12, 12), cz = clamp((e.z0 + e.z1) / 2, -3, 4.4);
        const d = Math.hypot(cx - this.pos.x, cz - this.pos.z);
        if (d >= best || !ROOMS[e.to]) continue;
        best = d;
        const open = !e.cond || test(e.cond);
        label = open ? `Para: *${ROOMS[e.to].name}*` : `${ROOMS[e.to].name} · fechado`; ic = 'seta';
      }
    }
    if (label) {
      const s = this.toScreen(this.pos.clone().setY(this.pos.y + 2.4));
      this.prompt.innerHTML = `${icon(ic)}<span>${n ? btnLabels('{x}') + ' ' : ''}${markup(label)}</span>`;
      this.prompt.style.left = `${s.x}px`; this.prompt.style.top = `${s.y}px`;
      this.prompt.classList.add('on');
    } else this.prompt.classList.remove('on');
  }

  private interactOrStamp(): void {
    const n = this.nearest();
    if (n) { this.player.play('idle'); void this.guard(n.act()); return; }
    // stamp the ground
    this.stampCd = 0.45;
    this.player.play('stamp_hit', { restart: true, onEnd: () => this.player.play('idle') });
    sfx('carimbo');
    const front = new THREE.Vector3(this.pos.x + this.player.facing * 0.55, this.pos.y + 0.05, this.pos.z + 0.1);
    this.vfx.spawn('poeira', front, { scale: 0.8 });
    this.life?.scare(front.x, front.z, 3);
    // plates and crates
    let hit = false;
    for (const o of this.objs) {
      const d = o.def;
      if (d.kind === 'plate' && Math.hypot(d.x - front.x, d.z - front.z) < 0.9) { void this.pressPlate(o); hit = true; }
      if (d.kind === 'crate' && !o.done && Math.hypot(d.x - front.x, d.z - front.z) < 1.1) { this.breakCrate(o); hit = true; }
    }
    // enemies: first strike
    for (const e of this.enemies) {
      if (e.stun > 0) continue;
      if (Math.hypot(e.x - front.x, e.z - front.z) < 1.2) { void this.guard(this.startEncounter(e, 'carimbo')); return; }
    }
    // otherwise, a stamp right next to a tree hits it
    if (hit) return;
    const tree = this.trees.find((t) => this.pos.z > t.p.z && Math.hypot(t.p.x - front.x, Math.max(0, front.z - t.p.z - 0.9)) < 1.8);
    if (tree) void this.guard(this.shakeTree(tree));
  }

  private nearTear(): TearRt | null {
    for (const t of this.tears) {
      if (t.fixed) continue;
      const o = t.def;
      const dx = Math.max(0, Math.abs(this.pos.x - o.x) - o.w / 2), dz = Math.max(0, Math.abs(this.pos.z - o.z) - o.d / 2);
      if (Math.hypot(dx, dz) < 1.3) return t;
    }
    return null;
  }

  private penaControl(dt: number): void {
    const t = this.nearTear();
    if (input.pressed('b') && !t && flag('pena') && this.grounded && this.stampCd <= 0 && this.penaT === 0) { this.penaSwing(); return; }
    if (input.pressed('b') && t) {
      if (!flag('pena')) { void this.guard(this.run(SCRIPTS.sem_pena)); return; }
      if (game.state.nanquim < t.def.cost) { void this.guard(this.run(SCRIPTS.pena_sem_nanquim)); return; }
    }
    if (t && flag('pena') && input.held('b') && game.state.nanquim >= t.def.cost) {
      if (this.penaT === 0) { this.player.showProp('prop_pena', true); this.player.face(t.def.x - this.pos.x); sfx('pena_risca'); }
      this.penaT += dt;
      this.player.play('draw');
      if (Math.random() < dt * 8) this.vfx.spawn('respingo', new THREE.Vector3(t.def.x + (Math.random() - 0.5) * t.def.w * 0.6, 0.2, t.def.z + (Math.random() - 0.5) * t.def.d * 0.6), { scale: 0.35 });
      const k = this.penaT / 1.3;
      this.penaBar.classList.add('on');
      const s = this.toScreen(this.pos.clone().setY(this.pos.y + 2.2));
      this.penaBar.style.left = `${s.x}px`; this.penaBar.style.top = `${s.y}px`;
      (this.penaBar.firstElementChild as HTMLElement).style.width = `${Math.min(100, k * 100)}%`;
      if (k >= 1) { this.penaT = 0; this.penaBar.classList.remove('on'); void this.guard(this.restoreTear(t)); }
    } else if (this.penaT > 0) {
      this.penaT = 0; this.penaBar.classList.remove('on'); this.player.showProp('prop_pena', false); this.player.play('idle');
    }
  }

  private async restoreTear(t: TearRt): Promise<void> {
    this.busy = true;
    game.state.nanquim -= t.def.cost;
    hud.refresh();
    sfx('restaura');
    this.vfx.spawn('traco', new THREE.Vector3(t.def.x, 1.0, t.def.z), { scale: 1.2 });
    const hm = (t.hole.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial;
    await tw.run(0.5, (k) => { hm.opacity = 1 - k; });
    t.hole.visible = false;
    t.fixed = true;
    t.fixMesh = this.buildFix(t.def, true);
    this.vfx.spawn('dourados', new THREE.Vector3(t.def.x, 0.6, t.def.z));
    if (t.def.done) setFlag(t.def.done);
    this.player.showProp('prop_pena', false);
    this.player.play('victory');
    await wait(0.9);
    this.player.play('idle');
    await this.run(SCRIPTS[t.def.fix === 'ponte' ? 'rasgo_ponte' : 'rasgo_escada']);
    this.busy = false;
  }

  private async pressPlate(o: ObjRt): Promise<void> {
    const ex = o.extra as { up: THREE.Object3D; down: THREE.Object3D; arrow: THREE.Object3D; pressed: boolean };
    const pz = this.room.puzzle;
    if (!pz || flag(pz.solved) || ex.pressed) return;
    ex.pressed = true; ex.up.visible = false; ex.down.visible = true; ex.arrow.position.y = 0.04;
    sfx('placa');
    this.plateSeq.push(o.def.id);
    const ok = pz.order.slice(0, this.plateSeq.length).every((id, i) => id === this.plateSeq[i]);
    if (!ok) {
      this.busy = true;
      await wait(0.35);
      sfx('erro');
      for (const q of this.objs) if (q.def.kind === 'plate') { const e2 = q.extra as typeof ex; e2.pressed = false; e2.up.visible = true; e2.down.visible = false; e2.arrow.position.y = 0.075; }
      this.plateSeq = [];
      if (!flag('dica_placa')) { setFlag('dica_placa'); await this.run(SCRIPTS.placa_errada); }
      this.busy = false;
      return;
    }
    if (this.plateSeq.length === pz.order.length) {
      setFlag(pz.solved);
      this.busy = true;
      sfx('acerto_puzzle');
      await this.run(SCRIPTS[pz.script]);
      this.busy = false;
    }
  }

  private breakCrate(o: ObjRt): void {
    const d = o.def as Extract<ObjDef, { kind: 'crate' }>;
    o.done = true;
    game.state.collected.push(`obj:${d.id}`);
    o.node?.removeFromParent();
    this.blockers = this.blockers.filter((b) => b !== (o.extra?.blocker as Rect));
    sfx('caixote');
    this.vfx.spawn('recortes', new THREE.Vector3(d.x, 0.5, d.z));
    game.state.stats.folhas += d.leaves;
    this.vfx.spawn('folha', new THREE.Vector3(d.x, 0.8, d.z));
    sfx('folha');
    toast(`+${d.leaves} Folhas`, 'folhas');
    hud.refresh();
  }

  private async openChest(o: ObjRt): Promise<void> {
    const d = o.def as Extract<ObjDef, { kind: 'chest' }>;
    this.busy = true;
    o.done = true;
    game.state.collected.push(`obj:${d.id}`);
    const lid = o.extra!.lid as THREE.Object3D;
    const g = o.node!, s0 = g.scale.x;
    // a paper chest: it rattles, crouches, and the lid flips open like a folded flap, then settles
    sfx('bau');
    await tw.run(0.32, (k) => { g.rotation.z = Math.sin(k * Math.PI * 6) * 0.07 * (1 - k); lid.rotation.x = -Math.abs(Math.sin(k * Math.PI * 6)) * 0.12 * (1 - k); });
    await tw.run(0.12, (k) => { g.scale.set(s0 * (1 + 0.1 * k), s0 * (1 - 0.14 * k), s0); });
    void tw.run(0.25, (k) => { g.scale.set(s0 * (1.1 - 0.1 * k), s0 * (0.86 + 0.14 * k), s0); }, 'outBack');
    await tw.run(0.22, (k) => { lid.rotation.x = -2.0 * k; }, 'outQuad');
    this.vfx.spawn('recortes', new THREE.Vector3(d.x, (d.y ?? 0) + 1.0, d.z + 0.2));
    await tw.run(0.45, (k) => { lid.rotation.x = -2.0 + 0.8 * k + Math.sin(k * Math.PI * 3) * 0.12 * (1 - k); }, 'outQuad');
    this.vfx.spawn('brilho', new THREE.Vector3(d.x, (d.y ?? 0) + 1.2, d.z));
    this.player.play('victory');
    sfx('item_raro');
    if (d.item) this.giveItem(d.item, d.n ?? 1);
    if (d.technique) this.learn(d.technique);
    if (d.badge) { if (!game.state.badges.includes(d.badge)) game.state.badges.push(d.badge); toast(`Emblema: *${BADGES[d.badge]?.name ?? d.badge}*!`, 'emblemas'); }
    await wait(0.9);
    this.player.play('idle');
    if (d.script) await this.run(SCRIPTS[d.script]);
    this.busy = false;
  }

  private async bookmark(): Promise<void> {
    this.busy = true;
    sfx('marcador');
    healParty();
    game.state.nanquim = Math.min(game.state.nanquimMax, game.state.nanquim + 1);
    hud.refresh();
    this.vfx.spawn('coracao', this.pos.clone().setY(this.pos.y + 1.8));
    game.state.spawn = { x: this.pos.x, z: this.pos.z };
    await this.saveMenu();
    this.busy = false;
  }

  /** Slot picker; also used by the chapter end. */
  saveMenu: () => Promise<void> = async () => {};

  private async useDoor(d: Extract<ObjDef, { kind: 'door' }>): Promise<void> {
    if (d.cond && !test(d.cond)) { if (d.locked) await this.run(SCRIPTS[d.locked]); return; }
    if (d.script) await this.run(SCRIPTS[d.script]);
    if (d.to) { sfx('porta'); await this.swingDoor(d); await this.goTo(d.to, d.spawn ?? [0, 2], 1); }
  }

  /** A cardboard door swings open on its hinge and warm light spills out before the page turns. */
  private async swingDoor(d: Extract<ObjDef, { kind: 'door' }>): Promise<void> {
    const w = (d.w ?? 1.2) * 0.8, h = Math.min(2.1, w * 1.8);
    const g = new THREE.Group();
    g.position.set(d.x, this.groundAt(d.x, d.z + 0.2), d.z + 0.08);
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: '#24160e' }));
    hole.position.y = h / 2;
    const glowMat = new THREE.MeshBasicMaterial({ color: '#ffcf7a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.25, h * 0.9), glowMat);
    glow.position.set(0, h * 0.45, 0.02); glow.rotation.x = -0.6;
    const hinge = new THREE.Group();
    hinge.position.set(-w / 2, 0, 0.03);
    const panel = inked(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), toon('#9a6236')), 0.02);
    panel.position.set(w / 2, h / 2, 0);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), toon('#e8c15a'));
    knob.position.set(w * 0.82, h * 0.48, 0.05);
    hinge.add(panel, knob);
    g.add(hole, glow, hinge);
    this.roomGroup.add(g);
    this.player.face(d.x - this.pos.x);
    await tw.run(0.5, (k) => { hinge.rotation.y = -1.75 * k; glowMat.opacity = 0.75 * k; }, 'outBack');
    await wait(0.15);
  }

  private async useGate(d: Extract<ObjDef, { kind: 'gate' }>): Promise<void> {
    if (!flag(d.open)) { await this.run(SCRIPTS.portao_fechado); return; }
    sfx('porta');
    await this.goTo(d.to, d.spawn, 1);
  }

  private async talkTo(a: Actor): Promise<void> {
    a.puppet.face(this.pos.x - a.puppet.root.position.x);
    this.player.face(a.puppet.root.position.x - this.pos.x);
    await this.run(SCRIPTS[a.talk!]);
  }

  private async hint(): Promise<void> {
    if (!this.rosinha || this.busy) return;
    const h = this.room.hints.find((x) => test(x.cond));
    if (!h) return;
    this.busy = true;
    await this.sayAs('rosinha', h.text, 'neutral');
    this.busy = false;
  }

  giveItem(id: string, n = 1, quiet = false): void {
    game.state.items[id] = (game.state.items[id] ?? 0) + n;
    const name = ITEMS[id]?.name ?? KEY_ITEMS[id]?.name ?? id;
    if (!quiet) toast(`Obteve *${name}*${n > 1 ? ` ×${n}` : ''}!`, ITEMS[id]?.icon ?? KEY_ITEMS[id]?.icon);
    hud.refresh();
  }

  learn(id: string): void {
    if (!game.state.techniques.includes(id)) game.state.techniques.push(id);
    toast(`Nova técnica: *${TECHNIQUES[id]?.name ?? id}*!`, 'tecnica');
  }

  // ------------------------------------------------------------- pickups, triggers, exits

  private checkPickups(): void {
    for (const o of this.objs) {
      const d = o.def;
      if (!o.done && d.kind === 'pickup' && o.node) o.node.visible = test(d.cond);
      if (!o.done && d.kind === 'pickup' && o.node?.visible && Math.hypot(d.x - this.pos.x, d.z - this.pos.z) < 0.75 && Math.abs((d.y ?? 0) - this.pos.y) < 1) {
        o.done = true; game.state.collected.push(`obj:${d.id}`); o.node?.removeFromParent();
        sfx('item_raro'); this.vfx.spawn('brilho', new THREE.Vector3(d.x, (d.y ?? 0) + 0.8, d.z));
        if (d.item === 'estrela') { this.giveItem('estrela', 1, true); this.vfx.spawn('dourados', new THREE.Vector3(d.x, (d.y ?? 0) + 0.8, d.z)); toast(`Uma *Estrela de Papel*! (${game.state.items.estrela ?? 0}/${STAR_TOTAL})`, 'atlas'); }
        else this.giveItem(d.item, 1);
        continue;
      }
      if (o.done || (d.kind !== 'leaf' && d.kind !== 'ink')) continue;
      if (Math.hypot(d.x - this.pos.x, d.z - this.pos.z) < 0.7 && Math.abs((d.y ?? 0) - this.pos.y) < 1) {
        o.done = true;
        game.state.collected.push(`obj:${d.id}`);
        o.node?.removeFromParent();
        if (d.kind === 'leaf') { game.state.stats.folhas += d.n; sfx('folha'); this.vfx.spawn('folha', new THREE.Vector3(d.x, (d.y ?? 0) + 0.6, d.z)); toast(d.n > 1 ? `+${d.n} Folhas` : `+${d.n} Folha`, 'folhas'); }
        else { game.state.nanquimMax = Math.max(game.state.nanquimMax, 3); game.state.nanquim = Math.min(game.state.nanquimMax, game.state.nanquim + d.n); sfx('nanquim'); this.vfx.spawn('respingo', new THREE.Vector3(d.x, 0.5, d.z), { scale: 0.5 }); toast(`+${d.n} Nanquim`, 'nanquim'); }
        hud.refresh();
      }
    }
  }

  private checkTriggers(): void {
    for (const o of this.objs) {
      const d = o.def;
      if (d.kind !== 'trigger') continue;
      const inside = this.inRect(d.area, this.pos.x, this.pos.z);
      const key = d.id;
      if (!inside) { this.triggerInside.delete(key); continue; }
      if (this.triggerInside.has(key)) continue;
      this.triggerInside.add(key);
      if (!test(d.cond)) continue;
      if (d.once && game.state.collected.includes(`trig:${d.id}`)) continue;
      if (d.once) game.state.collected.push(`trig:${d.id}`);
      this.player.play('idle');
      void this.guard(this.run(SCRIPTS[d.script]));
      return;
    }
  }

  private checkExits(): void {
    const m = 0.6; // exits reach slightly into the walkable area so the collision margin never blocks them
    for (const e of this.room.exits) {
      if (this.pos.x >= e.x0 - m && this.pos.x <= e.x1 + m && this.pos.z >= e.z0 - m && this.pos.z <= e.z1 + m) {
        if (e.cond && !test(e.cond)) {
          // bounce back and explain
          // push back onto walkable floor: towards the room centre, else straight back along the exit's axis
          const cx = (e.x0 + e.x1) / 2, cz = (e.z0 + e.z1) / 2;
          const vx = -cx, vz = 1.6 - cz, vl = Math.hypot(vx, vz) || 1;
          const side = Math.abs(cx) > 10.5 && cz > -1.5 && cz < 4.5;
          const ax = side ? -Math.sign(cx) : 0, az = side ? 0 : Math.sign(1.6 - cz) || 1;
          const tries: [number, number][] = [[vx / vl, vz / vl], [ax, az]].flatMap(([dx, dz]) => [1.0, 1.6, 2.4].map((k) => [this.pos.x + dx * k, this.pos.z + dz * k] as [number, number]));
          const ok = tries.find(([x, z]) => this.walkable(x, z, this.pos.y) && !(x >= e.x0 - m && x <= e.x1 + m && z >= e.z0 - m && z <= e.z1 + m));
          if (ok) { this.pos.x = ok[0]; this.pos.z = ok[1]; }
          if (e.locked) void this.guard(this.run(SCRIPTS[e.locked]));
          return;
        }
        void this.guard(this.goTo(e.to, e.spawn, e.face ?? 1));
        return;
      }
    }
  }

  async goTo(room: string, spawn: [number, number], face: number): Promise<void> {
    this.busy = true;
    sfx('pagina');
    await this.view.pageTurn(() => { this.load(room, spawn, face); audio.play(ROOMS[room].music); });
    await this.onEnterRoom();
    this.busy = false;
  }

  async onEnterRoom(): Promise<void> {
    const oe = this.room.onEnter;
    if (oe && test(oe.cond)) await this.run(SCRIPTS[oe.script]);
  }

  private async guard(p: Promise<unknown>): Promise<void> {
    this.busy = true;
    try { await p; } catch (e) { if ((e as Error).message !== 'script-abort') console.error(e); } finally { this.busy = false; }
  }

  // ------------------------------------------------------------- enemies

  private updateEnemies(dt: number, ctl: boolean): void {
    for (const e of this.enemies) {
      e.t += dt;
      if (e.stun > 0) { e.stun -= dt; e.puppet.root.visible = Math.floor(e.stun * 10) % 2 === 0; if (e.stun <= 0) e.puppet.root.visible = true; continue; }
      const dx = this.pos.x - e.x, dz = this.pos.z - e.z;
      const dist = Math.hypot(dx, dz);
      let tx = e.x, tz = e.z, sp = 1.3;
      if (ctl && this.veilT <= 0 && dist < (hasBadge('pe_leve') ? 2.2 : 3.6)) { e.chasing = true; tx = this.pos.x; tz = this.pos.z; sp = 2.7; }
      else if (e.spawn.patrol?.length) {
        e.chasing = false;
        const p = e.spawn.patrol[e.leg % e.spawn.patrol.length];
        tx = p[0]; tz = p[1];
        if (Math.hypot(tx - e.x, tz - e.z) < 0.2) e.leg++;
      }
      const ddx = tx - e.x, ddz = tz - e.z, dl = Math.hypot(ddx, ddz);
      if (dl > 0.05 && ctl) {
        e.x += (ddx / dl) * sp * dt; e.z += (ddz / dl) * sp * dt;
        if (Math.abs(ddx) > 0.1) e.puppet.face(ddx);
      }
      e.puppet.root.position.set(e.x, 0, e.z);
      // touching it while in the air: a surprise jump (generous on purpose, thumbs on a phone are not precise)
      if (ctl && !NOENC && !this.grounded && dist < 1.0 && this.pos.y - this.groundAt(this.pos.x, this.pos.z) > 0.12) { void this.guard(this.startEncounter(e, 'pulo')); return; }
      // in the air Tomo sails over it (only coming down on top counts, above)
      if (ctl && !NOENC && this.veilT <= 0 && dist < 0.85 && this.grounded) { void this.guard(this.startEncounter(e, false)); return; }
    }
  }

  /** Spikes on the map: 1 Vigor (never the last one), a bounce back and a reminder about the Pena. */
  private async prick(e: MapEnemy): Promise<void> {
    const st = game.state.stats;
    st.vigor = Math.max(1, st.vigor - 1); hud.refresh();
    sfx('dano'); this.view.shake(0.15, 0.25);
    this.vfx.spawn('dano', this.pos.clone().setY(this.pos.y + 1.1));
    this.player.play('hurt', { restart: true });
    const dir = Math.sign(this.pos.x - e.x) || -this.player.facing;
    const from = this.pos.clone(), to = from.clone().setX(from.x + dir * 0.9);
    if (this.walkable(to.x, to.z, this.pos.y)) await tw.run(0.2, (k) => { this.pos.lerpVectors(from, to, k); this.player.root.position.copy(this.pos); });
    toast(flag('pena') ? `Espinhos! Nesse, bata com a *Pena* (${btnLabels('{b}')})` : 'Espinhos!', 'pena');
    await wait(0.35);
  }

  /** B away from a tear: a Pena swing. Hits the foe in front first (spikes don't matter), else just whiffs. */
  private penaSwing(): void {
    this.stampCd = 0.5;
    this.player.showProp('prop_pena', true);
    this.player.play('pena_strike', { restart: true, onEnd: () => { this.player.play('idle'); if (!this.busy) this.player.showProp('prop_pena', false); } });
    const front = new THREE.Vector3(this.pos.x + this.player.facing * 0.8, 0, this.pos.z);
    this.vfx.spawn('traco', front.clone().setY(this.pos.y + 0.9), { scale: 0.8 });
    for (const e of this.enemies) {
      if (e.stun > 0 || Math.abs(this.pos.y - this.groundAt(e.x, e.z)) > 1) continue;
      if (Math.sign(e.x - this.pos.x) !== this.player.facing && Math.abs(e.x - this.pos.x) > 0.3) continue;
      if (Math.hypot(e.x - front.x, (e.z - front.z) * 1.2) < 1.25) { void this.guard(this.startEncounter(e, 'pena')); return; }
    }
    sfx('pena_golpe', { vol: 0.5 });
  }

  /** A group that no longer gives Marcos (Tomo far above its tier) and has no boss. */
  private trivial(party: string[]): boolean {
    const lv = game.state.stats.nivel;
    return party.every((id) => { const d = ENEMIES[id]; return d && !d.boss && !d.miniboss && marcosFor(d.marcos, lv, d.tier ?? 1) === 0; });
  }

  /** Hitting a trivial group on the map wins on the spot: no battle screen, Folhas, drops and hunt progress. */
  private async quickWin(e: MapEnemy): Promise<void> {
    const at = e.puppet.root.position.clone().setY(1);
    this.vfx.spawn('acerto', at); this.vfx.spawn('recortes', at, { scale: 1.1 }); sfx('acerto');
    this.player.squash(0.15);
    count('vitorias');
    await tw.run(0.3, (k) => { e.puppet.root.scale.set(1 + k * 0.3, Math.max(0.02, 1 - k), 1); });
    sfx('derrota_inimigo');
    let folhas = 0;
    for (const id of e.spawn.party) {
      const d = ENEMIES[id];
      folhas += Math.round(d.folhas * (hasBadge('folha_dourada') ? 1.5 : 1));
      for (const [it, ch] of d.drops ?? []) if (Math.random() < ch) { game.state.items[it] = (game.state.items[it] ?? 0) + 1; toast(`${ITEMS[it].name}!`, ITEMS[it].icon); }
    }
    game.state.stats.folhas += folhas;
    const hunt = recordKills(e.spawn.party);
    for (const h of hunt.done) toast(`Caçada concluída: *${h.title}*`, 'diario');
    toast(`Vitória rápida! +${folhas} Folhas`, 'folhas');
    hud.refresh();
    if (!game.state.collected.includes(`inimigo:${e.spawn.id}`)) game.state.collected.push(`inimigo:${e.spawn.id}`);
    game.state.beaten[e.spawn.id] = game.state.visits;
    e.puppet.dispose();
    this.enemies = this.enemies.filter((x) => x !== e);
  }

  private async startEncounter(e: MapEnemy, strike: Strike | false): Promise<void> {
    this.busy = true;
    let firstStrike: Strike | false = strike;
    // jumping or stamping on spikes hurts: the fight starts normally and Tomo is a little hurt
    if ((strike === 'pulo' || strike === 'carimbo') && ENEMIES[e.spawn.party[0]]?.spiky && !hasBadge('sola_grossa')) {
      firstStrike = false;
      await this.prick(e);
    }
    if (strike === 'pulo') { this.vy = 5; this.grounded = false; this.player.squash(0.25); }
    if (firstStrike && !e.elite && this.trivial(e.spawn.party)) { await this.quickWin(e); this.busy = false; return; }
    if (firstStrike) { this.vfx.spawn('acerto', e.puppet.root.position.clone().setY(1)); sfx(firstStrike === 'pena' ? 'pena_golpe' : 'acerto'); e.puppet.squash(0.3); await wait(0.3); }
    else if (strike === false) { sfx('encontro'); e.puppet.play('walk'); await wait(0.15); }
    this.player.showProp('prop_pena', false);
    const res = await this.battle({ party: e.spawn.party, firstStrike: firstStrike || undefined, enemyFirst: strike === false && e.chasing, elite: e.elite });
    if (res === 'win') {
      if (!game.state.collected.includes(`inimigo:${e.spawn.id}`)) game.state.collected.push(`inimigo:${e.spawn.id}`);
      game.state.beaten[e.spawn.id] = game.state.visits;
      e.puppet.dispose();
      this.enemies = this.enemies.filter((x) => x !== e);
    } else if (res === 'flee') {
      e.stun = 3;
    }
    this.busy = false;
  }

  /** Torre das 50 Páginas: consecutive authored fights; checkpoints every 10 pages; losing just sends you back down. */
  async towerRun(): Promise<void> {
    const cp = flag('torre_checkpoint');
    if (cp >= 50) { await card('Torre das 50 Páginas', 'Você já mapeou as cinquenta páginas. A torre agora é só sua: volte quando quiser treinar.'); }
    const startAt = cp >= 50 ? 1 : cp + 1;
    const go = await menu([
      { label: `Subir a partir da página ${startAt}`, value: 'sim', icon: 'atlas', desc: `Recorde: página ${flag('torre_recorde')}. O progresso fica salvo a cada 10 páginas.` },
      { label: 'Agora não', value: 'nao', icon: 'seta' },
    ], { title: 'Torre das 50 Páginas' });
    if (go !== 'sim') return;
    audio.play('torre_paginas');
    for (let n = startAt; n <= 50; n++) {
      const fl = TOWER[n - 1];
      if (fl.rest) {
        healParty(); hud.refresh(); sfx('cura');
        await card(`Página ${n} · Descanso`, 'Uma página em branco, macia como travesseiro. O grupo recupera todo o Vigor e a Tinta.');
      } else {
        toast(`Página ${n} de 50`, 'pagina');
        this.active = false;
        const res = await this.onBattle({ party: fl.party, boss: fl.boss, music: fl.music ?? 'torre_paginas', noFlee: true, stage: fl.stage as BattleReq['stage'] });
        this.active = true;
        audio.play('torre_paginas');
        if (res !== 'win') {
          healParty(); hud.refresh();
          await card('A torre te devolveu à base', `Você chegou à página ${n}. Recomece da página ${flag('torre_checkpoint') + 1}.`);
          audio.play(this.room.music);
          return;
        }
      }
      if (n > flag('torre_recorde')) setFlag('torre_recorde', n);
      if (n % 10 === 0) {
        setFlag('torre_checkpoint', n);
        const r = fl.reward;
        if (r) {
          if (r.folhas) game.state.stats.folhas += r.folhas;
          for (const [id, q] of Object.entries(r.items ?? {})) game.state.items[id] = (game.state.items[id] ?? 0) + q;
          if (r.badge && !game.state.badges.includes(r.badge)) game.state.badges.push(r.badge);
          hud.refresh(); sfx('item_raro');
          await card(`Página ${n}: prêmio!`, [r.folhas ? `${r.folhas} Folhas` : '', ...Object.entries(r.items ?? {}).map(([id, q]) => `${q}× ${ITEMS[id]?.name ?? id}`), r.badge ? `Emblema ${BADGES[r.badge]?.name}` : ''].filter(Boolean).join(' · '));
        }
      }
      if (n === 50) {
        setFlag('torre_completa');
        sfx('margem_cheia');
        await card('Torre das 50 Páginas: mapeada!', 'Cinquenta páginas, cinquenta lutas. A Mestra Odila vai querer ver esse mapa.');
        break;
      }
      const next = await menu([
        { label: `Subir para a página ${n + 1}`, value: 'sim', icon: 'atlas' },
        { label: 'Descer', value: 'nao', icon: 'seta', desc: n % 10 === 0 ? 'Progresso salvo nesta página.' : `O progresso fica salvo na página ${flag('torre_checkpoint')}.` },
      ], { title: `Página ${n} concluída`, cancel: false });
      if (next !== 'sim') break;
    }
    audio.play(this.room.music);
  }

  /** Arena dos Desafios: rule-bound fights. Nothing is lost here: Vigor, Tinta and the partner come back as they were. */
  async arenaRun(): Promise<void> {
    const open = CHALLENGES.filter((c) => flag(c.need));
    const pick = await menu([
      ...CHALLENGES.map((c) => {
        const done = flag(`arena_${c.id}`) > 0;
        return { label: c.name, value: c.id, icon: done ? 'emblemas' : 'atlas', right: done ? '✓' : '', disabled: !open.includes(c),
          desc: open.includes(c) ? `${c.desc} ${done ? `Prêmio: ${c.folhas} Folhas.` : `Prêmio: emblema *${BADGES[c.badge]?.name}*.`}` : 'Ainda não: avance na história para liberar.' };
      }),
      { label: 'Agora não', value: '', icon: 'seta' },
    ], { title: 'Mural de Desafios' });
    const c = CHALLENGES.find((x) => x.id === pick);
    if (!c) return;
    const st = game.state.stats;
    const keep = { vigor: st.vigor, tinta: st.tinta, partner: game.state.activePartner, php: partner()?.hp };
    if (c.rules.includes('sozinho')) game.state.activePartner = null;
    st.vigor = c.rules.includes('fragil') ? Math.min(5, st.vigorMax) : st.vigorMax;
    st.tinta = st.tintaMax;
    if (!c.rules.includes('sozinho')) healParty();
    hud.refresh();
    this.active = false;
    const res = await this.onBattle({ party: c.party, stage: c.stage as BattleReq['stage'], music: c.music ?? 'batalha', noFlee: true, rules: c.rules, turns: c.turns });
    this.active = true;
    game.state.activePartner = keep.partner;
    st.vigor = keep.vigor; st.tinta = keep.tinta;
    if (keep.php !== undefined && partner()) setPartnerHp(keep.php);
    hud.refresh();
    if (res === 'win') {
      setFlag(`arena_${c.id}`, flag(`arena_${c.id}`) + 1);
      if (!game.state.badges.includes(c.badge)) {
        game.state.badges.push(c.badge); sfx('item_raro');
        await card(`Desafio vencido: ${c.name}!`, `Emblema exclusivo: *${BADGES[c.badge]?.name}*. ${BADGES[c.badge]?.desc ?? ''}`);
      } else {
        st.folhas += c.folhas; hud.refresh(); sfx('folha');
        await card(`Desafio vencido: ${c.name}!`, `+${c.folhas} Folhas.`);
      }
    } else await card('Desafio perdido', 'Sem problema: na arena ninguém se machuca de verdade. Tente de novo quando quiser.');
    audio.play(this.room.music);
    checkAchievements();
  }

  async battle(o: Omit<BattleReq, 'stage'>): Promise<BattleResult> {
    this.active = false;
    const res = await this.onBattle({ ...o, stage: this.room.stage });
    this.active = true;
    if (res === 'lose') { await this.onGameOver(); }
    return res;
  }

  // ------------------------------------------------------------- follow & sway & camera

  /** Townsfolk with a route stroll between their spots, stop to face Tomo when he comes close, and wave hello once per visit. */
  private updateTownsfolk(dt: number): void {
    if (this.busy) return;
    for (const a of this.actors.values()) {
      if (!a.talk || a.puppet.root.userData.scripted) continue;
      const p = a.puppet.root.position, d = Math.hypot(this.pos.x - p.x, this.pos.z - p.z);
      if (a.greet === undefined && d < 2.6) { a.greet = 1.1; a.puppet.face(Math.sign(this.pos.x - p.x) || 1); a.puppet.play('victory'); }
      if (a.greet !== undefined && a.greet > 0) { a.greet -= dt; if (a.greet <= 0) a.puppet.play('idle'); continue; }
      const w = a.wander;
      if (!w) continue;
      if (d < 2.2) { if (a.puppet.name === 'walk') a.puppet.play('idle'); a.puppet.face(Math.sign(this.pos.x - p.x) || 1); continue; }
      if (w.wait > 0) { w.wait -= dt; if (a.puppet.name === 'walk') a.puppet.play('idle'); continue; }
      const [tx, tz] = w.pts[w.i], dx = tx - p.x, dz = tz - p.z, dist = Math.hypot(dx, dz);
      if (dist < 0.06) { w.i = (w.i + 1) % w.pts.length; w.wait = 2 + Math.random() * 3.5; continue; }
      const v = Math.min(dist, 0.8 * dt);
      p.x += (dx / dist) * v; p.z += (dz / dist) * v; a.x = p.x; a.z = p.z;
      if (Math.abs(dx) > 0.02) a.puppet.face(Math.sign(dx));
      if (a.puppet.name !== 'walk') a.puppet.play('walk');
    }
  }

  private updateRosinha(dt: number): void {
    if (!this.rosinha || this.rosinha.root.userData.scripted) return;
    const tx = this.pos.x - this.player.facing * 1.05, ty = this.pos.y + 1.75, tz = this.pos.z - 0.25;
    this.rosPos.x = lerp(this.rosPos.x, tx, Math.min(1, dt * 3.2));
    this.rosPos.y = lerp(this.rosPos.y, ty, Math.min(1, dt * 3.2));
    this.rosPos.z = lerp(this.rosPos.z, tz, Math.min(1, dt * 3.2));
    this.rosinha.root.position.copy(this.rosPos);
    this.rosinha.face(this.player.facing);
  }

  private animateSway(dt: number): void {
    const t = tw.time;
    // scenery moves "on twos", like stop-motion paper: 12 poses a second instead of smooth motion
    const ts = Math.floor(t * 12) / 12;
    this.ambient?.update(dt);
    this.clouds?.update(dt);
    this.forest?.update(ts);
    for (const e of this.enemies) if (e.elite && Math.random() < dt * 1.6) this.vfx.spawn('dourados', e.puppet.root.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.6, 0.6 + Math.random() * 0.8, 0.3)), { scale: 0.35 });
    for (const b of this.breeze) {
      if (this.shaking.has(b.node)) continue;
      // a gust rolls across the room from left to right; big trees lean a little less
      const gust = Math.max(0, Math.sin(ts * 0.45 - b.x * 0.18)) ** 3;
      b.node.rotation.z = b.rot + (Math.sin(ts * 1.4 + b.x * 0.5) * 0.012 + gust * 0.035) / Math.max(0.8, b.s);
    }
    for (const s of this.sway) {
      const n = s.node;
      switch (s.kind) {
        case 'folha': n.rotation.z = Math.sin(ts * 1.1 + s.ph) * 0.03; break;
        case 'onda': n.position.x = s.base.x + Math.sin(ts * 0.8 + s.ph) * 0.35; n.position.y = s.base.y + Math.sin(ts * 1.6 + s.ph) * 0.06; break;
        case 'barco': n.rotation.z = Math.sin(ts * 0.9 + s.ph) * 0.05; n.position.y = s.base.y + Math.sin(ts * 1.3 + s.ph) * 0.1; break;
        case 'chama': n.scale.y = (n.scale.x < 0 ? 1 : 1) * Math.abs(n.scale.x) * (1 + Math.sin(t * 13 + s.ph) * 0.02); break;
        // items on the floor stay put, facing the camera: only a slow, small float so they read as collectable
        case 'pickup': n.rotation.y = 0; n.position.y = s.base.y + 0.04 + Math.sin(t * 1.6 + s.ph) * 0.035; break;
        case 'marcador': n.rotation.z = Math.sin(ts * 1.4) * 0.03; break;
      }
    }
    animateParts(this.animParts, t);
    for (const l of this.lights) l.intensity = 9 + Math.sin(t * 11 + l.position.x) * 0.8 + Math.sin(t * 23) * 0.4;
    void dt;
  }

  private camTarget(): { pos: THREE.Vector3; look: THREE.Vector3 } {
    const f = this.camFocus ?? this.pos;
    // on touch screens the stick and the buttons cover the screen corners: follow Tomo a bit further so he never hides under them
    const extra = TOUCH_SCREEN ? 2.4 : 0;
    const cx = clamp(f.x, this.room.cam[0] - extra, this.room.cam[1] + extra);
    const cz = f.z * 0.35;
    return { pos: new THREE.Vector3(cx, 7.4 + f.y * 0.5, cz + 13.4), look: new THREE.Vector3(cx, 0.9 + f.y * 0.5, cz - 1.6) };
  }

  snapCamera(): void { const t = this.camTarget(); this.camPos.copy(t.pos); this.camLook.copy(t.look); this.applyCam(); }

  private updateCamera(dt: number): void {
    const t = this.camTarget();
    const k = Math.min(1, dt * 4);
    this.camPos.lerp(t.pos, k); this.camLook.lerp(t.look, k);
    this.applyCam();
  }

  private applyCam(): void {
    const c = this.view.camera;
    c.fov = 34; c.updateProjectionMatrix();
    c.position.copy(this.camPos);
    c.lookAt(this.camLook);
  }

  toScreen(v: THREE.Vector3): { x: number; y: number } {
    const p = v.clone().project(this.view.camera);
    return { x: (p.x * 0.5 + 0.5) * ui.root.clientWidth, y: (-p.y * 0.5 + 0.5) * ui.root.clientHeight };
  }

  // =============================================================== scripts

  actor(id: string): Puppet | null {
    if (id === 'tomo') return this.player;
    return this.actors.get(id)?.puppet ?? null;
  }

  private anchorFor(id: string): () => { x: number; y: number } | null {
    return () => {
      const p = this.actor(id);
      if (!p) return null;
      const rig = RIGS[p.id];
      const v = p.root.position.clone();
      v.y += (rig?.height ?? 1.8) * p.root.scale.y + (id === 'rosinha' ? 0.05 : 0.15);
      return this.toScreen(v);
    };
  }

  async sayAs(who: string, text: string, expr = 'neutral'): Promise<void> {
    const p = this.actor(who);
    const rigId = p?.id ?? (who === 'rainha' ? 'traca_rainha' : null);
    if (p) { p.setExpression(expr); const prev = p.name; if (['idle'].includes(prev)) p.play('talk'); }
    await say(who, rigId, text, expr, this.anchorFor(who), (on) => p?.talk(on));
    if (p && p.name === 'talk') p.play('idle');
  }

  async run(steps: Step[] | undefined): Promise<void> {
    if (!steps) return;
    this.depth++;
    try { for (const s of steps) await this.step(s); } finally { this.depth--; }
    // a scene that moved Tomo to another room (monument travel, story jumps) still gets that room's arrival scene
    if (this.depth === 0 && this.enterPending) { this.enterPending = false; await this.onEnterRoom(); }
  }
  private depth = 0;
  private enterPending = false;

  // ------------------------------------------------------------- minigames
  private mgCollect: CollectGame | null = null;
  private mgRhythm: RhythmGame | null = null;
  private mgTarget: TargetGame | null = null;
  private mgDone: ((ok: boolean) => void) | null = null;
  private get mgOn(): boolean { return !!(this.mgCollect || this.mgTarget); }

  /** Runs a minigame step; resolves true on a win. Collect/target hand control back to the player meanwhile. */
  private minigame(s: Extract<Step, { minigame: string }>): Promise<boolean> {
    return new Promise((res) => {
      const ground = (x: number, z: number): number => this.groundAt(x, z);
      if (s.minigame === 'coleta') this.mgCollect = new CollectGame(this.roomGroup, s.spots, s.time, s.sprite, s.title, ground);
      else if (s.minigame === 'alvo') this.mgTarget = new TargetGame(this.roomGroup, s.spots, s.time, s.need, s.sprite, s.title, ground);
      else this.mgRhythm = new RhythmGame(s.notes, s.bpm, s.need, s.title, s.seed);
      const wasBusy = this.busy;
      if (s.minigame !== 'ritmo') this.busy = false;
      this.mgDone = (ok) => {
        this.mgCollect?.dispose(); this.mgRhythm?.dispose(); this.mgTarget?.dispose();
        this.mgCollect = this.mgRhythm = this.mgTarget = null; this.mgDone = null;
        this.busy = wasBusy;
        sfx(ok ? 'acerto_puzzle' : 'erro');
        res(ok);
      };
    });
  }
  private updateMinigame(dt: number): void {
    if (!this.mgDone) return;
    const r = this.mgCollect ? this.mgCollect.update(dt, this.pos) : this.mgTarget ? this.mgTarget.update(dt) : this.mgRhythm ? this.mgRhythm.update(dt, input.pressed('a') || input.pressed('x')) : 'run';
    if (r !== 'run') this.mgDone(r === 'win');
  }
  private mgStamp(): void {
    this.stampCd = 0.3;
    this.player.play('stamp_hit', { restart: true, onEnd: () => this.player.play('idle') });
    sfx('carimbo');
    const front = new THREE.Vector3(this.pos.x + this.player.facing * 0.55, this.pos.y + 0.05, this.pos.z + 0.1);
    this.vfx.spawn('poeira', front, { scale: 0.8 });
    this.mgTarget?.stamp(front);
  }

  private async step(s: Step): Promise<void> {
    if ('say' in s) {
      const p = this.actor(s.say);
      if (s.anim && p) p.play(s.anim);
      await this.sayAs(s.say, s.text, s.expr ?? 'neutral');
    } else if ('card' in s) await card(s.card, s.sub);
    else if ('choice' in s) {
      const i = await menu(s.choice.map((c, k) => ({ label: c, value: k })), { cls: 'menu-choice', cancel: false, anchor: this.anchorFor('tomo')() ?? undefined });
      await this.run(s.branches[i ?? 0]);
    } else if ('goto' in s) { this.load(s.goto, s.spawn, s.face ?? 1); audio.play(this.room.music); this.enterPending = true;
    } else if ('spawn' in s) {
      const p = new Puppet(s.rig);
      p.root.position.set(s.at[0], 0, s.at[1]);
      if (s.face) p.face(s.face, true);
      this.roomGroup.add(p.root);
      this.actors.set(s.spawn, { id: s.spawn, puppet: p, rig: s.rig, x: s.at[0], z: s.at[1] });
      if (s.spawn === 'rosinha') { this.rosinha = p; p.root.scale.setScalar(0.72); p.root.userData.scripted = true; p.root.position.y = 0.6; this.rosPos.copy(p.root.position); }
      if (s.clip) p.play(s.clip, { restart: true });
      else this.popIn(p.root, 0);
    } else if ('battle' in s) {
      const res = await this.battle({ party: s.battle, boss: s.boss, music: s.music, tutorial: s.tutorial, noFlee: s.noFlee });
      if (res !== 'win') throw new Error('script-abort');
      audio.play(this.room.music);
    } else if ('move' in s) {
      const p = this.actor(s.move);
      if (!p) return;
      const from = p.root.position.clone();
      const to = new THREE.Vector3(s.to[0], from.y, s.to[1]);
      const d = from.distanceTo(to);
      const sp = s.speed ?? (s.run ? 6 : 3.4);
      p.face(to.x - from.x);
      p.play(s.run ? 'run' : 'walk');
      const job = tw.run(d / sp, (k) => { p.root.position.lerpVectors(from, to, k); if (p === this.player) this.pos.copy(p.root.position); }).then(() => p.play('idle'));
      if (s.wait !== false) await job;
    } else if ('face' in s) {
      const p = this.actor(s.face);
      if (!p) return;
      if (typeof s.dir === 'number') p.face(s.dir);
      else { const o = this.actor(s.dir); if (o) p.face(o.root.position.x - p.root.position.x); }
    } else if ('anim' in s) {
      const p = this.actor(s.anim);
      if (p) { if (s.once) await p.once(s.clip); else p.play(s.clip, { restart: true }); if (s.once) p.play('idle'); }
    } else if ('expr' in s) this.actor(s.expr)?.setExpression(s.e);
    else if ('wait' in s) await wait(s.wait);
    else if ('set' in s) { setFlag(s.set, s.v ?? 1); this.refreshProps(); }
    else if ('give' in s) this.giveItem(s.give, s.n ?? 1, s.quiet);
    else if ('gain' in s) {
      if (s.gain === 'nanquim') game.state.nanquim = Math.min(game.state.nanquimMax, game.state.nanquim + s.n);
      else if (s.gain === 'nanquimMax') game.state.nanquimMax += s.n;
      else if (s.gain === 'folhas') game.state.stats.folhas += s.n;
      else if (s.gain === 'vigorMax') { game.state.stats.vigorMax += s.n; game.state.stats.vigor = game.state.stats.vigorMax; }
      else if (s.gain === 'tintaMax') { game.state.stats.tintaMax += s.n; game.state.stats.tinta = game.state.stats.tintaMax; }
      else game.state.stats.marcos += s.n;
      const label = { nanquim: 'Nanquim', nanquimMax: 'Nanquim máximo', folhas: 'Folhas', marcos: 'Marcos', vigorMax: 'Vigor máximo', tintaMax: 'Tinta máxima' }[s.gain];
      toast(`+${s.n} ${label}`, s.gain === 'vigorMax' ? 'vigor' : s.gain === 'tintaMax' ? 'tinta' : s.gain.startsWith('nanquim') ? 'nanquim' : 'folhas');
      hud.refresh();
    } else if ('technique' in s) this.learn(s.technique);
    else if ('music' in s) audio.play(s.music);
    else if ('sfx' in s) sfx(s.sfx);
    else if ('vfx' in s) {
      const at = typeof s.at === 'string' ? (this.actor(s.at)?.root.position.clone().add(new THREE.Vector3(0, 0.6, 0)) ?? this.pos.clone()) : new THREE.Vector3(...s.at);
      this.vfx.spawn(s.vfx, at, { scale: s.scale });
    } else if ('cam' in s) {
      if (s.cam === null) this.camFocus = null;
      else if (typeof s.cam === 'string') { const p = this.actor(s.cam); this.camFocus = p ? p.root.position : null; }
      else this.camFocus = new THREE.Vector3(s.cam[0], 0, s.cam[1]);
      if (s.time === 0) this.snapCamera(); else if (s.time) await wait(s.time);
    } else if ('remove' in s) {
      const a = this.actors.get(s.remove);
      if (a) { a.puppet.dispose(); this.actors.delete(s.remove); if (a.puppet === this.rosinha) this.rosinha = null; }
    } else if ('if' in s) await this.run(test(s.if) ? s.then : s.else);
    else if ('tutorial' in s) await tutorial(s.tutorial);
    else if ('join' in s) {
      setFlag(s.join);
      if (s.join === 'rosinha' && this.rosinha) { this.rosinha.root.userData.scripted = false; this.rosPos.copy(this.rosinha.root.position); }
      else if (s.join === 'rosinha') this.spawnRosinha();
      toast('*Rosinha* agora segue você!', 'tatica');
    } else if ('heal' in s) { const st = game.state.stats; st.vigor = st.vigorMax; st.tinta = st.tintaMax; hud.refresh(); }
    else if ('savePrompt' in s) await this.saveMenu();
    else if ('shake' in s) this.view.shake(s.shake, 0.4);
    else if ('fade' in s) await fade(s.fade === 'out', s.time ?? 0.5);
    else if ('prop' in s && !this.props.has(s.prop) && this.actors.has(s.prop)) {
      this.actors.get(s.prop)!.puppet.showProp(s.part, !!s.show);
    }
    else if ('prop' in s) {
      const g = this.props.get(s.prop);
      const pp = g?.getObjectByName(s.part);
      if (pp) {
        if (s.show) { pp.visible = true; pp.scale.set(0.01, 0.01, 1); await tw.run(0.5, (k) => pp.scale.set(k, k, 1), 'outBack'); }
        else await tw.run(0.3, (k) => pp.scale.set(1 - k, 1 - k, 1)).then(() => { pp.visible = false; pp.scale.set(1, 1, 1); });
      }
    } else if ('chapterEnd' in s) await this.onChapterEnd(s.chapterEnd);
    else if ('hideRosinha' in s) { if (s.hideRosinha && this.rosinha) { this.rosinha.dispose(); this.actors.delete('rosinha'); this.rosinha = null; } }
    else if ('toast' in s) toast(s.toast, 'pena');
    else if ('partner' in s) {
      joinPartner(s.partner);
      const a = this.actors.get(s.partner);
      if (a) { a.puppet.dispose(); this.actors.delete(s.partner); }
      this.buddy = null;
      this.spawnBuddy();
      toast(`*${PARTNERS[s.partner].name}* entrou para o grupo!`, 'equipe');
      sfx('item_raro');
    } else if ('guest' in s) {
      const st = game.state;
      if (!st.guest) st.guestPrev = st.activePartner;
      st.guest = s.guest; st.activePartner = s.guest;
      const def = PARTNERS[s.guest];
      const here = this.actors.get(s.guest); // the giver standing in the room becomes the buddy
      if (here && here.puppet !== this.buddy) { here.puppet.dispose(); this.actors.delete(s.guest); }
      st.partnerData[s.guest] = { level: 2, hp: def.hp[1] ?? def.hp[0] };
      this.respawnBuddy();
      sfx('margem_cheia');
      toast(`*${def.name}* vai ajudar você nesta missão!`, 'equipe');
    } else if ('guestLeave' in s) {
      const st = game.state;
      if (st.guest) {
        const gone = PARTNERS[st.guest];
        if (this.buddy) this.vfx.spawn('brilho', this.buddy.root.position.clone().setY(this.buddy.root.position.y + 1), { scale: 1.4 });
        st.activePartner = st.guestPrev && st.partners.includes(st.guestPrev) ? st.guestPrev : st.partners[0] ?? null;
        st.guest = null; st.guestPrev = null;
        this.respawnBuddy();
        toast(`*${gone.name}* voltou pra casa. Obrigado pela ajuda!`, 'equipe');
      }
    } else if ('partnerUp' in s) {
      const p = partner();
      if (p?.def.guest) { toast(`*${p.def.name}* é só um convidado. Termine a missão primeiro.`, 'equipe'); sfx('erro'); }
      else if (p && (game.state.items.retalho_raro ?? 0) > 0 && levelUpPartner(p.def.id)) {
        game.state.items.retalho_raro--;
        toast(`*${p.def.name}* subiu para o nível ${p.level + 1}!`, 'equipe');
        sfx('margem_cheia');
        if (this.buddy) { this.buddy.dispose(); this.actors.delete(p.def.id); this.buddy = null; this.spawnBuddy(); }
      } else if (p && (game.state.items.retalho_raro ?? 0) > 0) { toast(`*${p.def.name}* já está no nível máximo. Troque de parceiro na aba *Equipe*.`, 'equipe'); sfx('erro'); }
      else toast('Sem *Retalho Raro* na bolsa.', 'retalho');
    } else if ('badge' in s) {
      if (!game.state.badges.includes(s.badge)) game.state.badges.push(s.badge);
      toast(`Emblema: *${BADGES[s.badge]?.name ?? s.badge}*!`, 'emblemas');
      sfx('item_raro');
    } else if ('minigame' in s) {
      const ok = await this.minigame(s);
      setFlag('mg_ok', ok ? 1 : 0);
      if (ok && s.win) { setFlag(s.win); count('minigames'); }
    } else if ('shop' in s) await shopMenu(s.shop);
    else if ('atelie' in s) await atelieMenu();
    else if ('torre' in s) await this.towerRun();
    else if ('arena' in s) await this.arenaRun();
    else if ('board' in s) await questBoard();
    else if ('quest' in s) {
      const q = QUESTS[s.quest];
      if (s.op === 'start' && !game.state.quests[s.quest]) { game.state.quests[s.quest] = 'ativa'; toast(`Pedido aceito: *${q.title}*`, 'diario'); }
      if (s.op === 'done' && game.state.quests[s.quest] !== 'feita') {
        game.state.quests[s.quest] = 'feita';
        sfx('acerto_puzzle');
        toast(`Pedido concluído: *${q.title}*`, 'diario');
        if (q.reward.folhas) { game.state.stats.folhas += q.reward.folhas; toast(`+${q.reward.folhas} Folhas`, 'folhas'); }
        for (const [it, n] of Object.entries(q.reward.items ?? {})) this.giveItem(it, n);
        if (q.reward.badge) { if (!game.state.badges.includes(q.reward.badge)) game.state.badges.push(q.reward.badge); toast(`Emblema: *${BADGES[q.reward.badge].name}*!`, 'emblemas'); }
        hud.refresh();
      }
    } else if ('take' in s) { game.state.items[s.take] = Math.max(0, (game.state.items[s.take] ?? 0) - (s.n ?? 1)); hud.refresh(); }
    else if ('selo' in s) {
      const before = tomoPower();
      setFlag(`selo_${s.selo}`);
      const after = tomoPower();
      if (s.atlas) setFlag(s.atlas);
      this.giveItem(['', 'selo_bosque', 'selo_deserto', 'selo_cidade', 'selo_teatro', 'selo_arquipelago', 'selo_ferrovia', 'selo_espelhos', 'selo_arquivo'][s.selo] ?? 'selo_bosque', 1, true);
      sfx('margem_cheia');
      const at = Object.values(ATLAS_TECHNIQUES).find((t) => t.flag === s.atlas);
      const ups = [after.pena > before.pena ? `a *Pena* ficou mais afiada (+${after.pena} de dano)` : '', after.carimbo > before.carimbo ? `o *Carimbo* ficou mais pesado (+${after.carimbo} por pulo)` : ''].filter(Boolean);
      await card(`Selo do Atlas obtido! (${s.selo}/8)`, [at ? `A plateia aprendeu uma nova *Técnica de Atlas*: *${at.name}*.` : '', ups.length ? `Com o Selo, ${ups.map((u) => tr(u)).join(getLang() === 'en' ? ' and ' : ' e ')}.` : ''].filter(Boolean).join(' ') || undefined);
    }
  }
}

export { SCRIPTS };
void el;
