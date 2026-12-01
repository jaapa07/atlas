/** Chefe final: O Encadernador — Ré menor épico: órgão e coro em fortíssimo, cordas em tremolo, metais citando cada região num compasso e tímpanos de prensa. */
import { type Song, figure } from './_lib';

const C = ['Dm', 'Dm', 'Bb', 'A', 'Gm', 'Dm', 'Eb', 'A', 'Dm', 'F', 'C', 'Gm', 'Bb', 'A', 'Dm', 'A'];
const R: Record<string, string> = { Dm: 'D2', Bb: 'Bb1', A: 'A1', Gm: 'G1', Eb: 'Eb2', F: 'F2', C: 'C2' };
const V: Record<string, string> = { Dm: 'D4+F4+A4', Bb: 'D4+F4+Bb4', A: 'E4+A4+C#5', Gm: 'D4+G4+Bb4', Eb: 'Eb4+G4+Bb4', F: 'F4+A4+C5', C: 'E4+G4+C5' };

const coro = `
  D5:h. E5:q | F5:h A5:h | Bb5:h. A5:q | A5:w |
  G5:h. Bb5:q | A5:h F5:h | G5:h. Bb5:q | C#6:w |
  D6:h. C6:q | A5:h F5:h | G5:h. E5:q | D5:h G5:h |
  F5:h D5:h | E5:h C#5:h | D5:h. F5:q | E5:w`;

const metais = `
  A4:q. A4:e D5:q F5:q | r:w | F4:q. F4:e Bb4:q D5:q | r:w |
  G4:q. G4:e Bb4:q D5:q | r:w | G4:q. G4:e Bb4:q Eb5:q | r:w |
  A4:q. A4:e D5:q F5:q | r:w | G4:q. G4:e C5:q E5:q | r:w |
  F4:q. F4:e Bb4:q D5:q | r:w | A4:q. A4:e D5:q F5:q | E5:w`;

const song: Song = {
  title: 'Página em Branco', bpm: 138, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'coro', program: 52, vol: 0.7, pan: 0.05, vel: 96, notes: coro },
    { name: 'órgão', program: 19, vol: 0.48, pan: -0.2, vel: 86, notes: C.map((c) => `!${V[c]}:h ${V[c]}:h`).join(' | ') },
    { name: 'cordas', program: 48, vol: 0.5, pan: 0.3, vel: 90, notes: figure(C, [[0, 's'], [1, 's'], [2, 's'], [1, 's'], [0, 's'], [1, 's'], [2, 's'], [1, 's'], [0, 's'], [1, 's'], [2, 's'], [1, 's'], [0, 's'], [1, 's'], [2, 's'], [3, 's']], 1) },
    { name: 'metais', program: 61, vol: 0.5, pan: -0.35, vel: 98, notes: metais },
    { name: 'tímpanos', program: 47, vol: 0.62, vel: 104, notes: C.map((c) => `!${R[c]}:q r:q ${R[c]}:e ${R[c]}:e r:q`).join(' | ') },
  ],
};
export default song;
