/** Vitória — fanfarra curta de trompete com tímpano e glockenspiel. */
import type { Song } from './_lib';
const song: Song = {
  title: 'Vitória', bpm: 124, beatsPerBar: 4, bars: 4, loop: false, tail: 1.8,
  parts: [
    { name: 'trompete', program: 56, vol: 0.85, vel: 100, notes: 'G4:e C5:e E5:e G5:e C6:q. G5:e | A5:q F5:q D5:q B4:q | C5:e E5:e G5:e C6:e E6:q D6:q | C6:w' },
    { name: 'trompas', program: 60, vol: 0.6, vel: 84, notes: 'E4+G4:h E4+G4:h | F4+A4:h D4+G4:h | E4+G4:h E4+G4+C5:h | E4+G4+C5:w' },
    { name: 'glock', program: 9, vol: 0.5, vel: 80, notes: 'r:w | r:w | G6:e E6:e C6:e G5:e r:h | C6+E6+G6:w' },
    { name: 'tímpano', program: 47, vol: 0.7, vel: 100, notes: '!C2:q r:q G1:q r:q | F1:q r:q G1:q G1:q | C2:q r:q G1:q r:q | !C2:w' },
  ],
};
export default song;
