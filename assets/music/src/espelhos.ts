/** Montanha dos Espelhos — Mi maior luminoso: celesta na melodia, copos de vidro (glockenspiel) respondendo um compasso depois, cordas suaves e harpa. */
import { type Song, figure, pads } from './_lib';

const C = ['E', 'Cs', 'A', 'B', 'E', 'Cs', 'Fsm', 'B', 'A', 'B', 'Gsm', 'Cs', 'Fsm', 'B', 'E', 'E'];

const tema = `
  B5:q E6:q G#6:q | F#6:h E6:q | C#6:q. B5:e A5:q | B5:h. |
  B5:q E6:q G#6:q | B6:h G#6:q | A6:q F#6:q C#6:q | D#6:h. |
  C#6:q E6:q A6:q | B6:q. A6:e F#6:q | G#6:q D#6:q B5:q | C#6:h. |
  A5:q C#6:q F#6:q | D#6:q F#6:q B6:q | G#6:q. F#6:e D#6:q | E6:h. `;

const song: Song = {
  title: 'Reflexos de Gelo', bpm: 84, beatsPerBar: 3, bars: 16, loop: true,
  parts: [
    { name: 'celesta', program: 8, vol: 0.78, pan: 0.1, vel: 84, notes: tema },
    { name: 'vidro', program: 9, vol: 0.3, pan: 0.5, vel: 58, notes: `r:h. | ${tema.trim().split('|').slice(0, 15).join('|')}` },
    { name: 'harpa', program: 46, vol: 0.46, pan: -0.35, vel: 70, notes: figure(C, [[0, 'q'], [1, 'q'], [2, 'q']]) },
    { name: 'cordas', program: 49, vol: 0.3, vel: 52, notes: pads(C, 'h.', 0) },
  ],
};
export default song;
