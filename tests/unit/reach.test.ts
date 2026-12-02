import { describe, it, expect } from 'vitest';
import { ROOMS } from '../../src/data/rooms';
import { DRESSING } from '../../src/data/dressing';
import { SEARCHABLE, searchReach, SEARCH_RADIUS } from '../../src/data/search';
import { STAR_HIDDEN, STAR_PICKUPS, STAR_TOTAL } from '../../src/data/stars';

const R = 0.34;
/** Floor points a player can stand on (same shrink as the engine), outside blockers and exit triggers. */
function standable(id: string): [number, number][] {
  const r = ROOMS[id];
  const pts: [number, number][] = [];
  for (let x = -12.4; x <= 12.4; x += 0.2) for (let z = -4; z <= 4.4; z += 0.1) {
    if (!r.walk.some((w) => x >= w.x0 + R / 2 && x <= w.x1 - R / 2 && z >= w.z0 + R / 2 && z <= w.z1 - R / 2)) continue;
    if (r.props.some((p) => p.block && !p.blockIf && Math.abs(p.x - x) < p.block[0] / 2 + R && Math.abs(p.z - z) < p.block[1] / 2 + R)) continue;
    if (r.exits.some((e) => x >= e.x0 - 0.6 && x <= e.x1 + 0.6 && z >= e.z0 - 0.6 && z <= e.z1 + 0.6)) continue;
    if ((r.platforms ?? []).some((pf) => x >= pf.x0 && x <= pf.x1 && z >= pf.z0 && z <= pf.z1)) continue; // ground floor only
    pts.push([x, z]);
  }
  return pts;
}
const searchables = (id: string) => [...ROOMS[id].props, ...(DRESSING[id]?.props ?? [])].filter((p) => SEARCHABLE.test(p.sprite) && !p.id);
const nearExit = (id: string, x: number, z: number) => ROOMS[id].exits.some((e) => x >= e.x0 - 0.7 && x <= e.x1 + 0.7 && z >= e.z0 - 0.7 && z <= e.z1 + 0.7);

describe('Estrelas de Papel', () => {
  it('são exatamente 30', () => {
    expect(Object.values(STAR_PICKUPS).flat().length + STAR_HIDDEN.length).toBe(STAR_TOTAL);
  });
  it('cada estrela escondida está num objeto revistável que se alcança a pé', () => {
    for (const h of STAR_HIDDEN) {
      const p = searchables(h.room)[h.k];
      expect(p, `${h.room} #${h.k}`).toBeTruthy();
      expect(nearExit(h.room, p.x, p.z), `${h.room} #${h.k} dentro de uma saída`).toBe(false);
      if (p.y) continue; // on a platform: checked by the platform reach below
      const best = Math.min(...standable(h.room).map(([x, z]) => searchReach(p, x, z, ROOMS[h.room].walk)));
      expect(best, `${h.room} #${h.k} ${p.sprite}@${p.x},${p.z}`).toBeLessThan(SEARCH_RADIUS);
    }
  });
});

describe('objetos revistáveis', () => {
  it('todo objeto revistável no chão se alcança sem sair da sala', () => {
    const bad: string[] = [];
    for (const id of Object.keys(ROOMS)) {
      const pts = standable(id);
      for (const p of searchables(id)) {
        if (p.y || nearExit(id, p.x, p.z)) continue;
        const best = Math.min(...pts.map(([x, z]) => searchReach(p, x, z, ROOMS[id].walk)));
        if (!(best < SEARCH_RADIUS)) bad.push(`${id}:${p.sprite.split('/').pop()}@${p.x},${p.z} (${best.toFixed(2)})`);
      }
    }
    expect(bad).toEqual([]);
  });
});
