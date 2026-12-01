/** Chefe: Regente Prismático — marcha cintilante em Dó# menor: celesta e glockenspiel em arpejos velozes, cordas em staccato, sinos tubulares e caixa de guerra. */
import { type Song, figure } from './_lib';

const C = ['Csm', 'Csm', 'A', 'Gs', 'Csm', 'Csm', 'Fsm', 'Gs', 'A', 'B', 'E', 'Csm', 'Fsm', 'Gs', 'Csm', 'Gs'];
const R: Record<string, string> = { Csm: 'C#2', A: 'A1', Gs: 'G#1', Fsm: 'F#2', B: 'B1', E: 'E2' };

const tema = `
  G#5:e G#5:e C#6:q E6:q. D#6:e | C#6:q B#5:q G#5:h | A5:e A5:e C#6:q E6:q. F#6:e | G#6:h. r:q |
  G#5:e G#5:e C#6:q E6:q. G#6:e | A6:q G#6:q E6:h | F#6:q E6:q C#6:q A5:q | B#5:h. r:q |
  C#6:q. B5:e A5:q E5:q | D#6:q. C#6:e B5:q F#5:q | G#5:q B5:q E6:q G#6:q | C#6:h. r:q |
  F#6:q E6:q D#6:q C#6:q | B#5:q D#6:q G#6:q B#6:q | C#7:e B#6:e G#6:e E6:e D#6:q B#5:q | C#6:h. r:q`;

const song: Song = {
  title: 'Majestade sem Sombra', bpm: 150, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'cordas', program: 48, vol: 0.76, pan: 0.15, vel: 100, notes: tema },
    { name: 'celesta', program: 8, vol: 0.5, pan: -0.35, vel: 82, notes: figure(C, [[0, 's'], [1, 's'], [2, 's'], [3, 's'], [2, 's'], [1, 's'], [0, 's'], [1, 's'], [0, 'e'], [2, 'e'], [3, 'e'], [2, 'e']], 1) },
    { name: 'sinos', program: 14, vol: 0.42, vel: 86, notes: C.map((c) => `!${figure([c], [[3, 'h']], 1)} r:h`).join(' | ') },
    { name: 'contrabaixo', program: 32, vol: 0.66, vel: 96, notes: C.map((c) => `!${R[c]}:q r:e ${R[c]}:e ${R[c]}:q r:q`).join(' | ') },
    { name: 'caixa', program: 0, drums: true, vol: 0.5, vel: 90, notes: C.map(() => 'S:e S:s S:s S:e r:e S:e S:s S:s S:q').join(' | ') },
  ],
};
export default song;
