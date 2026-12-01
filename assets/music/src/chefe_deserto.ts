/** Chefe: Colosso de Areia — Ré menor monumental: metais em quintas, cítara e órgão, tímpanos e tambores de duna. */
import { type Song, figure, rep } from './_lib';

const C = ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'Gm', 'A', 'A', 'Bb', 'C', 'Am', 'Dm', 'Gm', 'Bb', 'A', 'A'];

const tema = `
  D4:q. A4:e A4:q F4:q | E4:e F4:e G4:e E4:e D4:h | Bb4:q. F4:e D5:q Bb4:q | C5:w |
  D4:q. A4:e D5:q F5:q | E5:q. D5:e Bb4:h | C#5:q E5:q A5:q G5:q | E5:h C#5:h |
  F5:q. E5:e D5:q Bb4:q | G5:q. F5:e E5:q C5:q | E5:q. D5:e C5:q A4:q | D5:w |
  Bb4:q D5:q G5:q Bb5:q | F5:q. E5:e D5:q F5:q | E5:q. D5:e C#5:q E5:q | A5:h. r:q`;

const song: Song = {
  title: 'Pedra que Acorda', bpm: 126, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'metais', program: 61, vol: 0.78, pan: 0.1, vel: 98, notes: tema },
    { name: 'cítara', program: 104, vol: 0.5, pan: -0.3, vel: 80, notes: tema, transpose: 12 },
    { name: 'órgão', program: 19, vol: 0.32, vel: 64, notes: C.map((c) => `${{ Dm: 'D3+A3+D4', Bb: 'Bb2+F3+Bb3', C: 'C3+G3+C4', Gm: 'G2+D3+G3', A: 'A2+E3+A3', Am: 'A2+E3+A3' }[c]}:w`).join(' | ') },
    { name: 'violoncelos', program: 42, vol: 0.6, vel: 88, notes: figure(C, [[0, 'e'], [0, 'e'], [2, 'e'], [0, 'e'], [3, 'e'], [0, 'e'], [2, 'e'], [0, 'e']], -1) },
    { name: 'tímpanos', program: 47, vol: 0.7, vel: 100, notes: C.map((c) => { const r = { Dm: 'D2', Bb: 'Bb1', C: 'C2', Gm: 'G1', A: 'A1', Am: 'A1' }[c]; return `!${r}:q r:e ${r}:e r:q ${r}:q`; }).join(' | ') },
    { name: 'tambores', program: 0, drums: true, vol: 0.58, vel: 88, notes: rep('!K:e Tl:e T:e Tl:e !S:e Tl:e Tb:e T:e', 16) },
  ],
};
export default song;
