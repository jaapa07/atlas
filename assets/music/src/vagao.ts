/** Vagões do Trem Noturno — Sol menor, mistério sobre trilhos: clarinete baixo, trompete com surdina espiando, contrabaixo no ritmo das rodas e o tique do vidro. */
import { type Song, bass, pads } from './_lib';

const C = ['Gm', 'Gm', 'Cm', 'D', 'Gm', 'Gm', 'Eb', 'D', 'Cm', 'Cm', 'Gm', 'Gm', 'Eb', 'D', 'Gm', 'D'];

const surdina = `
  G4:e Bb4:e D5:q r:h | r:e A4:e Bb4:e C5:e D5:h | Eb5:q. D5:e C5:q G4:q | F#4:h. r:q |
  G4:e Bb4:e D5:q r:h | r:e D5:e F5:e G5:e F5:h | Eb5:q D5:q C5:q Bb4:q | A4:h. r:q |
  C5:e Eb5:e G5:q r:h | r:e G5:e F5:e Eb5:e D5:h | D5:q. C5:e Bb4:q A4:q | G4:h. r:q |
  Eb5:e G5:e Bb5:q r:q G5:q | F#5:q A5:q D5:h | D5:e C5:e Bb4:e A4:e G4:q Bb4:q | A4:h F#4:h`;

const song: Song = {
  title: 'Cabine Seis', bpm: 108, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'trompete surdina', program: 59, vol: 0.6, pan: 0.25, vel: 76, notes: surdina },
    { name: 'clarinete baixo', program: 71, vol: 0.4, pan: -0.2, vel: 66, transpose: -12, notes: pads(C, 'w', 0) },
    { name: 'contrabaixo', program: 32, vol: 0.72, vel: 88, notes: bass(C, [['R', 'e'], ['R', 'e'], ['F', 'e'], ['R', 'e'], ['O', 'e'], ['R', 'e'], ['F', 'e'], ['R', 'e']]) },
    { name: 'rodas', program: 0, drums: true, vol: 0.38, vel: 60, notes: C.map(() => 'Cl:e H:e H:e Cl:e H:e H:e Cl:e H:e').join(' | ') },
  ],
};
export default song;
