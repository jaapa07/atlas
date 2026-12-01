/** Chefe: Máscara Dupla — tango trágico-cômico em Ré menor: cravo em arpejos, bandoneon de órgão de palheta, cordas cortantes e castanholas. */
import { type Song, figure } from './_lib';

const C = ['Dm', 'Dm', 'Gm', 'A', 'Dm', 'Bb', 'Gm', 'A', 'F', 'C', 'Dm', 'A', 'Bb', 'Gm', 'A', 'Dm'];
const R: Record<string, string> = { Dm: 'D2', Gm: 'G2', A: 'A1', Bb: 'Bb1', F: 'F2', C: 'C2' };

const tema = `
  A5:e. A5:s A5:e Bb5:e A5:q F5:q | D5:h. r:q | G5:e. G5:s G5:e A5:e Bb5:q D6:q | C#6:h. r:q |
  A5:e. A5:s A5:e Bb5:e A5:q F5:q | D6:q. C6:e Bb5:q A5:q | G5:q Bb5:q D6:q G6:q | E6:h C#6:h |
  F6:e. E6:s D6:e C6:e A5:q C6:q | E6:e. D6:s C6:e Bb5:e G5:q E5:q | F5:e. G5:s A5:e D6:e F6:q D6:q | C#6:h. r:q |
  Bb5:q A5:q G5:q F5:q | G5:q F5:q E5:q D5:q | E5:e F5:e G5:e A5:e Bb5:q C#6:q | D6:h. r:q`;

const song: Song = {
  title: 'Riso e Pranto', bpm: 132, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'bandoneon', program: 23, vol: 0.74, pan: 0.15, vel: 96, notes: tema },
    { name: 'cravo', program: 6, vol: 0.5, pan: -0.35, vel: 82, notes: figure(C, [[0, 'e'], [1, 'e'], [2, 'e'], [3, 'e'], [2, 'e'], [1, 'e'], [0, 'e'], [2, 'e']], 1) },
    { name: 'cordas', program: 48, vol: 0.55, pan: 0.3, vel: 92, notes: C.map((c) => `!${figure([c], [[0, 'e']], 1).split(':')[0]}:e r:e r:q r:e !${figure([c], [[2, 'e']], 1).split(':')[0]}:e r:q`).join(' | ') },
    { name: 'contrabaixo', program: 32, vol: 0.72, vel: 96, notes: C.map((c) => `!${R[c]}:e. r:s ${R[c]}:e r:e ${R[c]}:q r:q`).join(' | ') },
    { name: 'castanholas', program: 0, drums: true, vol: 0.5, vel: 90, notes: C.map(() => 'Cl:e. Cl:s Cl:e r:e Cl:q r:q').join(' | ') },
  ],
};
export default song;
