/**
 * Renders the authored scores in assets/music/src to OGG:
 * score (TS) → MIDI (midi-file) → WAV (FluidSynth + FluidR3_GM) → OGG (ffmpeg).
 * Looping tracks are rendered twice and the second pass is cut out, so ringing notes wrap seamlessly.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import midiFile from 'midi-file';
import type { Song, Part } from '../assets/music/src/_lib';

const ROOT = join(import.meta.dirname, '..');
const SRC = join(ROOT, 'assets/music/src');
const OUT = join(ROOT, 'assets/music/out');
const SF = ['/usr/share/sounds/sf2/FluidR3_GM.sf2', '/usr/share/soundfonts/FluidR3_GM.sf2'].find(existsSync);
const PPQ = 480;

const DRUM: Record<string, number> = { K: 36, S: 38, H: 42, O: 46, C: 49, R: 51, T: 45, Tl: 41, Sh: 70, Tri: 81, Cb: 56, Ag: 67, Cl: 75, Tb: 54, Ri: 51, Rs: 37 };
const NOTE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const DUR: Record<string, number> = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25 };

function pitch(p: string, drums: boolean): number {
  if (drums) { const d = DRUM[p]; if (d === undefined) throw new Error(`bateria desconhecida ${p}`); return d; }
  const m = p.match(/^([A-G])(#|b)?(-?\d)$/);
  if (!m) throw new Error(`nota inválida ${p}`);
  return 12 * (Number(m[3]) + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}

interface Ev { tick: number; note: number; vel: number; len: number }

function parse(part: Part): { evs: Ev[]; beats: number } {
  const evs: Ev[] = [];
  let beat = 0, dur = 1;
  for (const raw of part.notes.split(/\s+/)) {
    if (!raw || raw === '|') continue;
    let tok = raw, acc = false;
    if (tok.startsWith('!')) { acc = true; tok = tok.slice(1); }
    const [p, d] = tok.split(':');
    if (d) {
      let v = DUR[d[0]];
      if (v === undefined) throw new Error(`duração inválida ${raw} em ${part.name}`);
      if (d.includes('.')) v *= 1.5;
      if (d.includes('t')) v *= 2 / 3;
      dur = v;
    }
    if (p !== 'r') for (const q of p.split('+')) {
      const n = pitch(q, !!part.drums) + (part.drums ? 0 : part.transpose ?? 0);
      evs.push({ tick: Math.round(beat * PPQ), note: n, vel: Math.min(127, (part.vel ?? 88) + (acc ? 22 : 0)), len: Math.round(dur * PPQ * (part.drums ? 0.5 : 0.96)) });
    }
    beat += dur;
  }
  return { evs, beats: beat };
}

function toMidi(song: Song, passes: number): Uint8Array {
  const tempo = { deltaTime: 0, meta: true, type: 'setTempo', microsecondsPerBeat: Math.round(60_000_000 / song.bpm) };
  const barBeats = song.beatsPerBar * song.bars;
  const tracks: unknown[][] = [[tempo, { deltaTime: 0, meta: true, type: 'endOfTrack' }]];
  let chan = 0;
  for (const part of song.parts) {
    const { evs, beats } = parse(part);
    if (Math.abs(beats - barBeats) > 0.01) throw new Error(`${song.title}/${part.name}: ${beats} tempos, esperado ${barBeats}`);
    const ch = part.drums ? 9 : chan++ === 9 ? chan++ : chan - 1;
    const abs: { t: number; e: Record<string, unknown> }[] = [];
    abs.push({ t: 0, e: { type: 'programChange', channel: ch, programNumber: part.program } });
    abs.push({ t: 0, e: { type: 'controller', channel: ch, controllerType: 7, value: Math.round((part.vol ?? 0.8) * 127) } });
    abs.push({ t: 0, e: { type: 'controller', channel: ch, controllerType: 10, value: Math.round(((part.pan ?? 0) + 1) * 63.5) } });
    abs.push({ t: 0, e: { type: 'controller', channel: ch, controllerType: 91, value: 52 } });
    for (let p = 0; p < passes; p++) {
      const off = p * barBeats * PPQ;
      for (const ev of evs) {
        abs.push({ t: off + ev.tick, e: { type: 'noteOn', channel: ch, noteNumber: ev.note, velocity: ev.vel } });
        abs.push({ t: off + ev.tick + ev.len, e: { type: 'noteOff', channel: ch, noteNumber: ev.note, velocity: 0 } });
      }
    }
    abs.sort((a, b) => a.t - b.t || (a.e.type === 'noteOff' ? -1 : 1));
    let last = 0;
    const tr = abs.map(({ t, e }) => { const d = t - last; last = t; return { deltaTime: d, ...e }; });
    tr.push({ deltaTime: PPQ * 8, type: 'endOfTrack', meta: true } as never);
    tracks.push(tr);
  }
  return new Uint8Array(midiFile.writeMidi({ header: { format: 1, numTracks: tracks.length, ticksPerBeat: PPQ }, tracks } as never));
}

async function main(): Promise<void> {
  if (!SF) throw new Error('FluidR3_GM.sf2 não encontrado (apt-get install fluid-soundfont-gm fluidsynth)');
  mkdirSync(OUT, { recursive: true });
  const tmp = join(tmpdir(), 'atlas-music');
  mkdirSync(tmp, { recursive: true });
  const only = process.argv[2];
  const files = readdirSync(SRC).filter((f) => f.endsWith('.ts') && !f.startsWith('_') && (!only || f.startsWith(only)));
  for (const f of files) {
    const id = f.replace('.ts', '');
    const song = (await import(pathToFileURL(join(SRC, f)).href)).default as Song;
    const passes = song.loop ? 2 : 1;
    const mid = join(tmp, `${id}.mid`), wav = join(tmp, `${id}.wav`);
    writeFileSync(mid, toMidi(song, passes));
    execFileSync('fluidsynth', ['-ni', '-q', '-g', '0.55', '-r', '44100', '-R', '1', '-C', '1', '-F', wav, SF, mid], { stdio: 'pipe' });
    const loopLen = (song.beatsPerBar * song.bars * 60) / song.bpm;
    const args = ['-y', '-loglevel', 'error', '-i', wav];
    if (song.loop) args.push('-ss', loopLen.toFixed(4), '-t', loopLen.toFixed(4));
    else args.push('-t', (loopLen + (song.tail ?? 2)).toFixed(3), '-af', `afade=t=out:st=${(loopLen + (song.tail ?? 2) - 0.8).toFixed(3)}:d=0.8`);
    args.push('-ac', '2', '-c:a', 'libvorbis', '-q:a', '5', join(OUT, `${id}.ogg`));
    execFileSync('ffmpeg', args);
    console.log(`[música] ${id}: ${song.title} · ${loopLen.toFixed(1)}s ${song.loop ? '(loop)' : ''}`);
  }
  rmSync(tmp, { recursive: true, force: true });
}

main().catch((e) => { console.error(e); process.exit(1); });
