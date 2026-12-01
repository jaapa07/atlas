/**
 * Score notation used by every track in this folder.
 * Token: [!]PITCH[:DUR]   PITCH = C4, F#5, Bb3, chord C3+E3+G3, or r (rest). '!' accents.
 * DUR: w h q e s (4, 2, 1, 1/2, 1/4 beats), '.' dotted, 't' triplet. Omitted = previous.
 * '|' is a bar line (ignored). Drums use names: K S H O C R T Tl Sh Tri Cb Ag Cl Tb Ri.
 */
export interface Part {
  name: string; program: number; notes: string;
  vol?: number; pan?: number; vel?: number; drums?: boolean; transpose?: number;
}
export interface Song { title: string; bpm: number; beatsPerBar: number; bars: number; loop: boolean; parts: Part[]; tail?: number }

export const CH: Record<string, string[]> = {
  C: ['C3', 'E3', 'G3'], Cm: ['C3', 'Eb3', 'G3'], D: ['D3', 'F#3', 'A3'], Dm: ['D3', 'F3', 'A3'], E: ['E3', 'G#3', 'B3'], Em: ['E3', 'G3', 'B3'],
  F: ['F3', 'A3', 'C4'], G: ['G3', 'B3', 'D4'], Gm: ['G3', 'Bb3', 'D4'], A: ['A3', 'C#4', 'E4'], Am: ['A3', 'C4', 'E4'], B: ['B2', 'D#3', 'F#3'],
  Bb: ['Bb2', 'D3', 'F3'], Bm: ['B2', 'D3', 'F#3'],
  Eb: ['Eb3', 'G3', 'Bb3'], Ab: ['Ab2', 'C3', 'Eb3'], Fm: ['F3', 'Ab3', 'C4'], Fsm: ['F#3', 'A3', 'C#4'], Cs: ['C#3', 'F3', 'G#3'], Csm: ['C#3', 'E3', 'G#3'], Gs: ['G#2', 'C3', 'D#3'], Gsm: ['G#2', 'B2', 'D#3'],
};

const up = (p: string, oct: number): string => p.replace(/(-?\d)$/, (d) => String(Number(d) + oct));

/** Write out a figure for each chord: `fig` indexes chord tones (0,1,2; 3 = root an octave up), with durations. */
export function figure(chords: string[], fig: [number | 'r', string][], oct = 0): string {
  return chords.map((c) => {
    const t = CH[c].map((p) => up(p, oct));
    const tones = [...t, up(t[0], 1), up(t[1], 1), up(t[2], 1)];
    return fig.map(([i, d]) => `${i === 'r' ? 'r' : tones[i]}:${d}`).join(' ');
  }).join(' | ');
}

/** One held chord per bar (pads). */
export function pads(chords: string[], dur: string, oct = 0): string {
  return chords.map((c) => `${CH[c].map((p) => up(p, oct)).join('+')}:${dur}`).join(' | ');
}

/** Bass line from chord roots using a rhythm cell: 'R' root, 'F' fifth, 'O' octave, 'r' rest. */
export function bass(chords: string[], cell: [string, string][], oct = -1): string {
  return chords.map((c) => {
    const [r, , f] = CH[c].map((p) => up(p, oct));
    return cell.map(([k, d]) => `${k === 'R' ? r : k === 'F' ? f : k === 'O' ? up(r, 1) : 'r'}:${d}`).join(' ');
  }).join(' | ');
}

export const rep = (s: string, n: number): string => Array.from({ length: n }, () => s).join(' | ');
