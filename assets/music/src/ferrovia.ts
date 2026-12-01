/** Ferrovia de Cristal — Sib maior com swing: trompete com surdina e trombone conversando, contrabaixo andando, escovinha na caixa e um vibrafone de cristal. */
import { type Song, figure } from './_lib';

const C = ['Bb', 'Gm', 'C', 'F', 'Bb', 'Gm', 'Eb', 'F', 'Bb', 'Bb', 'Eb', 'Eb', 'C', 'F', 'Bb', 'F'];
const W: Record<string, string[]> = { Bb: ['Bb1', 'D2', 'F2', 'A2'], Gm: ['G1', 'Bb1', 'D2', 'F2'], C: ['C2', 'E2', 'G2', 'Bb2'], F: ['F1', 'A1', 'C2', 'E2'], Eb: ['Eb2', 'G2', 'Bb2', 'D3'] };

const trompete = `
  D5:e. F5:s G5:e F5:e D5:q Bb4:q | r:e G4:e Bb4:e D5:e F5:h | E5:e. G5:s A5:e G5:e E5:q C5:q | F5:h. r:q |
  D5:e. F5:s G5:e F5:e D5:q Bb4:q | r:e Bb4:e D5:e G5:e Bb5:h | G5:e. Bb5:s C6:e Bb5:e G5:q Eb5:q | F5:h. r:q |
  Bb5:q. A5:e G5:e F5:e D5:q | F5:q. D5:e Bb4:h | Eb5:e G5:e Bb5:e D6:e C6:q Bb5:q | G5:h. r:q |
  E5:e G5:e Bb5:e C6:e Bb5:q G5:q | A5:q. G5:e F5:q C5:q | D5:e F5:e Bb5:e D6:e C6:q A5:q | Bb5:h r:h`;

const trombone = `
  r:w | r:h Bb3:e. C4:s D4:q | r:w | A3:e. Bb3:s C4:e A3:e F3:h |
  r:w | r:h D4:e. Eb4:s F4:q | r:w | C4:e. D4:s Eb4:e C4:e A3:h |
  r:h F3:q. Bb3:e | D4:h. r:q | r:h G3:q. Bb3:e | Eb4:h. r:q |
  r:h C4:q. E4:e | F4:h. r:q | r:h D4:q F4:q | D4:h r:h`;

const song: Song = {
  title: 'Noturno das Sete e Quinze', bpm: 132, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'trompete', program: 59, vol: 0.74, pan: 0.2, vel: 88, notes: trompete },
    { name: 'trombone', program: 57, vol: 0.56, pan: -0.25, vel: 80, notes: trombone },
    { name: 'contrabaixo', program: 32, vol: 0.72, vel: 90, notes: C.map((c) => W[c].map((p) => `${p}:q`).join(' ')).join(' | ') },
    { name: 'vibrafone', program: 11, vol: 0.3, pan: -0.4, vel: 60, notes: figure(C, [['r', 'q'], [0, 'e'], [2, 'e'], ['r', 'h']], 1) },
    { name: 'escovinha', program: 0, drums: true, vol: 0.4, vel: 70, notes: C.map(() => 'Ri:q Ri:e. Ri:s Ri:q Ri:e. Ri:s').join(' | ') },
  ],
};
export default song;
