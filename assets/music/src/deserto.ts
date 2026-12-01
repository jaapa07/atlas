/** Deserto dos Relógios — Ré frígio: cítara no tema, cordas dedilhadas, pandeiro e agogô marcando um relógio. */
import { type Song, figure, pads } from './_lib';

const C = ['Dm', 'Dm', 'C', 'Bb', 'Dm', 'Gm', 'A', 'A', 'Bb', 'C', 'Dm', 'Dm', 'Gm', 'Bb', 'A', 'A'];

const citara = `
  D5:e. Eb5:s F5:e A5:e G5:q F5:q | Eb5:e F5:e Eb5:e D5:e C5:h | D5:q F5:e G5:e A5:q. Bb5:e | A5:h. r:q |
  D5:e. Eb5:s F5:e A5:e D6:q C6:q | Bb5:e A5:e G5:e F5:e G5:h | A5:q C#5:q E5:q G5:q | F5:e E5:e D5:e C#5:e D5:h |
  F5:q. G5:e A5:q Bb5:q | C6:q. Bb5:e A5:q G5:q | A5:e Bb5:e A5:e G5:e F5:q Eb5:q | D5:h. r:q |
  G5:q Bb5:q D6:q Bb5:q | F5:q A5:q D6:q C6:q | C#6:q. Bb5:e A5:q G5:q | A5:h C#5:h`;

const song: Song = {
  title: 'Meio-Dia Eterno', bpm: 92, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'cítara', program: 104, vol: 0.74, pan: 0.15, vel: 84, notes: citara },
    { name: 'violão', program: 24, vol: 0.6, pan: -0.3, vel: 70, notes: figure(C, [[0, 'e'], [2, 'e'], [3, 'e'], [2, 'e'], [0, 'e'], [2, 'e'], [3, 'e'], [4, 'e']], -1) },
    { name: 'cordas', program: 49, vol: 0.34, vel: 56, notes: pads(C, 'w', 0) },
    { name: 'pandeiro', program: 0, drums: true, vol: 0.45, vel: 72, notes: Array.from({ length: 16 }, () => '!Tl:e. Tb:s Tb:e Tl:e !Tl:e Tb:e Ag:e Tb:e').join(' | ') },
  ],
};
export default song;
