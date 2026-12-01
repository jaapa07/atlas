/**
 * Opening: the Vila do Compasso folds itself up out of the page (castle, trees, houses, monument), a train runs
 * past, Tomo races in with Rosinha, and the camera pulls back over the cartographer's desk into the title.
 * Any key or tap skips it.
 */
import * as THREE from 'three';
import { View } from './view';
import { Puppet } from './puppet';
import { paperSprite, paperGround, paperBackdrop, part } from './paper';
import { ROOMS, type PropDef } from '../data/rooms';
import { DRESSING } from '../data/dressing';
import { tw, type EaseName } from '../core/tween';
import { audio, sfx } from '../core/audio';
import { ui, el, markup } from '../ui/ui';

const G = 'opening';

export class Opening {
  readonly scene = new THREE.Scene();
  private puppets: Puppet[] = [];
  private skipped = false;
  private cap: HTMLElement;
  private trem: THREE.Object3D | null = null;
  private tremX = -30;

  constructor(private view: View) {
    this.cap = el('div', 'opening-cap');
  }

  update(dt: number): void {
    for (const p of this.puppets) p.update(dt);
    if (this.trem && this.tremX < 34) { this.tremX += dt * 7; this.trem.position.x = this.tremX; this.trem.position.y = Math.abs(Math.sin(this.tremX * 2)) * 0.03; }
  }

  private wait(s: number): Promise<void> { return this.skipped ? Promise.resolve() : tw.wait(s, G); }
  private run(d: number, f: (k: number) => void, e: EaseName = 'inOutCubic'): Promise<void> { return tw.run(this.skipped ? 0 : d, f, e, G); }

  private build(): void {
    const s = this.scene;
    const room = ROOMS.praca;
    s.background = new THREE.Color('#cfe0e8');
    s.fog = new THREE.Fog('#e8e0c8', 30, 70);
    View.light(s, { warm: '#ffe6bb', ambient: 1.1, key: 2.2 });
    const desk = paperBackdrop('batalha/mesa', 80);
    desk.rotation.x = -Math.PI / 2;
    desk.position.set(0, -0.6, 4);
    desk.material = new THREE.MeshStandardMaterial({ map: part('batalha/mesa').tex, roughness: 0.85 });
    desk.receiveShadow = true;
    s.add(desk);
    s.add(paperGround(room.ground));
    const bd = paperBackdrop(room.backdrop.id, room.backdrop.w);
    bd.position.set(0, room.backdrop.y + (bd.userData.height as number) / 2, room.backdrop.z);
    s.add(bd);
  }

  private prop(p: PropDef): THREE.Group {
    const g = new THREE.Group();
    (p.parts ?? ['main']).forEach((n, i) => {
      if (p.partIf?.[n]) return; // conditional pages stay folded
      const spr = paperSprite(p.sprite, n, { back: true });
      spr.position.z = i * 0.006;
      g.add(spr);
    });
    const sc = p.s ?? 1;
    g.scale.set(p.flip ? -sc : sc, sc, sc);
    g.position.set(p.x, p.y ?? 0, p.z);
    g.rotation.x = -Math.PI / 2;
    g.visible = false;
    this.scene.add(g);
    return g;
  }

  private pop(g: THREE.Object3D): Promise<void> {
    g.visible = true;
    return this.run(0.5, (k) => { g.rotation.x = -(Math.PI / 2) * (1 - k); }, 'outBack');
  }

  private async caption(text: string, hold: number): Promise<void> {
    if (this.skipped) return;
    this.cap.innerHTML = markup(text);
    this.cap.classList.add('on');
    await this.wait(hold);
    this.cap.classList.remove('on');
    await this.wait(0.45);
  }

  /** Plays the opening; `next` sets up the following scene under the closing page turn. */
  async play(next: () => void): Promise<void> {
    this.build();
    const cam = this.view.camera;
    const view = this.view;
    view.scene = this.scene;
    ui.root.appendChild(this.cap);
    const skipEl = el('button', 'opening-skip', `${markup('Pular')} <span aria-hidden="true">▸▸</span>`);
    document.body.classList.add('in-opening');
    ui.root.appendChild(skipEl);
    const skip = (): void => { if (this.skipped) return; this.skipped = true; tw.finish(G); };
    window.addEventListener('keydown', skip);
    window.addEventListener('pointerdown', skip);
    audio.play('titulo');

    // the camera starts low between the pages and rises with the pop-ups
    const from = { p: new THREE.Vector3(-9, 1.6, 7), l: new THREE.Vector3(-3, 1.6, -3) };
    const mid = { p: new THREE.Vector3(0, 7.4, 13.4), l: new THREE.Vector3(0, 0.9, -1.6) };
    const end = { p: new THREE.Vector3(0, 16, 21), l: new THREE.Vector3(0, 0, -2) };
    const setCam = (a: typeof from, b: typeof from, k: number): void => { cam.position.lerpVectors(a.p, b.p, k); cam.lookAt(new THREE.Vector3().lerpVectors(a.l, b.l, k)); };
    setCam(from, from, 0);

    const props = [...ROOMS.praca.props, ...(DRESSING.praca?.props ?? [])].sort((a, b) => a.z - b.z || a.x - b.x);
    const nodes = props.map((p) => this.prop(p));
    const trem = this.prop({ sprite: 'scenery/ferrovia/trem', x: -30, z: -6.6, s: 0.55 });

    const camMove = this.run(9.5, (k) => setCam(from, mid, k));
    const capLines = (async () => {
      await this.caption('Na Vila do Compasso, o mundo inteiro cabe num *livro*.', 2.6);
      await this.caption('Cada página é um lugar. Cada lugar, uma *dobra de papel*.', 2.6);
      await this.caption('Até o dia em que as páginas começaram a *rasgar*…', 2.4);
    })();
    for (const n of nodes) { if (this.skipped) { n.visible = true; n.rotation.x = 0; continue; } void this.pop(n); sfx('popup', { vol: 0.35 }); await this.wait(0.32); }
    trem.visible = true; trem.rotation.x = 0; this.trem = trem; sfx('apito_trem', { vol: 0.5 });

    // Tomo runs in, Rosinha flutters after him
    const tomo = new Puppet('tomo');
    const ros = new Puppet('rosinha');
    ros.root.scale.setScalar(0.72);
    this.puppets.push(tomo, ros);
    this.scene.add(tomo.root, ros.root);
    tomo.root.position.set(-14, 0, 2.2); ros.root.position.set(-15.5, 1.8, 2);
    tomo.play('run');
    await this.run(2.6, (k) => { tomo.root.position.x = -14 + 14 * k; ros.root.position.x = -15.5 + 14.4 * k; ros.root.position.y = 1.8 + Math.sin(k * 14) * 0.15; }, 'outQuad');
    tomo.play('land', { restart: true }); tomo.squash(0.2);
    await this.wait(0.3);
    tomo.play('victory', { restart: true }); ros.play('victory', { restart: true }); sfx('restaura', { vol: 0.5 });
    await camMove;
    await capLines;
    await this.run(2.4, (k) => setCam(mid, end, k));
    await this.wait(0.4);

    window.removeEventListener('keydown', skip);
    window.removeEventListener('pointerdown', skip);
    this.cap.remove(); skipEl.remove();
    document.body.classList.remove('in-opening');
    await view.pageTurn(() => {
      for (const p of this.puppets) p.dispose();
      this.puppets = []; this.trem = null;
      next();
    }, this.skipped ? 0.4 : 0.85);
  }
}
