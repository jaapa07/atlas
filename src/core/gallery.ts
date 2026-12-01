/** Galleries: what the player has unlocked across every save (art seen, music heard, creatures met). Persists on its own key. */
const KEY = 'atlas.galeria';
interface Unlocks { art: string[]; music: string[]; beasts: string[] }

let data: Unlocks = { art: [], music: [], beasts: [] };
let mem: string | null = null;
const store = {
  get: (): string | null => { try { return localStorage.getItem(KEY); } catch { return mem; } },
  set: (v: string): void => { try { localStorage.setItem(KEY, v); } catch { mem = v; } },
};
try { const raw = store.get(); if (raw) data = { ...data, ...(JSON.parse(raw) as Partial<Unlocks>) }; } catch { /* corrupted: start over */ }

function add(list: keyof Unlocks, id: string): void {
  if (!id || data[list].includes(id)) return;
  data[list].push(id);
  store.set(JSON.stringify(data));
}
export const unlockArt = (assetId: string): void => add('art', assetId);
export const unlockMusic = (id: string): void => add('music', id);
export const unlockBeast = (id: string): void => add('beasts', id);
export const unlocked = (): Readonly<Unlocks> => data;
