/** Pirâmide de Ampulhetas — Lá menor misterioso: celesta em gotas de areia, clarinete grave e tique-taque de claves. */
import { type Song, figure, pads } from './_lib';

const C = ['Am', 'E', 'Am', 'F', 'Dm', 'E', 'Am', 'E', 'F', 'G', 'Em', 'Am', 'Dm', 'E', 'Am', 'E'];

const clarinete = `
  A3:h. C4:q | B3:h G#3:h | A3:q C4:q E4:q D4:q | C4:w |
  D4:h. F4:q | E4:h B3:h | C4:q. B3:e A3:q E4:q | B3:w |
  C4:h A3:h | D4:h B3:h | B3:q E4:q G4:q E4:q | A3:h. E4:q |
  F4:q D4:q A3:q D4:q | E4:q. D4:e C4:q B3:q | A3:w | G#3:h B3:h`;

const song: Song = {
  title: 'Areia que Cai', bpm: 72, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'clarinete', program: 71, vol: 0.72, vel: 80, notes: clarinete },
    { name: 'celesta', program: 8, vol: 0.6, pan: 0.35, vel: 70, notes: figure(C, [[3, 'e'], ['r', 'e'], [5, 'e'], ['r', 'e'], [4, 'e'], ['r', 'e'], [5, 'q']], 1) },
    { name: 'cordas', program: 49, vol: 0.4, vel: 56, notes: pads(C, 'w', -1) },
    { name: 'relógio', program: 0, drums: true, vol: 0.36, vel: 60, notes: Array.from({ length: 16 }, () => 'Cl:q Rs:q Cl:q Rs:q').join(' | ') },
  ],
};
export default song;
