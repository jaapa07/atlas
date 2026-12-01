/** Raiz Oca — Ré menor subterrâneo: kalimba gotejando, fagote no tema, cordas graves e tambor de tronco. */
import { type Song, figure, pads } from './_lib';

const C = ['Dm', 'Dm', 'Bb', 'A', 'Dm', 'Gm', 'A', 'A', 'Bb', 'C', 'Am', 'Dm', 'Gm', 'Dm', 'A', 'A'];

const fagote = `
  D3:h. F3:q | E3:q D3:q C#3:h | D3:h Bb2:h | A2:w |
  D3:h. F3:q | G3:q. F3:e E3:h | C#3:q E3:q A3:q G3:q | E3:w |
  F3:h D3:h | E3:h C3:h | E3:q. D3:e C3:q E3:q | D3:w |
  Bb2:q D3:q G3:q F3:q | A3:h. F3:q | E3:q C#3:q E3:q G3:q | A3:h. r:q`;

const song: Song = {
  title: 'Dentro da Raiz', bpm: 78, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'fagote', program: 70, vol: 0.75, vel: 82, notes: fagote },
    { name: 'kalimba', program: 108, vol: 0.62, pan: 0.35, vel: 76, notes: figure(C, [[3, 'e'], ['r', 'e'], [4, 'e'], [3, 'e'], ['r', 'e'], [5, 'e'], [4, 'q']]) },
    { name: 'cordas', program: 48, vol: 0.42, pan: -0.2, vel: 58, notes: pads(C, 'w', -1) },
    { name: 'tambor', program: 0, drums: true, vol: 0.4, vel: 70, notes: Array.from({ length: 16 }, () => '!Tl:q r:e Tl:e r:q Cl:q').join(' | ') },
  ],
};
export default song;
