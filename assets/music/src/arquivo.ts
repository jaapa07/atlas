/** Arquivo do Mundo — Lá menor solene: órgão de tubos em acordes longos, coro em vogais, e uma celesta lembrando o tema do título como se estivesse num livro velho. */
import { type Song, pads, figure } from './_lib';

const C = ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'E', 'F', 'G', 'Em', 'Am', 'Dm', 'G', 'E', 'Am'];

const coro = `
  E5:h. | F5:h. | E5:h G5:q | D5:h. |
  E5:h. | A5:h. | F5:h D5:q | E5:h. |
  F5:h A5:q | G5:h. | E5:h G5:q | A5:h. |
  F5:h. | G5:h D5:q | B4:h. | A4:h. `;

const lembranca = `
  r:h. | A5:q C6:q E6:q | r:h. | B5:q G5:q D5:q |
  r:h. | C6:q A5:q F5:q | r:h. | G#5:q B5:q E6:q |
  r:h. | B5:q D6:q G6:q | r:h. | C6:q E6:q A6:q |
  r:h. | B5:q G5:q D5:q | r:h. | A5:h. `;

const song: Song = {
  title: 'Edição Final', bpm: 66, beatsPerBar: 3, bars: 16, loop: true,
  parts: [
    { name: 'órgão', program: 19, vol: 0.46, vel: 70, notes: pads(C, 'h.', 0) },
    { name: 'coro', program: 52, vol: 0.62, pan: 0.1, vel: 76, notes: coro },
    { name: 'celesta', program: 8, vol: 0.36, pan: -0.35, vel: 64, notes: lembranca },
    { name: 'baixo do órgão', program: 19, vol: 0.4, vel: 70, transpose: -24, notes: figure(C, [[0, 'h.']]) },
  ],
};
export default song;
