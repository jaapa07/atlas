import { describe, it, expect, beforeEach } from 'vitest';
import { HUNTS } from '../../src/data/hunts';
import { ENEMIES } from '../../src/data/enemies';
import { ROOMS } from '../../src/data/rooms';
import { game, newGame } from '../../src/core/state';
import { recordKills, huntCount, newHunts } from '../../src/core/hunts';

const REGION_CH: Record<string, number> = { vila: 0, porao: 0, bosque: 1, deserto: 2, cidade: 3, teatro: 4, arquipelago: 5, ferrovia: 6, espelhos: 7, arquivo: 8 };

describe('Caçadas', () => {
  beforeEach(() => { game.state = newGame(); });

  it('every target exists and lives on the map of its chapter', () => {
    for (const h of HUNTS) {
      expect(h.count).toBeGreaterThan(0);
      for (const id of h.targets) {
        expect(ENEMIES[id], `${h.id}: ${id}`).toBeTruthy();
        const onMap = Object.values(ROOMS).some((r) => REGION_CH[r.region] === h.chapter && r.enemies.some((e) => e.party.includes(id)));
        expect(onMap, `${h.id}: ${id} no mapa do capítulo ${h.chapter}`).toBe(true);
      }
    }
    expect(new Set(HUNTS.map((h) => h.id)).size).toBe(HUNTS.length);
  });

  it('counts only open hunts, pays once, caps progress', () => {
    const h = HUNTS.find((x) => x.id === 'c_traca')!;
    const m0 = game.state.stats.marcos, f0 = game.state.stats.folhas;
    recordKills(['traca', 'traca', 'borrao']);
    expect(huntCount(h)).toBe(2);
    expect(recordKills(['vagalume']).moved.length).toBe(0); // chapter 1 hunt is still closed
    const r = recordKills(Array(10).fill('traca'));
    expect(r.done.map((x) => x.id)).toContain('c_traca');
    expect(huntCount(h)).toBe(h.count);
    expect(game.state.stats.marcos - m0).toBe(h.marcos);
    expect(game.state.stats.folhas - f0).toBe(h.folhas);
    expect(recordKills(['traca']).moved.length).toBe(0); // done: no double pay
    expect(game.state.stats.marcos - m0).toBe(h.marcos);
  });

  it('announces each hunt once, when its chapter opens', () => {
    expect(newHunts().every((h) => h.chapter === 0)).toBe(true);
    expect(newHunts().length).toBe(0);
    game.state.chapter = 1;
    expect(newHunts().map((h) => h.chapter)).toEqual([1, 1, 1]); // two story hunts + the Bosque extra pack's
  });
});
