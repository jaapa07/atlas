/** Arquipélago de Tinta — Fá maior em calipso preguiçoso: steel drum na melodia, cordas em ondas, contrabaixo saltitante e maracas. */
import { type Song, figure, bass, pads } from './_lib';

const C = ['F', 'Dm', 'Bb', 'C', 'F', 'Dm', 'Gm', 'C', 'Bb', 'C', 'Am', 'Dm', 'Gm', 'C', 'F', 'F'];

const tema = `
  C5:e F5:e A5:q. G5:e F5:q | D5:q. F5:e A5:q D6:q | Bb5:e A5:e G5:q F5:q D5:q | E5:h. G5:q |
  C5:e F5:e A5:q. G5:e F5:q | A5:q. C6:e D6:q A5:q | Bb5:q G5:e A5:e Bb5:q D6:q | C6:h. r:q |
  D6:e C6:e Bb5:q. A5:e G5:q | C6:e Bb5:e A5:q. G5:e E5:q | E5:q A5:e C6:e E6:q C6:q | D6:h. A5:q |
  Bb5:q D6:e Bb5:e G5:q Bb5:q | C6:q. Bb5:e G5:q E5:q | F5:e A5:e C6:e F6:e E6:q C6:q | F5:h. r:q`;

const song: Song = {
  title: 'Maré de Nanquim', bpm: 104, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'steel drum', program: 114, vol: 0.74, pan: 0.15, vel: 92, notes: tema },
    { name: 'cordas', program: 49, vol: 0.32, pan: -0.25, vel: 56, notes: pads(C, 'w', 1) },
    { name: 'contrabaixo', program: 32, vol: 0.72, vel: 90, notes: bass(C, [['R', 'q.'], ['F', 'e'], ['r', 'e'], ['O', 'e'], ['F', 'q']]) },
    { name: 'violão', program: 24, vol: 0.4, pan: -0.4, vel: 70, notes: figure(C, [['r', 'e'], [0, 'e'], ['r', 'e'], [1, 'e'], ['r', 'e'], [2, 'e'], ['r', 'e'], [1, 'e']], 1) },
    { name: 'maracas', program: 0, drums: true, vol: 0.4, vel: 70, notes: C.map(() => 'Sh:e Sh:s Sh:s Sh:e Sh:e Sh:e Sh:s Sh:s Sh:e Sh:e').join(' | ') },
  ],
};
export default song;
