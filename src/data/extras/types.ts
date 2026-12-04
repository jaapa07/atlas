/**
 * Extra content packs: each chapter adds optional areas, houses, side missions and minigames from its own file
 * (src/data/extras/capN.ts) without touching the shared data tables. Packs import TYPES ONLY (no runtime imports),
 * so the tables can merge them at load without import cycles.
 */
import type { RoomDef } from '../rooms';
import type { Step } from '../script';
import type { QuestDef } from '../quests';
import type { ItemDef } from '../items';
import type { EnemyDef } from '../enemies';
import type { BadgeDef } from '../badges';
import type { HuntDef } from '../hunts';

export interface ExtraPack {
  /** New rooms (houses, optional areas). */
  rooms?: Record<string, RoomDef>;
  /** Changes to existing rooms: add doors/exits/objects/enemies to reach the new content. Runs once at load. */
  patch?: (rooms: Record<string, RoomDef>) => void;
  scripts?: Record<string, Step[]>;
  quests?: Record<string, QuestDef>;
  /** Consumables (shops, chests, drops). */
  items?: Record<string, ItemDef>;
  /** Key items (quest objects). */
  keyItems?: Record<string, { name: string; desc: string; icon: string }>;
  enemies?: Record<string, EnemyDef>;
  /** Badges here must be pure stat badges or reuse an existing effect: new effects need engine code. */
  badges?: Record<string, BadgeDef>;
  hunts?: HuntDef[];
  /** Ids of 3D set pieces built in src/render/extras/capN.ts. */
  models?: string[];
}
