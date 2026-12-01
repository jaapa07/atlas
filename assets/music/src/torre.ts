/** Torre dos Ventos — Mi menor ventoso: celesta em escalas, flautas em respiração, contrabaixo e chocalho de vento. */
import { type Song, figure, pads } from './_lib';

const C = ['Em', 'C', 'Am', 'B', 'Em', 'C', 'D', 'B', 'C', 'D', 'Em', 'Em', 'Am', 'C', 'B', 'B'];

const flauta = `
  B4:h. E5:q | G5:q. F#5:e E5:h | A5:q G5:q E5:q C5:q | D#5:w |
  B4:h. E5:q | G5:q. A5:e B5:h | A5:q F#5:q D5:q A5:q | B5:w |
  C6:h. B5:q | A5:q. B5:e A5:q F#5:q | G5:q B5:q E6:q B5:q | E5:h. r:q |
  C5:q E5:q A5:q C6:q | B5:q. A5:e G5:q E5:q | D#5:q F#5:q B5:q A5:q | F#5:h D#5:h`;

const song: Song = {
  title: 'Escada de Vento', bpm: 84, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'flauta', program: 73, vol: 0.72, vel: 80, notes: flauta },
    { name: 'celesta', program: 8, vol: 0.56, pan: 0.35, vel: 70, notes: figure(C, [[0, 's'], [1, 's'], [2, 's'], [3, 's'], [4, 's'], [3, 's'], [2, 's'], [1, 's'], [0, 'h']], 1) },
    { name: 'cordas', program: 48, vol: 0.4, pan: -0.2, vel: 58, notes: pads(C, 'w', -1) },
    { name: 'vento', program: 0, drums: true, vol: 0.3, vel: 50, notes: Array.from({ length: 16 }, () => 'Sh:q. Sh:e Sh:q Tri:q').join(' | ') },
  ],
};
export default song;
