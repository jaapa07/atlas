/** Torre das 50 Páginas — Lá menor em escada: cada compasso sobe um degrau; órgão de palheta, cravo, coro e um bumbo que conta as páginas. */
import { type Song, figure, pads } from './_lib';

const C = ['Am', 'Bm', 'C', 'D', 'Em', 'F', 'G', 'Am', 'Am', 'G', 'F', 'Em', 'Dm', 'C', 'Dm', 'E'];

const tema = `
  A4:e B4:e C5:e E5:e A5:q G5:q | B4:e C#5:e D5:e F#5:e B5:q A5:q | C5:e D5:e E5:e G5:e C6:q B5:q | D5:e E5:e F#5:e A5:e D6:q C6:q |
  E5:e F#5:e G5:e B5:e E6:q D6:q | F5:e G5:e A5:e C6:e F6:q E6:q | G5:e A5:e B5:e D6:e G6:q F6:q | A6:h. r:q |
  A6:q. G6:e E6:q C6:q | G6:q. F6:e D6:q B5:q | F6:q. E6:e C6:q A5:q | E6:q. D6:e B5:q G5:q |
  D6:q. C6:e A5:q F5:q | C6:q. B5:e G5:q E5:q | D6:q F6:q A6:q F6:q | G#6:h E6:h`;

const song: Song = {
  title: 'Cinquenta Páginas', bpm: 128, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'órgão de palheta', program: 20, vol: 0.62, pan: 0.15, vel: 88, notes: tema },
    { name: 'cravo', program: 6, vol: 0.46, pan: -0.35, vel: 78, notes: figure(C, [[0, 'e'], [1, 'e'], [2, 'e'], [3, 'e'], [2, 'e'], [1, 'e'], [0, 'e'], [1, 'e']], 1) },
    { name: 'coro', program: 52, vol: 0.34, vel: 64, notes: pads(C, 'w', 1) },
    { name: 'contrabaixo', program: 32, vol: 0.62, vel: 88, notes: figure(C, [[0, 'q'], [2, 'q'], [0, 'q'], [2, 'q']], -1) },
    { name: 'bumbo', program: 0, drums: true, vol: 0.46, vel: 90, notes: C.map(() => 'K:q H:q K:q H:e H:e').join(' | ') },
  ],
};
export default song;
