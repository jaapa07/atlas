/** Tela de título — valsa em Dó maior: caixinha de música, harpa e cordas, como um atlas sendo aberto. */
import { type Song, figure, pads } from './_lib';

const C = ['C', 'Am', 'F', 'G', 'C', 'Em', 'F', 'G', 'Am', 'F', 'C', 'G', 'F', 'G', 'C', 'C'];

const caixinha = `
  E5:q G5:q C6:q | B5:h A5:q | A5:q F5:q A5:q | G5:h. |
  E5:q G5:q C6:q | D6:h B5:q | C6:q A5:q F5:q | D5:h. |
  C5:q E5:q A5:q | A5:q. G5:e F5:q | E5:q G5:q C6:q | B5:h. |
  A5:q C6:q F6:q | D6:q. C6:e B5:q | C6:h. | C6:h.`;

const song: Song = {
  title: 'O Atlas na Mesa', bpm: 96, beatsPerBar: 3, bars: 16, loop: true,
  parts: [
    { name: 'caixinha', program: 10, vol: 0.8, pan: 0.15, vel: 84, notes: caixinha },
    { name: 'harpa', program: 46, vol: 0.62, pan: -0.3, vel: 72, notes: figure(C, [[0, 'q'], [1, 'q'], [2, 'q']]) },
    { name: 'cordas', program: 49, vol: 0.45, vel: 60, notes: pads(C, 'h.', 0) },
    { name: 'flauta', program: 73, vol: 0.4, pan: 0.3, vel: 64, notes: 'r:h. | r:h. | r:h. | r:h. | E5:h. | G5:h. | A5:h. | B5:h. | C6:h. | A5:h. | G5:h. | G5:h. | A5:h. | B5:h. | C6:h. | r:h.' },
  ],
};
export default song;
