/** Chefe: Maestro dos Ventos — valsa tempestuosa em Sol menor: cravo e cordas, metais em sforzando, tímpanos no 1. */
import { type Song, figure } from './_lib';

const C = ['Gm', 'Gm', 'Cm', 'D', 'Gm', 'Bb', 'Cm', 'D', 'Eb', 'Bb', 'Cm', 'Gm', 'Cm', 'D', 'Gm', 'D'];
const V: Record<string, string> = { Gm: 'D4+G4+Bb4', Cm: 'Eb4+G4+C5', D: 'D4+F#4+A4', Bb: 'D4+F4+Bb4', Eb: 'Eb4+G4+Bb4' };
const R: Record<string, string> = { Gm: 'G2', Cm: 'C2', D: 'D2', Bb: 'Bb1', Eb: 'Eb2' };

const tema = `
  G5:q. A5:e Bb5:q | A5:q G5:q F#5:q | G5:q Eb5:q C5:q | D5:h. |
  G5:q. A5:e Bb5:q | D6:q C6:q Bb5:q | C6:q Bb5:q A5:q | F#5:h. |
  G5:q Bb5:q Eb6:q | D6:q. C6:e Bb5:q | C6:q A5:q F#5:q | G5:h. |
  Eb6:q D6:q C6:q | A5:q. Bb5:e C6:q | Bb5:q A5:q G5:q | F#5:h D5:q`;

const song: Song = {
  title: 'Tempestade em Três por Quatro', bpm: 150, beatsPerBar: 3, bars: 16, loop: true,
  parts: [
    { name: 'cordas', program: 48, vol: 0.8, pan: 0.1, vel: 98, notes: tema },
    { name: 'cravo', program: 6, vol: 0.55, pan: -0.35, vel: 80, notes: figure(C.map((c) => (c === 'Cm' ? 'Gm' : c === 'Eb' ? 'Bb' : c)), [[0, 'q'], [1, 'q'], [2, 'q']], 1) },
    { name: 'metais', program: 61, vol: 0.55, pan: 0.3, vel: 92, notes: C.map((c) => `r:q !${V[c]}:q ${V[c]}:q`).join(' | ') },
    { name: 'baixo', program: 42, vol: 0.66, vel: 90, notes: C.map((c) => `!${R[c]}:q r:q r:q`).join(' | ') },
    { name: 'tímpanos', program: 47, vol: 0.66, vel: 100, notes: C.map((c) => `!${R[c]}:q r:h`).join(' | ') },
  ],
};
export default song;
