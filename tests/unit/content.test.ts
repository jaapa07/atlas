import { describe, it, expect } from 'vitest';
import { ROOMS } from '../../src/data/rooms';
import { SCRIPTS } from '../../src/data/scripts';
import { ENEMIES } from '../../src/data/enemies';
import { RIGS } from '../../src/data/rigs';
import { CLIPS } from '../../src/data/anims';
import { ITEMS } from '../../src/data/items';

describe('integridade do conteúdo do prólogo', () => {
  it('toda saída leva a uma sala existente e todo spawn cai em área caminhável', () => {
    for (const r of Object.values(ROOMS)) for (const e of r.exits) {
      const to = ROOMS[e.to];
      expect(to, `${r.id} → ${e.to}`).toBeDefined();
      const [x, z] = e.spawn;
      expect(to.walk.some((w) => x >= w.x0 && x <= w.x1 && z >= w.z0 && z <= w.z1), `spawn ${e.to} ${x},${z}`).toBe(true);
    }
  });
  it('a Vila tem 4 telas (mais as 3 do castelo opcional) e o Porão 3, todas ligadas', () => {
    expect(Object.values(ROOMS).filter((r) => r.region === 'vila' && !r.id.startsWith('castelo_') && !r.id.startsWith('casa_') && !r.id.startsWith('x0_'))).toHaveLength(4); // x0_*: optional extra area (Moinho);
    expect(Object.values(ROOMS).filter((r) => r.id.startsWith('castelo_'))).toHaveLength(3);
    expect(ROOMS.largo.exits.some((e) => e.to === 'castelo_patio')).toBe(true);
    expect(Object.values(ROOMS).filter((r) => r.region === 'porao')).toHaveLength(3);
  });
  it('o prólogo tem três inimigos comuns e a chefe', () => {
    const comuns = Object.values(ENEMIES).filter((e) => !e.boss && !e.miniboss && !e.tier);
    expect(comuns.length).toBeGreaterThanOrEqual(3);
    expect(ENEMIES.traca_rainha.boss).toBe(true);
    expect(new Set(comuns.map((e) => (e.flying ? 'voa' : e.spiky ? 'espinho' : e.flippable ? 'vira' : 'x'))).size).toBe(3);
  });
  it('o roteiro do chefe termina o prólogo', () => {
    const s = JSON.stringify(SCRIPTS.chefe_prologo);
    expect(s).toContain('"chapterEnd":0');
    expect(s).toContain('traca_rainha');
  });
  it('todo rig tem idle e todo item tem preço e descrição', () => {
    for (const [id, r] of Object.entries(RIGS)) expect(CLIPS[r.clips]?.idle, id).toBeDefined();
    for (const it of Object.values(ITEMS)) { expect(it.desc.length).toBeGreaterThan(10); expect(it.price).toBeGreaterThan(0); }
  });
  it('o enigma das placas segue a rosa dos ventos', () => {
    expect(ROOMS.porao_2.puzzle?.order).toEqual(['placa_n', 'placa_e', 'placa_s', 'placa_w']);
  });
});
