/**
 * Estrelas de Papel: 30 collectibles. Each is a lost fragment of Rosinha's memory (the compass rose of the
 * first Atlas). 15 lie in plain sight, 3 on the Serra das Dobras, 12 are hidden inside searchable objects.
 * The Mago Jabuti, on the summit of the Serra, turns them into memories and rewards.
 */
import type { ObjDef } from './rooms';

export const STAR_TOTAL = 30;
const SP = 'scenery/objetos/estrela';
const star = (room: string, x: number, z: number, y?: number): [string, ObjDef] => [room, { kind: 'pickup', id: `estrela_${room}`, x, z, ...(y ? { y } : {}), item: 'estrela', sprite: SP }];

/** Visible stars, merged into their rooms' objects at load. */
export const STAR_PICKUPS: Record<string, ObjDef[]> = Object.fromEntries([
  star('largo', 10.8, 2.6), star('trilha', -10.4, 3.9), star('aldeia', 11.4, 0.0), star('lagoa', 11.6, 3.9), star('raiz_2', -10.4, 4.0),
  star('dunas', 10.4, 0.0), star('ruinas', -10.4, 3.9), star('praca_ceu', 10.4, 4.0), star('mirante', 11.4, 0.2), star('palco', -6.0, 4.0),
  star('praia', -10.4, 0.0), star('plataforma', 11.8, 4.0), star('aldeia_espelho', -10.4, 4.0), star('saguao_arquivo', 10.4, 4.0), star('castelo_patio', -9.2, 3.9),
  star('serra_1', 11.2, -2.2, 2.7), star('serra_2', 8.6, -2.2, 2.7), star('serra_3', -8.6, -2.0, 0.9),
].map(([room, o]) => [room, [o]]));

/** Stars hidden in the k-th searchable object of a room (see data/search.ts). */
export const STAR_HIDDEN: { room: string; k: number }[] = [
  { room: 'cais', k: 2 }, { room: 'rua', k: 0 }, { room: 'porao_2', k: 3 }, { room: 'clareira', k: 0 },
  { room: 'acampamento', k: 2 }, { room: 'plateia', k: 6 }, { room: 'naufragio', k: 1 }, { room: 'vagao_cofre', k: 1 },
  { room: 'estantes_2', k: 1 }, { room: 'castelo_torre', k: 2 }, { room: 'casa_gaspar', k: 0 }, { room: 'camarins', k: 0 },
];
