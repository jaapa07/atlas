/** Gruta do Tinteiro — Ré menor gotejante: steel drum em notas soltas como pingos, cordas graves em tremolo e um contrabaixo que ecoa na pedra. */
import { type Song, bass, pads } from './_lib';

const C = ['Dm', 'Dm', 'Bb', 'Bb', 'Gm', 'Gm', 'A', 'A', 'Dm', 'Dm', 'F', 'C', 'Bb', 'Gm', 'A', 'A'];

const pingos = `
  A5:q r:e D6:e r:h | F5:q r:q A5:e r:e r:q | D6:q r:e Bb5:e r:h | F5:q r:q D5:e r:e r:q |
  G5:q r:e Bb5:e r:h | D6:q r:q G5:e r:e r:q | C#6:q r:e A5:e r:h | E5:h. r:q |
  A5:q r:e D6:e r:h | F6:q r:q E6:e r:e r:q | C6:q r:e A5:e r:h | G5:q r:q E5:e r:e r:q |
  F5:q r:e D5:e r:h | Bb5:q r:q G5:e r:e r:q | A5:q r:e C#6:e r:q E6:q | D6:h. r:q`;

const song: Song = {
  title: 'Pingos no Escuro', bpm: 84, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'steel drum', program: 114, vol: 0.6, pan: 0.3, vel: 80, notes: pingos },
    { name: 'eco', program: 114, vol: 0.22, pan: -0.5, vel: 46, transpose: 12, notes: `r:e ${pingos.trim().replace(/r:q$/, "r:e")}` },
    { name: 'cordas graves', program: 44, vol: 0.4, vel: 60, notes: pads(C, 'w', -1) },
    { name: 'contrabaixo', program: 32, vol: 0.66, vel: 84, notes: bass(C, [['R', 'h'], ['F', 'q'], ['r', 'q']]) },
  ],
};
export default song;
