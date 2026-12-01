/** Vila do Compasso — baião leve em Sol maior: acordeão no tema, violão dedilhado, zabumba de papel. */
import { type Song, figure, bass, rep } from './_lib';

const C = ['G', 'D', 'Em', 'C', 'G', 'D', 'C', 'D', 'Em', 'C', 'G', 'D', 'C', 'D', 'G', 'G'];

const melody = `
  r:e D5:e G5:e A5:e B5:q. A5:e | G5:e A5:e B5:e D6:e B5:q A5:q | G5:q E5:e G5:e E5:q. D5:e | E5:e G5:e A5:e G5:e E5:h |
  r:e D5:e G5:e A5:e B5:q. D6:e | C6:e B5:e A5:e G5:e A5:q B5:q | A5:q. G5:e E5:e G5:e A5:e B5:e | A5:h. r:q |
  B5:q. A5:e G5:e E5:e D5:q | E5:e G5:e A5:e B5:e C6:q B5:q | B5:e A5:e G5:e B5:e D6:q. B5:e | A5:e B5:e A5:e G5:e F#5:h |
  E5:e G5:e B5:e C6:e D6:q. C6:e | B5:e A5:e G5:e A5:e F#5:q D5:q | G5:q. B5:e D6:e B5:e A5:e F#5:e | G5:h r:h`;

const song: Song = {
  title: 'Vila do Compasso', bpm: 104, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'acordeão', program: 21, vol: 0.78, pan: 0.1, vel: 84, notes: melody },
    { name: 'violão', program: 24, vol: 0.72, pan: -0.3, vel: 70, notes: figure(C, [[0, 'e'], [2, 'e'], [1, 'e'], [2, 'e'], [3, 'e'], [2, 'e'], [1, 'e'], [2, 'e']]) },
    { name: 'baixo', program: 32, vol: 0.8, vel: 92, notes: bass(C, [['R', 'e.'], ['R', 's'], ['F', 'q'], ['R', 'e.'], ['R', 's'], ['F', 'q']]) },
    { name: 'zabumba', program: 0, drums: true, vol: 0.62, vel: 80, notes: rep('!K:e. K:s r:e Tl:e K:e. K:s r:e Tl:e', 16) },
    { name: 'triângulo', program: 0, drums: true, vol: 0.42, vel: 62, notes: rep('Tri:e !Tri:e Tri:e !Tri:e Tri:e !Tri:e Tri:e !Tri:e', 16) },
    { name: 'ganzá', program: 0, drums: true, vol: 0.32, vel: 50, notes: rep('Sh:s Sh:s !Sh:s Sh:s Sh:s Sh:s !Sh:s Sh:s Sh:s Sh:s !Sh:s Sh:s Sh:s Sh:s !Sh:s Sh:s', 16) },
  ],
};
export default song;
