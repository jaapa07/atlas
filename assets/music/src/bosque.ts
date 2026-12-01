/** Bosque das Lanternas — Fá maior pastoral: flauta doce no tema, marimba em ostinato, contrabaixo pizzicato e chocalho. */
import { type Song, figure, bass, pads, rep } from './_lib';

const C = ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Bb', 'C', 'Dm', 'Bb', 'F', 'C', 'Bb', 'C', 'F', 'F'];

const flauta = `
  C5:q F5:e G5:e A5:q. G5:e | E5:q G5:q C6:h | D5:q F5:e A5:e D6:q. C6:e | Bb5:h. r:q |
  C5:q F5:e G5:e A5:q C6:q | G5:q. A5:e G5:e F5:e E5:q | D5:e F5:e Bb5:e A5:e G5:q F5:q | E5:h. r:q |
  D5:q. E5:e F5:q A5:q | Bb5:q. A5:e G5:q F5:q | A5:q C6:q F6:q E6:q | C6:h. r:q |
  D6:q. C6:e Bb5:q A5:q | G5:q. A5:e G5:e E5:e C5:q | F5:q A5:q C6:q A5:q | F5:h r:h`;

const song: Song = {
  title: 'Lanternas ao Entardecer', bpm: 96, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'flauta doce', program: 74, vol: 0.78, pan: 0.15, vel: 82, notes: flauta },
    { name: 'marimba', program: 12, vol: 0.66, pan: -0.3, vel: 74, notes: figure(C, [[0, 'e'], [2, 'e'], [3, 'e'], [2, 'e'], [1, 'e'], [2, 'e'], [3, 'e'], [4, 'e']]) },
    { name: 'pizzicato', program: 45, vol: 0.7, vel: 84, notes: bass(C, [['R', 'q'], ['r', 'e'], ['F', 'e'], ['R', 'q'], ['O', 'q']]) },
    { name: 'cordas', program: 49, vol: 0.32, vel: 56, notes: pads(C, 'w', 0) },
    { name: 'chocalho', program: 0, drums: true, vol: 0.3, vel: 54, notes: rep('Sh:e Sh:e !Sh:e Sh:e Sh:e Sh:e !Sh:e Sh:e', 16) },
  ],
};
export default song;
