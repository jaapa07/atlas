/** Estantes Vivas — Ré menor em tique-taque de máquina de costura: órgão em ostinato, coro sussurrado, pizzicato e um agulhar de clavicórdio. */
import { type Song, figure, pads } from './_lib';

const C = ['Dm', 'Dm', 'Bb', 'A', 'Dm', 'Gm', 'A', 'A', 'F', 'C', 'Dm', 'Bb', 'Gm', 'A', 'Dm', 'A'];

const coro = `
  A4:w | F4:h G4:h | F4:w | E4:w |
  A4:w | Bb4:h A4:h | G4:h E4:h | C#5:w |
  C5:w | G4:h E4:h | F4:h A4:h | D5:w |
  Bb4:h G4:h | A4:h C#5:h | D5:h A4:h | E4:w`;

const song: Song = {
  title: 'Estantes Vivas', bpm: 112, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'órgão', program: 16, vol: 0.5, pan: -0.2, vel: 76, notes: figure(C, [[0, 'e'], [2, 'e'], [1, 'e'], [2, 'e'], [0, 'e'], [2, 'e'], [1, 'e'], [2, 'e']], 1) },
    { name: 'coro', program: 52, vol: 0.42, pan: 0.2, vel: 60, notes: coro },
    { name: 'pizzicato', program: 45, vol: 0.5, vel: 76, notes: figure(C, [[0, 'q'], ['r', 'q'], [2, 'q'], ['r', 'q']], -1) },
    { name: 'agulha', program: 7, vol: 0.26, pan: 0.45, vel: 60, notes: C.map(() => 'A6:s r:s r:e A6:s r:s r:e A6:s r:s r:e A6:s r:s r:e').join(' | ') },
    { name: 'cordas', program: 49, vol: 0.22, vel: 48, notes: pads(C, 'w', 0) },
  ],
};
export default song;
