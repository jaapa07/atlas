/** Coxias Infinitas — Ré menor na ponta dos pés: contrabaixo pizzicato andando no escuro, cravo seco e um clarinete que espia por trás da cortina. */
import { type Song, figure, bass } from './_lib';

const C = ['Dm', 'Dm', 'Bb', 'A', 'Dm', 'Dm', 'Gm', 'A', 'F', 'C', 'Bb', 'A', 'Gm', 'A', 'Dm', 'Dm'];

const clarinete = `
  D5:e r:e F5:e r:e A5:q r:q | G#5:e A5:e r:q r:h | Bb5:e r:e A5:e r:e G5:q F5:q | E5:h r:h |
  D5:e r:e F5:e r:e A5:q r:q | Bb5:e A5:e r:q r:h | Bb5:q A5:q G5:q E5:q | C#5:h r:h |
  C6:e r:e A5:e r:e F5:q A5:q | G5:h E5:h | F5:e r:e D5:e r:e Bb4:q D5:q | C#5:h. r:q |
  D5:q Bb4:q G4:q Bb4:q | A4:q C#5:q E5:q G5:q | F5:q E5:q D5:q C#5:q | D5:h r:h`;

const song: Song = {
  title: 'Na Ponta dos Pés', bpm: 92, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'clarinete', program: 71, vol: 0.62, pan: 0.25, vel: 76, notes: clarinete },
    { name: 'contrabaixo', program: 32, vol: 0.78, pan: -0.1, vel: 90, notes: bass(C, [['R', 'e'], ['r', 'e'], ['F', 'e'], ['r', 'e'], ['O', 'e'], ['r', 'e'], ['F', 'e'], ['r', 'e']]) },
    { name: 'cravo', program: 6, vol: 0.4, pan: -0.4, vel: 66, notes: figure(C, [['r', 'q'], [0, 's'], [1, 's'], [2, 'e'], ['r', 'h']], 1) },
    { name: 'cordas', program: 49, vol: 0.2, vel: 44, notes: figure(C, [[0, 'w']]) },
  ],
};
export default song;
