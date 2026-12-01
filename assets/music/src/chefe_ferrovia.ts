/** Chefe: Locomotiva Viva — big band desembestada em Sol menor: metais em blocos, sax barítono, bumbo como pistões e o apito no começo de cada frase. */
import { type Song, figure } from './_lib';

const C = ['Gm', 'Gm', 'Cm', 'D', 'Gm', 'Gm', 'Eb', 'D', 'Cm', 'D', 'Gm', 'Eb', 'Cm', 'D', 'Gm', 'D'];
const R: Record<string, string> = { Gm: 'G1', Cm: 'C2', D: 'D2', Eb: 'Eb2' };
const V: Record<string, string> = { Gm: 'Bb4+D5+G5', Cm: 'C5+Eb5+G5', D: 'A4+D5+F#5', Eb: 'Bb4+Eb5+G5' };

const tema = `
  G5:e G5:e Bb5:q D6:q. C6:e | Bb5:q A5:q G5:h | C6:e C6:e Eb6:q D6:q. C6:e | A5:h. r:q |
  G5:e G5:e Bb5:q D6:q. F6:e | G6:q F6:q D6:h | Eb6:q D6:q C6:q Bb5:q | A5:h. r:q |
  C6:q. Bb5:e A5:q G5:q | F#5:q A5:q D6:h | Bb5:q. A5:e G5:q D5:q | Eb5:q G5:q Bb5:h |
  C6:q Eb6:q G6:q Eb6:q | D6:q C6:q A5:q F#5:q | G5:e Bb5:e D6:e G6:e F#6:q D6:q | A5:h. r:q`;

const song: Song = {
  title: 'Expresso sem Paradas', bpm: 168, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'trompetes', program: 56, vol: 0.76, pan: 0.15, vel: 100, notes: tema },
    { name: 'metais', program: 61, vol: 0.55, pan: -0.3, vel: 94, notes: C.map((c) => `!${V[c]}:e r:e r:q ${V[c]}:e r:e !${V[c]}:q`).join(' | ') },
    { name: 'sax barítono', program: 67, vol: 0.6, pan: 0.35, vel: 92, notes: figure(C, [[0, 'q'], [2, 'q'], [3, 'q'], [2, 'q']], -1) },
    { name: 'contrabaixo', program: 33, vol: 0.7, vel: 96, notes: C.map((c) => `!${R[c]}:q ${R[c]}:e r:e ${R[c]}:q r:q`).join(' | ') },
    { name: 'pistões', program: 0, drums: true, vol: 0.55, vel: 96, notes: C.map(() => 'K:q S:q K:e K:e S:q').join(' | ') },
  ],
};
export default song;
