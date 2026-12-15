/** Atlas das Dobras — boot, title, main loop and mode orchestration (exploration ↔ battle). */
import { localFile } from './core/files';
import { rigPortrait } from './ui/gallery';
import '@fontsource/kalam/400.css';
import '@fontsource/kalam/700.css';
import '@fontsource/nunito/400.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import './style.css';
import grainUrl from '../assets/art/paper/grain_css.svg?url';
import * as THREE from 'three';
import { View } from './render/view';
import { loadManifest, paperBackdrop, part, paperSprite } from './render/paper';
import { World, type BattleReq, type BattleResult } from './world/world';
import { Battle } from './battle/battle';
import { input } from './core/input';
import { audio, sfx } from './core/audio';
import { tw, wait } from './core/tween';
import { game, newGame, readSlot, SLOTS, lastSlot } from './core/state';
import { ui, el, menu, card, confirm, fade, markup } from './ui/ui';
import { hud } from './ui/hud';
import { pauseMenu, optionsMenu, saveSlots, slotLabel, applyOptions, initTouch, display } from './ui/menus';
import { ROOMS } from './data/rooms';
import { CREDITS } from './data/credits';
import { galleryMenu } from './ui/gallery';
import { Opening } from './render/opening';
import { setLang, getLang, defaultLang, watchDom } from './core/i18n';
import { saveOptions } from './core/state';

type Mode = 'loading' | 'opening' | 'title' | 'world' | 'battle';
const NO_INTRO = new URLSearchParams(location.search).has('nointro');
const TIME_SCALE = Math.max(1, Math.min(6, Number(new URLSearchParams(location.search).get('ts')) || 1));

class Game {
  view: View;
  world!: World;
  battle!: Battle;
  mode: Mode = 'loading';
  /** Exposed for automated playtests (read-only use). */
  readonly game = game;
  private titleScene = new THREE.Scene();
  private opening: Opening | null = null;
  private titleCover: THREE.Group | null = null;
  private logo: HTMLElement;
  private last = performance.now();
  private fpsAcc = 0; private fpsN = 0; fps = 0;

  constructor() {
    document.documentElement.style.setProperty('--grain', `url(${localFile(grainUrl)})`);
    const canvas = document.getElementById('scene') as HTMLCanvasElement;
    this.view = new View(canvas);
    display.setQuality = (q) => this.view.setQuality(q);
    ui.init(document.getElementById('ui')!);
    input.attach();
    applyOptions();
    setLang(game.options.lang ?? defaultLang());
    watchDom(document.getElementById('ui')!);
    this.logo = el('div', 'logo', this.logoHtml());
    window.addEventListener('pointerdown', () => audio.unlock(), { once: false });
    window.addEventListener('keydown', () => audio.unlock());
    requestAnimationFrame((t) => this.frame(t));
  }

  private logoHtml(): string {
    const word = (w: string, cls: string): string => `<span class="lw ${cls}">${[...w].map((c, i) => `<span class="lc" style="--r:${((i * 37) % 9) - 4}deg;--d:${i * 0.04}s">${c}</span>`).join('')}</span>`;
    return getLang() === 'en' ? `${word('Atlas', 'big')}${word('of', 'small')}${word('Folds', 'big alt')}` : `${word('Atlas', 'big')}${word('das', 'small')}${word('Dobras', 'big alt')}`;
  }

  async boot(): Promise<void> {
    const bar = el('div', 'loading', '<div class="ld-title">Abrindo o Atlas…</div><div class="ld-bar"><div class="ld-fill"></div></div>');
    ui.root.appendChild(bar);
    const fill = bar.querySelector('.ld-fill') as HTMLElement;
    await loadManifest((k) => { fill.style.width = `${Math.round(k * 100)}%`; });
    bar.remove();
    hud.init();
    hud.show(false);
    initTouch(ui.root);
    this.world = new World(this.view);
    this.battle = new Battle(this.view);
    this.world.onBattle = (req) => this.toBattle(req);
    this.world.saveMenu = async () => { await saveSlots(); };
    this.world.onChapterEnd = (n) => this.chapterEnd(n);
    this.world.onGameOver = () => this.gameOver();
    (window as unknown as { atlas: Game }).atlas = this;
    // installable app (PC and phone): offline shell + cache-as-you-play
    if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
      // a new version took over: reload once so the phone runs the fresh build (not on the very first install)
      const had = !!navigator.serviceWorker.controller;
      let reloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloaded && this.mode !== 'world' && this.mode !== 'battle') { reloaded = true; location.reload(); } });
      void navigator.serviceWorker.register('./sw.js').then((r) => r.update()).catch(() => undefined);
    }
    // first visit: ask the language (automated test browsers keep the device default)
    if (!game.options.lang && !navigator.webdriver) await this.pickLanguage();
    if (NO_INTRO) { await this.title(); return; }
    this.mode = 'opening';
    this.opening = new Opening(this.view);
    let titled: Promise<void> = Promise.resolve();
    await this.opening.play(() => { titled = this.title(); });
    this.opening = null;
    await titled;
  }

  /** Two big buttons, before anything else: Português / English. */
  private pickLanguage(): Promise<void> {
    return new Promise((resolve) => {
      const box = document.createElement('div');
      box.className = 'lang-pick';
      box.innerHTML = `<div class="lp-paper"><div class="lp-title">Escolha o idioma · Choose your language</div><div class="lp-row"><button data-l="pt">Português</button><button data-l="en">English</button></div></div>`;
      const btns = [...box.querySelectorAll('button')];
      let sel = getLang() === 'en' ? 1 : 0;
      const mark = (): void => btns.forEach((b, i) => b.classList.toggle('sel', i === sel));
      const done = (l: 'pt' | 'en'): void => {
        window.removeEventListener('keydown', key, true);
        game.options.lang = l; saveOptions(game.options); setLang(l);
        this.logo.innerHTML = this.logoHtml();
        box.remove(); resolve();
      };
      const key = (e: KeyboardEvent): void => {
        if (/Arrow(Left|Up)|KeyA|KeyW/.test(e.code)) sel = 0;
        else if (/Arrow(Right|Down)|KeyD|KeyS/.test(e.code)) sel = 1;
        else if (/Space|Enter|KeyJ/.test(e.code)) { done(sel ? 'en' : 'pt'); }
        else return;
        e.preventDefault(); e.stopPropagation(); mark();
      };
      btns.forEach((b) => b.addEventListener('click', () => done(b.dataset.l as 'pt' | 'en')));
      window.addEventListener('keydown', key, true);
      mark();
      document.body.appendChild(box);
    });
  }

  /** Small PT | EN switch in the corner of the title screen. */
  private langSwitch(): HTMLElement {
    const sw = document.createElement('div');
    sw.className = 'lang-switch';
    sw.innerHTML = `<button data-l="pt" class="${getLang() === 'pt' ? 'on' : ''}">PT</button><button data-l="en" class="${getLang() === 'en' ? 'on' : ''}">EN</button>`;
    sw.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      const l = b.dataset.l as 'pt' | 'en';
      if (l === getLang()) return;
      game.options.lang = l; saveOptions(game.options); location.reload();
    }));
    return sw;
  }

  // ------------------------------------------------------------------ title

  private buildTitle(): void {
    const s = this.titleScene;
    s.clear();
    s.background = new THREE.Color('#24180f');
    View.light(s, { warm: '#ffd59a', ambient: 0.8, key: 2.4, dark: true, size: 10 });
    const lamp = new THREE.PointLight('#ffbf6a', 40, 30, 1.5);
    lamp.position.set(-3, 6, 4);
    s.add(lamp);
    const desk = paperBackdrop('batalha/mesa', 36);
    desk.rotation.x = -Math.PI / 2;
    desk.material = new THREE.MeshStandardMaterial({ map: part('batalha/mesa').tex, roughness: 0.8 });
    desk.receiveShadow = true;
    s.add(desk);
    // the closed Atlas: cover lying on the desk, with a page edge stack under it
    const cov = part('batalha/livro', 'cover');
    const g = new THREE.Group();
    const geo = new THREE.BoxGeometry(7.6, 0.5, 9.4);
    const mats = [0, 1, 2, 3, 4, 5].map((i) => i === 2 ? new THREE.MeshStandardMaterial({ map: cov.tex, roughness: 0.7 }) : new THREE.MeshStandardMaterial({ color: i === 4 || i === 5 ? '#efe4c8' : '#e7dcc0', roughness: 1 }));
    // crop the right half of the cover texture onto the top face
    const tex = cov.tex.clone(); tex.needsUpdate = true; tex.repeat.set(0.5, 1); tex.offset.set(0.5, 0);
    mats[2] = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 });
    const book = new THREE.Mesh(geo, mats);
    book.position.y = 0.25;
    book.castShadow = true; book.receiveShadow = true;
    g.add(book);
    g.rotation.y = -0.12;
    g.position.set(0.6, 0, -0.4);
    s.add(g);
    this.titleCover = g;
    // Rosinha resting on the cover as a hint of what's inside
    const r = paperSprite('characters/rosinha', 'star');
    r.rotation.x = -Math.PI / 2;
    r.scale.setScalar(0.7);
    r.position.set(2.2, 0.53, 2.6);
    s.add(r);
  }

  async title(): Promise<void> {
    this.mode = 'title';
    this.buildTitle();
    this.view.scene = this.titleScene;
    this.view.camera.position.set(0, 11, 8.5);
    this.view.camera.lookAt(0, 0, 0.6);
    hud.show(false);
    audio.play('titulo');
    ui.root.appendChild(this.logo);
    this.logo.classList.remove('out');
    const sw = this.langSwitch();
    document.body.appendChild(sw);
    const cover=el('div','cover-art',rigPortrait('tomo',310,false,5));
    ui.root.appendChild(cover);
    try {
    for (;;) {
      const saves = SLOTS.map((n) => readSlot(n)).filter(Boolean);
      const choice = await menu([
        ...(saves.length ? [{ label: 'Continuar', value: 'continuar', icon: 'salvar' }] : []),
        { label: 'Novo jogo', value: 'novo', icon: 'pena' },
        ...(saves.some((x) => x!.flags.cap8_fim) ? [{ label: 'Novo Jogo+', value: 'ngplus', icon: 'selos', desc: 'Recomece no Difícil levando emblemas, conjuntos, Bestiário e conquistas.' }] : []),
        { label: 'Opções', value: 'opcoes', icon: 'opcoes' },
        { label: 'Galerias', value: 'galerias', icon: 'atlas' },
        { label: 'Créditos', value: 'creditos', icon: 'diario' },
        { label: getLang() === 'en' ? 'Language: English → Português' : 'Idioma: Português → English', value: 'idioma', icon: 'opcoes', desc: 'Português · English' },
      ], { cls: 'menu-title-screen', cancel: false });
      if (choice === 'novo') { if (await this.newGame()) return; }
      else if (choice === 'ngplus') { if (await this.newGamePlus()) return; }
      else if (choice === 'continuar') { if (await this.continueGame()) return; }
      else if (choice === 'opcoes') await optionsMenu(false);
      else if (choice === 'galerias') await galleryMenu(() => this.credits());
      else if (choice === 'creditos') await this.credits();
      else if (choice === 'idioma') { game.options.lang = getLang() === 'en' ? 'pt' : 'en'; saveOptions(game.options); location.reload(); return; }
    }
    } finally { cover.remove(); sw.remove(); }
  }

  private async credits(): Promise<void> {
    await new Promise<void>((res) => {
      const box = el('div', 'credits', `<div class="cr-paper"><h2>Atlas das Dobras</h2>${CREDITS.map((c) => `<h3>${c.title}</h3>${c.lines.map((l) => `<p>${markup(l)}</p>`).join('')}`).join('')}<p class="hint">[${input.label('b')}] voltar</p></div>`);
      const l = { blocking: true, el: box, update: () => { if (input.pressed('b') || input.pressed('a') || input.pressed('start')) { ui.pop(l); res(); } } };
      box.addEventListener('click', () => { ui.pop(l); res(); });
      ui.push(l);
      input.consume();
    });
  }

  /** Picks the notebook a new run goes into (asks before overwriting). */
  private async pickSlot(prefer?: number): Promise<number | null> {
    const free = SLOTS.find((n) => !readSlot(n));
    if (free && prefer === undefined) return free;
    const n = await menu(SLOTS.map((k) => ({ label: `Caderno ${k}`, value: k, icon: 'salvar', note: slotLabel(readSlot(k)) })), { title: 'Começar em qual caderno?', cls: 'menu-slots', start: (prefer ?? 1) - 1 });
    if (n === null) return null;
    if (readSlot(n) && !(await confirm('Apagar este caderno e começar de novo?'))) return null;
    return n;
  }

  private async newGame(): Promise<boolean> {
    const slot = await this.pickSlot();
    if (slot === null) return false;
    const mode = await menu([
      { label: 'Normal', value: 'normal' as const, icon: 'pena', desc: 'A aventura como foi pensada. A Rosinha explica tudo pelo caminho.' },
      { label: 'Difícil', value: 'dificil' as const, icon: 'carimbo', desc: 'Todo golpe inimigo causa +1, a menos que a defesa seja EXATO. Mais elites e menos dicas.' },
    ], { title: 'Dificuldade' });
    if (!mode) return false;
    game.state = newGame();
    game.state.mode = mode;
    game.slot = slot;
    await this.openAtlas('cais', [game.state.spawn.x, game.state.spawn.z], 1);
    return true;
  }

  /** Novo Jogo+: a finished save starts over on Difícil, keeping what was collected (not the story or the level). */
  private async newGamePlus(): Promise<boolean> {
    const done = SLOTS.filter((k) => readSlot(k)?.flags.cap8_fim);
    const from = done.length === 1 ? done[0] : await menu(done.map((k) => ({ label: `Caderno ${k}`, value: k, icon: 'salvar', note: slotLabel(readSlot(k)) })), { title: 'Levar qual caderno?', cls: 'menu-slots' });
    if (from === null || from === undefined) return false;
    const old = readSlot(from)!;
    const slot = await this.pickSlot(from);
    if (slot === null) return false;
    const s = newGame();
    s.mode = 'dificil';
    s.ngplus = (old.ngplus ?? 0) + 1;
    s.badges = [...old.badges];
    s.loadouts = old.loadouts.map((l) => [...l]);
    s.bestiary = [...old.bestiary];
    for (const [k, v] of Object.entries(old.flags)) if (/^(conq_|cnt_|arena_|dica_)/.test(k)) s.flags[k] = v;
    game.state = s;
    game.slot = slot;
    await this.openAtlas('cais', [s.spawn.x, s.spawn.z], 1);
    return true;
  }

  private async continueGame(): Promise<boolean> {
    const n = await menu(SLOTS.map((k) => { const s = readSlot(k); return { label: `Caderno ${k}`, value: k, icon: 'salvar', note: slotLabel(s), disabled: !s }; }), { title: 'Continuar qual caderno?', cls: 'menu-slots', start: lastSlot() - 1 });
    if (n === null) return false;
    const s = readSlot(n);
    if (!s) return false;
    game.state = s; game.slot = n;
    await this.openAtlas(s.room, [s.spawn.x, s.spawn.z], 1);
    return true;
  }

  /** The title's closed book flips open into the world. */
  private async openAtlas(room: string, spawn: [number, number], face: number): Promise<void> {
    this.logo.classList.add('out');
    sfx('livro_abre');
    if (this.titleCover) {
      const c = this.view.camera;
      const from = c.position.clone();
      await tw.run(0.8, (k) => { c.position.lerpVectors(from, new THREE.Vector3(0.6, 4.2, 2.2), k); c.lookAt(0.6, 0, -0.2); }, 'inOutCubic', 'ui');
    }
    this.logo.remove();
    await this.view.pageTurn(() => {
      this.world.load(room, spawn, face);
      this.view.scene = this.world.scene;
      this.mode = 'world';
      hud.show(true);
      hud.refresh();
      audio.play(ROOMS[room].music);
    }, 1.1);
    this.world.active = true;
    this.world.busy = true;
    try { await this.world.onEnterRoom(); } finally { this.world.busy = false; }
  }

  // ------------------------------------------------------------------ battle bridge

  private async toBattle(req: BattleReq): Promise<BattleResult> {
    let run!: Promise<BattleResult>;
    sfx('encontro_pagina');
    await this.view.pageTurn(() => { this.mode = 'battle'; run = this.battle.run(req); }, 0.7);
    const res = await run;
    if (res === 'lose') return res;
    await this.view.pageTurn(() => {
      this.view.scene = this.world.scene;
      this.mode = 'world';
      this.world.snapCamera();
      audio.play(this.world.room.music);
    }, 0.7);
    return res;
  }

  private async gameOver(): Promise<void> {
    await card('O Atlas se fechou…', 'Tomo ficou amassado demais para continuar. Mas nenhum mapa termina numa dobra.');
    const has = !!readSlot(game.slot);
    const c = await menu([
      { label: has ? 'Tentar de novo do último Marcador' : 'Recomeçar o prólogo', value: 'retry', icon: 'salvar' },
      { label: 'Voltar ao título', value: 'title', icon: 'atlas' },
    ], { cls: 'menu-gameover', cancel: false });
    const s = has ? readSlot(game.slot)! : newGame();
    game.state = s;
    if (c === 'retry') {
      await this.view.pageTurn(() => {
        this.world.load(s.room, [s.spawn.x, s.spawn.z], 1);
        this.view.scene = this.world.scene;
        this.mode = 'world';
        hud.refresh();
        audio.play(ROOMS[s.room].music);
      });
      this.world.active = true;
      await this.world.onEnterRoom();
      throw new Error('script-abort');
    }
    this.world.active = false;
    await this.view.pageTurn(() => { void 0; });
    void this.title();
    throw new Error('script-abort');
  }

  private async chapterEnd(n: number): Promise<void> {
    if (n === 0) {
      game.state.chapter = 1;
      audio.play('fim_prologo');
      await card('Fim do Prólogo', 'A Página da Vila voltou ao Atlas. Próximo capítulo: *Bosque das Lanternas* — a estrada começa no Largo da Biblioteca.');
      await saveSlots();
    } else if (n === 1) {
      game.state.chapter = 2;
      audio.play('fim_prologo');
      await card('Fim do Capítulo 1', 'O Bosque das Lanternas voltou a brilhar. Selos do Atlas: *1/8*. Próximo: *Deserto dos Relógios* — o barco sai da ponta do píer, no Cais.');
      await saveSlots();
    } else if (n === 2) {
      game.state.chapter = 3;
      audio.play('fim_prologo');
      await card('Fim do Capítulo 2', 'O tempo voltou a andar no Deserto dos Relógios. Selos do Atlas: *2/8*. Próximo: *Cidade Suspensa* — toque a página dela no Atlas da Praça.');
      await saveSlots();
    } else if (n === 3) {
      game.state.chapter = 4;
      audio.play('fim_prologo');
      await card('Fim do Capítulo 3', 'A Cidade Suspensa voltou a ter brisa. Selos do Atlas: *3/8*. Próximo: *Teatro dos Ecos* — toque a página dele no Atlas da Praça.');
      await saveSlots();
    } else if (n === 4) {
      game.state.chapter = 5;
      audio.play('fim_prologo');
      await card('Fim do Capítulo 4', 'O Teatro dos Ecos devolveu todos os nomes. Selos do Atlas: *4/8*. Próximo: *Arquipélago de Tinta* — o barco do Cais já pode zarpar para o mar de nanquim.');
      await saveSlots();
    } else if (n === 5) {
      game.state.chapter = 6;
      audio.play('fim_prologo');
      await card('Fim do Capítulo 5', 'O mar do Arquipélago voltou a ser azul (com um pouco de nanquim nas ondas). Selos do Atlas: *5/8*. Próximo: *Ferrovia de Cristal* — a estação abre no fim da Rua das Oficinas.');
      await saveSlots();
    } else if (n === 6) {
      game.state.chapter = 7;
      audio.play('fim_prologo');
      await card('Fim do Capítulo 6', 'O trem noturno voltou a parar nas estações. Selos do Atlas: *6/8*. A Mestra Odila foi levada ao Arquivo do Mundo. Próximo: *Montanha dos Espelhos* — toque a página dela no Atlas da Praça.');
      await saveSlots();
    } else if (n === 7) {
      game.state.chapter = 8;
      audio.play('fim_prologo');
      await card('Fim do Capítulo 7', 'A Montanha dos Espelhos tem sombras de novo. Selos do Atlas: *7/8*. Último capítulo: *Arquivo do Mundo* — o Atlas da Praça vai abrir o caminho.');
      await saveSlots();
    } else if (n === 8) {
      game.state.chapter = 9;
      game.state.flags.jogo_completo = 1;
      audio.play('creditos');
      await card('Fim — Atlas das Dobras', 'O Atlas do Mundo está inteiro, costurado com linha dourada e cheio de rabiscos. Obrigado por jogar!');
      await this.credits();
      await card('Depois do fim', 'O mundo continua aberto: missões, emblemas, o Bestiário… e a *Torre das 50 Páginas*, no fim do píer do Cais.');
      audio.play(ROOMS[game.state.room]?.music ?? 'vila');
      await saveSlots();
    }
  }

  // ------------------------------------------------------------------ loop

  private step(dt: number, t: number): void {
    tw.update(dt);
    ui.update(dt);
    this.view.reduceShake = game.options.reduceShake;
    if (this.mode === 'world') {
      this.world.update(dt);
      if (input.pressed('start') && !ui.blocking && !this.world.busy && this.world.active) {
        this.world.busy = true;
        void pauseMenu(() => { this.world.active = false; this.mode = 'title'; void this.view.pageTurn(() => { void this.title(); }); }).then(() => { this.world.busy = false; });
      }
    } else if (this.mode === 'battle') this.battle.update(dt);
    else if (this.mode === 'opening') this.opening?.update(dt);
    else if (this.mode === 'title' && this.titleCover) {
      this.titleCover.position.y = Math.sin(t / 1400) * 0.02;
    }
  }

  private frame(t: number): void {
    const real = (t - this.last) / 1000;
    const dt = Math.min(0.05, real);
    this.last = t;
    this.fpsAcc += real; this.fpsN++;
    if (this.fpsAcc >= 1) { this.fps = this.fpsN / this.fpsAcc; this.fpsAcc = 0; this.fpsN = 0; }
    // ?ts=N runs N logic sub-steps per rendered frame (test tooling for slow software-GL machines);
    // input edges are only seen on the first sub-step so presses never repeat.
    const steps = TIME_SCALE;
    for (let i = 0; i < steps; i++) {
      if (i === 0) input.poll(); else input.consume();
      this.step(dt, t);
    }
    this.view.render(dt);
    requestAnimationFrame((tt) => this.frame(tt));
  }
}

const g = new Game();
void g.boot();
void wait; void fade;
