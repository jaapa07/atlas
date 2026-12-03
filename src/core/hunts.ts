/** Caçadas: progress, rewards and the "new hunt" notices (see src/data/hunts.ts). */
import { HUNTS, type HuntDef } from '../data/hunts';
import { game, flag, setFlag } from './state';

export const huntCount = (h: HuntDef): number => game.state.hunts[h.id] ?? 0;
export const huntDone = (h: HuntDef): boolean => huntCount(h) >= h.count;
export const huntsOpen = (): HuntDef[] => HUNTS.filter((h) => h.chapter <= game.state.chapter);

/** Count a battle's defeated foes. Returns the hunts that moved and those just finished (already paid). */
export function recordKills(ids: string[]): { moved: HuntDef[]; done: HuntDef[] } {
  const moved: HuntDef[] = [], done: HuntDef[] = [];
  for (const h of huntsOpen()) {
    if (huntDone(h)) continue;
    const n = ids.filter((id) => h.targets.includes(id)).length;
    if (!n) continue;
    game.state.hunts[h.id] = Math.min(h.count, huntCount(h) + n);
    moved.push(h);
    if (huntDone(h)) {
      game.state.stats.marcos += h.marcos;
      game.state.stats.folhas += h.folhas;
      done.push(h);
    }
  }
  return { moved, done };
}

/** Hunts that just became available (each announced once). */
export function newHunts(): HuntDef[] {
  const out = huntsOpen().filter((h) => !flag(`caca_vista_${h.id}`));
  for (const h of out) setFlag(`caca_vista_${h.id}`, 1);
  return out;
}
