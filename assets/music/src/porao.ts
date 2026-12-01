/** Porão da Biblioteca — Lá menor, pizzicato em ostinato, celesta misteriosa, clarinete grave. */
import { type Song, figure, pads } from './_lib';

const C = ['Am', 'Am', 'F', 'E', 'Am', 'Dm', 'E', 'E', 'F', 'G', 'Em', 'Am', 'Dm', 'E', 'Am', 'E'];

const celesta = `
  r:h E5:q A5:q | G5:q. F5:e E5:h | r:q F5:q A5:q C6:q | B5:h G#5:h |
  r:h E5:q A5:q | C6:q. B5:e A5:q F5:q | G#5:q B5:q E6:q D6:q | B5:w |
  r:q A5:q C6:q A5:q | B5:q D6:q B5:q G5:q | E5:q G5:q B5:q G5:q | A5:h. E5:q |
  F5:q A5:q D6:q C6:q | B5:q. A5:e G#5:q E5:q | A5:h. B5:q | G#5:h E5:h`;

const clarinete = `
  A3:w | C4:h B3:h | A3:w | G#3:w | A3:w | F3:h A3:h | B3:w | G#3:w |
  A3:h C4:h | B3:h D4:h | B3:w | C4:h A3:h | F3:h A3:h | G#3:w | A3:w | B3:w`;

const song: Song = {
  title: 'Porão da Biblioteca', bpm: 84, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'celesta', program: 8, vol: 0.75, pan: 0.25, vel: 80, notes: celesta },
    { name: 'clarinete', program: 71, vol: 0.55, pan: -0.2, vel: 70, notes: clarinete },
    { name: 'pizzicato', program: 45, vol: 0.72, pan: -0.35, vel: 82, notes: figure(C, [[0, 'e'], [2, 'e'], [3, 'e'], [2, 'e'], [4, 'e'], [2, 'e'], [3, 'e'], [2, 'e']], -1) },
    { name: 'cordas', program: 49, vol: 0.42, vel: 60, notes: pads(C, 'w', -1) },
    { name: 'tique-taque', program: 0, drums: true, vol: 0.35, vel: 55, notes: Array.from({ length: 16 }, () => 'Cl:q r:q Cl:q r:e Cl:e').join(' | ') },
  ],
};
export default song;
