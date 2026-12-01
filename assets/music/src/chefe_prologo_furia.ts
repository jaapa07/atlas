/** Chefe (fúria) — o mesmo tema, mais rápido, com coro e metais dobrando a melodia. */
import { type Song, figure, rep } from './_lib';
import { C, tema, timpanos, golpes } from './chefe_prologo';

const song: Song = {
  title: 'Coroa de Grampos (Fúria)', bpm: 152, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'cordas', program: 48, vol: 0.8, pan: 0.1, vel: 104, notes: tema },
    { name: 'trompas', program: 60, vol: 0.6, pan: -0.15, vel: 96, notes: tema, transpose: -12 },
    { name: 'coro', program: 52, vol: 0.5, vel: 80, notes: C.map((c) => `${{ Dm: 'D4+F4+A4', Bb: 'D4+F4+Bb4', A: 'C#4+E4+A4', Gm: 'D4+G4+Bb4', C: 'E4+G4+C5', Am: 'C4+E4+A4' }[c]}:w`).join(' | ') },
    { name: 'cravo', program: 6, vol: 0.6, pan: -0.35, vel: 84, notes: figure(C, [[0, 'e'], [1, 'e'], [2, 'e'], [3, 'e'], [4, 'e'], [3, 'e'], [2, 'e'], [1, 'e']], 1) },
    { name: 'violoncelos', program: 42, vol: 0.66, vel: 92, notes: figure(C, [[0, 'e'], [0, 'e'], [2, 'e'], [0, 'e'], [3, 'e'], [0, 'e'], [2, 'e'], [0, 'e']], -1) },
    { name: 'tímpanos', program: 47, vol: 0.74, vel: 104, notes: timpanos },
    { name: 'metais', program: 61, vol: 0.55, pan: 0.3, vel: 96, notes: golpes },
    { name: 'bateria', program: 0, drums: true, vol: 0.6, vel: 90, notes: rep('!K+C:e T:e !S:e Tl:e K:e K:e !S:e S:s S:s', 1) + ' | ' + rep('!K:e T:e !S:e Tl:e K:e K:e !S:e S:s S:s', 15) },
  ],
};
export default song;
