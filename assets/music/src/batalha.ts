/** Batalha — Mi menor, metais à frente, marimba em riff, baixo pulsante e bateria de caixa e pratos. */
import { type Song, figure, bass, rep } from './_lib';

const C = ['Em', 'C', 'D', 'B', 'Em', 'C', 'Am', 'B', 'C', 'D', 'Em', 'Em', 'C', 'D', 'B', 'B'];

const metais = `
  E5:q. F#5:e G5:q B5:q | A5:e G5:e E5:q C5:h | D5:q. E5:e F#5:q A5:q | B5:h. r:q |
  E5:q. F#5:e G5:q B5:q | C6:q B5:e A5:e G5:q E5:q | A5:q C6:q B5:q A5:q | F#5:h D#5:h |
  E5:e F#5:e G5:e A5:e B5:q G5:q | A5:e B5:e C6:e B5:e A5:q F#5:q | G5:q B5:q E6:q D6:q | B5:w |
  C6:q. B5:e A5:q G5:q | A5:q. G5:e F#5:q D5:q | D#5:q F#5:q B5:q A5:q | F#5:h D#5:h`;

const beat = (crash: boolean): string => `${crash ? '!C+K' : '!K'}:e H:e !S+H:e H:e K:e K+H:e !S+H:e H:e`;

const song: Song = {
  title: 'Batalha no Atlas', bpm: 150, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'metais', program: 61, vol: 0.72, pan: 0.15, vel: 92, notes: metais },
    { name: 'marimba', program: 12, vol: 0.66, pan: -0.35, vel: 80, notes: figure(C, [[3, 'e'], [2, 'e'], [3, 'e'], [4, 'e'], [5, 'e'], [4, 'e'], [2, 'e'], [3, 'e']]) },
    { name: 'baixo', program: 33, vol: 0.82, vel: 95, notes: bass(C, [['R', 'e'], ['R', 'e'], ['O', 'e'], ['R', 'e'], ['R', 'e'], ['F', 'e'], ['O', 'e'], ['F', 'e']]) },
    { name: 'cordas', program: 48, vol: 0.38, pan: 0.3, vel: 64, notes: C.map((c) => `${{ Em: 'E4+G4+B4', C: 'E4+G4+C5', D: 'F#4+A4+D5', B: 'F#4+B4+D#5', Am: 'E4+A4+C5' }[c]}:q. r:e r:h`).join(' | ') },
    { name: 'bateria', program: 0, drums: true, vol: 0.62, vel: 86, notes: Array.from({ length: 16 }, (_, i) => beat(i === 0 || i === 8)).join(' | ') },
  ],
};
export default song;
void rep;
