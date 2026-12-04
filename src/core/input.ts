/** Unified input: keyboard, gamepad and on-screen touch controls mapped to logical buttons. Remappable. */
import { getLang } from './i18n';

/** On-screen stick pushed this far (towards the rim) runs. */
export const RUN_PUSH = 0.9;

export const BUTTONS = ['up', 'down', 'left', 'right', 'a', 'b', 'x', 'y', 'start', 'run'] as const;
export type Btn = (typeof BUTTONS)[number];

export type KeyMap = Record<Btn, string[]>;

export const DEFAULT_KEYS: KeyMap = {
  up: ['ArrowUp', 'KeyW'],
  down: ['ArrowDown', 'KeyS'],
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  a: ['Space', 'KeyJ', 'Enter'],
  b: ['KeyK', 'Backspace'],
  x: ['KeyL', 'KeyE'],
  y: ['KeyI', 'KeyQ'],
  start: ['Escape', 'KeyP'],
  run: ['ShiftLeft', 'ShiftRight'],
};

const PAD: Partial<Record<number, Btn>> = { 0: 'a', 1: 'b', 2: 'x', 3: 'y', 9: 'start', 5: 'run', 7: 'run', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };

export type Device = 'keyboard' | 'gamepad' | 'touch';

class Input {
  keys: KeyMap = structuredClone(DEFAULT_KEYS);
  private downKeys = new Set<string>();
  private tapped = new Set<string>();   // keys pressed since the last poll (short taps between frames still count)
  private virt = new Set<Btn>();
  private virtTapped = new Set<Btn>();
  private padBtns = new Set<Btn>();
  private now = new Set<Btn>();
  private prev = new Set<Btn>();
  private stick = { x: 0, y: 0 };
  private touchStick = { x: 0, y: 0 };
  lastDevice: Device = 'keyboard';
  /** When set, the next key pressed is reported here instead of acting (used by the remap screen). */
  capture: ((code: string) => void) | null = null;
  private listeners: ((d: Device) => void)[] = [];

  attach(): void {
    window.addEventListener('keydown', (e) => {
      if (this.capture) { e.preventDefault(); const c = this.capture; this.capture = null; c(e.code); return; }
      if (this.isMapped(e.code)) e.preventDefault();
      this.downKeys.add(e.code);
      if (!e.repeat) this.tapped.add(e.code);
      this.setDevice('keyboard');
    });
    window.addEventListener('keyup', (e) => this.downKeys.delete(e.code));
    window.addEventListener('blur', () => { this.downKeys.clear(); this.virt.clear(); });
    window.addEventListener('gamepadconnected', () => this.setDevice('gamepad'));
  }

  onDevice(f: (d: Device) => void): void { this.listeners.push(f); }
  private setDevice(d: Device): void {
    if (d !== this.lastDevice) { this.lastDevice = d; this.listeners.forEach((f) => f(d)); }
  }

  private isMapped(code: string): boolean { return BUTTONS.some((b) => this.keys[b].includes(code)); }

  setVirtual(b: Btn, down: boolean): void {
    if (down) { this.virt.add(b); this.virtTapped.add(b); } else this.virt.delete(b);
    this.setDevice('touch');
  }
  setTouchStick(x: number, y: number): void { this.touchStick.x = x; this.touchStick.y = y; if (x || y) this.setDevice('touch'); }

  /** Call once per frame before game logic. */
  poll(): void {
    this.prev = this.now;
    this.now = new Set();
    this.padBtns.clear();
    this.stick.x = 0; this.stick.y = 0;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of pads) {
      if (!p) continue;
      p.buttons.forEach((bt, i) => { const m = PAD[i]; if (m && bt.pressed) { this.padBtns.add(m); this.setDevice('gamepad'); } });
      const ax = p.axes[0] ?? 0, ay = p.axes[1] ?? 0;
      if (Math.hypot(ax, ay) > 0.25) { this.stick.x = ax; this.stick.y = ay; this.setDevice('gamepad'); }
    }
    for (const b of BUTTONS) {
      if (this.keys[b].some((k) => this.downKeys.has(k) || this.tapped.has(k)) || this.virt.has(b) || this.virtTapped.has(b) || this.padBtns.has(b)) this.now.add(b);
    }
    this.tapped.clear();
    this.virtTapped.clear();
    // stick → directional buttons for menus
    const sx = this.stick.x + this.touchStick.x, sy = this.stick.y + this.touchStick.y;
    if (sx < -0.6) this.now.add('left');
    if (sx > 0.6) this.now.add('right');
    if (sy < -0.6) this.now.add('up');
    if (sy > 0.6) this.now.add('down');
  }

  held(b: Btn): boolean { return this.now.has(b); }
  pressed(b: Btn): boolean { return this.now.has(b) && !this.prev.has(b); }
  released(b: Btn): boolean { return !this.now.has(b) && this.prev.has(b); }
  anyPressed(): boolean { for (const b of this.now) if (!this.prev.has(b)) return true; return false; }

  /** Analog movement vector, x right / y down, length ≤ 1. */
  /** How far the on-screen stick is pushed (0..1). Pushed to the rim, Tomo runs. */
  touchPush(): number { return Math.min(1, Math.hypot(this.touchStick.x, this.touchStick.y)); }

  axis(): { x: number; y: number } {
    let x = this.stick.x + this.touchStick.x, y = this.stick.y + this.touchStick.y;
    if (this.keys.left.some((k) => this.downKeys.has(k)) || this.padBtns.has('left') || this.virt.has('left')) x -= 1;
    if (this.keys.right.some((k) => this.downKeys.has(k)) || this.padBtns.has('right') || this.virt.has('right')) x += 1;
    if (this.keys.up.some((k) => this.downKeys.has(k)) || this.padBtns.has('up') || this.virt.has('up')) y -= 1;
    if (this.keys.down.some((k) => this.downKeys.has(k)) || this.padBtns.has('down') || this.virt.has('down')) y += 1;
    const l = Math.hypot(x, y);
    return l > 1 ? { x: x / l, y: y / l } : { x, y };
  }

  /** Swallow current presses so a menu opening on a press doesn't also act on it. */
  consume(): void { this.prev = new Set(this.now); }

  /** Human label for a button on the current device. */
  label(b: Btn): string {
    if (this.lastDevice === 'gamepad') return ({ a: 'A', b: 'B', x: 'X', y: 'Y', start: 'Start', run: 'RB', up: '↑', down: '↓', left: '←', right: '→' } as const)[b];
    if (this.lastDevice === 'touch') return ({ a: 'Ⓐ', b: 'Ⓑ', x: 'Ⓧ', y: 'Ⓨ', start: '☰', run: 'Correr', up: '↑', down: '↓', left: '←', right: '→' } as const)[b];
    return keyName(this.keys[b][0] ?? '?');
  }
}

export function keyName(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  return ({ Space: getLang() === 'en' ? 'Space' : 'Espaço', Enter: 'Enter', Escape: 'Esc', Backspace: '⌫', ShiftLeft: 'Shift', ShiftRight: 'Shift', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Tab: 'Tab' } as Record<string, string>)[code] ?? code;
}

export const input = new Input();
