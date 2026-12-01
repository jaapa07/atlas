/** Salão de Espelhos — Dó# menor em cânone: a celesta toca e um reflexo dela repete invertido, sobre um pedal grave de órgão e harpa gotejante. */
import { type Song, figure, pads } from './_lib';

const C = ['Csm', 'Csm', 'A', 'Gs', 'Csm', 'Fsm', 'Gs', 'Gs', 'A', 'E', 'Fsm', 'Gs', 'Csm', 'A', 'Gs', 'Csm'];

const tema = `
  C#6:q E6:q G#6:q | F#6:q E6:q D#6:q | E6:h C#6:q | B#5:h. |
  C#6:q E6:q G#6:q | A6:q G#6:q F#6:q | B#5:q D#6:q G#6:q | G#5:h. |
  A5:q C#6:q E6:q | G#5:q B5:q E6:q | F#6:q E6:q D#6:q | B#5:h. |
  C#6:q G#5:q E5:q | A5:q C#6:q E6:q | D#6:q. C#6:e B#5:q | C#6:h. `;

const song: Song = {
  title: 'Cânone ao Contrário', bpm: 76, beatsPerBar: 3, bars: 16, loop: true,
  parts: [
    { name: 'celesta', program: 8, vol: 0.72, pan: -0.15, vel: 82, notes: tema },
    { name: 'reflexo', program: 8, vol: 0.32, pan: 0.5, vel: 56, transpose: -12, notes: `r:q ${tema.trim().replace(/C#6:h\. $/, 'C#6:h').replace(/C#6:h\.\s*$/, 'C#6:h')}` },
    { name: 'órgão', program: 19, vol: 0.28, vel: 50, notes: pads(C, 'h.', -1) },
    { name: 'harpa', program: 46, vol: 0.4, pan: 0.3, vel: 66, notes: figure(C, [[2, 'q'], [1, 'q'], [0, 'q']], 1) },
  ],
};
export default song;
