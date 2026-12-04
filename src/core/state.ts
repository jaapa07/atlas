/** Game state, options and their persistence (3 save slots, versioned schema, in-memory fallback). */
import type { KeyMap } from './input';
import { DEFAULT_KEYS } from './input';

export const SAVE_VERSION = 1;

export interface Stats {
  vigor: number; vigorMax: number;
  tinta: number; tintaMax: number;
  selos: number;
  nivel: number; marcos: number; folhas: number;
}

export interface GameState {
  version: number;
  stats: Stats;
  nanquim: number; nanquimMax: number;
  items: Record<string, number>;
  badges: string[]; equipped: string[];
  partners: string[]; activePartner: string | null;
  guest: string | null;               // a guest partner helping on one mission (not in `partners`, can't be swapped)
  guestPrev: string | null;           // who was active before the guest arrived
  partnerData: Record<string, { level: number; hp: number }>;
  quests: Record<string, 'ativa' | 'feita'>;
  techniques: string[];
  flags: Record<string, number>;
  room: string; spawn: { x: number; z: number };
  chapter: number;
  collected: string[];
  bestiary: string[];
  hunts: Record<string, number>;      // Caçadas: victories counted per hunt
  visits: number;                     // rooms entered (map enemies come back after RESPAWN_ROOMS)
  beaten: Record<string, number>;
  loadouts: string[][];               // three saved badge sets
  mode: 'normal' | 'dificil';         // Difícil: enemy blows hit +1 unless the defence is EXATO; fewer tips
  ngplus: number;                     // how many times this save went through Novo Jogo+
  seen: string[];                     // rooms visited (the Atlas map shows the rest as unexplored)
  playTime: number;
  savedAt: number;
}

export function newGame(): GameState {
  return {
    version: SAVE_VERSION,
    stats: { vigor: 10, vigorMax: 10, tinta: 5, tintaMax: 5, selos: 3, nivel: 1, marcos: 0, folhas: 0 },
    nanquim: 0, nanquimMax: 3,
    items: { cha: 1 },
    badges: [], equipped: [],
    partners: [], activePartner: null, partnerData: {}, guest: null, guestPrev: null,
    techniques: ['rascunho'],
    flags: {},
    room: 'cais', spawn: { x: -9, z: 2 },
    chapter: 0,
    collected: [],
    bestiary: [],
    hunts: {}, visits: 0, beaten: {}, loadouts: [[], [], []], mode: 'normal', ngplus: 0, seen: [],
    quests: {},
    playTime: 0,
    savedAt: 0,
  };
}

/** Upgrades older saves in place. Each step bumps the version by one. */
export function migrate(raw: Record<string, unknown>): GameState {
  const s = raw as unknown as GameState & { version: number };
  const base = newGame();
  // fill any key a past version didn't have
  for (const k of Object.keys(base) as (keyof GameState)[]) if (s[k] === undefined) (s as unknown as Record<string, unknown>)[k] = base[k];
  s.version = SAVE_VERSION;
  return s;
}

export type Precision = 'normal' | 'ampla' | 'assistida';

export interface Options {
  music: number; sfx: number; voice: number;
  textSize: 'normal' | 'grande' | 'enorme';
  contrast: boolean;
  reduceShake: boolean;
  precision: Precision;
  keys: KeyMap;
  textSpeed: number;
  lang?: 'pt' | 'en';
  quality: Quality;
}

/** Graphics: 'auto' picks 'leve' on phones/tablets (coarse pointer), 'alta' elsewhere. */
export type Quality = 'auto' | 'alta' | 'leve';
export function effectiveQuality(q: Quality): 'alta' | 'leve' {
  if (q !== 'auto') return q;
  try { return matchMedia('(pointer: coarse)').matches ? 'leve' : 'alta'; } catch { return 'alta'; }
}

export const DEFAULT_OPTIONS: Options = {
  music: 0.7, sfx: 0.8, voice: 0.7,
  textSize: 'normal', contrast: false, reduceShake: false,
  precision: 'normal', keys: structuredClone(DEFAULT_KEYS), textSpeed: 1, quality: 'auto',
};

// ---------------------------------------------------------------- storage

const mem = new Map<string, string>();
function get(k: string): string | null {
  try { return localStorage.getItem(k); } catch { return mem.get(k) ?? null; }
}
function set(k: string, v: string): void {
  try { localStorage.setItem(k, v); } catch { mem.set(k, v); }
}
function del(k: string): void {
  try { localStorage.removeItem(k); } catch { mem.delete(k); }
}

export const SLOTS = [1, 2, 3] as const;

export interface SlotInfo { slot: number; state: GameState | null }

export function readSlot(slot: number): GameState | null {
  const raw = get(`atlas.save.${slot}`);
  if (!raw) return null;
  try { return migrate(JSON.parse(raw)); } catch { return null; }
}

export function writeSlot(slot: number, s: GameState): void {
  s.savedAt = Date.now();
  set(`atlas.save.${slot}`, JSON.stringify(s));
  set('atlas.lastSlot', String(slot));
}

export function deleteSlot(slot: number): void { del(`atlas.save.${slot}`); }
export function lastSlot(): number { return Number(get('atlas.lastSlot') ?? 1) || 1; }

export function loadOptions(): Options {
  const raw = get('atlas.options');
  const o = structuredClone(DEFAULT_OPTIONS);
  if (!raw) return o;
  try {
    const p = JSON.parse(raw) as Partial<Options>;
    return { ...o, ...p, keys: { ...o.keys, ...(p.keys ?? {}) } };
  } catch { return o; }
}
export function saveOptions(o: Options): void { set('atlas.options', JSON.stringify(o)); }

/** The live session. */
export const game = {
  state: newGame(),
  slot: 1,
  options: loadOptions(),
};

export const flag = (k: string): number => game.state.flags[k] ?? 0;
export const setFlag = (k: string, v = 1): void => { game.state.flags[k] = v; };
