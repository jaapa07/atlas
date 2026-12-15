/** Music with crossfades and authored SFX files (Howler). Volumes follow the options. */
import { localFile } from '../core/files';
import { Howl, Howler } from 'howler';
import { unlockMusic } from './gallery';
import { game } from './state';

const musicFiles = import.meta.glob('/assets/music/out/*.ogg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const sfxFiles = import.meta.glob('/assets/sfx/*.ogg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

const byName = (rec: Record<string, string>): Map<string, string> =>
  new Map(Object.entries(rec).map(([k, v]) => [k.split('/').pop()!.replace('.ogg', ''), v]));

const MUSIC = byName(musicFiles);
const SFX = byName(sfxFiles);

export const NON_LOOPING = new Set(['vitoria', 'derrota', 'fim_prologo', 'subiu_nivel']);

class Audio {
  private music = new Map<string, Howl>();
  private sfx = new Map<string, Howl>();
  current: string | null = null;
  private cur: Howl | null = null;
  private duck = 1;
  unlocked = false;

  hasMusic(id: string): boolean { return MUSIC.has(id); }
  hasSfx(id: string): boolean { return SFX.has(id); }
  musicIds(): string[] { return [...MUSIC.keys()].sort(); }

  unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    const ctx = Howler.ctx;
    if (ctx && ctx.state === 'suspended') void ctx.resume();
  }

  private musicHowl(id: string): Howl | null {
    const url = MUSIC.get(id);
    if (!url) return null;
    let h = this.music.get(id);
    if (!h) { h = new Howl({ src: [localFile(url)], format:['ogg'], loop: !NON_LOOPING.has(id), volume: 0, html5: false }); this.music.set(id, h); }
    return h;
  }

  /** Crossfade to a track. Same track keeps playing. */
  play(id: string | null, fade = 0.7): void {
    if (id === this.current) return;
    const old = this.cur;
    if (old) { old.fade(old.volume(), 0, fade * 1000); setTimeout(() => old.stop(), fade * 1000 + 30); }
    this.current = id;
    this.cur = null;
    if (!id) return;
    unlockMusic(id);
    const h = this.musicHowl(id);
    if (!h) return;
    h.stop();
    h.volume(0);
    h.play();
    h.fade(0, this.targetVol(), fade * 1000);
    this.cur = h;
  }

  /** Swap to another track keeping the position proportional (boss phase changes). */
  swap(id: string, fade = 0.5): void {
    const old = this.cur;
    const pos = old ? (old.seek() as number) : 0;
    this.current = null;
    this.play(id, fade);
    if (this.cur && pos) this.cur.seek(pos % (this.cur.duration() || 1));
  }

  private targetVol(): number { return game.options.music * 0.6 * this.duck; }

  setDuck(v: number): void { this.duck = v; this.refresh(); }
  refresh(): void { if (this.cur) this.cur.volume(this.targetVol()); }

  sfxPlay(id: string, opts: { vol?: number; rate?: number; jitter?: boolean } = {}): void {
    const url = SFX.get(id);
    if (!url) { console.warn('sfx ausente', id); return; }
    let h = this.sfx.get(id);
    if (!h) { h = new Howl({ src: [localFile(url)],format:['ogg'] }); this.sfx.set(id, h); }
    const isVoice = id.startsWith('voz_');
    const vol = (isVoice ? game.options.voice : game.options.sfx) * (opts.vol ?? 1);
    const pid = h.play();
    h.volume(vol, pid);
    const rate = (opts.rate ?? 1) * (opts.jitter === false ? 1 : 1 + (Math.random() - 0.5) * 0.1);
    h.rate(rate, pid);
  }

  /** Pencil "voice" blip for a speaker, cycling its 3 variations. */
  private voiceIdx = 0;
  voice(who: string): void {
    this.voiceIdx = (this.voiceIdx + 1) % 3;
    const id = `voz_${who}_${this.voiceIdx + 1}`;
    if (SFX.has(id)) this.sfxPlay(id, { vol: 0.55 });
  }
}

export const audio = new Audio();
export const sfx = (id: string, opts?: { vol?: number; rate?: number; jitter?: boolean }): void => audio.sfxPlay(id, opts);
