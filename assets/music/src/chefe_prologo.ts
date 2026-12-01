/** Chefe: Traça-Rainha — Ré menor barroco: cravo em arpejos, cordas no tema, tímpanos e metais. */
import { type Song, figure, rep } from './_lib';

export const C = ['Dm', 'Dm', 'Bb', 'A', 'Dm', 'Gm', 'A', 'A', 'Bb', 'C', 'Am', 'Dm', 'Gm', 'A', 'Dm', 'A'];

export const tema = `
  D5:h F5:q E5:q | D5:q. C5:e A4:h | Bb4:q D5:q F5:q Bb5:q | A5:w |
  D5:h F5:q A5:q | G5:q. F5:e D5:h | E5:q C#5:q E5:q A5:q | A5:h G5:h |
  F5:q. G5:e A5:q Bb5:q | C6:q. Bb5:e A5:q G5:q | A5:q. G5:e E5:q C5:q | D5:w |
  Bb4:q D5:q G5:q Bb5:q | A5:q. G5:e F5:q E5:q | D5:h. F5:q | E5:h C#5:h`;

export const timpanos = C.map((c) => { const r = { Dm: 'D2', Bb: 'Bb1', A: 'A1', Gm: 'G1', C: 'C2', Am: 'A1' }[c]; const f = { Dm: 'A1', Bb: 'F2', A: 'E2', Gm: 'D2', C: 'G1', Am: 'E2' }[c]; return `!${r}:q r:q ${f}:q ${r}:e ${r}:e`; }).join(' | ');
export const golpes = C.map((c) => { const v = { Dm: 'D4+F4+A4', Bb: 'D4+F4+Bb4', A: 'C#4+E4+A4', Gm: 'D4+G4+Bb4', C: 'E4+G4+C5', Am: 'C4+E4+A4' }[c]; return `!${v}:e r:e r:e ${v}:e r:h`; }).join(' | ');

const song: Song = {
  title: 'Coroa de Grampos', bpm: 132, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'cordas', program: 48, vol: 0.78, pan: 0.1, vel: 96, notes: tema },
    { name: 'cravo', program: 6, vol: 0.62, pan: -0.35, vel: 78, notes: figure(C, [[0, 'e'], [1, 'e'], [2, 'e'], [3, 'e'], [4, 'e'], [3, 'e'], [2, 'e'], [1, 'e']], 1) },
    { name: 'violoncelos', program: 42, vol: 0.62, pan: -0.1, vel: 84, notes: figure(C, [[0, 'q'], [0, 'e'], [2, 'e'], [0, 'q'], [2, 'q']], -1) },
    { name: 'tímpanos', program: 47, vol: 0.7, vel: 96, notes: timpanos },
    { name: 'metais', program: 61, vol: 0.5, pan: 0.3, vel: 88, notes: golpes },
    { name: 'tambor', program: 0, drums: true, vol: 0.45, vel: 80, notes: rep('!Tl:e r:e T:e r:e !S:e S:s S:s T:e Tl:e', 16) },
  ],
};
export default song;
