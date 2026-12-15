/** HTML/CSS interface layer: input-driven layers, menus, speech balloons, cards, toasts. No canvas. */
import { localFile } from '../core/files';
import { input } from '../core/input';
import { audio, sfx } from '../core/audio';
import { game } from '../core/state';
import { icon } from './icons';
import { tr } from '../core/i18n';
import { part, hasAsset } from '../render/paper';
import { RIGS } from '../data/rigs';
import { TUTORIALS } from '../data/tutorials';

export const $ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document): T => root.querySelector(sel) as T;

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
}

const esc = (s: string): string => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

/** *destaque* · ~tremido~ · ^recortado^ → spans. {a} etc → button labels. */
export function markup(text: string): string {
  return esc(btnLabels(tr(text)))
    .replace(/\*([^*]+)\*/g, '<b class="mk-stamp">$1</b>')
    .replace(/~([^~]+)~/g, '<span class="mk-shake">$1</span>')
    .replace(/\^([^^]+)\^/g, '<span class="mk-cut">$1</span>')
    .replace(/\[\[ic:([a-z_]+)\]\]/g, (_, n: string) => icon(n)); // safe icon token: [[ic:folhas]]
}

export function btnLabels(text: string): string {
  return text
    .replace(/\{dirs\}/g, input.lastDevice === 'keyboard' ? 'WASD / setas' : input.lastDevice === 'gamepad' ? 'o direcional' : 'o direcional na tela')
    .replace(/\{(a|b|x|y|start|run)\}/g, (_, b) => `[${input.label(b)}]`);
}

// ------------------------------------------------------------------- layers

export interface Layer { update(dt: number): void; blocking: boolean; el?: HTMLElement }

class UIStack {
  root!: HTMLElement;
  private layers: Layer[] = [];
  init(root: HTMLElement): void { this.root = root; }
  push(l: Layer): void { this.layers.push(l); if (l.el) this.root.appendChild(l.el); }
  pop(l: Layer): void { this.layers = this.layers.filter((x) => x !== l); l.el?.remove(); }
  top(): Layer | undefined { return this.layers[this.layers.length - 1]; }
  get blocking(): boolean { return this.layers.some((l) => l.blocking); }
  update(dt: number): void {
    // only the topmost blocking layer (and every non-blocking one) gets ticked
    const top = [...this.layers].reverse().find((l) => l.blocking);
    for (const l of [...this.layers]) if (!l.blocking || l === top) l.update(dt);
  }
}
export const ui = new UIStack();

// ------------------------------------------------------------------- menus

export interface MenuItem<T> { label: string; value: T; icon?: string; desc?: string; disabled?: boolean; right?: string; rightIcon?: string /** icon after `right` (icon HTML inside `right` would be escaped as text) */; note?: string; html?: string /** trusted markup (galleries) shown above the description */; foot?: string /** a second line under the description (own markup and translation) */ }

export interface MenuOpts {
  title?: string; cls?: string; cancel?: boolean; horizontal?: boolean; start?: number;
  onFocus?: (i: number) => void; anchor?: { x: number; y: number }; descBox?: boolean;
}

/** A paper list menu navigable by keys/pad/touch. Resolves with the chosen value or null on cancel. */
export function menu<T>(items: MenuItem<T>[], o: MenuOpts = {}): Promise<T | null> {
  return new Promise((resolve) => {
    const box = el('div', `menu ${o.cls ?? ''} ${o.horizontal ? 'menu-h' : ''}`);
    if (o.title) box.appendChild(el('div', 'menu-title', markup(o.title)));
    const list = el('div', 'menu-list');
    box.appendChild(list);
    const desc = o.descBox !== false && items.some((i) => i.desc || i.html) ? el('div', 'menu-desc') : null;
    if (desc) box.appendChild(desc);
    let idx = Math.min(o.start ?? 0, items.length - 1);
    const rows = items.map((it, i) => {
      const r = el('button', `menu-item ${it.disabled ? 'off' : ''}`, `${it.icon ? icon(it.icon) : ''}<span class="mi-label">${markup(it.label)}</span>${it.right || it.rightIcon ? `<span class="mi-right">${it.right ? markup(it.right) : ''}${it.rightIcon ? ` ${icon(it.rightIcon)}` : ''}</span>` : ''}${it.note ? `<span class="mi-note">${markup(it.note)}</span>` : ''}`);
      r.type = 'button';
      r.addEventListener('pointerenter', () => { idx = i; render(); });
      r.addEventListener('click', (e) => { e.preventDefault(); idx = i; choose(); });
      list.appendChild(r);
      return r;
    });
    if (o.cancel !== false) {
      // a tap target for "back": on phones the touch B button can sit under the menu
      const x = el('button', 'menu-x', '✕');
      x.type = 'button'; x.setAttribute('aria-label', 'Voltar');
      x.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); sfx('ui_back'); done(null); });
      box.appendChild(x);
    }
    if (o.anchor) { box.style.left = `${o.anchor.x}px`; box.style.top = `${o.anchor.y}px`; box.classList.add('anchored'); }
    const render = (): void => {
      rows.forEach((r, i) => r.classList.toggle('on', i === idx));
      rows[idx]?.scrollIntoView({ block: 'nearest' });
      if (desc) desc.innerHTML = (items[idx]?.html ?? '') + markup(items[idx]?.desc ?? '') + (items[idx]?.foot ? `<br><i>${markup(items[idx]!.foot!)}</i>` : '');
      o.onFocus?.(idx);
    };
    const done = (v: T | null): void => { ui.pop(layer); resolve(v); };
    const choose = (): void => {
      const it = items[idx];
      if (!it) return;
      if (it.disabled) { sfx('erro'); return; }
      sfx('ui_ok');
      done(it.value);
    };
    const prevKey = o.horizontal ? 'left' : 'up', nextKey = o.horizontal ? 'right' : 'down';
    const layer: Layer = {
      blocking: true, el: box,
      update: () => {
        if (input.pressed(prevKey)) { idx = (idx - 1 + items.length) % items.length; sfx('ui_move'); render(); }
        else if (input.pressed(nextKey)) { idx = (idx + 1) % items.length; sfx('ui_move'); render(); }
        else if (input.pressed('a')) choose();
        else if ((input.pressed('b') || input.pressed('start')) && o.cancel !== false) { sfx('ui_back'); done(null); }
      },
    };
    ui.push(layer);
    input.consume();
    render();
  });
}

// ------------------------------------------------------------------- portraits

/** Speaker portrait assembled from the puppet's own head + face part images. */
export function portrait(rigId: string, expr = 'neutral'): HTMLElement {
  const rig = RIGS[rigId];
  const wrapEl = el('div', 'portrait');
  if (!rig) return wrapEl;
  const names = rig.parts.map((p) => p.name).filter((n) => n === 'head' || n === 'star' || n === 'disc' || n === 'glasses' || n === `face_${expr}`);
  if (!names.some((n) => n.startsWith('face_'))) names.push('face_neutral');
  const pieces = names.filter((n) => hasAsset(rig.asset, n)).map((n) => ({ n, p: part(rig.asset, n) }));
  if (!pieces.length) return wrapEl;
  const x0 = Math.min(...pieces.map((q) => q.p.x)), y0 = Math.min(...pieces.map((q) => q.p.y));
  const x1 = Math.max(...pieces.map((q) => q.p.x + q.p.w)), y1 = Math.max(...pieces.map((q) => q.p.y + q.p.h));
  const k = 92 / Math.max(x1 - x0, y1 - y0);
  const inner = el('div', 'portrait-inner');
  inner.style.width = `${(x1 - x0) * k}px`; inner.style.height = `${(y1 - y0) * k}px`;
  for (const { p } of pieces) {
    const img = el('img');
    img.src = localFile(`./gen/${p.file}`); img.alt = '';
    Object.assign(img.style, { left: `${(p.x - x0) * k}px`, top: `${(p.y - y0) * k}px`, width: `${p.w * k}px`, height: `${p.h * k}px` });
    inner.appendChild(img);
  }
  wrapEl.appendChild(inner);
  return wrapEl;
}

export const NAMES: Record<string, string> = {
  tomo: 'Tomo', rosinha: 'Rosinha', gaspar: 'Seu Gaspar', capivara: 'Duquesa Capivara', biscoita: 'Dona Biscoita', jabuti: 'Mago Jabuti', tecla: 'Tecla', pipoca: 'Pipoca', brochura: 'Dona Brochura',
  traca_rainha: 'Traça-Rainha', rainha: 'Traça-Rainha', rainha_mini: 'Traça-Rainha', traca: 'Traça', narrador: '',
  ev_tecla: 'Tecla', ev_brochura: 'Dona Brochura', ev_gaspar: 'Seu Gaspar',
  ferrolho: 'Ferrolho', faisca: 'Dona Faísca', castanho: 'Seu Castanho', lume: 'Lume', mariposa: 'Mariposa-Lampião', guilhotina: 'Mestre Guilhotina', guardiao: 'Guardião de Casca', guardiao_livre: 'Guardião de Casca', fennec: 'Fennec', clepsidra: 'Dona Clepsidra', dromo: 'Seu Dromo', tique: 'Tique', cuco: 'Cuco Desregulado', colosso: 'Colosso de Areia', colosso_livre: 'Colosso de Areia', amp1: 'Ampulheta', andorinha: 'Pipa', rabiola: 'Dona Rabiola', fole: 'Prefeito Fole', bri: 'Bri', gaivota: 'Gaivota-Tesoura', maestro: 'Maestro dos Ventos', maestro_livre: 'Maestro dos Ventos', guilhotina_fim: 'Mestre Guilhotina',
  veu: 'Véu', cortina: 'Dona Cortina', ponto: 'Seu Ponto', lantejoula: 'Lantejoula', eco: 'Eco', eco_fim: 'Eco', holo_a: 'Holofote Vivo',
  contrarregra: 'Contrarregra', contrarregra_fim: 'Seu Bento', mascara: 'Máscara Dupla', mascara_livre: 'Máscara Dupla',
  pinca: 'Pinça', coral: 'Capitã Coral', saveiro: 'Seu Saveiro', faroleiro: 'Vovó Luzia', mata_borrao: 'Capitão Mata-Borrão', capitao: 'Capitão Mata-Borrão', capitao_fim: 'Capitão Mata-Borrão',
  polvo: 'Polvo Carimbador', polvo_fim: 'Seu Octávio', leviata: 'Leviatã de Nanquim', peixinho: 'Peixinho de Nanquim',
  turfa: 'Turfa', prata: 'Dona Prata', apito: 'Seu Apito', bitoca: 'Bitoca', fiscal: 'Fiscal de Papelão', fiscal_fim: 'Fiscal de Papelão', lanterna_a: 'Lanterna de Sinal',
  cofre: 'Cofre-Mímico', locomotiva: 'Locomotiva Viva', locomotiva_livre: 'Locomotiva Viva',
  prisma: 'Prisma', iglu: 'Vovô Iglu', gelinha: 'Gelinha', quartzo: 'Dona Quartzo', ieti: 'Iéti', ieti_fim: 'Iéti', espelho: 'Espelho Falante',
  regente: 'Regente Prismático', regente_livre: 'Regente Prismático', prisma_falso: 'Caco',
  odila: 'Mestra Odila', f_odila: 'Mestra Odila', folio: 'Fólio', colofon: 'Cólofon', odila_castelo: 'Mestra Odila', tesourao: 'Tesourão de Refile', carimbo_mor: 'Carimbo-Mor', encadernador: 'O Encadernador', encadernador_fim: 'O Encadernador',
};

// ------------------------------------------------------------------- speech

export type Anchor = () => { x: number; y: number } | null;

/** Typewritten speech balloon. Resolves when the player advances. */
export function say(who: string, rigId: string | null, text: string, expr: string, anchor: Anchor, onTalk?: (on: boolean) => void): Promise<void> {
  return new Promise((resolve) => {
    const narr = who === 'narrador';
    const box = el('div', `balloon ${narr ? 'narr' : ''} ${text.includes('^') ? 'threat' : ''} ${text.includes('~') ? 'shaky' : ''}`);
    if (!narr && rigId) box.appendChild(portrait(rigId, expr));
    const body = el('div', 'balloon-body');
    const name = tr(NAMES[who] ?? who);
    if (name) body.appendChild(el('div', 'balloon-name', name));
    const txt = el('div', 'balloon-text', markup(text));
    body.appendChild(txt);
    const next = el('div', 'balloon-next', '▼');
    body.appendChild(next);
    box.appendChild(body);
    const tail = el('div', 'balloon-tail');
    box.appendChild(tail);
    // typewriter over text nodes
    const chars: HTMLElement[] = [];
    const walk = (n: Node): void => {
      for (const c of [...n.childNodes]) {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          for (const ch of c.textContent ?? '') { const s = el('span', 'ch'); s.textContent = ch; frag.appendChild(s); chars.push(s); }
          c.replaceWith(frag);
        } else walk(c);
      }
    };
    walk(txt);
    let shown = 0, acc = 0, typing = true;
    const cps = 48 * game.options.textSpeed;
    const voiceId = rigId ? RIGS[rigId]?.voice : null;
    onTalk?.(true);
    const place = (): void => {
      const a = anchor();
      const vw = ui.root.clientWidth, vh = ui.root.clientHeight;
      const bw = box.offsetWidth, bh = box.offsetHeight;
      if (!a || narr) { box.style.left = `${(vw - bw) / 2}px`; box.style.top = `${vh - bh - 28}px`; tail.style.display = 'none'; return; }
      let x = a.x - bw / 2, y = a.y - bh - 26;
      x = Math.max(12, Math.min(vw - bw - 12, x));
      let below = false;
      if (y < 60) { y = a.y + 30; below = true; }
      y = Math.min(vh - bh - 12, y);
      box.style.left = `${x}px`; box.style.top = `${y}px`;
      tail.style.display = '';
      tail.classList.toggle('up', below);
      tail.style.left = `${Math.max(24, Math.min(bw - 24, a.x - x))}px`;
    };
    const finish = (): void => { typing = false; chars.forEach((c) => c.classList.add('on')); onTalk?.(false); box.classList.add('done'); };
    const layer: Layer = {
      blocking: true, el: box,
      update: (dt) => {
        place();
        if (typing) {
          acc += dt * cps;
          while (acc >= 1 && shown < chars.length) {
            acc -= 1;
            const c = chars[shown++];
            c.classList.add('on');
            if (voiceId && shown % 3 === 1 && /\S/.test(c.textContent ?? '')) audio.voice(voiceId);
            if (/[.!?…]/.test(c.textContent ?? '')) acc -= 6;
          }
          if (shown >= chars.length) finish();
          if (input.pressed('a') || input.pressed('x')) finish();
        } else if (input.pressed('a') || input.pressed('x') || input.pressed('b')) {
          sfx('ui_page');
          ui.pop(layer);
          resolve();
        }
      },
    };
    box.addEventListener('click', () => { if (typing) finish(); else { sfx('ui_page'); ui.pop(layer); resolve(); } });
    ui.push(layer);
    input.consume();
    place();
  });
}

// ------------------------------------------------------------------- cards, tutorials, toasts

export function card(title: string, sub?: string): Promise<void> {
  return new Promise((resolve) => {
    const box = el('div', 'card-screen', `<div class="card-paper"><div class="card-title">${markup(title)}</div>${sub ? `<div class="card-sub">${markup(sub)}</div>` : ''}<div class="card-hint">${btnLabels('{a}')}</div></div>`);
    let t = 0;
    const layer: Layer = {
      blocking: true, el: box,
      update: (dt) => { t += dt; if (t > 0.6 && (input.pressed('a') || input.pressed('x'))) { sfx('ui_page'); box.classList.add('out'); ui.pop(layer); resolve(); } },
    };
    box.addEventListener('click', () => { if (t > 0.6) { ui.pop(layer); resolve(); } });
    sfx('ui_page');
    ui.push(layer);
    input.consume();
  });
}

export function tutorial(id: string): Promise<void> {
  const t = TUTORIALS[id];
  if (!t) return Promise.resolve();
  return new Promise((resolve) => {
    const box = el('div', 'tutorial', `<div class="tut-paper"><div class="tut-pin"></div><div class="tut-title">${markup(t.title)}</div>${t.lines.map((l) => `<p>${markup(l)}</p>`).join('')}<div class="tut-ok">${btnLabels('{a}')} ${tr('entendi')}</div></div>`);
    let t0 = 0;
    const close = (): void => { ui.pop(layer); resolve(); };
    const layer: Layer = { blocking: true, el: box, update: (dt) => { t0 += dt; if (t0 > 0.4 && input.pressed('a')) { sfx('ui_ok'); close(); } } };
    box.addEventListener('click', () => { if (t0 > 0.4) close(); });
    sfx('ui_page');
    ui.push(layer);
    input.consume();
  });
}

let toastBox: HTMLElement | null = null;
export function toast(text: string, ic?: string): void {
  if (!toastBox) { toastBox = el('div', 'toasts'); ui.root.appendChild(toastBox); }
  const t = el('div', 'toast', `${ic ? icon(ic) : ''}<span>${markup(text)}</span>`);
  toastBox.appendChild(t);
  setTimeout(() => t.classList.add('out'), 2600);
  setTimeout(() => t.remove(), 3100);
}

/** Black fade (for scene cuts inside scripts). */
let fadeEl: HTMLElement | null = null;
export function fade(out: boolean, time = 0.5): Promise<void> {
  if (!fadeEl) { fadeEl = el('div', 'fade'); ui.root.appendChild(fadeEl); }
  fadeEl.style.transitionDuration = `${time}s`;
  fadeEl.classList.toggle('on', out);
  return new Promise((r) => setTimeout(r, time * 1000 + 30));
}

/** Yes/No prompt. */
export async function confirm(q: string, yes = 'Sim', no = 'Não'): Promise<boolean> {
  return (await menu([{ label: yes, value: true }, { label: no, value: false }], { title: q, cls: 'menu-confirm' })) === true;
}
