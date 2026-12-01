/** Créditos — Dó maior: o tema do título revisitado por todas as regiões, uma de cada vez: acordeão, flauta, oud, flauta de pã, cravo, steel drum, trompete, celesta e, no fim, o coro. */
import { type Song, pads, bass } from './_lib';

const C = ['C', 'Am', 'F', 'G', 'C', 'Am', 'Dm', 'G', 'F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'];

const tema = `
  E5:q G5:q C6:q B5:q | A5:h E5:h | F5:q A5:q C6:q A5:q | G5:h. r:q |
  E5:q G5:q C6:q E6:q | D6:h C6:h | A5:q F5:q D5:q F5:q | G5:h. r:q |
  A5:q C6:q F6:q E6:q | D6:h B5:h | G5:q B5:q E6:q D6:q | C6:h A5:h |
  A5:q C6:q F6:q A6:q | G6:h D6:h | E6:q. D6:e C6:q G5:q | C6:h. r:q`;

/** The tune only in bars [from, to); rests elsewhere — each region takes its turn. */
const hand = (from: number, to: number): string => tema.trim().split('|').map((b, i) => (i >= from && i < to ? b : ' r:w ')).join('|');

const song: Song = {
  title: 'Todas as Páginas', bpm: 96, beatsPerBar: 4, bars: 16, loop: true,
  parts: [
    { name: 'acordeão', program: 21, vol: 0.6, pan: -0.3, vel: 82, notes: hand(0, 4) },
    { name: 'flauta doce', program: 74, vol: 0.62, pan: 0.2, vel: 84, notes: hand(4, 8) },
    { name: 'steel drum', program: 114, vol: 0.6, pan: -0.2, vel: 86, notes: hand(8, 12) },
    { name: 'celesta', program: 8, vol: 0.66, pan: 0.25, vel: 84, notes: hand(12, 16) },
    { name: 'coro', program: 52, vol: 0.34, vel: 64, notes: pads(C, 'w', 1) },
    { name: 'violão', program: 24, vol: 0.42, pan: -0.4, vel: 70, notes: pads(C, 'w', 0) },
    { name: 'contrabaixo', program: 32, vol: 0.6, vel: 84, notes: bass(C, [['R', 'q'], ['F', 'q'], ['O', 'q'], ['F', 'q']]) },
  ],
};
export default song;
