/** Marco alcançado — arpejo ascendente de glockenspiel e acorde de metais. */
import type { Song } from './_lib';
const song: Song = {
  title: 'Marco', bpm: 140, beatsPerBar: 4, bars: 2, loop: false, tail: 1.6,
  parts: [
    { name: 'glock', program: 9, vol: 0.8, vel: 92, notes: 'C5:e E5:e G5:e C6:e E6:e G6:e C7:q | r:w' },
    { name: 'metais', program: 61, vol: 0.6, vel: 90, notes: 'r:h r:q !C4+E4+G4+C5:q | C4+E4+G4+C5:w' },
  ],
};
export default song;
