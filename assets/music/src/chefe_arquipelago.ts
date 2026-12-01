/** Chefe: Leviatã de Nanquim — tempestade em Ré menor: steel drums em ostinato, cordas cortando como ondas, metais e tímpanos na arrebentação. */
import { type Song, figure } from './_lib';

const C = ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'Dm', 'Gm', 'A', 'Bb', 'C', 'F', 'Dm', 'Gm', 'Bb', 'A', 'A'];
const R: Record<string, string> = { Dm: 'D2', Bb: 'Bb1', C: 'C2', Gm: 'G2', A: 'A1', F: 'F2' };
const V: Record<string, string> = { Dm: 'D4+F4+A4', Bb: 'D4+F4+Bb4', C: 'E4+G4+C5', Gm: 'D4+G4+Bb4', A: 'E4+A4+C#5', F: 'F4+A4+C5' };

const tema = `
  D5:q. E5:e F5:q A5:q | D6:h C6:q A5:q | Bb5:q. A5:e G5:q F5:q | E5:h. r:q |
  D5:q. E5:e F5:q A5:q | D6:q. E6:e F6:q D6:q | Bb5:q A5:q G5:q Bb5:q | C#6:h. r:q |
  D6:q. C6:e Bb5:q D6:q | E6:q. D6:e C6:q E6:q | F6:q E6:q D6:q C6:q | A5:h. r:q |
  Bb5:q A5:q G5:q D6:q | D6:q C6:q Bb5:q F6:q | E6:q D6:q C#6:q A5:q | A5:h. r:q`;

const song: Song = {
  title: 'Maré Cheia', bpm: 144, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'cordas', program: 48, vol: 0.78, pan: 0.1, vel: 98, notes: tema },
    { name: 'steel drums', program: 114, vol: 0.55, pan: -0.35, vel: 86, notes: figure(C, [[0, 'e'], [2, 'e'], [3, 'e'], [2, 'e'], [0, 'e'], [2, 'e'], [3, 'e'], [4, 'e']], 1) },
    { name: 'metais', program: 61, vol: 0.5, pan: 0.35, vel: 92, notes: C.map((c) => `!${V[c]}:q r:q r:e ${V[c]}:e r:q`).join(' | ') },
    { name: 'contrabaixo', program: 32, vol: 0.7, vel: 96, notes: C.map((c) => `!${R[c]}:e ${R[c]}:e r:q ${R[c]}:e r:e ${R[c]}:q`).join(' | ') },
    { name: 'tímpanos', program: 47, vol: 0.62, vel: 100, notes: C.map((c) => `!${R[c]}:q r:h ${R[c]}:e ${R[c]}:e`).join(' | ') },
  ],
};
export default song;
