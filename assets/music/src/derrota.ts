/** Derrota — o Atlas se fecha: clarinete descendente sobre cordas em Ré menor. */
import type { Song } from './_lib';
const song: Song = {
  title: 'Dobra Final', bpm: 66, beatsPerBar: 4, bars: 3, loop: false, tail: 2.5,
  parts: [
    { name: 'clarinete', program: 71, vol: 0.8, vel: 80, notes: 'A4:q G4:q F4:q E4:q | D4:h C#4:h | D4:w' },
    { name: 'cordas', program: 49, vol: 0.55, vel: 64, notes: 'D3+F3+A3:w | Bb2+D3+G3:h A2+C#3+E3:h | D3+F3+A3:w' },
  ],
};
export default song;
