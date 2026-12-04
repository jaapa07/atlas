import { describe, it, expect } from 'vitest';
import * as r from '../../src/battle/rules';
import { newGame } from '../../src/core/state';

describe('regras de combate', () => {
  it('defesa do inimigo reduz o dano, perfurar ignora', () => {
    expect(r.damageToFoe(2, 1, 0, {})).toBe(1);
    expect(r.damageToFoe(1, 1, 0, {})).toBe(0);
    expect(r.damageToFoe(2, 1, 0, { pierce: true })).toBe(2);
  });
  it('armadura soma à defesa; clipe virado perde a defesa natural', () => {
    expect(r.damageToFoe(3, 0, 2, {})).toBe(1);
    expect(r.damageToFoe(1, 1, 0, { flipped: true })).toBe(1);
  });
  it('defesa ativa: perfeita anula, ok tira 1, Defender tira mais 1', () => {
    expect(r.damageToTomo(2, 'exato', false)).toBe(0);
    expect(r.damageToTomo(2, 'ok', false)).toBe(1);
    expect(r.damageToTomo(2, 'falha', false)).toBe(2);
    expect(r.damageToTomo(2, 'ok', true)).toBe(0);
    expect(r.damageToTomo(1, 'falha', true)).toBe(0);
  });
  it('tabelas de dano dos comandos', () => {
    expect([r.penaDamage('falha'), r.penaDamage('ok'), r.penaDamage('exato')]).toEqual([1, 2, 2]);
    expect([0, 1, 4, 9].map(r.rascunhoDamage)).toEqual([1, 1, 4, 4]);
    expect([r.sanfonaDamage('falha'), r.sanfonaDamage('ok'), r.sanfonaDamage('exato')]).toEqual([1, 2, 3]);
    expect([r.rumoDamage('falha'), r.rumoDamage('ok'), r.rumoDamage('exato')]).toEqual([1, 3, 4]);
    expect([0, 3, 5].map(r.chuvaDamage)).toEqual([1, 3, 6]);
  });
  it('anti-grind: Marcos caem até zero conforme o nível passa do tier', () => {
    expect(r.marcosFor(6, 1, 1)).toBe(6);
    expect(r.marcosFor(6, 2, 1)).toBe(4);
    expect(r.marcosFor(6, 4, 1)).toBe(0);
  });
  it('subir de nível aplica a escolha e cura', () => {
    const s = newGame().stats;
    expect(r.levelUp(s, 'vigor')).toBe(false);
    s.marcos = 130; s.vigor = 2;
    expect(r.levelUp(s, 'vigor')).toBe(true);
    expect(s).toMatchObject({ nivel: 2, marcos: 20, vigorMax: 15, vigor: 15 });
    s.marcos = 110;
    r.levelUp(s, 'selos');
    expect(s.selos).toBe(6);
  });
});

describe('Selos afiam as ferramentas do Tomo', () => {
  it('Pena +1 com 2, 4 e 6 selos; Carimbo +1 com 3 e 6', async () => {
    const { tomoPower } = await import('../../src/core/party');
    expect(tomoPower(0)).toEqual({ pena: 0, carimbo: 0 });
    expect(tomoPower(2)).toEqual({ pena: 1, carimbo: 0 });
    expect(tomoPower(3)).toEqual({ pena: 1, carimbo: 1 });
    expect(tomoPower(4)).toEqual({ pena: 2, carimbo: 1 });
    expect(tomoPower(6)).toEqual({ pena: 3, carimbo: 2 });
    expect(tomoPower(8)).toEqual({ pena: 3, carimbo: 2 });
  });
});
