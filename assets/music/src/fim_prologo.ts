/** Fim do prólogo — o tema da Vila, lento e caloroso, em flauta, violão e cordas. */
import { type Song, figure, pads } from './_lib';
const C = ['G', 'D', 'Em', 'C', 'C', 'D', 'G', 'G'];
const song: Song = {
  title: 'Página Devolvida', bpm: 84, beatsPerBar: 4, bars: 8, loop: false, tail: 3,
  parts: [
    { name: 'flauta', program: 73, vol: 0.8, vel: 82, notes: 'r:e D5:e G5:e A5:e B5:q. A5:e | G5:e A5:e B5:e D6:e B5:q A5:q | G5:q E5:e G5:e E5:q. D5:e | E5:e G5:e A5:e G5:e E5:h | E5:e G5:e B5:e C6:e D6:q. C6:e | B5:e A5:e G5:e A5:e F#5:q D5:q | G5:q. B5:e D6:e B5:e A5:e F#5:e | G5:w' },
    { name: 'violão', program: 24, vol: 0.7, pan: -0.3, vel: 68, notes: figure(C, [[0, 'e'], [2, 'e'], [1, 'e'], [2, 'e'], [3, 'e'], [2, 'e'], [1, 'e'], [2, 'e']]) },
    { name: 'acordeão', program: 21, vol: 0.4, pan: 0.3, vel: 60, notes: pads(C, 'w', 1) },
    { name: 'cordas', program: 49, vol: 0.5, vel: 62, notes: pads(C, 'w', 0) },
    { name: 'baixo', program: 32, vol: 0.7, vel: 80, notes: 'G2:h D2:h | D2:h A1:h | E2:h B1:h | C2:h G1:h | C2:h G1:h | D2:h A1:h | G2:h D2:h | G2:w' },
  ],
};
export default song;
