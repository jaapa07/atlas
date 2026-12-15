/** Taped paper strips across the top: Vigor, Tinta, Nanquim, Marcos, Folhas, plus the room title. */
import { LEVEL_MARCOS } from '../battle/rules';
import { game } from '../core/state';
import { icon } from './icons';
import { el, ui } from './ui';

class Hud {
  private root!: HTMLElement;
  private room!: HTMLElement;
  private cells: Record<string, HTMLElement> = {};
  private last: Record<string, string> = {};

  init(): void {
    this.root = el('div', 'hud');
    const strip = (k: string, ic: string, cls = ''): HTMLElement => {
      const s = el('div', `hud-strip ${cls}`, `<span class="tape"></span>${icon(ic)}<span class="hud-val"></span>`);
      this.cells[k] = s.querySelector('.hud-val') as HTMLElement;
      this.root.appendChild(s);
      return s;
    };
    strip('vigor', 'vigor', 'red');
    strip('tinta', 'tinta', 'blue');
    strip('nanquim', 'nanquim', 'ink');
    strip('marcos', 'marcos', 'gold');
    strip('folhas', 'folhas', 'leaf');
    this.room = el('div', 'room-title');
    ui.root.appendChild(this.root);
    ui.root.appendChild(this.room);
    this.refresh();
  }

  show(v: boolean): void { this.root.classList.toggle('hidden', !v); }

  refresh(): void {
    if (!this.root) return;
    const s = game.state.stats;
    const vals: Record<string, string> = {
      vigor: `${s.vigor}<small>/${s.vigorMax}</small>`,
      tinta: `${s.tinta}<small>/${s.tintaMax}</small>`,
      nanquim: game.state.techniques && game.state.flags.pena ? `${'●'.repeat(game.state.nanquim)}<small>${'○'.repeat(Math.max(0, game.state.nanquimMax - game.state.nanquim))}</small>` : '—',
      marcos: `${s.marcos}<small>/${LEVEL_MARCOS}</small>`,
      folhas: `${s.folhas}`,
    };
    for (const k of Object.keys(vals)) {
      if (this.last[k] === vals[k]) continue;
      const cell = this.cells[k];
      cell.innerHTML = vals[k];
      if (this.last[k] !== undefined) { cell.parentElement!.classList.remove('bump'); void cell.offsetWidth; cell.parentElement!.classList.add('bump'); }
      this.last[k] = vals[k];
    }
    for(const [key,n] of Object.entries({vigor:s.vigor/s.vigorMax,tinta:s.tinta/s.tintaMax,marcos:s.marcos/LEVEL_MARCOS})){
      const tag=this.cells[key].parentElement!;
      tag.classList.add('meter');
      tag.style.setProperty('--filled',Math.min(100,100*n)+'%');
    }
    this.cells.vigor.parentElement!.classList.toggle('low', s.vigor <= Math.max(2, s.vigorMax / 4));
  }

  setRoom(name: string): void {
    this.room.textContent = name;
    this.room.classList.remove('on');
    void this.room.offsetWidth;
    this.room.classList.add('on');
  }
}

export const hud = new Hud();
