/** Chefe: Guardião de Casca — Mi menor pesado: trompas e tuba, tímpanos, tambores de tronco e coro de folhas. */
import { type Song, figure, rep } from './_lib';

const C = ['Em', 'Em', 'C', 'D', 'Em', 'Am', 'B', 'B', 'C', 'D', 'Em', 'Em', 'Am', 'C', 'B', 'B'];

const tema = `
  E4:h G4:q B4:q | A4:q. G4:e E4:h | C5:q B4:q A4:q G4:q | F#4:w |
  E4:h B4:q E5:q | D5:q. C5:e A4:h | B4:q D#5:q F#5:q B5:q | A5:h F#5:h |
  G5:q. F#5:e E5:q C5:q | A5:q. G5:e F#5:q D5:q | E5:q G5:q B5:q G5:q | E5:w |
  C5:q E5:q A5:q C6:q | B5:q. A5:e G5:q E5:q | D#5:q F#5:q B5:q A5:q | F#5:h D#5:h`;

const song: Song = {
  title: 'Casca Grossa', bpm: 120, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'trompas', program: 60, vol: 0.8, pan: 0.1, vel: 96, notes: tema },
    { name: 'coro', program: 52, vol: 0.45, vel: 72, notes: tema, transpose: -12 },
    { name: 'tuba', program: 58, vol: 0.7, vel: 90, notes: figure(C, [[0, 'q'], ['r', 'e'], [0, 'e'], [2, 'q'], [0, 'q']], -1) },
    { name: 'cordas', program: 48, vol: 0.5, pan: -0.3, vel: 80, notes: figure(C, [[0, 'e'], [1, 'e'], [2, 'e'], [1, 'e'], [3, 'e'], [2, 'e'], [1, 'e'], [2, 'e']]) },
    { name: 'tímpanos', program: 47, vol: 0.72, vel: 100, notes: C.map((c) => { const r = { Em: 'E2', C: 'C2', D: 'D2', Am: 'A1', B: 'B1' }[c]; return `!${r}:q r:q ${r}:e ${r}:e r:q`; }).join(' | ') },
    { name: 'tambores', program: 0, drums: true, vol: 0.6, vel: 88, notes: rep('!Tl:e T:e Tl:e r:e !K:e T:s T:s Tl:e T:e', 16) },
  ],
};
export default song;
