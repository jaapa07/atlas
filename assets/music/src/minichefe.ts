/** Minichefe — Lá menor acelerado: pizzicato frenético, metais em chamada e resposta, caixa marcial. */
import { type Song, figure, bass, rep } from './_lib';

const C = ['Am', 'F', 'G', 'E', 'Am', 'F', 'Dm', 'E', 'F', 'G', 'Am', 'Am', 'Dm', 'E', 'Am', 'E'];

const metais = `
  A4:e. C5:s E5:q A5:q G5:e E5:e | F5:q. E5:e C5:h | G5:e. B5:s D6:q B5:q G5:q | G#5:h E5:h |
  A4:e. C5:s E5:q A5:q C6:q | A5:q. G5:e F5:h | F5:q A5:q D6:q C6:q | B5:h G#5:h |
  C6:q. B5:e A5:q F5:q | D6:q. C6:e B5:q G5:q | E6:q. D6:e C6:q A5:q | A5:h. r:q |
  F5:q A5:q D6:q F6:q | E6:q. D6:e B5:q G#5:q | A5:q E5:q C6:q A5:q | G#5:h B5:h`;

const song: Song = {
  title: 'Régua e Lampião', bpm: 160, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'metais', program: 61, vol: 0.74, pan: 0.15, vel: 96, notes: metais },
    { name: 'pizzicato', program: 45, vol: 0.66, pan: -0.35, vel: 84, notes: figure(C, [[3, 'e'], [2, 'e'], [1, 'e'], [2, 'e'], [3, 'e'], [4, 'e'], [5, 'e'], [4, 'e']]) },
    { name: 'baixo', program: 33, vol: 0.78, vel: 92, notes: bass(C, [['R', 'e'], ['R', 'e'], ['F', 'e'], ['R', 'e'], ['O', 'e'], ['R', 'e'], ['F', 'e'], ['R', 'e']]) },
    { name: 'caixa', program: 0, drums: true, vol: 0.58, vel: 84, notes: rep('!K:e S:s S:s !S:e K:e K:e S:s S:s !S:e S:e', 16) },
  ],
};
export default song;
