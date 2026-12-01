/** Cidade Suspensa — Sol maior em 6/8 leve: flauta de pã, sinos tubulares e glockenspiel sobre cordas em pizzicato. */
import { type Song, figure, pads } from './_lib';

const C = ['G', 'Em', 'C', 'D', 'G', 'Em', 'Am', 'D', 'C', 'D', 'Bm', 'Em', 'C', 'D', 'G', 'G'];

const pa = `
  D5:q G5:e B5:q. | A5:e G5:e E5:e D5:q. | E5:q G5:e C6:q. | A5:q. F#5:q. |
  D5:q G5:e B5:q D6:e | C6:e B5:e A5:e B5:q. | C6:q A5:e E5:q. | F#5:q. A5:q. |
  G5:q C6:e E6:q. | D6:e C6:e B5:e A5:q. | B5:q D6:e F#6:q. | E6:q. B5:q. |
  C6:q E6:e G6:q. | F#6:e E6:e D6:e A5:q. | B5:q. D6:q. | G5:q. r:q.`;

const song: Song = {
  title: 'Mil Pipas', bpm: 72, beatsPerBar: 3, bars: 16, loop: true,
  parts: [
    { name: 'flauta de pã', program: 75, vol: 0.76, pan: 0.15, vel: 84, notes: pa },
    { name: 'pizzicato', program: 45, vol: 0.62, pan: -0.3, vel: 74, notes: figure(C, [[0, 'e'], [2, 'e'], [3, 'e'], [1, 'e'], [2, 'e'], [3, 'e']]) },
    { name: 'sinos', program: 14, vol: 0.34, vel: 64, notes: C.map((c, i) => (i % 2 === 0 ? `${{ G: 'G5', Em: 'E5', C: 'C6', D: 'D5', Am: 'A5', Bm: 'B5' }[c]}:h. ` : 'r:h.')).join(' | ') },
    { name: 'cordas', program: 49, vol: 0.32, vel: 54, notes: pads(C, 'h.', 0) },
  ],
};
export default song;
