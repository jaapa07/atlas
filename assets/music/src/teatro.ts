/** Teatro dos Ecos — valsa em Ré menor: cravo com um segundo cravo que repete a melodia uma colcheia depois (o eco), contrabaixo em pizzicato. */
import { type Song, figure, bass } from './_lib';

const C = ['Dm', 'Gm', 'A', 'Dm', 'Bb', 'Gm', 'A', 'A', 'Dm', 'F', 'C', 'Dm', 'Bb', 'Gm', 'A', 'Dm'];

const tema = `
  A4:q D5:q F5:q | G5:q. F5:e E5:q | E5:h C#5:q | D5:h. |
  F5:q Bb5:q D6:q | C6:q. Bb5:e A5:q | G5:q E5:q C#5:q | A4:h. |
  D6:q C6:e Bb5:e A5:q | A5:q G5:e F5:e E5:q | E5:q G5:q C6:q | A5:h. |
  Bb5:q A5:q G5:q | G5:q F5:q E5:q | C#5:q E5:q A5:q | D5:h r:q`;

// the echo: same tune, one eighth late, an octave up and softer
const eco = `r:e ${tema.trim().replace(/r:q$/, 'r:e')}`;

const song: Song = {
  title: 'Valsa dos Ecos', bpm: 104, beatsPerBar: 3, bars: 16, loop: true,
  parts: [
    { name: 'cravo', program: 6, vol: 0.78, pan: -0.2, vel: 88, notes: tema },
    { name: 'eco', program: 6, vol: 0.34, pan: 0.45, vel: 52, transpose: 12, notes: eco },
    { name: 'contrabaixo', program: 32, vol: 0.7, pan: 0, vel: 86, notes: bass(C, [['R', 'q'], ['F', 'q'], ['F', 'q']]) },
    { name: 'cordas', program: 49, vol: 0.26, vel: 50, notes: figure(C, [[0, 'h.']]) },
  ],
};
export default song;
