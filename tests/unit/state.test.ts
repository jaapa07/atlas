import { describe, it, expect } from 'vitest';
import { newGame, migrate, writeSlot, readSlot, deleteSlot, SAVE_VERSION, game } from '../../src/core/state';
import { test as cond } from '../../src/core/cond';

describe('estado e salvamento', () => {
  it('novo jogo começa com os valores do documento', () => {
    const s = newGame();
    expect(s.stats).toMatchObject({ vigor: 10, tinta: 5, selos: 3, nivel: 1 });
    expect(s.room).toBe('cais');
  });
  it('migração preenche campos ausentes e atualiza a versão', () => {
    const old = { version: 0, stats: newGame().stats, room: 'praca' } as unknown as Record<string, unknown>;
    const m = migrate(old);
    expect(m.version).toBe(SAVE_VERSION);
    expect(m.items).toBeDefined();
    expect(m.room).toBe('praca');
  });
  it('gravar e ler um caderno (com armazenamento em memória quando não há localStorage)', () => {
    const s = newGame();
    s.flags.pena = 1;
    s.stats.folhas = 42;
    writeSlot(2, s);
    const r = readSlot(2)!;
    expect(r.flags.pena).toBe(1);
    expect(r.stats.folhas).toBe(42);
    deleteSlot(2);
    expect(readSlot(2)).toBeNull();
  });
  it('condições: flags, negação, comparação e inventário', () => {
    game.state = newGame();
    game.state.flags = { pena: 1, contador: 3 };
    game.state.items = { cha: 2 };
    expect(cond('pena && !ponte')).toBe(true);
    expect(cond('contador>=3 && item:cha>1')).toBe(true);
    expect(cond('!pena')).toBe(false);
    expect(cond(undefined)).toBe(true);
    expect(cond('tec:rascunho')).toBe(true);
  });
});

describe('condições', () => {
  it('|| tem precedência menor que &&', () => {
    const test = cond;
    game.state = newGame();
    game.state.flags.a = 1; game.state.flags.b = 0; game.state.flags.c = 1;
    expect(test('a && b || c')).toBe(true);
    expect(test('b || !c')).toBe(false);
    expect(test('a && !b')).toBe(true);
    game.state.items.cha = 2;
    expect(test('item:cha>=2 && !b || b')).toBe(true);
  });
});
