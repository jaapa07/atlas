/** Turn-based battle staged on the open Atlas: pop-up backdrop, marginalia audience, action commands. */
import * as THREE from 'three';
import { RIGS } from '../data/rigs';
import { unlockBeast } from '../core/gallery';
import { View } from '../render/view';
import { Puppet } from '../render/puppet';
import { Vfx } from '../render/vfx';
import { paperSprite, paperBackdrop, paperDecal, part, asset, hasAsset, PPU } from '../render/paper';
import { ENEMIES, type EnemyDef, type AttackDef } from '../data/enemies';
import { ITEMS } from '../data/items';
import { TECHNIQUES, ATLAS_TECHNIQUES, BASIC } from '../data/techniques';
import { input } from '../core/input';
import { audio, sfx } from '../core/audio';
import { game, flag, setFlag } from '../core/state';
import { tw, wait, clamp } from '../core/tween';
import { ui, el, say, menu, markup, btnLabels, type Layer, type MenuItem } from '../ui/ui';
import { icon } from '../ui/icons';
import { hud } from '../ui/hud';
import * as cmd from './commands';
import * as rules from './rules';
import { recordKills, huntCount } from '../core/hunts';
import type { BattleReq, BattleResult } from '../world/world';
import { ELITE_INFO, ELITE_REWARD, goldify, type EliteTrait } from '../core/elite';
import { partner, setPartnerHp, hasBadge, techCost, techVigor, tomoPower } from '../core/party';
import { game as G2 } from '../core/state';
import { count, checkAchievements } from '../core/achievements';
import { tr } from '../core/i18n';
import { PARTNERS } from '../data/partners';
import type { PartnerMove } from '../data/partners';

interface Foe {
  def: EnemyDef; p: Puppet; hp: number; maxHp: number;
  home: THREE.Vector3; y: number;
  grounded: number; flipped: number; armor: number; armorDown: number;
  tag: HTMLElement; alive: boolean; slot: number;
  charged: boolean; measured: boolean; open: number; cracked: boolean;
  blind: number; defDown: number; clocks: number; high: boolean;
  intent?: AttackDef;
  elite?: EliteTrait; // golden variant: extra rule, triple reward
  inked?: number;     // Manchado: turns left (Pena / ondas de nanquim)
  crumpled?: number;  // Amassado: turns left (Carimbo EXATO) // what it will do on its next turn (shown on its tag)
  face?: string;      // persistent expression (Máscara Dupla: 'riso' | 'pranto')
  phases?: number;    // Locomotiva Viva: carriages left (fewer with more clues)
}

type Action =
  | { kind: 'carimbo'; target: Foe }
  | { kind: 'pena'; target: Foe }
  | { kind: 'tecnica'; id: string; target: Foe | null }
  | { kind: 'atlas'; id: string }
  | { kind: 'item'; id: string; target: Foe | null }
  | { kind: 'defender' } | { kind: 'fugir' } | { kind: 'examinar'; target: Foe } | { kind: 'relogio' };

/** Enemy intent badge (next blow, damage, steals Tinta / tactic) is hidden by request. */
const SHOW_INTENT = false;
const TOMO_HOME = new THREE.Vector3(-3.7, 0, 0.9);
/** From the Cidade Suspensa on, regular foes are sturdier (+30% vigor), so fights stop ending in one or two blows. */
export function foeHp(def: { hp: number; tier?: number; boss?: boolean; miniboss?: boolean }): number {
  if (def.boss || def.miniboss || (def.tier ?? 1) < 4) return def.hp;
  return Math.ceil(def.hp * 1.3);
}

const SLOTS = [new THREE.Vector3(1.5, 0, 0.9), new THREE.Vector3(3.4, 0, 0.2), new THREE.Vector3(5.2, 0, 1.0)];
const BOSS_SLOTS = [new THREE.Vector3(3.2, 0, 0.3), new THREE.Vector3(0.9, 0, 1.2), new THREE.Vector3(5.6, 0, 1.2)];

export class Battle {
  readonly scene = new THREE.Scene();
  readonly vfx: Vfx;
  private root = new THREE.Group();
  private tomo!: Puppet;
  private ros!: Puppet;
  private halos=new Map<Puppet,THREE.Mesh<THREE.PlaneGeometry,THREE.MeshBasicMaterial>>();
  private foes: Foe[] = [];
  private doodles: { g: THREE.Group; shown: boolean; base: THREE.Vector3 }[] = [];
  meter = 0;
  private defending = false;
  private req!: BattleReq;
  private banner: HTMLElement;
  private meterEl: HTMLElement;
  private layer: HTMLElement;
  private tipsShown = new Set<string>();
  private turn = 0;
  private fled = false;
  private camGoal = { pos: new THREE.Vector3(0, 6.6, 11.6), look: new THREE.Vector3(0, 1.0, 0) };
  private coverR!: THREE.Group;
  private pagesR!: THREE.Group;
  private popups: THREE.Object3D[] = [];
  private furia = false;
  private examined = new Set<string>();
  private buddy: Puppet | null = null;
  private buddyTag: HTMLElement | null = null;
  private vic: 'tomo' | 'buddy' = 'tomo';
  private dazzled = 0;
  private tranca = false;
  private partnerBonus = 0;
  private techBonus = 0;
  private roots = 0;
  private touched = false; // Arena: Tomo took damage (breaks 'intocavel')
  private perfect = 0; // consecutive perfect defenses (counter grows, ranged gets reflected)

  constructor(private view: View) {
    this.vfx = new Vfx(this.scene, view.camera);
    this.layer = el('div', 'battle-ui');
    this.banner = el('div', 'battle-banner');
    this.meterEl = el('div', 'margin-meter', `<div class="mm-label">Margem</div><div class="mm-bar"><div class="mm-fill"></div></div>${icon('tecnica')}`);
    this.layer.append(this.banner, this.meterEl);
  }

  // ================================================================== stage

  private build(req: BattleReq): void {
    for(const m of this.halos.values()){m.geometry.dispose();m.material.dispose()}
    this.halos.clear();
    this.scene.clear();
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.scene.background = new THREE.Color('#2b1d13');
    this.scene.fog = null;
    View.light(this.scene, { warm: '#ffd9a0', ambient: 0.95, key: 2.3, dark: true, size: 12 });
    const lamp = new THREE.PointLight('#ffc070', 30, 30, 1.4);
    lamp.position.set(-4, 7, 5);
    this.scene.add(lamp);

    // desk
    const desk = paperBackdrop('batalha/mesa', 40);
    desk.rotation.x = -Math.PI / 2;
    desk.position.set(0, -0.06, 0);
    (desk.material as THREE.MeshBasicMaterial).dispose();
    desk.material = new THREE.MeshStandardMaterial({ map: part('batalha/mesa').tex, roughness: 0.8 });
    desk.receiveShadow = true;
    this.root.add(desk);

    // book: halves split by UV so the right half can swing open around the spine
    const W = 15, H = W * (1500 / 2400);
    const half = (name: 'cover' | 'pages', side: 0 | 1, y: number): THREE.Mesh => {
      const pt = part('batalha/livro', name);
      const a = asset('batalha/livro');
      const geo = new THREE.PlaneGeometry(W / 2, H);
      const uv = geo.attributes.uv as THREE.BufferAttribute;
      // map the half of the full svg width into the cropped part texture
      for (let i = 0; i < uv.count; i++) {
        const u = uv.getX(i), v = uv.getY(i);
        const xs = (side * 0.5 + u * 0.5) * a.w, ys = (1 - v) * a.h;
        uv.setXY(i, (xs - pt.x) / pt.w, 1 - (ys - pt.y) / pt.h);
      }
      geo.rotateX(-Math.PI / 2);
      geo.translate(side === 0 ? -W / 4 : W / 4, y, 0);
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: pt.tex, roughness: 0.9, side: THREE.DoubleSide, alphaTest: 0.3 }));
      m.receiveShadow = true;
      return m;
    };
    this.root.add(half('cover', 0, 0), half('pages', 0, 0.04));
    this.coverR = new THREE.Group(); this.coverR.add(half('cover', 1, 0)); this.root.add(this.coverR);
    this.pagesR = new THREE.Group(); this.pagesR.add(half('pages', 1, 0.04)); this.root.add(this.pagesR);
    this.coverR.rotation.z = Math.PI; this.pagesR.rotation.z = Math.PI;

    // pop-up scenery for the stage
    this.popups = [];
    const pop = (o: THREE.Object3D): void => { o.visible = false; this.popups.push(o); this.root.add(o); };
    const POPUP: Record<string, string> = { porao: 'porao', bosque: 'bosque', raiz: 'bosque', deserto: 'deserto', piramide: 'deserto', cidade: 'cidade', torre: 'cidade', teatro: 'teatro', coxias: 'teatro', espelhos: 'espelhos', salao: 'espelhos', arquivo: 'arquivo', estantes: 'arquivo', arquipelago: 'arquipelago', gruta: 'arquipelago', ferrovia: 'ferrovia', vagao: 'ferrovia' };
    const back = paperSprite(`batalha/popup_${POPUP[req.stage] ?? 'vila'}`, 'main');
    back.scale.setScalar(0.95);
    back.position.set(0, 0.05, -2.5);
    pop(back);
    const sides: Record<string, (readonly [string, number, number, number])[]> = {
      arquivo: [['scenery/arquivo/estante', -5.8, -1.8, 0.6], ['scenery/arquivo/pilha_livros', 5.6, -1.6, 0.7], ['scenery/arquivo/mesa_costura', 4.4, -0.8, 0.5]],
      estantes: [['scenery/arquivo/pilha_livros', -5.6, -1.4, 0.8], ['scenery/arquivo/estante', 5.6, -1.8, 0.55], ['scenery/arquivo/pilha_livros', 4.4, -2.0, 0.6]],
      espelhos: [['scenery/espelhos/pinheiro_gelo', -5.8, -1.8, 0.6], ['scenery/espelhos/casa_iglu', 5.6, -1.8, 0.5], ['scenery/espelhos/prisma_pedestal', 4.4, -0.8, 0.6]],
      salao: [['scenery/espelhos/prisma_pedestal', -5.6, -1.4, 0.7], ['scenery/espelhos/parede_gelo', 5.6, -1.8, 0.45], ['scenery/espelhos/pinheiro_gelo', 4.4, -2.0, 0.5]],
      ferrovia: [['scenery/ferrovia/relogio_estacao', -5.8, -1.8, 0.6], ['scenery/ferrovia/cristal', 5.6, -1.6, 0.8], ['scenery/ferrovia/mala', 4.4, -0.8, 0.6]],
      vagao: [['scenery/ferrovia/mala', -5.6, -1.4, 0.8], ['scenery/ferrovia/banco_estacao', 5.6, -1.8, 0.6], ['scenery/ferrovia/cristal', 4.4, -2.0, 0.6]],
      arquipelago: [['scenery/arquipelago/coral_prop', -5.8, -1.6, 0.8], ['scenery/arquipelago/palafita', 5.6, -1.8, 0.55], ['scenery/arquipelago/poste_cais', 4.4, -0.8, 0.7]],
      gruta: [['scenery/arquipelago/rocha_tinta', -5.6, -1.6, 0.8], ['scenery/arquipelago/coral_prop', 5.6, -1.6, 0.7], ['scenery/arquipelago/rocha_tinta', 4.4, -2.0, 0.6]],
      teatro: [['scenery/teatro/refletor', -5.8, -1.8, 0.8], ['scenery/teatro/lua_cenario', 5.6, -1.8, 0.6], ['scenery/teatro/caixa_ponto', 4.4, -0.8, 0.6]],
      coxias: [['scenery/teatro/cortina_prop', -5.8, -1.8, 0.7], ['scenery/teatro/arara', 5.6, -1.6, 0.6], ['scenery/teatro/refletor', 4.4, -2.0, 0.7]],
      cidade: [['scenery/cidade/pipa', -5.8, -1.8, 0.7], ['scenery/cidade/nuvem_prop', 5.4, -1.6, 0.8], ['scenery/cidade/pipa', 4.6, -2.0, 0.6]],
      deserto: [['scenery/deserto/palmeira', -5.8, -1.8, 0.6], ['scenery/deserto/coluna', 5.6, -1.6, 0.6], ['scenery/deserto/relogio_sol', 4.4, -0.8, 0.6]],
      porao: [['scenery/porao/vela', -5.4, -1.4, 0.9], ['scenery/porao/livros', 5.5, -1.6, 0.8], ['scenery/porao/vela', 4.6, -2.0, 0.8]],
      vila: [['scenery/vila/arvore', -5.6, -1.6, 0.75], ['scenery/vila/poste', 5.9, -1.6, 0.8], ['scenery/vila/arbusto', 4.6, -1.0, 0.8]],
      bosque: [['scenery/bosque/arvore_musgo', -5.8, -1.8, 0.6], ['scenery/bosque/samambaia', 5.4, -1.2, 0.9], ['scenery/bosque/toco', 4.4, -2.0, 0.7]],
      raiz: [['scenery/bosque/samambaia', -5.4, -1.4, 0.9], ['scenery/bosque/pedra_musgo', 5.5, -1.6, 0.8], ['scenery/bosque/toco', 4.6, -2.0, 0.7]],
    };
    const side = sides[req.stage] ?? sides.vila;
    for (const [id, x, z, s] of side) {
      // multi-part pieces (the sundial has base/stuck/moving) are assembled from their parts
      const parts = hasAsset(id, 'main') ? ['main'] : Object.keys(asset(id).parts).filter((n) => n !== 'stuck');
      const g = new THREE.Group();
      parts.forEach((n, i) => { const sp = paperSprite(id, n); sp.position.z = i * 0.006; g.add(sp); });
      g.scale.setScalar(s); g.position.set(x, 0.05, z); pop(g);
    }

    // marginalia: drawings lying in the margins that stand up as the crowd warms up
    this.doodles = [];
    const names = ['boneco', 'peixe', 'coruja', 'gato', 'estrela'];
    const spots: [number, number][] = [[-6.6, -2.4], [6.6, -1.6], [-6.7, 0.4], [6.6, 1.2], [-6.5, 2.6], [6.7, 3.0], [-6.8, -0.9], [6.5, -0.2]];
    spots.forEach(([x, z], i) => {
      const g = paperSprite('batalha/marginalia', names[i % names.length]);
      g.scale.setScalar(0.62);
      g.position.set(x, 0.06, z);
      g.rotation.x = -Math.PI / 2;
      if (x > 0) g.scale.x *= -1;
      this.root.add(g);
      this.doodles.push({ g, shown: false, base: g.position.clone() });
    });

    // party
    this.tomo = new Puppet('tomo');
    this.tomo.root.position.copy(TOMO_HOME);
    this.tomo.root.position.y = 0.05;
    this.tomo.face(1, true);
    this.tomo.root.visible = false;
    this.root.add(this.tomo.root);
    this.ros = new Puppet('rosinha');
    this.ros.root.scale.setScalar(0.62);
    this.ros.root.position.set(-5.3, 1.7, 0.2);
    this.ros.root.visible = false;
    if (flag('rosinha')) this.root.add(this.ros.root);
    this.buddy = null;
    this.buddyTag?.remove(); this.buddyTag = null;
    const pt = partner();
    if (pt) {
      const b = new Puppet(pt.def.rig);
      for (const [lv, part] of Object.entries(pt.def.levelPart ?? {})) b.showProp(part, pt.level >= Number(lv));
      b.root.position.set(-5.5, 0.05, 0.3);
      b.face(1, true);
      b.root.visible = false;
      this.root.add(b.root);
      this.buddy = b;
      this.ros.root.position.set(-6.3, 2.5, -0.6);
      this.buddyTag = el('div', 'partner-hud');
      this.layer.appendChild(this.buddyTag);
      this.refreshBuddy();
      if (pt.hp <= 0) b.play('sleep');
    }

    // foes
    for (const t of this.foes) t.tag.remove();
    this.foes = [];
    req.party.forEach((id, i) => this.addFoe(id, i));
    if (req.elite && this.foes[0]) this.makeElite(this.foes[0], req.elite);
  }

  private addFoe(id: string, slot: number, entering = false): Foe {
    const def = ENEMIES[id];
    const p = new Puppet(def.rig);
    if (def.scale && def.scale !== 1) p.root.scale.setScalar(def.scale); // variant minibosses reuse a rig at a bigger size
    const slots = this.req.boss ? BOSS_SLOTS : SLOTS;
    const home = slots[slot % slots.length].clone();
    const y = def.flying ? 0.9 : 0.05;
    p.root.position.set(home.x, y, home.z);
    p.face(-1, true);
    p.root.visible = !!entering;
    this.root.add(p.root);
    const tag = el('div', 'foe-tag');
    this.layer.appendChild(tag);
    const hp = foeHp(def);
    const f: Foe = { def, p, hp, maxHp: hp, home, y, grounded: 0, flipped: 0, armor: 0, armorDown: 0, tag, alive: true, slot, charged: false, measured: false, open: 0, cracked: false, blind: 0, defDown: 0, clocks: 0, high: false };
    if (def.id === 'cofre') { f.armor = 3; p.showProp('armor', true); }
    if (def.id === 'ieti') { f.armor = 2; p.showProp('armor', true); }
    if (def.id === 'encadernador') { f.armor = 3; p.showProp('armor', true); }
    if (def.id === 'regente_reflexo') p.root.traverse((o) => { o.castShadow = false; });
    if (def.id === 'locomotiva') { const clues = ['pista_bilhete', 'pista_mala', 'pista_luva', 'pista_mapa'].filter((k) => flag(k)).length; f.phases = Math.max(1, 3 - Math.floor(clues / 2) - (clues >= 4 ? 0 : 0)); if (clues >= 4) f.phases = 1; }
    this.foes.push(f);
    this.refreshTag(f);
    return f;
  }

  private refreshTag(f: Foe): void {
    const known = game.state.bestiary.includes(f.def.id) || this.examined.has(f.def.id);
    const pips = known ? `<span class="hp">${f.hp}/${f.maxHp}</span><span class="hpbar"><i style="width:${(f.hp / f.maxHp) * 100}%"></i></span>` : '<span class="hp">?</span>';
    const st = [f.inked ? 'Manchado' : '', f.crumpled ? 'Amassado' : '', f.flipped ? 'Virado' : '', f.grounded && f.def.flying ? 'No chão' : '', f.armor ? `Armadura ${f.armor}` : '', f.def.id === 'guardiao_casca' ? (f.open ? 'Casca aberta!' : 'Casca 3') : '', f.charged ? 'Aceso' : '', f.measured ? 'Medindo' : '', f.cracked ? 'Vidro trincado' : '', f.blind ? 'Cego' : '', f.defDown ? `Defesa −${f.defDown}` : '', f.def.clocks ? (f.open ? 'Sem defesa!' : `Relógios ${f.clocks}/3`) : '', f.def.beat ? (f.high ? 'Plataforma alta' : 'Plataforma baixa') : '', f.face === 'riso' ? 'Riso: espinhos' : f.face === 'pranto' ? 'Pranto: lágrimas' : '', f.def.id === 'leviata' ? (this.tide === 'boss' ? 'Submerso: sem defesa' : 'Fora d\'água') : '', f.def.id === 'mata_borrao' ? 'Bebe tinta' : '', f.def.id === 'cofre' ? (f.armor ? `Trancado ${3 - f.armor}/3` : 'Porta aberta!') : '', f.phases ? `Vagões ${f.phases}` : '', f.def.id === 'ieti' ? (f.armor ? 'Casaco de neve 2' : 'Sem casaco!') : '', f.def.id === 'espelho_falante' ? 'Devolve a Pena' : '', f.def.id === 'encadernador' ? ['', f.armor ? `Capa ${f.armor}` : 'Sem capa', 'Costura', 'Página em branco'][this.binderPhase] : ''].filter(Boolean).join(' · ');
    const elite = f.elite ? `<span class="el"><b>Dourado</b> · <b>${ELITE_INFO[f.elite].name}</b> · <i>${ELITE_INFO[f.elite].desc}</i></span>` : '';
    f.tag.innerHTML = `${this.intentHtml(f)}<span class="nm">${f.def.name}</span>${elite}${pips}${st ? `<span class="st">${st}</span>` : ''}`;
  }

  private refreshBuddy(): void {
    const pt = partner();
    if (!pt || !this.buddyTag) return;
    this.buddyTag.innerHTML = `${icon('equipe')} ${pt.def.name.split(' ').pop()} ${icon('vigor')} ${pt.hp}/${pt.max}`;
    this.buddyTag.classList.toggle('ko', pt.hp <= 0);
  }
  private air(f: Foe): boolean { return (!!f.def.flying && !f.grounded) || (!!f.def.beat && f.high); }
  private prevAct = '';
  private firstBlow = false;
  private meterFilled = false;
  private lastFoeAtk: { name: string; dmg: number } | null = null;
  private atkKind = '';
  private curAct = '';
  private acting = false; // inside the player's own action (combos only fire then)
  private masked = 0;
  private tide: 'tomo' | 'boss' | null = null;
  private sewn: 'tecnicas' | 'itens' | null = null;
  private blank = false;
  private binderPhase = 1;

  /** O Encadernador: capa (leather armor) → costura (sews an action each round) → página em branco (erases techniques; the audience roars). */
  private async binderTurn(): Promise<void> {
    const f = this.foes.find((x) => x.alive && x.def.id === 'encadernador');
    if (!f) { this.sewn = null; this.blank = false; return; }
    const ph = f.hp > f.maxHp * 2 / 3 ? 1 : f.hp > f.maxHp / 3 ? 2 : 3;
    if (ph !== this.binderPhase) {
      this.binderPhase = ph;
      sfx('chefe_titulo'); this.view.shake(0.3, 0.5);
      if (ph === 2) {
        f.armor = 0; f.p.showProp('armor', false); sfx('armadura_quebra');
        this.vfx.spawn('recortes', f.p.root.position.clone().setY(2), { scale: 2 });
        await this.banner_('Segunda fase: *Costura*! Ele costura uma ação por rodada.', 1.1);
      } else {
        this.blank = true; this.sewn = null; f.p.setExpression('angry'); f.face = 'angry';
        this.vfx.spawn('brilho', new THREE.Vector3(0, 3, 0), { scale: 5 });
        await this.banner_('Fase final: *Página em Branco*! As técnicas sumiram… mas a plateia está com você.', 1.3);
      }
    }
    if (ph === 2) {
      this.sewn = this.sewn === 'tecnicas' ? 'itens' : 'tecnicas';
      sfx('grampeia');
      this.number(f, this.sewn === 'tecnicas' ? 'Costurou as Técnicas!' : 'Costurou a bolsa de Itens!', 'info');
    }
    if (ph === 3) { this.addMeter(22); this.cheer(); }
    this.refreshTag(f);
    await wait(0.3);
  }

  private tidePlane: THREE.Object3D | null = null;
  private bubble = 0;

  /** Regente Prismático swaps places with his reflections every round; only the real one casts a shadow. */
  private async mirrorShuffle(): Promise<void> {
    const real = this.foes.find((x) => x.alive && x.def.id === 'regente');
    const refl = this.foes.filter((x) => x.alive && x.def.id === 'regente_reflexo');
    if (!real || !refl.length) return;
    const other = refl[(this.turn * 7) % refl.length];
    sfx('flash');
    this.vfx.spawn('brilho', new THREE.Vector3(3, 2, 0.3), { scale: 3 });
    const a = real.home.clone(), b = other.home.clone();
    await tw.run(0.5, (k) => { real.p.root.position.lerpVectors(a, b, k).setY(real.y + Math.sin(k * Math.PI) * 0.6); other.p.root.position.lerpVectors(b, a, k).setY(other.y + Math.sin(k * Math.PI) * 0.6); }, 'inOutQuad');
    real.home.copy(b); other.home.copy(a);
    const sl = real.slot; real.slot = other.slot; other.slot = sl;
    this.refreshTag(real); this.refreshTag(other);
    await wait(0.2);
  }

  /** Leviatã de Nanquim floods half of the stage, alternating every two rounds. */
  private async tideTurn(): Promise<void> {
    const f = this.foes.find((x) => x.alive && x.def.id === 'leviata');
    if (!f) { if (this.tidePlane) { this.tidePlane.visible = false; this.tide = null; } return; }
    if (this.turn % 2 !== 0 && this.tide) return;
    const next = this.tide === 'tomo' ? 'boss' : 'tomo';
    if (!this.tidePlane) {
      const pl = paperDecal('scenery/arquipelago/mar_nanquim', 'main', 7);
      pl.scale.z = 0.45; this.root.add(pl); this.tidePlane = pl;
    }
    const pl: THREE.Object3D = this.tidePlane!;
    pl.visible = true;
    sfx('respingo'); sfx('chuva');
    const x0 = pl.position.x, x1 = next === 'tomo' ? -3.4 : 3.4;
    await tw.run(0.6, (k) => { pl.position.set(x0 + (x1 - x0) * k, 0.12 + Math.sin(k * Math.PI) * 0.3, 0.3); });
    this.tide = next;
    f.open = next === 'boss' ? 99 : 0;
    if (next === 'boss') { void tw.to(f.p.root.position, { y: -0.5 }, 0.5, 'outQuad'); this.number(f, 'A maré cobriu ele: sem defesa!', 'info'); }
    else { void tw.to(f.p.root.position, { y: f.y }, 0.5, 'outQuad'); this.numberAt(this.tomo.root, 'Maré do seu lado: nada de Carimbo!', 'ink'); }
    this.refreshTag(f);
    await wait(0.5);
  }
  private veiled = 0;

  private setTomoVeiled(on: boolean): void {
    this.tomo.root.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m && 'opacity' in m) { m.transparent = true; m.opacity = on ? 0.45 : 1; } });
  }

  /** Máscara Dupla turns its mask every round: Riso (spiky: no Carimbo) ↔ Pranto (tears: Pena slips). */
  private async maskSwap(): Promise<void> {
    const f = this.foes.find((x) => x.alive && x.def.id === 'mascara_dupla');
    if (!f) return;
    const next = f.face === 'riso' ? 'pranto' : 'riso';
    sfx('dobra');
    await tw.run(0.4, (k) => { f.p.root.rotation.y = Math.PI * 2 * k; });
    f.p.root.rotation.y = 0;
    f.face = next; f.p.setExpression(next);
    this.number(f, next === 'riso' ? 'Riso! (espinhos: nada de Carimbo)' : 'Pranto! (lágrimas: a Pena escorrega)', 'info');
    this.refreshTag(f);
    await wait(0.5);
  }

  private setBuddyMasked(on: boolean): void {
    if (!this.buddy) return;
    this.buddy.root.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m && 'opacity' in m) { m.transparent = true; m.opacity = on ? 0.35 : 1; } });
  }

  private buddyAlive(): boolean { const pt = partner(); return !!(pt && this.buddy && pt.hp > 0); }
  private vicRoot(): THREE.Object3D { return this.vic === 'buddy' && this.buddy ? this.buddy.root : this.tomo.root; }

  private screen(v: THREE.Vector3): { x: number; y: number } {
    const p = v.clone().project(this.view.camera);
    return { x: (p.x * 0.5 + 0.5) * ui.root.clientWidth, y: (-p.y * 0.5 + 0.5) * ui.root.clientHeight };
  }
  private above(o: THREE.Object3D, h: number): () => { x: number; y: number } {
    return () => this.screen(o.position.clone().add(new THREE.Vector3(0, h, 0)));
  }

  // ================================================================== frame

  update(dt: number): void {
    this.tomo?.update(dt);
    this.ros?.update(dt);
    this.buddy?.update(dt);
    for (const f of this.foes) f.p.update(dt);
    this.vfx.update(dt);
    for(const m of this.halos.values()){
      m.rotation.z+=dt*.48;
      m.material.opacity=.52+.13*Math.cos(tw.time*4);
    }
    const c = this.view.camera;
    c.position.lerp(this.camGoal.pos, Math.min(1, dt * 3));
    c.lookAt(this.lookCur.lerp(this.camGoal.look, Math.min(1, dt * 3)));
    for (const f of this.foes) {
      if (!f.alive) { f.tag.style.display = 'none'; continue; }
      const s = this.screen(f.p.root.position.clone().add(new THREE.Vector3(0, -0.25, 0.6)));
      f.tag.style.display = '';
      f.tag.style.left = `${s.x}px`; f.tag.style.top = `${s.y}px`;
    }
    const t = tw.time;
    this.doodles.forEach((d, i) => { if (d.shown) d.g.position.y = d.base.y + Math.max(0, Math.sin(t * 3 + i)) * 0.06; });
    (this.meterEl.querySelector('.mm-fill') as HTMLElement).style.height = `${this.meter}%`;
    this.meterEl.classList.toggle('full', this.meter >= 100);
  }
  private lookCur = new THREE.Vector3(0, 1, 0);

  // ================================================================== flow

  async run(req: BattleReq): Promise<BattleResult> {
    this.req = req;
    this.turn = 0; this.fled = false; this.furia = false; this.defending = false;
    this.examined = new Set(game.state.bestiary);
    this.meter = req.tutorial ? 0 : Math.max(hasBadge('primeiro_traco') ? 30 : 0, Math.min(this.meter, 40));
    this.dazzled = 0; this.tranca = false; this.roots = 0; this.perfect = 0; this.touched = false;
    this.build(req);
    ui.root.appendChild(this.layer);
    this.layer.classList.add('on');
    this.view.scene = this.scene;
    this.vfx.setScene(this.scene, this.view.camera);
    // camera starts high over the closed book
    this.view.camera.position.set(0, 13, 6);
    this.lookCur.set(0, 0, 0);
    this.camGoal.pos.set(0, 12, 6.5);
    this.camGoal.look.set(0, 0, 0);
    audio.play(req.music ?? 'batalha', 0.4);
    await this.openBook();

    if (hasBadge('fita_azul') && !req.tutorial) this.meter = Math.max(this.meter, 50);
    if (req.rules?.length || req.turns) await this.banner_(this.ruleText(req), 1.8);
    if (hasBadge('relogio_corda')) { const st0 = game.state.stats; st0.tinta = Math.min(st0.tintaMax, st0.tinta + 3); hud.refresh(); }
    if (hasBadge('aplauso')) this.addMeter(30 / (hasBadge('margem_larga') ? 1.5 : 1));
    if (req.boss) await this.bossIntro();
    if (req.tutorial) await this.tip('menu', 'Bem-vindo ao *palco do Atlas*! No seu turno, escolha uma ação nas fichas em volta de você. Cada ataque tem um *comando*: acertar o tempo deixa tudo mais forte!');

    if (req.firstStrike) {
      // opened on the map: Carimbo (1), a jump on its head (2) or a Pena swing (1, fine on spikes)
      const how = req.firstStrike === true ? 'carimbo' : req.firstStrike;
      await this.banner_(how === 'pulo' ? 'Pulo surpresa!' : how === 'pena' ? 'Pena surpresa!' : 'Primeiro golpe!');
      const f = this.foes[0];
      await this.damage(f, (how === 'pulo' ? 2 : 1) + (hasBadge('bandeira_vento') ? 1 : 0), 'ok', { noDef: true });
    }

    let result: BattleResult | null = null;
    // enemy ambush: they act first
    if (req.enemyFirst && !req.firstStrike && !req.tutorial) { await this.banner_('Emboscada!'); if (await this.enemyPhase()) result = 'lose'; }
    while (!result) {
      this.turn++;
      if (req.turns && this.turn > req.turns) { await this.banner_('Tempo esgotado!'); result = 'lose'; break; }
      this.defending = false;
      this.tranca = false;
      if (hasBadge('cachecol') && this.buddyAlive()) { const pt = partner()!; if (pt.hp < pt.def.hp[pt.level - 1]) { setPartnerHp(pt.hp + 1); this.refreshBuddy(); } }
      await this.maskSwap();
      await this.tideTurn();
      await this.mirrorShuffle();
      await this.binderTurn();
      this.planIntents();
      const act = await this.playerTurn();
      if (this.fled) { result = 'flee'; break; }
      if (await this.broken()) { result = 'lose'; break; }
      if (!this.foes.some((f) => f.alive)) { result = 'win'; break; }
      if (this.buddyAlive() && this.masked > 0) {
        this.masked--;
        await this.banner_(this.masked ? `${partner()!.def.name} está preso no figurino!` : `${partner()!.def.name} rasgou o figurino!`, 0.9);
        if (!this.masked) this.setBuddyMasked(false);
      } else if (this.buddyAlive()) { await this.partnerTurn(); if (!this.foes.some((f) => f.alive)) { result = 'win'; break; } }
      if (act) await this.audienceMoment();
      if (game.state.stats.vigor <= 0) { result = 'lose'; break; }
      if (await this.enemyPhase()) { result = 'lose'; break; }
      if (await this.broken()) { result = 'lose'; break; }
      if (!this.foes.some((f) => f.alive)) { result = 'win'; break; }
      if (this.tide === 'tomo') {
        if (this.bubble > 0) { this.bubble--; this.numberAt(this.tomo.root, 'A bolha segurou a maré!', 'info'); }
        else { await this.hurtTomo(1, 'Nanquim!'); if (game.state.stats.vigor <= 0) { result = 'lose'; break; } }
      }
    }
    if (result === 'win') await this.victory();
    else if (result === 'lose') await this.defeat();
    else { sfx('fuga'); await this.banner_('Fugiu!'); }
    await this.closeBook();
    this.layer.classList.remove('on');
    this.layer.remove();
    for (const f of this.foes) f.tag.remove();
    this.buddyTag?.remove();
    const pt = partner();
    if (pt && pt.hp <= 0) setPartnerHp(1);
    hud.refresh();
    return result;
  }

  private async openBook(): Promise<void> {
    sfx('livro_abre');
    await wait(0.25);
    await tw.run(0.75, (k) => { this.coverR.rotation.z = Math.PI * (1 - k); }, 'inOutCubic', 'battle');
    sfx('pagina');
    await tw.run(0.45, (k) => { this.pagesR.rotation.z = Math.PI * (1 - k); }, 'outCubic', 'battle');
    this.camGoal.pos.set(0, 6.6, 11.6);
    this.camGoal.look.set(0, 1.0, 0);
    // pop-ups rise
    this.popups.forEach((o, i) => {
      o.rotation.x = -Math.PI / 2; o.visible = true;
      void tw.wait(0.08 * i).then(() => { sfx('popup', { vol: 0.6 }); return tw.run(0.5, (k) => { o.rotation.x = -Math.PI / 2 * (1 - k); }, 'outBack'); });
    });
    await wait(0.35);
    for (const o of [this.tomo.root, ...this.foes.map((f) => f.p.root)]) {
      o.visible = true;
      const y0 = o.position.y;
      o.rotation.x = -Math.PI / 2;
      void tw.run(0.45, (k) => { o.rotation.x = -Math.PI / 2 * (1 - k); o.position.y = y0; }, 'outBack');
    }
    if (flag('rosinha')) { this.ros.root.visible = true; }
    if (this.buddy) { this.buddy.root.visible = true; if (this.buddyAlive()) this.buddy.play('ready'); }
    this.tomo.play('ready');
    this.showDoodles(1);
    await wait(0.7);
  }

  private async closeBook(): Promise<void> {
    this.camGoal.pos.set(0, 12, 6.5);
    this.camGoal.look.set(0, 0, 0);
    for (const o of [this.tomo.root, this.ros.root, ...(this.buddy ? [this.buddy.root] : []), ...this.foes.map((f) => f.p.root), ...this.popups, ...this.doodles.map((d) => d.g)]) {
      void tw.run(0.3, (k) => { o.scale.y = Math.max(0.01, Math.abs(o.scale.y) * (1 - k * 0.9)); });
    }
    await wait(0.3);
    sfx('livro_fecha');
    await tw.run(0.55, (k) => { this.pagesR.rotation.z = Math.PI * k; this.coverR.rotation.z = Math.PI * k; }, 'inCubic', 'battle');
  }

  private showDoodles(n: number): void {
    this.doodles.forEach((d, i) => {
      const want = i < n;
      if (want && !d.shown) {
        d.shown = true;
        void tw.run(0.45, (k) => { d.g.rotation.x = -Math.PI / 2 * (1 - k); }, 'outBack');
      }
    });
  }

  private addMeter(v: number): void {
    const before = this.meter;
    this.meter = clamp(this.meter + v * (hasBadge('margem_larga') ? 1.5 : 1), this.meterFilled && hasBadge('ex_libris') ? 20 : 0, 100);
    if (this.meter >= 100) this.meterFilled = true;
    this.showDoodles(1 + Math.floor(this.meter / 14));
    if (before < 100 && this.meter >= 100) { sfx('margem_cheia'); this.banner_('Margem cheia! A plateia quer uma *Técnica de Atlas*!'); }
    if (v >= 10) this.cheer();
  }

  private cheer(): void {
    sfx('plateia', { vol: 0.7 });
    this.doodles.filter((d) => d.shown).forEach((d, i) => {
      void tw.wait(i * 0.05).then(() => tw.run(0.35, (k) => { d.g.position.y = d.base.y + Math.sin(k * Math.PI) * 0.5; d.g.rotation.z = Math.sin(k * Math.PI * 2) * 0.2; }));
    });
  }

  private async banner_(text: string, time = 1.1): Promise<void> {
    this.banner.innerHTML = markup(text);
    this.banner.classList.remove('on'); void this.banner.offsetWidth; this.banner.classList.add('on');
    await wait(time);
  }

  private async tip(id: string, text: string, force = false): Promise<void> {
    if (!force && (this.tipsShown.has(id) || (!this.req.tutorial && !this.req.boss) || (G2.state.mode === 'dificil' && !this.req.tutorial))) return;
    this.tipsShown.add(id);
    await say('rosinha', 'rosinha', text, 'neutral', this.above(this.ros.root, 0.9), (on) => this.ros.talk(on));
  }

  // ================================================================== player turn

  /** Arena challenge rules shown at the start of the fight. */
  private ruleText(req: BattleReq): string {
    const t: string[] = [];
    if (req.rules?.includes('sem_tecnicas')) t.push(tr('sem técnicas'));
    if (req.rules?.includes('sem_itens')) t.push(tr('sem itens'));
    if (req.rules?.includes('intocavel')) t.push(tr('sem levar dano'));
    if (req.rules?.includes('sozinho')) t.push(tr('sem parceiro'));
    if (req.rules?.includes('fragil')) t.push(tr('com 5 de Vigor'));
    if (req.turns) t.push(tr('em até {n} turnos').replace('{n}', String(req.turns)));
    return `${tr('Desafio:')} *${t.join(' · ')}*`;
  }
  /** An arena rule was broken: the challenge is lost on the spot. */
  private async broken(): Promise<boolean> {
    if (!this.touched || !this.req.rules?.includes('intocavel')) return false;
    await this.banner_('Você foi atingido!');
    return true;
  }

  private async playerTurn(): Promise<boolean> {
    for (;;) {
      this.tomo.play('ready');
      const a = await this.chooseAction();
      if (!a) continue;
      if (a.kind === 'examinar') { await this.examine(a.target); continue; }
      await this.perform(a);
      return true;
    }
  }

  private async chooseAction(): Promise<Action | null> {
    const st = game.state.stats;
    const noTech = !!this.req.rules?.includes('sem_tecnicas');
    const techs = this.blank || this.sewn === 'tecnicas' || noTech ? [] : game.state.techniques.filter((t) => TECHNIQUES[t]);
    const atlas = noTech ? [] : Object.values(ATLAS_TECHNIQUES).filter((t) => flag(t.flag));
    const items = this.sewn === 'itens' || this.req.rules?.includes('sem_itens') ? [] : Object.entries(game.state.items).filter(([id, n]) => ITEMS[id] && n > 0);
    const ground = this.foes.filter((f) => f.alive && !this.air(f));
    const cards: { key: string; label: string; ic: string; desc: string; off: boolean }[] = [
      { key: 'carimbo', label: 'Carimbo', ic: 'carimbo', desc: this.tide === 'tomo' ? 'A maré de nanquim cobre o seu lado: *não dá para pular* até ela baixar.' : BASIC.carimbo.desc, off: ground.length === 0 || this.tide === 'tomo' },
      { key: 'pena', label: 'Pena', ic: 'pena', desc: BASIC.pena.desc, off: false },
      { key: 'tecnicas', label: 'Técnicas', ic: 'tecnica', desc: this.blank ? 'A página em branco *apagou* suas técnicas. Só a *Técnica de Atlas* resiste.' : this.sewn === 'tecnicas' ? 'Costurada! As técnicas voltam na próxima rodada.' : `Golpes de tinta. Você tem *${st.tinta} Tinta*.`, off: techs.length === 0 && atlas.length === 0 },
      { key: 'itens', label: 'Itens', ic: 'itens', desc: this.sewn === 'itens' ? 'Costurada! A bolsa abre na próxima rodada.' : 'Use algo da bolsa de mapas.', off: items.length === 0 },
      { key: 'tatica', label: 'Tática', ic: 'tatica', desc: 'Defender, examinar com a Rosinha ou fugir.', off: false },
    ];
    const pick = await this.radial(cards);
    if (pick === null) return null;
    const key = cards[pick].key;
    if (key === 'carimbo') { const t = await this.target(ground, 'carimbo'); return t ? { kind: 'carimbo', target: t } : null; }
    if (key === 'pena') { const t = await this.target(this.foes.filter((f) => f.alive), 'pena'); return t ? { kind: 'pena', target: t } : null; }
    if (key === 'tecnicas') {
      const list: MenuItem<string>[] = [
        ...techs.map((id) => { const t = TECHNIQUES[id]; return { label: t.name, value: id, icon: t.icon, right: `${techVigor() || techCost(t.cost)}`, rightIcon: techVigor() ? 'vigor' : 'tinta', desc: t.desc, disabled: st.tinta < techCost(t.cost) || (techVigor() > 0 && st.vigor <= techVigor()) }; }),
        ...atlas.map((t) => ({ label: t.name, value: `atlas:${t.id}`, icon: 'selos', right: 'Margem', desc: t.desc, disabled: this.meter < 100 })),
      ];
      const id = await menu(list, { title: 'Técnicas', cls: 'menu-battle' });
      if (!id) return null;
      if (id.startsWith('atlas:')) return { kind: 'atlas', id: id.slice(6) };
      const t = TECHNIQUES[id];
      if (t.target === 'todos') return { kind: 'tecnica', id, target: null };
      const valid = this.foes.filter((f) => f.alive && (t.hitsFlying || !this.air(f)));
      const tg = await this.target(valid, id);
      return tg ? { kind: 'tecnica', id, target: tg } : null;
    }
    if (key === 'itens') {
      const id = await menu(items.map(([iid, n]) => ({ label: ITEMS[iid].name, value: iid, icon: ITEMS[iid].icon, right: `×${n}`, desc: ITEMS[iid].desc })), { title: 'Itens', cls: 'menu-battle' });
      if (!id) return null;
      if (ITEMS[id].target === 'enemy') { const tg = await this.target(this.foes.filter((f) => f.alive), 'item'); return tg ? { kind: 'item', id, target: tg } : null; }
      return { kind: 'item', id, target: null };
    }
    const tac: MenuItem<string>[] = [
      ...(this.foes.some((f) => f.alive && f.def.clocks && !f.open) ? [{ label: 'Acertar Relógio', value: 'relogio', icon: 'bussola', desc: 'Mire no ponteiro de um dos relógios do palco. Com os três certos, o Colosso perde a defesa por dois turnos.' }] : []),
      { label: 'Defender', value: 'defender', icon: 'defender', desc: 'Reduz em 1 todo dano até o seu próximo turno.' },
      { label: 'Examinar', value: 'examinar', icon: 'examinar', desc: 'A Rosinha lê a ficha de um inimigo. *Não gasta o turno.*', disabled: !flag('rosinha') },
      { label: 'Fugir', value: 'fugir', icon: 'fugir', desc: 'Alterne ← → para correr da página.', disabled: !!this.req.noFlee },
    ];
    const tv = await menu(tac, { title: 'Tática', cls: 'menu-battle' });
    if (tv === 'relogio') return { kind: 'relogio' };
    if (tv === 'defender') return { kind: 'defender' };
    if (tv === 'fugir') return { kind: 'fugir' };
    if (tv === 'examinar') { const tg = await this.target(this.foes.filter((f) => f.alive), 'examinar'); return tg ? { kind: 'examinar', target: tg } : null; }
    return null;
  }

  /** Folded cards fanned around Tomo. */
  private radial(cards: { label: string; ic: string; desc: string; tail?: string; off: boolean }[], anchor: THREE.Object3D = this.tomo.root): Promise<number | null> {
    return new Promise((resolve) => {
      const box = el('div', 'radial');
      const desc = el('div', 'radial-desc');
      const els = cards.map((c, i) => {
        const b = el('button', `rcard ${c.off ? 'off' : ''}`, `${icon(c.ic)}<span>${c.label}</span>`);
        b.type = 'button';
        b.style.setProperty('--i', String(i - (cards.length - 1) / 2));
        b.addEventListener('click', () => { idx = i; choose(); });
        b.addEventListener('pointerenter', () => { idx = i; render(); });
        box.appendChild(b);
        return b;
      });
      box.appendChild(desc);
      let idx = Math.max(0, cards.findIndex((c) => !c.off));
      const render = (): void => { els.forEach((b, i) => b.classList.toggle('on', i === idx)); desc.innerHTML = markup(cards[idx].desc) + (cards[idx].tail ? ` ${markup(cards[idx].tail!)}` : ''); };
      const choose = (): void => { if (cards[idx].off) { sfx('erro'); return; } sfx('ui_ok'); ui.pop(layer); resolve(idx); };
      const layer: Layer = {
        blocking: true, el: box,
        update: () => {
          const s = this.screen(anchor.position.clone().add(new THREE.Vector3(0, anchor === this.tomo.root ? 2.3 : 1.8, 0)));
          box.style.left = `${s.x}px`; box.style.top = `${s.y}px`;
          // keep the whole fan (and its description) on screen: Tomo stands near the left edge on narrow phones
          let l = Infinity, t = Infinity, r = -Infinity, bt = -Infinity;
          for (const c of box.children) { const q = c.getBoundingClientRect(); l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); bt = Math.max(bt, q.bottom); }
          const W = window.innerWidth, H = window.innerHeight;
          const dx = l < 8 ? 8 - l : r > W - 8 ? Math.max(8 - l, W - 8 - r) : 0;
          const dy = t < 64 ? 64 - t : bt > H - 8 ? Math.max(64 - t, H - 8 - bt) : 0;
          if (dx || dy) { box.style.left = `${s.x + dx}px`; box.style.top = `${s.y + dy}px`; }
          if (input.pressed('left') || input.pressed('up')) { idx = (idx - 1 + cards.length) % cards.length; sfx('ui_move'); render(); }
          else if (input.pressed('right') || input.pressed('down')) { idx = (idx + 1) % cards.length; sfx('ui_move'); render(); }
          else if (input.pressed('a')) choose();
        },
      };
      ui.push(layer);
      input.consume();
      render();
    });
  }

  private target(list: Foe[], why: string): Promise<Foe | null> {
    if (!list.length) return Promise.resolve(null);
    return new Promise((resolve) => {
      const arrow = el('div', 'target-pin', `${icon('alvo')}<span></span>`);
      const lbl = arrow.querySelector('span') as HTMLElement;
      let idx = 0;
      const sorted = [...list].sort((a, b) => a.home.x - b.home.x);
      const render = (): void => {
        const f = sorted[idx];
        const s = this.screen(f.p.root.position.clone().add(new THREE.Vector3(0, (f.def.flying && !f.grounded ? 0.4 : 0) + (f.def.boss ? 2.6 : 1.4), 0)));
        arrow.style.left = `${s.x}px`; arrow.style.top = `${s.y}px`;
        lbl.textContent = f.def.name;
      };
      const layer: Layer = {
        blocking: true, el: arrow,
        update: () => {
          if (input.pressed('left') || input.pressed('up')) { idx = (idx - 1 + sorted.length) % sorted.length; sfx('ui_move'); }
          else if (input.pressed('right') || input.pressed('down')) { idx = (idx + 1) % sorted.length; sfx('ui_move'); }
          else if (input.pressed('a')) { sfx('ui_ok'); ui.pop(layer); resolve(sorted[idx]); return; }
          else if (input.pressed('b')) { sfx('ui_back'); ui.pop(layer); resolve(null); return; }
          render();
        },
      };
      arrow.addEventListener('click', () => { ui.pop(layer); resolve(sorted[idx]); });
      void why;
      ui.push(layer);
      input.consume();
      render();
    });
  }

  private async examine(f: Foe): Promise<void> {
    if (!game.state.bestiary.includes(f.def.id)) game.state.bestiary.push(f.def.id);
    unlockBeast(f.def.id);
    this.examined.add(f.def.id);
    this.foes.forEach((x) => this.refreshTag(x));
    const box = el('div', 'catalog-card', `<div class="cc-title">${f.def.name}</div><div class="cc-stats"><span>${icon('vigor')} ${f.maxHp}</span><span>Ataque ${f.def.atk}</span><span>Defesa ${f.def.def}</span></div><p>${markup(f.def.card)}</p>`);
    this.layer.appendChild(box);
    sfx('ui_page');
    await say('rosinha', 'rosinha', f.def.examine, 'neutral', this.above(this.ros.root, 0.9), (on) => this.ros.talk(on));
    box.remove();
  }

  // ================================================================== actions

  private async perform(a: Action): Promise<void> {
    const st = game.state.stats;
    if (a.kind !== 'examinar') { this.prevAct = this.curAct; this.curAct = a.kind === 'tecnica' || a.kind === 'atlas' || a.kind === 'item' ? `${a.kind}:${a.id}` : a.kind; }
    this.acting = true;
    try { await this.performInner(a, st); } finally { this.acting = false; }
  }

  private async performInner(a: Action, st: typeof game.state.stats): Promise<void> {
    switch (a.kind) {
      case 'carimbo': await this.doCarimbo(a.target); break;
      case 'pena': await this.doPena(a.target); break;
      case 'tecnica': {
        const t = TECHNIQUES[a.id];
        st.tinta -= techCost(t.cost); st.vigor -= techVigor(); hud.refresh();
        await this.banner_(t.name, 0.6);
        this.techBonus = hasBadge('sopro_firme') ? 1 : 0;
        if (a.id === 'rascunho') await this.doRascunho(a.target!);
        else if (a.id === 'sanfona') await this.doSanfona();
        else if (a.id === 'rumo') await this.doRumo(a.target!);
        this.techBonus = 0;
        break;
      }
      case 'atlas': { this.meter = this.meterFilled && hasBadge('ex_libris') ? 20 : 0; this.showDoodles(1 + Math.floor(this.meter / 14)); const tb = this.techBonus; if (hasBadge('prisma_bolso')) this.techBonus += 1; if (a.id === 'atlas_final') await this.doAtlasFinal(); else if (a.id === 'aurora') await this.doAurora(); else if (a.id === 'clarao') await this.doClarao(); else if (a.id === 'ampulheta') await this.doAmpulheta(); else if (a.id === 'ventania') await this.doVentania(); else if (a.id === 'cortina') await this.doCortina(); else if (a.id === 'mare') await this.doMare(); else if (a.id === 'expresso') await this.doExpresso(); else await this.doChuva(); this.techBonus = tb; break; }
      case 'item': await this.useItem(a.id, a.target); break;
      case 'relogio': {
        const f = this.foes.find((x) => x.alive && x.def.clocks)!;
        this.tomo.showProp('prop_pena', true);
        this.tomo.play('draw');
        const r = await cmd.mira(() => ({ x: ui.root.clientWidth * (0.3 + f.clocks * 0.2), y: ui.root.clientHeight * 0.3 }), 3.2);
        this.tomo.showProp('prop_pena', false);
        this.tomo.play('ready');
        if (r.grade === 'falha') { sfx('erro'); await this.banner_('O ponteiro escorregou…', 0.7); break; }
        f.clocks++;
        sfx('ferrolho_trava');
        this.vfx.spawn('brilho', new THREE.Vector3(-3 + f.clocks * 2.5, 3, -2.2), { scale: 1.3 });
        await this.banner_(`Relógio acertado! (${f.clocks}/3)`, 0.7);
        if (f.clocks >= 3) {
          f.clocks = 0; f.open = 2;
          sfx('armadura_quebra'); this.cheer(); this.addMeter(12);
          f.p.setExpression('hurt');
          await this.banner_('O tempo voltou a andar: o Colosso está *sem defesa*!', 1.0);
        }
        this.refreshTag(f);
        break;
      }
      case 'defender': { this.defending = true; this.tomo.play('defend'); sfx('defesa'); this.vfx.spawn('escudo', this.tomo.root.position.clone().add(new THREE.Vector3(0.4, 1, 0.3))); await this.banner_('Em guarda!', 0.7); break; }
      case 'fugir': {
        this.tomo.face(-1); this.tomo.play('run');
        const r = await cmd.alternar(this.above(this.tomo.root, 2.2), 1.8, 'Alterne ← → para fugir!');
        if (r.value >= 0.5 || hasBadge('vento_de_cauda')) { this.fled = true; await tw.to(this.tomo.root.position, { x: -9 }, 0.5, 'inQuad'); }
        else { sfx('erro'); await this.banner_('Não conseguiu fugir!', 0.8); this.tomo.face(1); this.tomo.play('ready'); }
        break;
      }
      default: break;
    }
  }

  private async hop(p: THREE.Object3D, to: THREE.Vector3, dur: number, height: number): Promise<void> {
    const from = p.position.clone();
    await tw.run(dur, (k) => { p.position.lerpVectors(from, to, k); p.position.y = from.y + (to.y - from.y) * k + Math.sin(k * Math.PI) * height; });
  }

  private async doCarimbo(f: Foe): Promise<void> {
    const t = this.tomo;
    await t.once('stamp_windup', 1.2);
    sfx('pulo');
    t.play('stamp_air');
    const top = f.p.root.position.clone().add(new THREE.Vector3(-0.15, f.def.boss ? 2.1 : f.def.flying ? 0.6 : 0.85, 0.05));
    const jump = this.hop(t.root, top, 0.55, 2.2);
    const r1 = await cmd.momento(this.above(f.p.root, f.def.boss ? 3 : 1.8), 0.55);
    await jump;
    t.play('stamp_hit', { restart: true });
    sfx('carimbo');
    if ((f.def.spiky || f.face === 'riso') && !hasBadge('sola_grossa')) {
      await this.hurtTomo(1, 'Espinhos!');
      await this.hop(t.root, TOMO_HOME.clone().setY(0.05), 0.5, 1.4);
      return;
    }
    const stomp = 1 + tomoPower().carimbo + (hasBadge('pe_de_areia') ? 1 : 0) + (hasBadge('sal_grosso') && f.flipped ? 1 : 0);
    if (f.def.id === 'ieti' && f.armor > 0 && r1.grade === 'exato') { f.armor = 0; f.p.showProp('armor', false); sfx('armadura_quebra'); this.vfx.spawn('recortes', f.p.root.position.clone().setY(1.6), { scale: 1.4 }); this.number(f, 'O casaco de neve rachou!', 'info'); this.cheer(); this.refreshTag(f); }
    await this.damage(f, stomp, r1.grade, { flip: true });
    if (hasBadge('trilho_duplo') && r1.grade !== 'falha') { const nb = this.foes.find((x) => x !== f && x.alive && !this.air(x) && Math.abs(x.slot - f.slot) === 1); if (nb) { this.vfx.spawn('poeira', nb.p.root.position.clone().setY(0.3)); await this.damage(nb, 1, 'ok', { noMeter: true }); } }
    if (r1.grade !== 'falha' && f.alive) {
      t.play('stamp_air');
      const up = this.hop(t.root, top.clone(), 0.42, 1.0);
      const r2 = await cmd.momento(this.above(f.p.root, f.def.boss ? 3 : 1.8), 0.42);
      await up;
      t.play('stamp_hit', { restart: true });
      sfx('carimbo', { rate: 1.15 });
      await this.damage(f, stomp, r2.grade, { flip: true });
      if (hasBadge('dobra_dupla') && r1.grade === 'exato' && r2.grade === 'exato' && f.alive) {
        t.play('stamp_air');
        const up2 = this.hop(t.root, top.clone(), 0.38, 1.0);
        const r3 = await cmd.momento(this.above(f.p.root, f.def.boss ? 3 : 1.8), 0.38);
        await up2;
        t.play('stamp_hit', { restart: true });
        sfx('carimbo', { rate: 1.3 });
        await this.damage(f, 1, r3.grade, { flip: true });
      }
    }
    t.play('stamp_air');
    await this.hop(t.root, TOMO_HOME.clone().setY(0.05), 0.5, 1.6);
    t.play('land', { restart: true, onEnd: () => t.play('ready') });
  }

  private async doPena(f: Foe): Promise<void> {
    const t = this.tomo;
    t.showProp('prop_pena', true);
    t.play('pena_windup');
    const r = await cmd.segurar(this.above(t.root, 2.5));
    t.play('pena_strike', { restart: true });
    sfx('pena_golpe');
    const mid = t.root.position.clone().lerp(f.p.root.position, 0.55).add(new THREE.Vector3(0, 1, 0.4));
    this.vfx.spawn('traco', mid, { scale: 1.1 });
    await wait(0.18);
    await this.damage(f, rules.penaDamage(r.grade) + (hasBadge('ponta_fina') ? 1 : 0) + tomoPower().pena, r.grade, { knock: r.grade !== 'falha' });
    t.showProp('prop_pena', false);
    t.play('ready');
    if (this.req.tutorial && f.grounded && f.alive) await this.tip('derrubou', 'Derrubou! Agora ela está no chão: o *Carimbo* alcança. Na próxima, carimba!', true);
  }

  private async doRascunho(f: Foe): Promise<void> {
    const t = this.tomo;
    t.showProp('prop_pena', true);
    t.play('draw');
    const r = await cmd.sequencia(this.above(t.root, 2.6), 4);
    t.play('pena_strike', { restart: true });
    const hits = rules.rascunhoDamage(r.hits ?? 0);
    for (let i = 0; i < hits; i++) {
      this.vfx.spawn('traco', f.p.root.position.clone().add(new THREE.Vector3(-0.5 + i * 0.2, 1 + i * 0.2, 0.4)), { scale: 0.8 });
      sfx('pena_golpe', { rate: 1 + i * 0.1 });
      await wait(0.12);
    }
    await this.damage(f, hits, r.grade, {});
    t.showProp('prop_pena', false);
    t.play('ready');
  }

  private async doSanfona(): Promise<void> {
    const t = this.tomo;
    t.play('mash');
    const r = await cmd.alternar(this.above(t.root, 2.6));
    const dmg = rules.sanfonaDamage(r.grade);
    t.play('stamp_hit', { restart: true });
    sfx('sanfona');
    this.view.shake(0.18, 0.3);
    for (const f of this.foes.filter((x) => x.alive)) {
      if (this.air(f)) { this.number(f, 'No alto!', 'miss'); continue; }
      this.vfx.spawn('poeira', f.p.root.position.clone().setY(0.2), { scale: 1.2 });
      await this.damage(f, dmg, r.grade, {});
    }
    t.play('ready');
  }

  private async doRumo(f: Foe): Promise<void> {
    this.ros.play('point');
    const r = await cmd.mira(this.above(f.p.root, f.def.boss ? 2.4 : 1.4));
    this.ros.play('spin', { restart: true, onEnd: () => this.ros.play('idle') });
    sfx('rumo');
    const from = this.ros.root.position.clone();
    const star = paperSprite('characters/rosinha', 'star');
    star.scale.setScalar(0.35);
    star.position.copy(from);
    this.root.add(star);
    await tw.run(0.3, (k) => { star.position.lerpVectors(from, f.p.root.position.clone().add(new THREE.Vector3(0, 1, 0.3)), k); star.rotation.z = k * 12; });
    star.removeFromParent();
    await this.damage(f, rules.rumoDamage(r.grade), r.grade, { noDef: true });
  }

  private async doChuva(): Promise<void> {
    await this.banner_('Técnica de Atlas: *Chuva de Recortes*!', 0.9);
    this.cheer();
    this.ros.play('spin', { restart: true });
    this.tomo.play('victory');
    const r = await cmd.chuva(() => ({ x: ui.root.clientWidth / 2, y: ui.root.clientHeight * 0.32 }));
    this.vfx.spawn('dourados', new THREE.Vector3(3, 4, 0.5), { scale: 2 });
    sfx('chuva');
    await wait(0.4);
    const dmg = rules.chuvaDamage(r.hits ?? 0);
    for (const f of this.foes.filter((x) => x.alive)) await this.damage(f, dmg, r.grade, { noDef: true, noMeter: true });
    this.tomo.play('ready'); this.ros.play('idle');
  }

  private async doVentania(): Promise<void> {
    await this.banner_('Técnica de Atlas: *Ventania*!', 0.9);
    this.cheer();
    this.tomo.play('mash');
    const r = await cmd.alternar(this.above(this.tomo.root, 2.6), 2.2, 'Sopre! Alterne ← →');
    const dmg = r.grade === 'exato' ? 4 : r.grade === 'ok' ? 3 : 2;
    sfx('investida'); sfx('chuva');
    this.view.shake(0.25, 0.4);
    this.vfx.spawn('fumaca', new THREE.Vector3(3, 1.4, 0.4), { scale: 3 });
    for (const f of this.foes.filter((x) => x.alive)) {
      if (f.def.beat && f.high) { f.high = false; void tw.to(f.p.root.position, { y: 0.05 }, 0.4, 'outBounce'); }
      await this.damage(f, dmg, r.grade, { noDef: true, noMeter: true, knock: true });
    }
    this.tomo.play('ready');
  }

  /** Atlas das Dobras: every partner folds into the page — seven stamps, one per friend. */
  private async doAtlasFinal(): Promise<void> {
    await this.banner_('Técnica de Atlas: *Atlas das Dobras*!', 1.1);
    this.cheer(); this.cheer();
    this.tomo.play('draw');
    const r = await cmd.sequencia(this.above(this.tomo.root, 2.6), 7);
    const hits = Math.max(1, Math.min(7, r.hits ?? 1));
    const rigs = ['ferrolho', 'fennec', 'andorinha', 'veu', 'pinca', 'turfa', 'prisma'];
    for (let i = 0; i < hits; i++) {
      const target = this.foes.filter((x) => x.alive).sort((a, b) => Number(b.def.boss ?? false) - Number(a.def.boss ?? false))[0];
      if (!target) break;
      const sp = paperSprite(`characters/${rigs[i]}`, 'body');
      sp.scale.setScalar(0.5); this.root.add(sp);
      sfx('investida');
      await tw.run(0.28, (k) => sp.position.set(-6 + k * (target.p.root.position.x + 6), 2.4 - k * 1.2, target.p.root.position.z + 0.3));
      sp.removeFromParent();
      await this.damage(target, 3, r.grade, { noDef: true, noMeter: true });
    }
    if (hits === 7) { sfx('margem_cheia'); for (const f of this.foes.filter((x) => x.alive)) await this.damage(f, 4, 'exato', { noDef: true, noMeter: true }); }
    this.tomo.play('ready');
  }

  /** Aurora de Prisma: heals the party and cuts every foe through its defense. */
  private async doAurora(): Promise<void> {
    await this.banner_('Técnica de Atlas: *Aurora de Prisma*!', 0.9);
    this.cheer();
    this.tomo.play('draw');
    const r = await cmd.segurar(this.above(this.tomo.root, 2.6), 'Abra a aurora na hora certa!');
    const heal = r.grade === 'exato' ? 6 : r.grade === 'ok' ? 4 : 2;
    const dmg = r.grade === 'exato' ? 3 : r.grade === 'ok' ? 2 : 1;
    sfx('restaura'); sfx('chuva');
    this.vfx.spawn('dourados', new THREE.Vector3(0, 3, 0), { scale: 4 });
    const st = G2.state.stats; st.vigor = Math.min(st.vigorMax, st.vigor + heal); hud.refresh();
    this.numberAt(this.tomo.root, `+${heal}`, 'heal');
    const pt = partner();
    if (pt && this.buddy) { setPartnerHp(pt.hp + heal); this.refreshBuddy(); this.numberAt(this.buddy.root, `+${heal}`, 'heal'); }
    for (const f of this.foes.filter((x) => x.alive)) await this.damage(f, dmg, r.grade, { noDef: true, noMeter: true });
    this.tomo.play('ready');
  }

  /** Expresso Noturno: a paper train crosses the stage, aimed at one target. */
  private async doExpresso(): Promise<void> {
    await this.banner_('Técnica de Atlas: *Expresso Noturno*!', 0.9);
    this.cheer();
    const alive = this.foes.filter((x) => x.alive);
    const target = alive.find((x) => x.def.boss) ?? alive[0];
    if (!target) return;
    this.tomo.play('draw');
    const r = await cmd.mira(this.above(target.p.root, 1.6));
    const train = paperSprite('enemies/locomotiva', 'body');
    train.scale.setScalar(0.45); this.root.add(train);
    sfx('assobio'); sfx('investida');
    await tw.run(0.8, (k) => { train.position.set(-7 + k * 14, 0.1, target.p.root.position.z + 0.3); });
    train.removeFromParent();
    this.view.shake(0.3, 0.4);
    const main = r.grade === 'exato' ? 6 : r.grade === 'ok' ? 4 : 2;
    await this.damage(target, main, r.grade, { noDef: true, noMeter: true, knock: true });
    for (const f of this.foes.filter((x) => x.alive && x !== target)) await this.damage(f, 2, r.grade, { noDef: true, noMeter: true });
    this.tomo.play('ready');
  }

  /** Maré Cheia: an ink wave sweeps the stage; flipped foes go under for double damage. */
  private async doMare(): Promise<void> {
    await this.banner_('Técnica de Atlas: *Maré Cheia*!', 0.9);
    this.cheer();
    this.tomo.play('draw');
    const r = await cmd.segurar(this.above(this.tomo.root, 2.6), 'Solte a onda na hora certa!');
    const dmg = r.grade === 'exato' ? 5 : r.grade === 'ok' ? 4 : 2;
    const wave = paperDecal('scenery/arquipelago/mar_nanquim', 'main', 4);
    wave.scale.z = 0.5; this.root.add(wave);
    sfx('chuva'); sfx('respingo');
    await tw.run(0.7, (k) => { wave.position.set(-6 + k * 12, 0.2 + Math.sin(k * Math.PI) * 0.8, 0.3); });
    wave.removeFromParent();
    this.view.shake(0.25, 0.4);
    for (const f of this.foes.filter((x) => x.alive)) await this.damage(f, f.flipped ? dmg * 2 : dmg, r.grade, { noDef: true, noMeter: true, knock: true });
    for (const f of this.foes.filter((x) => x.alive)) await this.applyInk(f);
    this.tomo.play('ready');
  }

  /** Cortina Final: the stage curtains drop on every foe; ignores defense and strips masks. */
  private async doCortina(): Promise<void> {
    await this.banner_('Técnica de Atlas: *Cortina Final*!', 0.9);
    this.cheer();
    this.tomo.play('draw');
    const r = await cmd.sequencia(this.above(this.tomo.root, 2.6), 5);
    const dmg = Math.max(2, Math.min(5, (r.hits ?? 1) + (r.grade === 'exato' ? 1 : 0)));
    sfx('livro_fecha'); sfx('plateia');
    this.view.shake(0.2, 0.4);
    for (const f of this.foes.filter((x) => x.alive)) {
      this.vfx.spawn('recortes', f.p.root.position.clone().setY(2.4), { scale: 1.4 });
      if (f.face) { f.face = f.face === 'riso' ? 'pranto' : 'riso'; }
      await this.damage(f, dmg, r.grade, { noDef: true, noMeter: true });
    }
    if (this.masked) { this.masked = 0; this.setBuddyMasked(false); await this.banner_('O parceiro rasgou o figurino!', 0.7); }
    this.tomo.play('ready');
  }

  private async doAmpulheta(): Promise<void> {
    await this.banner_('Técnica de Atlas: *Ampulheta Invertida*!', 0.9);
    this.cheer();
    this.tomo.play('draw');
    const r = await cmd.segurar(this.above(this.tomo.root, 2.6), 'Vire a ampulheta na hora certa!');
    const heal = r.grade === 'exato' ? 6 : r.grade === 'ok' ? 4 : 2;
    sfx('chuva');
    this.vfx.spawn('brilho', new THREE.Vector3(0, 3, 0), { scale: 4 });
    const st = G2.state.stats; st.vigor = Math.min(st.vigorMax, st.vigor + heal); hud.refresh();
    this.numberAt(this.tomo.root, `+${heal}`, 'heal');
    const pt = partner();
    if (pt && this.buddy) { setPartnerHp(pt.hp + heal); this.refreshBuddy(); this.numberAt(this.buddy.root, `+${heal}`, 'heal'); }
    if (r.grade !== 'falha') for (const f of this.foes.filter((x) => x.alive)) { f.blind = 1; this.refreshTag(f); this.number(f, 'Tempo parado!', 'info'); }
    await wait(0.6);
    this.tomo.play('ready');
  }

  private async doClarao(): Promise<void> {
    await this.banner_('Técnica de Atlas: *Clarão das Lanternas*!', 0.9);
    this.cheer();
    this.tomo.play('mash');
    const r1 = await cmd.alternar(this.above(this.tomo.root, 2.6), 1.6, 'Acenda as lanternas: ← →');
    const lit = r1.grade === 'exato' ? 4 : r1.grade === 'ok' ? 3 : 2;
    for (let i = 0; i < lit; i++) { this.vfx.spawn('brilho', new THREE.Vector3(-4 + i * 2.4, 3, -1.5)); sfx('flash', { rate: 1 + i * 0.1 }); await wait(0.12); }
    const r2 = await cmd.mira(() => ({ x: ui.root.clientWidth * 0.62, y: ui.root.clientHeight * 0.36 }), 3);
    this.tomo.play('victory');
    sfx('chuva');
    this.vfx.spawn('brilho', new THREE.Vector3(3, 1.5, 0.5), { scale: 4 });
    this.view.shake(0.2, 0.3);
    const dmg = Math.min(4, lit - (r2.grade === 'falha' ? 1 : 0));
    for (const f of this.foes.filter((x) => x.alive)) await this.damage(f, dmg, r2.grade, { noDef: true, noMeter: true, knock: true });
    this.tomo.play('ready');
  }

  private async useItem(id: string, f: Foe | null): Promise<void> {
    const it = ITEMS[id];
    if (hasBadge('rabiola_sorte') && Math.random() < 0.25) this.numberAt(this.tomo.root, 'Não gastou!', 'info');
    else game.state.items[id]--;
    if (game.state.items[id] <= 0) delete game.state.items[id];
    const st = game.state.stats;
    await this.banner_(it.name, 0.6);
    if (it.kind === 'cegar') {
      this.tomo.play('throw', { restart: true });
      sfx('veu');
      this.vfx.spawn('fumaca', new THREE.Vector3(3, 1.2, 0.5), { scale: 2.6 });
      for (const f of this.foes.filter((x) => x.alive)) { f.blind = Math.max(f.blind, 1); this.refreshTag(f); this.number(f, 'Cego!', 'info'); }
      if (id === 'apito_lata') { sfx('assobio'); for (const f of this.foes.filter((x) => x.alive && x.def.flying && !x.grounded)) await this.damage(f, 0, 'ok', { knock: true, noMeter: true }); }
      await wait(0.6);
      this.tomo.play('ready');
      return;
    }
    if (it.partner === 'also') {
      const pt = partner();
      if (pt && this.buddy) { setPartnerHp(pt.hp + (it.heal ?? 0)); this.refreshBuddy(); this.numberAt(this.buddy.root, `+${it.heal}`, 'heal'); }
    }
    if (it.partner === 'only') {
      const pt = partner();
      if (pt && this.buddy) {
        setPartnerHp(pt.hp + (it.heal ?? 6));
        this.refreshBuddy();
        sfx('cura');
        this.vfx.spawn('coracao', this.buddy.root.position.clone().setY(1.2));
        this.numberAt(this.buddy.root, `+${it.heal}`, 'heal');
        this.buddy.play('ready');
        await wait(0.6);
      }
      return;
    }
    if (it.target === 'todos') {
      this.tomo.play('mash');
      const r = await cmd.alternar(this.above(this.tomo.root, 2.6), 1.8, 'Alterne ← → para espalhar!');
      this.tomo.play('throw', { restart: true });
      sfx('chuva');
      this.vfx.spawn('recortes', new THREE.Vector3(3, 2.5, 0.5), { scale: 2 });
      const dmg = r.grade === 'exato' ? 3 : r.grade === 'ok' ? 2 : 1;
      for (const f of this.foes.filter((x) => x.alive)) await this.damage(f, dmg, r.grade, { noDef: true });
      this.tomo.play('ready');
      return;
    }
    if (it.kind === 'cura' || it.kind === 'tinta' || it.kind === 'misto') {
      sfx('cura');
      this.tomo.play('victory');
      if (it.heal) { st.vigor = Math.min(st.vigorMax, st.vigor + it.heal); this.vfx.spawn('coracao', this.tomo.root.position.clone().setY(1.6)); this.numberAt(this.tomo.root, `+${it.heal}`, 'heal'); }
      if (it.tinta) { st.tinta = Math.min(st.tintaMax, st.tinta + it.tinta); this.vfx.spawn('respingo', this.tomo.root.position.clone().setY(1.6), { scale: 0.6 }); this.numberAt(this.tomo.root, `+${it.tinta}`, 'ink'); }
      hud.refresh();
      await wait(0.8);
      this.tomo.play('ready');
    } else if (it.kind === 'ataque' && f) {
      const r = await cmd.mira(this.above(f.p.root, 1.4));
      this.tomo.play('throw', { restart: true });
      sfx('arremesso');
      const ball = paperSprite('vfx/efeitos', 'poeira');
      ball.scale.setScalar(0.35);
      const from = this.tomo.root.position.clone().add(new THREE.Vector3(0.4, 1.4, 0));
      ball.position.copy(from);
      this.root.add(ball);
      await this.hop(ball, f.p.root.position.clone().add(new THREE.Vector3(0, 1, 0.3)), 0.35, 1.2);
      ball.removeFromParent();
      await this.damage(f, r.grade === 'falha' ? 1 : it.dmg ?? 3, r.grade, { noDef: true, knock: id === 'vaga_luz' && r.grade !== 'falha' });
      this.tomo.play('ready');
    }
  }

  // ================================================================== damage

  private numberAt(o: THREE.Object3D, text: string, cls: string): void {
    const s = this.screen(o.position.clone().add(new THREE.Vector3(0, 1.8, 0)));
    const n = el('div', `dmg ${cls}`, text);
    n.style.left = `${s.x}px`; n.style.top = `${s.y}px`;
    this.layer.appendChild(n);
    setTimeout(() => n.remove(), 1200);
  }
  private number(f: Foe, text: string, cls = ''): void { this.numberAt(f.p.root, text, cls); }

  private async damage(f: Foe, base: number, grade: cmd.Grade, o: { noDef?: boolean; flip?: boolean; knock?: boolean; noMeter?: boolean }): Promise<void> {
    if (!f.alive) return;
    const at = f.p.root.position.clone().add(new THREE.Vector3(0, f.def.boss ? 1.8 : 0.9, 0.4));
    const baseDef = f.open > 0 ? 0 : Math.max(0, (f.cracked ? f.def.def - 1 : f.def.def) - f.defDown);
    base += this.partnerBonus + this.techBonus;
    if (hasBadge('bilhete_ida') && !this.firstBlow && this.curAct) { this.firstBlow = true; base += 2; this.number(f, 'Bilhete de ida! +2', 'info'); }
    let extraDef = 0;
    if (f.def.id === 'espelho_falante' && this.curAct === 'pena') {
      sfx('flash'); this.number(f, 'O espelho devolveu a Pena!', 'info');
      await this.hurtTomo(Math.max(1, base), 'Reflexo!');
      return;
    }
    if (f.def.id === 'mata_borrao' && (this.curAct === 'pena' || this.curAct.startsWith('tecnica:'))) {
      const heal = Math.max(1, base - 1);
      f.hp = Math.min(f.maxHp, f.hp + heal);
      sfx('respingo'); this.number(f, `Bebeu a tinta! +${heal}`, 'heal'); this.refreshTag(f);
      await wait(0.35);
      return;
    }
    if (f.face === 'pranto' && this.curAct === 'pena') { extraDef = 2; this.number(f, 'A Pena escorrega nas lágrimas!', 'info'); }
    if (f.def.id === 'eco' && this.curAct === this.prevAct && (this.curAct === 'carimbo' || this.curAct === 'pena')) { extraDef = 2; this.number(f, 'Eco já decorou esse golpe!', 'info'); }
    // condition combos (only on Tomo's own blows)
    let combo = '';
    const act = this.acting ? this.curAct : '';
    // play-style badges
    if (act) {
      if (hasBadge('vidro_fino')) base += 1;
      if (hasBadge('ultimo_folego') && G2.state.stats.vigor <= 5) base += 2;
      if (act === 'pena' && hasBadge('pena_de_corvo')) base += 2;
      if (act === 'carimbo' && grade === 'exato' && hasBadge('luva_campea')) base += 1;
      if (act === 'pena' && this.turn === 1 && hasBadge('pena_relampago')) base += 2;
      if (f.def.boss && hasBadge('cinturao')) base += 1;
      if (act === 'carimbo' && hasBadge('pena_de_corvo')) base = Math.max(0, base - 1);
      if (act === 'pena' && hasBadge('mancha_teimosa')) base = Math.max(0, base - 1);
      if (act === 'carimbo' && hasBadge('tudo_ou_nada')) base = grade === 'exato' ? base + 2 : grade === 'falha' ? 0 : base;
    }
    const inkBonus = hasBadge('mancha_teimosa') ? 3 : 2;
    if (act === 'carimbo' && f.inked) { base += inkBonus; f.inked = 0; combo = `Carimbou na tinta! +${inkBonus}`; }
    else if (act === 'pena' && f.crumpled) { base += 1; o = { ...o, noDef: true }; f.crumpled = 0; combo = 'Rasgou o amassado!'; }
    if (combo) { sfx('exato'); this.vfx.spawn('dourados', at.clone().add(new THREE.Vector3(0, 0.6, 0)), { scale: 1.2 }); this.number(f, combo, 'info'); this.addMeter(6); }
    const dmg = rules.damageToFoe(base, baseDef + extraDef, f.armor, { pierce: o.noDef, flipped: !!f.flipped });
    if (grade === 'exato') { this.vfx.spawn('exato', at.clone().add(new THREE.Vector3(0, 0.8, 0))); this.vfx.spawn('dourados', at); sfx('exato'); if (!o.noMeter) this.addMeter(rules.meterGain.exato); }
    else if (grade === 'ok') { if (!o.noMeter) this.addMeter(rules.meterGain.ok); }
    this.vfx.spawn('acerto', at);
    if (dmg > 0) this.vfx.spawn('pof', at.clone().add(new THREE.Vector3(0.3, 0.6, 0)), { scale: 0.8 });
    sfx(dmg > 0 ? 'acerto' : 'bloqueio');
    this.view.shake(dmg > 1 ? 0.16 : 0.08, 0.2);
    if (dmg > 0 && !f.def.boss) {
      // little paper recoil away from the hit
      const rp = f.p.root.position, rx = rp.x;
      void tw.run(0.28, (k) => { rp.x = rx + Math.sin(k * Math.PI) * 0.18 * (1 - k * 0.5); }, 'outQuad').then(() => { rp.x = rx; });
    }
    const beforeHit=f.hp;
    f.hp = Math.max(0, f.hp - dmg);
    if((f.def.boss || f.def.miniboss) && beforeHit>f.maxHp/2 && f.hp<=f.maxHp/2 && f.hp>0 && !this.halos.has(f.p)){
      this.vfx.spawn('selo',f.p.root.position.clone().add(new THREE.Vector3(0,1.2,.55)));
      f.tag.classList.add('awakened');
      const size=1.42*f.p.rig.height;
      const halo=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshBasicMaterial({
        map:part('vfx/gravura','selo').tex,transparent:true,depthWrite:false,opacity:.55
      }));
      halo.position.set(0,size*.36,-.19);
      f.p.root.add(halo);
      this.halos.set(f.p,halo);
    }
    this.number(f, dmg > 0 ? String(dmg) : (f.armor ? 'Armadura!' : 'Defesa!'), dmg > 0 ? '' : 'miss');
    if (o.flip && f.def.flippable && !f.flipped && grade !== 'falha') {
      f.flipped = 2; sfx('mola'); await f.p.once('flip'); f.p.play('flipped');
      this.number(f, 'Virou!', 'info');
    } else if (o.knock && f.def.flying && !f.grounded && f.alive) {
      f.grounded = 2;
      if (f.charged) { f.charged = false; f.p.showProp('glow', false); this.number(f, 'Apagou!', 'info'); }
      if (f.def.id === 'mariposa_lampiao' && !f.cracked) { f.cracked = true; sfx('armadura_quebra'); this.number(f, 'Vidro trincou!', 'info'); }
      sfx('queda');
      const p = f.p.root.position;
      void tw.to(p, { y: 0.05 }, 0.35, 'outBounce');
      f.p.play('grounded');
      if (f.def.boss) f.p.play('grounded');
      this.number(f, 'Caiu!', 'info');
    } else if (!f.flipped) {
      const hurt = f.def.boss && (f.grounded || this.furia) ? 'hurt_ground' : 'hurt';
      void f.p.once(hurt).then(() => { if (f.alive) f.p.play(f.flipped ? 'flipped' : (f.grounded && f.def.flying) || (f.def.boss && this.furia) ? 'grounded' : 'idle'); });
    }
    f.p.setExpression('hurt');
    setTimeout(() => f.alive && f.p.setExpression(f.face ?? (f.def.boss && this.furia ? 'angry' : 'neutral')), 500);
    // apply conditions for the next combo
    if (!combo && f.hp > 0 && grade !== 'falha') {
      if (act === 'pena') await this.applyInk(f);
      else if (act === 'carimbo' && grade === 'exato' && !f.crumpled) { f.crumpled = 2; this.number(f, 'Amassado!', 'info'); await this.onceTip('amassado', '*Amassado!* Papel amassado rasga fácil: a *Pena* agora ignora a Defesa e dá +1.'); }
    }
    this.refreshTag(f);
    await wait(0.35);
    if (f.hp <= 0 && f.phases && f.phases > 1) {
      f.phases--;
      f.hp = f.maxHp;
      sfx('assobio'); this.view.shake(0.3, 0.5);
      this.vfx.spawn('fumaca', f.p.root.position.clone().setY(2), { scale: 2.4 });
      await this.banner_(f.phases > 1 ? 'Próxima estação! A locomotiva engatou outro vagão.' : 'Último vagão! Sem mais estações!', 1.0);
      f.p.setExpression('angry'); f.face = 'angry';
      this.refreshTag(f);
    } else if (f.hp <= 0) await this.kill(f);
    else if (f.def.id === 'traca_rainha') await this.bossPhase(f);
  }

  private async kill(f: Foe): Promise<void> {
    f.alive = false;
    this.halos.get(f.p)?.removeFromParent();
    this.vfx.spawn('estilha',f.p.root.position.clone().add(new THREE.Vector3(0,1,.45)),{scale:f.def.boss?1.55:.85});
    if (f.def.id === 'regente') for (const r of this.foes.filter((x) => x.alive && x.def.id === 'regente_reflexo')) { r.alive = false; this.vfx.spawn('recortes', r.p.root.position.clone().setY(1.4), { scale: 1.4 }); r.p.root.visible = false; r.tag.remove(); }
    if (f.def.id === 'regente_reflexo') { sfx('armadura_quebra'); this.number(f, 'Era só um reflexo!', 'info'); }
    sfx(f.def.boss ? 'chefe_cai' : 'derrota_inimigo');
    this.vfx.spawn('recortes', f.p.root.position.clone().add(new THREE.Vector3(0, 0.8, 0.3)), { scale: f.def.boss ? 2 : 1 });
    this.vfx.spawn('fumaca', f.p.root.position.clone().add(new THREE.Vector3(0, 0.6, 0.2)), { scale: f.def.boss ? 1.8 : 0.9 });
    await f.p.once('ko');
    // the cut-out tips over backwards and flutters down flat, like a paper doll losing its stand
    const r = f.p.root, y0 = r.position.y, x0 = r.position.x, side = Math.random() < 0.5 ? -1 : 1;
    await tw.run(0.5, (k) => {
      r.rotation.x = -1.45 * k;
      r.rotation.z = Math.sin(k * Math.PI * 2.5) * 0.18 * (1 - k) * side;
      r.position.set(x0 + Math.sin(k * Math.PI * 2) * 0.15 * side, y0 + Math.sin(k * Math.PI) * 0.25, r.position.z);
    }, 'inQuad');
    this.vfx.spawn('poeira', r.position.clone().setY(0.1), { scale: f.def.boss ? 1.6 : 0.8 });
    await wait(0.15);
    f.p.root.visible = false;
    f.tag.remove();
  }

  // ================================================================== enemy phase

  /** Returns true if Tomo was defeated. */
  private makeElite(f: Foe, t: EliteTrait): void {
    f.elite = t;
    f.maxHp = f.hp = Math.ceil(foeHp(f.def) * 1.5);
    if (t === 'blindado') f.armor = Math.max(f.armor, 1);
    f.p.root.scale.multiplyScalar(1.15);
    goldify(f.p.root); setTimeout(() => goldify(f.p.root), 1200);
    f.tag.classList.add('elite');
    this.refreshTag(f);
  }

  /** Rosinha explains a mechanic the first time it ever happens (once per save). */
  private async onceTip(id: string, text: string): Promise<void> {
    if (flag(`dica_${id}`) || G2.state.mode === 'dificil') return;
    setFlag(`dica_${id}`);
    await this.tip(id, text, true);
  }

  /** Manchado: a Carimbo fixes the ink (+2). Ink on a foe that is down glues it there one more turn. */
  private async applyInk(f: Foe): Promise<void> {
    const fresh = !f.inked;
    f.inked = hasBadge('mancha_teimosa') ? 4 : 2;
    this.vfx.spawn('respingo', f.p.root.position.clone().add(new THREE.Vector3(0, 0.8, 0.3)), { scale: 0.6 });
    if (!fresh) return;
    this.number(f, 'Manchado!', 'info');
    if (f.flipped && !f.def.boss) { f.flipped++; this.number(f, 'Grudou na tinta!', 'info'); }
    else if (f.def.flying && f.grounded && !f.def.boss) { f.grounded++; this.number(f, 'Asas grudadas!', 'info'); }
    await this.onceTip('manchado', '*Manchado!* Tinta fresca: um *Carimbo* agora fixa a mancha e dá *+2*. Tinta em quem está *virado* ou *no chão* deixa ele grudado mais um turno.');
  }

  /** Decide each foe's next move now and show it on its tag, so the player can plan around it. */
  private planIntents(): void {
    for (const f of this.foes) {
      f.intent = f.alive && this.willAct(f) ? this.pickAttack(f) : undefined;
      this.refreshTag(f);
    }
  }
  private willAct(f: Foe): boolean {
    if (f.flipped) return false;
    if (f.def.flying && f.grounded === 1 && !(f.def.boss && this.furia)) return false;
    return true;
  }
  // the foe's next blow is still planned in advance, just no longer shown above its head
  private intentHtml(f: Foe): string {
    const a = f.intent;
    if (!SHOW_INTENT || !a || f.flipped || !f.alive) return '';
    const k = a.kind;
    // separate text nodes so the attack name and the notes translate on their own
    let ic = 'alvo', extra = '';
    const dmg = `${a.dmg * (f.charged ? 2 : 1) + (f.elite === 'furioso' && a.dmg > 0 ? 1 : 0) + (G2.state.mode === 'dificil' && a.dmg > 0 ? 1 : 0)}${(a.hits ?? 1) > 1 ? `×${a.hits}` : ''}`;
    if (k === 'invocar' || k === 'raizes') { ic = 'equipe'; extra = '<i>reforço</i>'; }
    else if (k === 'roubar') { ic = 'tinta'; extra = `<em>${dmg}</em><i>rouba Tinta</i>`; }
    else if (a.dmg <= 0) ic = 'tatica';
    else extra = `<em>${dmg}</em>`;
    return `<span class="intent">${icon(ic)}<b>${a.name}</b>${extra}</span>`;
  }

  private async enemyPhase(): Promise<boolean> {
    for (const f of this.foes.filter((x) => x.alive)) {
      if (!f.alive) continue;
      if (f.flipped) { f.intent = undefined;
        f.flipped--;
        if (!f.flipped) { await f.p.once('unflip'); f.p.play('idle'); this.number(f, 'Desvirou', 'info'); this.refreshTag(f); }
        else this.number(f, 'Esperneando…', 'info');
        await wait(0.4);
        continue;
      }
      if (f.def.flying && f.grounded && !(f.def.boss && this.furia)) {
        f.grounded--;
        if (!f.grounded) {
          this.number(f, 'Levantou voo', 'info');
          f.p.play('idle');
          await tw.to(f.p.root.position, { y: f.y }, 0.5, 'outQuad');
          this.refreshTag(f);
          continue;
        }
      }
      const atk = f.intent && f.def.attacks.includes(f.intent) ? f.intent : this.pickAttack(f);
      f.intent = undefined; this.refreshTag(f);
      if (this.req.tutorial) await this.tip('defesa', 'Lá vem ela! Quando o golpe for *encostar* em você, aperte {a}. No tempo exato, você não sofre dano e ainda devolve!', true);
      await this.attack(f, atk);
      if (game.state.stats.vigor <= 0) return true;
      const enraged = (f.def.id === 'traca_rainha' && this.furia) || (f.def.id === 'guardiao_casca' && f.hp <= 6) || (f.def.id === 'colosso' && f.hp <= 8) || (f.def.id === 'maestro' && f.hp <= 10);
      if (f.elite === 'veloz' && f.alive && !f.flipped) { await wait(0.3); await this.attack(f, this.pickAttack(f)); if (game.state.stats.vigor <= 0) return true; }
      if (enraged && f.alive) { await wait(0.3); await this.attack(f, this.pickAttack(f)); if (game.state.stats.vigor <= 0) return true; }
    }
    if (this.dazzled > 0) this.dazzled--;
    for (const f of this.foes.filter((x) => x.alive && x.elite === 'regenera' && x.hp < x.maxHp)) { f.hp++; this.number(f, '+1', 'heal'); }
    for (const f of this.foes) { if (f.inked) f.inked--; if (f.crumpled) f.crumpled--; if (f.alive) this.refreshTag(f); }
    for (const f of this.foes.filter((x) => x.alive && x.def.beat)) {
      f.high = !f.high;
      sfx('popup');
      const y0 = f.p.root.position.y, y1 = f.high ? 1.5 : 0.05;
      await tw.run(0.5, (k) => { f.p.root.position.y = y0 + (y1 - y0) * k; }, 'outBack');
      this.number(f, f.high ? 'Subiu no compasso!' : 'Desceu no compasso!', 'info');
      this.refreshTag(f);
    }
    // armor regrows / bark closes
    for (const f of this.foes.filter((x) => x.alive && (x.def.boss || x.def.miniboss))) {
      if (f.armorDown > 0) { f.armorDown--; if (!f.armorDown && !this.furia && f.hp <= 10 && f.def.id === 'traca_rainha') await this.armorUp(f); }
      if (f.open > 0) { f.open--; if (!f.open) { f.p.showProp('armor', true); sfx('armadura'); this.number(f, f.def.clocks ? 'O tempo parou de novo' : 'A casca fechou', 'info'); f.p.setExpression('angry'); this.refreshTag(f); } }
    }
    return false;
  }

  private pickAttack(f: Foe): AttackDef {
    const atks = f.def.attacks;
    const by = (k: string): AttackDef => atks.find((a) => a.kind === k)!;
    if (f.def.id === 'traca_rainha') {
      const minions = this.foes.filter((x) => x.alive && !x.def.boss).length;
      if (f.grounded || this.furia) return Math.random() < 0.55 ? by('cetro') : by('leque');
      if (minions < 2 && this.turn % 3 === 2) return by('invocar');
      const pool = atks.filter((a) => a.weight > 0 && a.kind !== 'invocar');
      return pool[(this.turn + f.slot) % pool.length];
    }
    if (f.def.id === 'guardiao_casca') {
      const minions = this.foes.filter((x) => x.alive && !x.def.boss).length;
      if (f.hp <= 12 && this.roots < 2 && minions === 0 && this.turn % 3 === 0) return by('raizes');
      const pool = [by('clava'), by('pisao'), by('clava'), by('folhas')];
      return pool[(this.turn + this.roots) % pool.length];
    }
    if (f.def.id === 'colosso') {
      const minions = this.foes.filter((x) => x.alive && !x.def.boss).length;
      if (f.hp <= 18 && this.roots < 2 && minions === 0 && this.turn % 3 === 0) return by('raizes');
      const pool = [by('clava'), by('po'), by('clava'), by('pisao')];
      return pool[(this.turn + this.roots) % pool.length];
    }
    if (f.def.id === 'guilhotina' || f.def.id === 'guilhotina2') { if (f.measured) return by('corte'); return this.turn % 2 === 1 ? by('medir') : by('bote'); }
    if (f.def.id === 'maestro') {
      const minions = this.foes.filter((x) => x.alive && !x.def.boss).length;
      if (f.hp <= 20 && this.roots < 2 && minions === 0 && this.turn % 3 === 0) return by('raizes');
      return [by('clava'), by('leque'), by('po'), by('clava')][(this.turn + this.roots) % 4];
    }
    if (f.def.id === 'guilhotina3') { if (f.measured) return by('corte'); return this.turn % 2 === 1 ? by('medir') : by('leque'); }
    if (f.def.id === 'encadernador') {
      const minions = this.foes.filter((x) => x.alive && !x.def.boss).length;
      if (this.binderPhase === 1) return [by('clava'), by('leque'), by('pisao')][this.turn % 3];
      if (this.binderPhase === 2) { if (this.buddyAlive() && !this.masked && this.turn % 3 === 0) return by('mascarar'); return [by('leque'), by('po'), by('corte')][this.turn % 3]; }
      if (minions === 0 && this.roots < 2 && this.turn % 3 === 1) return by('raizes');
      return [by('roubar'), by('clava'), by('po')][this.turn % 3];
    }
    if (f.def.id === 'tesourao') { if (f.measured) return by('corte'); return this.turn % 2 === 1 ? by('medir') : by('leque'); }
    if (f.def.id === 'carimbo_mor') return f.flipped ? by('bote') : [by('pisao'), by('roubar'), by('clava')][this.turn % 3];
    if (f.def.id === 'ieti') {
      if (!f.armor && this.turn % 3 === 0) return by('inflar');
      return [by('clava'), by('po')][this.turn % 2];
    }
    if (f.def.id === 'espelho_falante') return [by('clarao'), by('leque'), by('bote')][this.turn % 3];
    if (f.def.id === 'regente') {
      const refl = this.foes.filter((x) => x.alive && x.def.id === 'regente_reflexo').length;
      if (refl < 2 && this.turn % 3 === 2) return by('raizes');
      return [by('leque'), by('clarao'), by('clava'), by('mergulho')][this.turn % 4];
    }
    if (f.def.id === 'locomotiva') {
      const minions = this.foes.filter((x) => x.alive && !x.def.boss).length;
      if (f.charged) return by('rolar');
      if (this.turn % 3 === 0) return by('adiantar');
      if (minions === 0 && this.turn % 4 === 1 && this.roots < 3) return by('raizes');
      return [by('po'), by('leque'), by('pisao')][this.turn % 3];
    }
    if (f.def.id === 'esqueleto_escriba') {
      const others = this.foes.filter((x) => x.alive && x !== f).length;
      if (others < 2 && this.roots < 2 && this.turn % 3 === 1) return by('invocar');
      return by('respingo');
    }
    if (f.def.id === 'fiscal') { if (f.measured) return by('corte'); return this.turn % 2 === 1 ? by('medir') : by('roubar'); }
    if (f.def.id === 'cofre') return f.armor ? [by('pisao'), by('roubar')][this.turn % 2] : by('clava');
    if (f.def.id === 'leviata') {
      const minions = this.foes.filter((x) => x.alive && !x.def.boss).length;
      if (f.hp <= 22 && this.roots < 2 && minions === 0 && this.turn % 3 === 2) return by('raizes');
      if (this.tide === 'boss') return by('respingo');
      return [by('clava'), by('leque'), by('pisao')][this.turn % 3];
    }
    if (f.def.id === 'polvo') return [by('leque'), by('roubar'), by('clava')][this.turn % 3];
    if (f.def.id === 'mata_borrao') return this.turn % 3 === 0 ? by('roubar') : by('clava');
    if (f.def.id === 'eco') {
      if (this.prevAct === 'carimbo' || this.curAct === 'carimbo') return { id: 'eco_carimbo', name: 'Carimbo Roubado', kind: 'pisao', dmg: 3, weight: 1 };
      if (this.curAct === 'pena') return { id: 'eco_pena', name: 'Pena Roubada', kind: 'mergulho', dmg: 3, weight: 1 };
      return by('roubar');
    }
    if (f.def.id === 'mascara_dupla') {
      const minions = this.foes.filter((x) => x.alive && !x.def.boss).length;
      if (f.hp <= f.maxHp / 2 && this.buddyAlive() && !this.masked && this.turn % 3 === 0) return by('mascarar');
      if (f.hp <= 18 && this.roots < 2 && minions === 0 && this.turn % 4 === 1) return by('raizes');
      return f.face === 'riso' ? [by('leque'), by('dois_tempos')][this.turn % 2] : [by('clava'), by('po')][this.turn % 2];
    }
    if (f.def.id === 'contrarregra') {
      const minions = this.foes.filter((x) => x.alive && !x.def.miniboss).length;
      if (minions === 0 && this.turn % 3 === 0) return by('raizes');
      return [by('clava'), by('leque')][this.turn % 2];
    }
    if (f.def.id === 'balao') return f.hp < f.maxHp - 1 && this.turn % 2 === 0 ? by('inflar') : by('mergulho');
    if (f.def.id === 'cuco') return f.charged ? by('clava') : [by('po'), by('adiantar'), by('clava')][this.turn % 3];
    if (f.def.id === 'ampulheta') return f.hp <= 3 && this.turn % 3 !== 0 ? by('virar') : by('bote');
    if (f.def.id === 'vagalume' && !f.charged && !f.grounded) return by('acender');
    if (f.def.flying && f.grounded) return { id: 'cabecada', name: 'Cabeçada Desajeitada', kind: 'bote', dmg: 1, weight: 1 };
    const pool = atks.filter((a) => a.weight > 0 && !(f.def.id === 'vagalume' && a.kind === 'acender'));
    const total = pool.reduce((s, a) => s + a.weight, 0);
    let r = Math.random() * total;
    for (const a of pool) { r -= a.weight; if (r <= 0) return a; }
    return pool[0];
  }

  private pickVictim(): 'tomo' | 'buddy' {
    if (!this.buddyAlive()) return 'tomo';
    return Math.random() < 0.4 ? 'buddy' : 'tomo';
  }

  private defend(lead: number, who: 'tomo' | 'buddy' = this.vic): Promise<cmd.Grade> {
    const root = who === 'buddy' && this.buddy ? this.buddy.root : this.tomo.root;
    return cmd.defesa(this.above(root, 2.3), lead, this.dazzled > 0 ? 0.6 : 1);
  }

  private async attack(f: Foe, a: AttackDef): Promise<void> {
    await this.banner_(a.name, 0.7);
    const p = f.p;
    const home = p.root.position.clone();
    this.vic = this.pickVictim();
    const vAt = this.vicRoot().position.clone();
    if (f.def.boss || f.def.miniboss) { this.vfx.spawn('aviso',p.root.position.clone().add(new THREE.Vector3(0,2.55,.6))); this.vfx.spawn('brilho', p.root.position.clone().add(new THREE.Vector3(0, 2, 0.4)), { scale: 1.4 }); sfx('flash'); }
    let dmgBase = a.dmg;
    if (f.elite === 'furioso' && a.dmg > 0) dmgBase += 1;
    if (f.charged && a.dmg > 0) { dmgBase *= 2; f.charged = false; p.showProp('glow', false); }
    if (f.blind > 0 && a.dmg > 0) {
      f.blind--;
      p.play('windup', { restart: true });
      await wait(0.5);
      sfx('erro');
      this.number(f, 'Errou! (não enxergou nada)', 'miss');
      p.play('idle');
      this.refreshTag(f);
      return;
    }
    if (this.veiled > 0 && a.dmg > 0) {
      this.veiled--;
      p.play('windup', { restart: true });
      await wait(0.5);
      sfx('veu');
      this.number(f, 'Errou! (sumiram no véu)', 'miss');
      if (!this.veiled) this.setTomoVeiled(false);
      p.play('idle');
      return;
    }
    this.atkKind = a.kind;
    if (a.dmg > 0) this.lastFoeAtk = { name: a.name, dmg: Math.min(5, a.dmg * (a.hits ?? 1)) };
    const back = async (): Promise<void> => { await tw.run(0.4, (k) => p.root.position.lerpVectors(p.root.position.clone(), home, k), 'outQuad'); };
    switch (a.kind) {
      case 'mergulho': {
        await p.once('windup');
        sfx('asas');
        const target = vAt.clone().add(new THREE.Vector3(0.8, 0.9, 0));
        const lead = 0.42;
        p.play('dive', { restart: true });
        const mv = tw.run(lead, (k) => p.root.position.lerpVectors(home, target, k), 'inQuad');
        const g = await this.defend(lead);
        await mv;
        await this.resolveHit(f, dmgBase, g, true);
        p.play('idle');
        await tw.run(0.45, (k) => p.root.position.lerpVectors(target, home, k), 'outQuad');
        break;
      }
      case 'bote': case 'rolar': {
        await p.once('windup');
        const target = vAt.clone().add(new THREE.Vector3(0.7, 0.4, 0));
        const lead = a.kind === 'rolar' ? 0.36 : 0.4;
        p.play('pounce', { restart: true });
        sfx(a.kind === 'rolar' ? 'investida' : 'mola');
        const mv = this.hop(p.root, target, lead, a.kind === 'rolar' ? 0.4 : 1.4);
        const g = await this.defend(lead);
        await mv;
        await this.resolveHit(f, dmgBase, g, true);
        p.play('idle');
        await this.hop(p.root, home, 0.45, 1.0);
        if (f.def.flying && f.grounded) p.play('grounded');
        break;
      }
      case 'dois_tempos': {
        await p.once('windup');
        const target = vAt.clone().add(new THREE.Vector3(0.9, 0.2, 0));
        for (let i = 0; i < (a.hits ?? 2); i++) {
          p.play('pounce', { restart: true });
          sfx('dobra');
          const lead = 0.38 - i * 0.06;
          const mv = this.hop(p.root, target, lead, 0.8);
          const g = await this.defend(lead);
          await mv;
          await this.resolveHit(f, dmgBase, g, true);
          if (game.state.stats.vigor <= 0) break;
          await this.hop(p.root, target.clone().add(new THREE.Vector3(0.8, 0, 0)), 0.18, 0.3);
        }
        p.play('idle');
        await this.hop(p.root, home, 0.4, 0.8);
        break;
      }
      case 'respingo': {
        await p.once('windup');
        p.play('splash', { restart: true });
        sfx('respingo');
        const drop = paperSprite('vfx/efeitos', 'gota');
        drop.scale.setScalar(0.5);
        drop.position.copy(home.clone().add(new THREE.Vector3(-0.3, 0.8, 0)));
        this.root.add(drop);
        const lead = 0.55;
        const mv = this.hop(drop, vAt.clone().add(new THREE.Vector3(0.2, 1.0, 0.2)), lead, 1.6);
        const g = await this.defend(lead);
        await mv;
        drop.removeFromParent();
        this.vfx.spawn('respingo', vAt.clone().setY(1), { scale: 0.7 });
        await this.resolveHit(f, dmgBase, g, false, true);
        p.play('idle');
        break;
      }
      case 'acender': {
        p.play('charge');
        sfx('flash');
        f.charged = true;
        p.showProp('glow', true);
        this.vfx.spawn('brilho', p.root.position.clone().add(new THREE.Vector3(0.4, 0.6, 0.3)));
        this.number(f, 'Acendeu!', 'info');
        await wait(0.7);
        p.play('idle');
        break;
      }
      case 'clarao': {
        p.play('swing', { restart: true });
        sfx('flash');
        this.vfx.spawn('brilho', vAt.clone().setY(1.3), { scale: 2 });
        const g = await this.defend(0.35);
        await this.resolveHit(f, dmgBase, g, false, true);
        this.dazzled = 2;
        this.numberAt(this.vicRoot(), 'Ofuscado!', 'info');
        p.play('idle');
        break;
      }
      case 'medir': {
        p.play('measure');
        sfx('grampeia');
        f.measured = true;
        this.number(f, 'Medindo…', 'info');
        await wait(1.0);
        p.play('idle');
        if (this.req.boss || f.def.miniboss) await this.tip('medir', 'Ele *mediu*! O próximo é o *Corte Reto*. Defesa perfeita, Tomo!', true);
        break;
      }
      case 'corte': {
        f.measured = false;
        const target = vAt.clone().add(new THREE.Vector3(1.8, 0.05, 0));
        await tw.run(0.4, (k) => p.root.position.lerpVectors(home, target, k), 'inOutQuad');
        await p.once('windup', 1.2);
        p.play('swing', { restart: true });
        sfx('corte');
        const g = await this.defend(0.25);
        await this.resolveHit(f, dmgBase, g, true);
        p.play('idle');
        await tw.run(0.45, (k) => p.root.position.lerpVectors(target, home, k), 'inOutQuad');
        break;
      }
      case 'po': case 'pisao': {
        // hits the whole party: one defense press protects both
        await p.once(a.kind === 'pisao' ? 'windup' : 'windup');
        p.play(a.kind === 'pisao' ? 'stomp' : 'swing', { restart: true });
        sfx(a.kind === 'pisao' ? 'baque' : 'asas');
        if (a.kind === 'pisao') this.view.shake(0.3, 0.4);
        this.vfx.spawn(a.kind === 'pisao' ? 'poeira' : 'brilho', this.tomo.root.position.clone().setY(0.4), { scale: 2 });
        const g = await this.defend(0.4, 'tomo');
        this.vic = 'tomo';
        await this.resolveHit(f, dmgBase, g, false, a.kind === 'po');
        if (this.buddyAlive()) { this.vic = 'buddy'; await this.resolveHit(f, dmgBase, g, false, a.kind === 'po'); }
        p.play('idle');
        break;
      }
      case 'leque': case 'folhas': {
        await p.once('windup');
        p.play('swing', { restart: true });
        for (let i = 0; i < (a.hits ?? 3); i++) {
          if (a.kind === 'folhas') this.vic = this.pickVictim();
          const to = this.vicRoot().position.clone();
          sfx(a.kind === 'leque' ? 'grampeia' : 'dobra');
          const st = a.kind === 'leque' ? paperSprite('vfx/efeitos', 'grampo') : paperSprite('scenery/objetos/folha', 'main');
          st.scale.setScalar(0.45);
          const from = p.root.position.clone().add(new THREE.Vector3(-0.8, 1.6, 0.2));
          st.position.copy(from);
          this.root.add(st);
          const lead = 0.46 - i * 0.04;
          const mv = tw.run(lead, (k) => { st.position.lerpVectors(from, to.clone().add(new THREE.Vector3(0.2, 1.0 + (i - 1) * 0.3, 0.2)), k); st.rotation.z = k * 8; });
          const g = await this.defend(lead);
          await mv;
          st.removeFromParent();
          await this.resolveHit(f, a.dmg, g, false, a.kind === 'folhas');
          if (game.state.stats.vigor <= 0) break;
        }
        p.play(this.furia ? 'grounded' : 'idle');
        await back();
        break;
      }
      case 'cetro': case 'clava': {
        p.play('rage');
        const target = vAt.clone().add(new THREE.Vector3(f.def.boss ? 1.9 : 1.6, 0.05, 0));
        await tw.run(0.4, (k) => p.root.position.lerpVectors(home, target, k), 'inOutQuad');
        await p.once('windup', 1.4);
        const lead = 0.3;
        p.play('swing', { restart: true });
        const g = await this.defend(lead);
        sfx(a.kind === 'clava' ? 'baque' : 'grampeia');
        await this.resolveHit(f, dmgBase, g, true);
        p.play(this.furia || f.grounded ? 'grounded' : 'idle');
        await tw.run(0.45, (k) => p.root.position.lerpVectors(target, home, k), 'inOutQuad');
        break;
      }
      case 'virar': {
        p.play('hurt', { restart: true });
        sfx('dobra');
        await tw.run(0.5, (k) => { p.root.rotation.z = Math.PI * k; });
        p.root.rotation.z = 0;
        const heal = 3;
        f.hp = Math.min(f.maxHp, f.hp + heal);
        this.vfx.spawn('brilho', p.root.position.clone().add(new THREE.Vector3(0, 1, 0.3)));
        this.number(f, `+${heal}`, 'heal');
        this.refreshTag(f);
        p.play('idle');
        break;
      }
      case 'inflar': {
        if (f.def.id === 'ieti') { p.play('rage'); sfx('armadura'); f.armor = 2; p.showProp('armor', true); this.number(f, 'O casaco de neve voltou!', 'info'); this.refreshTag(f); await wait(0.6); p.play('idle'); break; }
        p.play('windup', { restart: true });
        sfx('pena_enche');
        { const s0 = p.root.scale.x; await tw.run(0.5, (k) => { p.root.scale.setScalar(s0 * (1 + Math.sin(k * Math.PI) * 0.25)); }); }
        f.hp = Math.min(f.maxHp, f.hp + 2);
        this.number(f, '+2', 'heal');
        this.refreshTag(f);
        p.play('idle');
        break;
      }
      case 'adiantar': {
        p.play('rage');
        sfx('flash');
        f.charged = true;
        this.number(f, 'Adiantou o relógio!', 'info');
        await wait(0.8);
        p.play('idle');
        break;
      }
      case 'mascarar': {
        if (!this.buddyAlive() || !this.buddy) { this.number(f, 'Ninguém para mascarar…', 'info'); break; }
        await p.once('windup');
        const bt = this.buddy.root.position.clone().add(new THREE.Vector3(0.9, 0.9, 0));
        p.play('swing', { restart: true });
        sfx('veu');
        const mv = tw.run(0.45, (k) => p.root.position.lerpVectors(home, bt, k), 'inQuad');
        const g = await this.defend(0.45, 'buddy');
        await mv;
        if (g === 'exato') { sfx('defesa_perfeita'); this.numberAt(this.buddy.root, 'Escapou da máscara!', 'info'); }
        else if (hasBadge('linha_dourada')) { this.numberAt(this.buddy.root, 'A linha dourada segurou!', 'info'); sfx('defesa'); }
        else { this.masked = 3; this.setBuddyMasked(true); this.numberAt(this.buddy.root, f.def.id === 'encadernador' ? 'Costurado!' : 'Identidade roubada!', 'ink'); sfx('erro'); }
        await tw.run(0.45, (k) => p.root.position.lerpVectors(bt, home, k), 'outQuad');
        p.play('idle');
        break;
      }
      case 'roubar': {
        await p.once('windup');
        const target = vAt.clone().add(new THREE.Vector3(0.8, 0.9, 0));
        p.play('dive', { restart: true });
        const mv = tw.run(0.4, (k) => p.root.position.lerpVectors(home, target, k), 'inQuad');
        const g = await this.defend(0.4);
        await mv;
        await this.resolveHit(f, dmgBase, g, true);
        if (g !== 'exato' && G2.state.stats.tinta > 0 && hasBadge('mata_borrao')) { this.numberAt(this.tomo.root, 'O mata-borrão protegeu o tinteiro!', 'info'); }
        else if (g !== 'exato' && G2.state.stats.tinta > 0) {
          const st = G2.state.stats;
          const took = Math.min(2, st.tinta);
          st.tinta -= took; hud.refresh();
          this.numberAt(this.tomo.root, `−${took} Tinta`, 'ink');
          sfx('respingo');
        }
        p.play('idle');
        await tw.run(0.45, (k) => p.root.position.lerpVectors(target, home, k), 'outQuad');
        break;
      }
      case 'invocar': case 'raizes': {
        await p.once('summon');
        sfx(a.kind === 'raizes' ? 'casulo' : 'rainha_grito');
        const kind = f.def.minion ?? (a.kind === 'raizes' ? 'galho' : 'traca');
        if (a.kind === 'invocar' && f.def.minion) this.roots++;
        const n = a.kind === 'raizes' ? 2 : 1;
        if (a.kind === 'raizes') this.roots++;
        for (let i = 0; i < n; i++) {
          const used = new Set(this.foes.filter((x) => x.alive).map((x) => x.slot));
          const slot = [1, 2].find((s) => !used.has(s));
          if (slot === undefined) break;
          const nf = this.addFoe(kind, slot, true);
          if (kind === 'traca') {
            nf.p.root.position.set(nf.home.x + 6, nf.y + 2, nf.home.z);
            sfx('asas');
            await tw.run(0.6, (k) => nf.p.root.position.set(nf.home.x + 6 * (1 - k), nf.y + 2 * (1 - k), nf.home.z), 'outQuad');
          } else {
            if (RIGS[nf.def.rig]?.model) nf.p.play('appear', { restart: true, onEnd: () => nf.alive && nf.p.play('idle') });
            nf.p.root.scale.y = 0.01;
            this.vfx.spawn('poeira', nf.home.clone().setY(0.3), { scale: 1.4 });
            await tw.run(0.45, (k) => { nf.p.root.scale.y = Math.max(0.01, k); }, 'outBack');
          }
          this.number(nf, 'Chegou reforço!', 'info');
        }
        p.play('idle');
        break;
      }
    }
  }

  /** Applies an enemy hit to the current victim. Perfect defense counters melee and opens bark/armor. */
  private async resolveHit(f: Foe, dmg: number, g: cmd.Grade, melee: boolean, soft = false): Promise<void> {
    const defending = this.vic === 'tomo' ? this.defending : false;
    let d = rules.damageToTomo(dmg, g, defending || this.tranca);
    if (hasBadge('espinho_reverso') && g === 'ok') d = rules.damageToTomo(dmg, 'falha', defending || this.tranca);
    if (this.vic === 'tomo' && hasBadge('vidro_fino') && g !== 'exato') d += 1;
    if (G2.state.mode === 'dificil' && g !== 'exato' && dmg > 0) d += 1; // Difícil: only a perfect defence fully saves you
    if ((f.def.tier ?? 1) >= 4 && !f.def.boss && g === 'falha' && dmg > 0) d += 1; // from the Cidade Suspensa on, an undefended blow stings more
    if (this.vic === 'tomo' && hasBadge('casca_grossa')) d = Math.max(0, d - 1);
    if (this.vic === 'tomo' && hasBadge('tesoura_cega') && f.def.flying) d = Math.max(0, d - 1);
    if (this.vic === 'buddy' && hasBadge('casco_firme')) d = Math.max(0, d - 1);
    if (this.vic === 'tomo' && hasBadge('sombra_fiel') && G2.state.stats.vigor <= 3) d = Math.max(0, d - 1);
    if (hasBadge('capacete') && (this.atkKind === 'pisao' || this.atkKind === 'clava')) d = Math.max(0, d - 1);
    if (soft && hasBadge('papel_encerado')) d = Math.max(0, d - 1);
    const vr = this.vicRoot();
    const at = vr.position.clone().add(new THREE.Vector3(0.4, 1.1, 0.3));
    if (g === 'exato') {
      this.vfx.spawn('escudo', at); this.vfx.spawn('trinca', at); sfx('defesa_perfeita');
      this.addMeter(rules.meterGain.defesaPerfeita);
      this.perfect++;
      if (this.vic === 'tomo') count('perfeitas');
      this.numberAt(vr, this.perfect > 1 ? `Defesa perfeita ×${this.perfect}!` : 'Defesa perfeita!', 'info');
      if (hasBadge('gelo_fino') && f.def.flippable && !f.flipped && f.alive) { f.flipped = 2; void f.p.once('flip').then(() => f.alive && f.p.play('flipped')); this.number(f, 'Escorregou no gelo!', 'info'); this.refreshTag(f); }
      if (hasBadge('eco_amigo')) { if (this.vic === 'tomo') { const s3 = G2.state.stats; if (s3.vigor < s3.vigorMax) { s3.vigor++; hud.refresh(); this.numberAt(this.tomo.root, '+1', 'heal'); } } else { const pt = partner(); if (pt && pt.hp > 0) { setPartnerHp(pt.hp + 1); this.refreshBuddy(); } } }
      if (hasBadge('relogio_parado')) { const s2 = G2.state.stats; if (s2.tinta < s2.tintaMax) { s2.tinta++; hud.refresh(); this.numberAt(this.tomo.root, '+1 Tinta', 'ink'); } }
      if (f.def.id === 'traca_rainha' && f.armor > 0) await this.armorBreak(f);
      if (f.def.id === 'encadernador' && f.armor > 0) { f.armor--; sfx('armadura_quebra'); this.number(f, f.armor ? `A capa rasgou! (${f.armor})` : 'Capa arrancada!', 'info'); if (!f.armor) f.p.showProp('armor', false); this.refreshTag(f); }
      if (f.def.id === 'carimbo_mor' && !f.flipped) { f.flipped = 2; void f.p.once('flip').then(() => f.alive && f.p.play('flipped')); this.number(f, 'Virou de cabo pra baixo!', 'info'); this.refreshTag(f); }
      if (f.def.id === 'cofre' && f.armor > 0) {
        f.armor--; sfx('ferrolho_trava'); this.number(f, f.armor ? `Clique! Combinação ${3 - f.armor}/3` : 'A porta abriu!', 'info');
        if (!f.armor) { f.p.showProp('armor', false); sfx('armadura_quebra'); this.cheer(); this.addMeter(10); }
        this.refreshTag(f);
      }
      else if (f.def.id === 'guardiao_casca' && !f.open) await this.barkOpen(f);
      else if (f.alive && (melee || this.perfect >= (hasBadge('espinho_reverso') ? 1 : 2))) {
        // the streak pays: counter grows to 3, and from the 2nd in a row even shots are batted back
        await wait(0.1);
        if (!melee) { sfx('flash'); this.number(f, 'Rebateu!', 'info'); }
        await this.damage(f, Math.min(3, this.perfect) + (hasBadge('espinho_reverso') ? 1 : 0), 'ok', { noDef: true, noMeter: true });
      }
    } else if (g === 'ok') {
      this.perfect = 0;
      this.vfx.spawn('escudo', at); sfx('defesa');
      this.addMeter(rules.meterGain.defesaOk);
    }
    if (g === 'falha') this.perfect = 0;
    if (d > 0) { if (this.vic === 'buddy') await this.hurtBuddy(d); else await this.hurtTomo(d); }
    else if (g !== 'exato') { this.numberAt(vr, '0', 'miss'); if (this.vic === 'tomo') { this.tomo.play('defend'); await wait(0.3); this.tomo.play('ready'); } }
  }

  private async barkOpen(f: Foe): Promise<void> {
    f.open = 2;
    f.p.showProp('armor', false);
    sfx('armadura_quebra');
    this.vfx.spawn('recortes', f.p.root.position.clone().add(new THREE.Vector3(0, 1.6, 0.5)), { scale: 1.5 });
    this.cheer();
    this.addMeter(10);
    await this.banner_('A casca *abriu*! Ataque agora!', 0.9);
    this.refreshTag(f);
  }

  private async hurtBuddy(d: number): Promise<void> {
    const pt = partner();
    if (!pt || !this.buddy) return;
    setPartnerHp(pt.hp - d);
    this.refreshBuddy();
    sfx('dano');
    this.view.shake(0.18, 0.25);
    this.vfx.spawn('dano', this.buddy.root.position.clone().add(new THREE.Vector3(0, 0.8, 0.3)));
    this.numberAt(this.buddy.root, String(d), 'hurt');
    this.buddy.setExpression('worried');
    await this.buddy.once('hurt');
    if ((partner()?.hp ?? 0) <= 0) { this.buddy.play('ko'); this.numberAt(this.buddy.root, 'Desmaiou!', 'info'); await wait(0.6); this.buddy.play('sleep'); }
    else { this.buddy.setExpression('neutral'); this.buddy.play('ready'); }
  }

  // ================================================================== partner turn

  private async partnerTurn(): Promise<void> {
    const pt = partner();
    if (!pt || !this.buddy) return;
    const b = this.buddy;
    const st = game.state.stats;
    const moves = pt.def.moves.filter((m) => m.minLevel <= pt.level);
    const ground = this.foes.filter((f) => f.alive && !this.air(f));
    for (;;) {
      b.play('ready');
      const others = G2.state.guest ? [] : G2.state.partners.filter((id) => id !== pt.def.id);
      const cards: { label: string; ic: string; desc: string; tail?: string; off: boolean }[] = moves.map((m) => ({ label: m.name, ic: m.kind === 'ataque' ? 'carimbo' : m.kind === 'suporte' ? 'vigor' : 'tecnica', desc: m.desc, tail: m.cost ? `· *${m.cost} Tinta*` : undefined, off: st.tinta < m.cost || (m.target === 'enemy' && !m.hitsFlying && ground.length === 0) }));
      cards.push({ label: 'Fôlego', ic: 'tinta', desc: `${pt.def.name.split(' ').pop()} respira fundo e passa a vez: *+${hasBadge('cortina_rapida') ? 2 : 1} Tinta* para a equipe.`, off: false });
      if (others.length) cards.push({ label: 'Trocar', ic: 'equipe', desc: 'Chama outro parceiro para o palco. *Gasta o turno do parceiro.*', off: false });
      const pick = await this.radial(cards, b.root);
      if (pick === null) continue;
      if (pick === moves.length) {
        st.tinta = Math.min(st.tintaMax, st.tinta + (hasBadge('cortina_rapida') ? 2 : 1)); hud.refresh();
        sfx('pena_enche'); await this.banner_('Fôlego', 0.5); await wait(0.3); b.play('idle');
        return;
      }
      if (pick > moves.length) { await this.swapPartner(); return; }
      const m = moves[pick];
      let target: Foe | null = null;
      if (m.target === 'enemy') { target = await this.target(m.hitsFlying ? this.foes.filter((f) => f.alive) : ground, m.id); if (!target) continue; }
      st.tinta -= m.cost; hud.refresh();
      await this.partnerMove(m, target);
      return;
    }
  }

  private async partnerMove(m: PartnerMove, target: Foe | null): Promise<void> {
    const b = this.buddy!;
    this.partnerBonus = hasBadge('asa_leve') ? 1 : 0;
    const home = b.root.position.clone();
    await this.banner_(m.name, 0.6);
    if ((m.id === 'bicada' || m.id === 'asa') && target) {
      b.play('windup', { restart: true });
      const to = target.p.root.position.clone().add(new THREE.Vector3(-0.9, 0.6, 0.1));
      b.play('dive', { restart: true });
      const mv = tw.run(0.45, (k) => b.root.position.lerpVectors(home, to, k), 'inQuad');
      const r = await cmd.momento(this.above(target.p.root, 1.8), 0.45);
      await mv;
      sfx('acerto');
      await this.damage(target, r.grade === 'falha' ? 1 : 2, r.grade, {});
    } else if (m.id === 'rajada' && target) {
      b.play('charge');
      const r = await cmd.mira(this.above(target.p.root, 1.6));
      sfx('rumo');
      this.vfx.spawn('fumaca', target.p.root.position.clone().setY(1), { scale: 1.4 });
      const dmg = r.grade === 'falha' ? 1 : this.air(target) ? 3 : 2;
      await this.damage(target, dmg, r.grade, { knock: r.grade !== 'falha' });
      if (target.def.beat && r.grade !== 'falha' && target.high) { target.high = false; void tw.to(target.p.root.position, { y: 0.05 }, 0.4, 'outBounce'); this.number(target, 'Desceu!', 'info'); this.refreshTag(target); }
    } else if (m.id === 'corrente') {
      b.play('charge');
      const r = await cmd.alternar(this.above(b.root, 2.2), 1.8, 'Alterne ← → para soprar!');
      const heal = r.grade === 'exato' ? 3 : r.grade === 'ok' ? 2 : 1;
      const st = G2.state.stats; st.vigor = Math.min(st.vigorMax, st.vigor + heal); hud.refresh();
      this.addMeter(r.grade === 'exato' ? 18 : 8);
      sfx('cura'); this.numberAt(this.tomo.root, `+${heal}`, 'heal');
      await wait(0.5);
    } else if (m.id === 'rasante') {
      b.play('glide');
      const r = await cmd.sequencia(this.above(b.root, 2.2), 4);
      const dmg = Math.max(1, Math.min(3, r.hits ?? 1));
      for (const f of this.foes.filter((x) => x.alive)) {
        if (!this.air(f)) { this.number(f, 'Baixo demais', 'miss'); continue; }
        sfx('arremesso');
        await this.damage(f, dmg, r.grade, {});
      }
    } else if ((m.id === 'mordida') && target) {
      await b.once('windup');
      b.play('charge');
      const to = target.p.root.position.clone().add(new THREE.Vector3(-0.9, 0, 0.1));
      const mv = this.hop(b.root, to, 0.45, 1.2);
      const r = await cmd.momento(this.above(target.p.root, 1.8), 0.45);
      await mv;
      b.play('hit', { restart: true });
      sfx('acerto');
      await this.damage(target, r.grade === 'falha' ? 1 : 2, r.grade, {});
    } else if (m.id === 'rastros' && target) {
      b.play('read');
      const r = await cmd.segurar(this.above(b.root, 2.2), 'Leia os rastros!');
      if (r.grade !== 'falha') {
        target.defDown++;
        sfx('rumo');
        this.vfx.spawn('brilho', target.p.root.position.clone().setY(1.2), { scale: 1.2 });
        this.number(target, 'Defesa −1!', 'info');
        if (r.grade === 'exato') this.addMeter(rules.meterGain.exato);
        this.refreshTag(target);
      } else { sfx('erro'); this.number(target, 'Rastro perdido', 'miss'); }
      await wait(0.5);
    } else if (m.id === 'lingua' && target) {
      b.play('windup', { restart: true });
      const r = await cmd.momento(this.above(target.p.root, 1.8), 0.4);
      sfx('mola');
      const tongue = paperSprite('characters/prisma', 'mouth_talk');
      tongue.scale.set(2.4, 0.6, 1); tongue.position.copy(b.root.position).add(new THREE.Vector3(0.6, 0.8, 0.1)); this.root.add(tongue);
      await tw.run(0.18, (k) => { tongue.position.lerpVectors(b.root.position.clone().add(new THREE.Vector3(0.6, 0.8, 0.1)), target.p.root.position.clone().add(new THREE.Vector3(-0.3, 0.9, 0.1)), k); });
      tongue.removeFromParent();
      b.play('hit', { restart: true });
      await this.damage(target, r.grade === 'falha' ? 1 : 2, r.grade, { knock: r.grade === 'exato' });
    } else if (m.id === 'copia' && target) {
      const atk = this.lastFoeAtk ?? { name: 'Língua Comprida', dmg: 2 };
      await this.banner_(`Cópia: ${atk.name}!`, 0.7);
      b.play('spin');
      const r = await cmd.mira(this.above(target.p.root, 1.6));
      sfx('flash'); this.vfx.spawn('brilho', target.p.root.position.clone().setY(1.2), { scale: 1.6 });
      await this.damage(target, r.grade === 'falha' ? 1 : atk.dmg, r.grade, { noDef: r.grade === 'exato' });
    } else if (m.id === 'camuflagem') {
      b.play('shut');
      const r = await cmd.segurar(this.above(b.root, 2.2), 'Fique da cor do palco!');
      if (r.grade !== 'falha') { this.veiled = Math.max(this.veiled, 1); this.tranca = true; this.setTomoVeiled(true); sfx('veu'); this.numberAt(this.tomo.root, 'Camuflado!', 'info'); }
      else this.numberAt(b.root, 'Ficou xadrez…', 'miss');
      await wait(0.5);
    } else if (m.id === 'arco_iris') {
      b.play('victory');
      const r = await cmd.sequencia(this.above(b.root, 2.2), 5);
      sfx('restaura'); this.vfx.spawn('dourados', new THREE.Vector3(3, 2, 0.3), { scale: 2.6 });
      for (const f of this.foes.filter((x) => x.alive)) {
        if (f.def.id === 'regente_reflexo' && r.grade !== 'falha') { await this.kill(f); continue; }
        await this.damage(f, r.grade === 'exato' ? 3 : 2, r.grade, { noDef: true });
      }
    } else if (m.id === 'garra' && target) {
      await b.once('windup');
      b.play('charge');
      const to = target.p.root.position.clone().add(new THREE.Vector3(-0.9, 0, 0.1));
      const mv = this.hop(b.root, to, 0.45, 0.6);
      const r = await cmd.momento(this.above(target.p.root, 1.8), 0.45);
      await mv;
      b.play('hit', { restart: true }); sfx('corte');
      await this.damage(target, r.grade === 'falha' ? 1 : 2, r.grade, {});
    } else if (m.id === 'tunel' && target) {
      b.play('spin'); sfx('baque');
      const home2 = b.root.position.clone();
      await tw.run(0.35, (k) => { b.root.position.y = home2.y - k * 1.2; });
      const r = await cmd.segurar(this.above(target.p.root, 2), 'Cave e suba debaixo dele!');
      b.root.position.set(target.p.root.position.x - 0.3, -1.2, target.p.root.position.z + 0.2);
      this.vfx.spawn('poeira', target.p.root.position.clone().setY(0.2), { scale: 2 });
      sfx('investida');
      await tw.run(0.25, (k) => { b.root.position.y = -1.2 + k * 1.5; });
      b.play('hit', { restart: true });
      await this.damage(target, r.grade === 'falha' ? 1 : 3, r.grade, { noDef: r.grade !== 'falha', flip: true });
    } else if (m.id === 'torrao') {
      b.play('charge');
      const r = await cmd.alternar(this.above(b.root, 2.2), 1.8, 'Alterne ← → para cavar e arremessar!');
      const dmg = r.grade === 'exato' ? 2 : 1;
      for (const f of this.foes.filter((x) => x.alive)) { sfx('arremesso'); this.vfx.spawn('poeira', f.p.root.position.clone().setY(1), { scale: 1 }); await this.damage(f, dmg, r.grade, { knock: r.grade === 'exato' }); }
    } else if (m.id === 'lanterna_mina') {
      b.play('read');
      const r = await cmd.sequencia(this.above(b.root, 2.2), 4);
      sfx('flash'); this.vfx.spawn('brilho', new THREE.Vector3(2, 2, 0.5), { scale: 3 });
      if (r.grade !== 'falha') for (const f of this.foes.filter((x) => x.alive)) { f.blind = Math.max(f.blind, 1); this.refreshTag(f); this.number(f, 'Ofuscado!', 'info'); }
      const st = G2.state.stats; const heal = r.grade === 'exato' ? 3 : 2; st.vigor = Math.min(st.vigorMax, st.vigor + heal); hud.refresh(); this.numberAt(this.tomo.root, `+${heal}`, 'heal');
      await wait(0.5);
    } else if (m.id === 'pinca' && target) {
      await b.once('windup');
      b.play('charge');
      const to = target.p.root.position.clone().add(new THREE.Vector3(-0.9, 0, 0.1));
      const mv = this.hop(b.root, to, 0.45, 0.8);
      const r = await cmd.momento(this.above(target.p.root, 1.8), 0.45);
      await mv;
      b.play('hit', { restart: true });
      sfx('corte');
      await this.damage(target, r.grade === 'falha' ? 1 : 2, r.grade, { flip: true });
    } else if (m.id === 'belisco' && target) {
      b.play('charge');
      const to = target.p.root.position.clone().add(new THREE.Vector3(-0.9, 0, 0.1));
      await this.hop(b.root, to, 0.4, 0.8);
      const r = await cmd.alternar(this.above(target.p.root, 2), 1.6, 'Alterne ← → para beliscar!');
      const hits = r.grade === 'exato' ? 2 : 1;
      for (let i = 0; i < hits && target.alive; i++) { b.play('hit', { restart: true }); sfx('corte'); await this.damage(target, 2, r.grade, {}); }
    } else if (m.id === 'bolha') {
      b.play('shut');
      const r = await cmd.segurar(this.above(b.root, 2.2), 'Sopre a bolha!');
      if (r.grade !== 'falha') { this.bubble = r.grade === 'exato' ? 2 : 1; this.tranca = true; sfx('pena_enche'); this.vfx.spawn('escudo', this.tomo.root.position.clone().setY(1)); this.numberAt(this.tomo.root, 'Bolha de maré!', 'info'); }
      else this.numberAt(b.root, 'A bolha estourou…', 'miss');
      await wait(0.5);
    } else if (m.id === 'maremoto') {
      b.play('spin');
      const r = await cmd.sequencia(this.above(b.root, 2.2), 4);
      const dmg = Math.max(1, Math.min(3, r.hits ?? 1));
      sfx('chuva'); this.view.shake(0.2, 0.3);
      for (const f of this.foes.filter((x) => x.alive)) { if (this.air(f)) { this.number(f, 'Alto demais', 'miss'); continue; } this.vfx.spawn('respingo', f.p.root.position.clone().setY(0.6)); await this.damage(f, dmg, r.grade, {}); if (f.alive && r.grade !== 'falha') await this.applyInk(f); }
    } else if (m.id === 'po_sombra') {
      b.play('spin');
      const r = await cmd.sequencia(this.above(b.root, 2.2), 4);
      sfx('veu');
      this.vfx.spawn('fumaca', new THREE.Vector3(3, 1.2, 0.5), { scale: 2.6 });
      const n = r.grade === 'falha' ? 0 : r.grade === 'exato' ? 2 : 1;
      if (n) for (const f of this.foes.filter((x) => x.alive)) { f.blind = Math.max(f.blind, n); this.refreshTag(f); this.number(f, n > 1 ? 'Cego por 2 ataques!' : 'Cego!', 'info'); }
      else this.numberAt(b.root, 'O pó voou pro lado…', 'miss');
      await wait(0.5);
    } else if (m.id === 'casulo') {
      b.play('shut');
      const r = await cmd.segurar(this.above(b.root, 2.2), 'Teça o casulo!');
      if (r.grade !== 'falha') { this.veiled = r.grade === 'exato' ? 2 : 1; this.setTomoVeiled(true); sfx('veu'); this.numberAt(this.tomo.root, this.veiled > 1 ? 'Invisível (2 ataques)' : 'Invisível!', 'info'); }
      else this.numberAt(b.root, 'O véu rasgou…', 'miss');
      await wait(0.5);
    } else if (m.id === 'raio_lua' && target) {
      b.play('charge');
      const r = await cmd.mira(this.above(target.p.root, 1.6));
      sfx('flash');
      this.vfx.spawn('brilho', target.p.root.position.clone().setY(1.2), { scale: 1.8 });
      await this.damage(target, r.grade === 'falha' ? 1 : 3, r.grade, { noDef: r.grade !== 'falha' });
    } else if (m.id === 'areia') {
      b.play('charge');
      const r = await cmd.alternar(this.above(b.root, 2.2), 1.8, 'Alterne ← → para levantar areia!');
      this.vfx.spawn('fumaca', new THREE.Vector3(3, 1, 0.5), { scale: 2.4 });
      sfx('arremesso');
      if (r.grade !== 'falha') for (const f of this.foes.filter((x) => x.alive)) { f.blind = 1; this.refreshTag(f); this.number(f, 'Cego!', 'info'); }
      else this.numberAt(b.root, 'Pouca areia…', 'miss');
      await wait(0.5);
    } else if (m.id === 'faro') {
      b.play('read');
      const r = await cmd.sequencia(this.above(b.root, 2.2), 3);
      const got = Math.max(1, Math.min(4, (r.hits ?? 0) + (r.grade === 'exato' ? 1 : 0)));
      const st = G2.state.stats; st.tinta = Math.min(st.tintaMax, st.tinta + got); hud.refresh();
      sfx('nanquim');
      this.numberAt(this.tomo.root, `+${got} Tinta`, 'ink');
      await wait(0.5);
    } else if (m.id === 'chifrada' && target) {
      await b.once('windup');
      b.play('charge');
      const to = target.p.root.position.clone().add(new THREE.Vector3(-1.0, 0, 0.1));
      const mv = tw.run(0.5, (k) => b.root.position.lerpVectors(home, to, k), 'inQuad');
      const r = await cmd.momento(this.above(target.p.root, 1.8), 0.5);
      await mv;
      b.play('hit', { restart: true });
      sfx('investida');
      await this.damage(target, r.grade === 'falha' ? 1 : 2, r.grade, { flip: true });
    } else if (m.id === 'casco') {
      b.play('spin');
      const r = await cmd.sequencia(this.above(b.root, 2.2), 3);
      const dmg = Math.max(1, Math.min(3, r.hits ?? 1));
      for (const f of this.foes.filter((x) => x.alive)) {
          if (this.air(f)) { this.number(f, 'No alto!', 'miss'); continue; }
        const to = f.p.root.position.clone().add(new THREE.Vector3(-0.8, 0, 0.1));
        await tw.run(0.25, (k) => b.root.position.lerpVectors(b.root.position.clone(), to, k));
        sfx('investida');
        await this.damage(f, dmg, r.grade, {});
      }
    } else if (m.id === 'lampiao') {
      b.play('charge');
      const r = await cmd.segurar(this.above(b.root, 2.2), 'Encha a lanterna!');
      const heal = r.grade === 'exato' ? 4 : r.grade === 'ok' ? 3 : 1;
      const st = game.state.stats;
      st.vigor = Math.min(st.vigorMax, st.vigor + heal);
      hud.refresh();
      sfx('cura');
      this.vfx.spawn('brilho', this.tomo.root.position.clone().setY(1.4), { scale: 1.4 });
      this.vfx.spawn('coracao', this.tomo.root.position.clone().setY(1.6));
      this.numberAt(this.tomo.root, `+${heal}`, 'heal');
      if (r.grade === 'exato') this.addMeter(rules.meterGain.exato);
      await wait(0.6);
    } else if (m.id === 'tranca') {
      b.play('shut');
      const r = await cmd.alternar(this.above(b.root, 2.2), 1.6, 'Alterne ← → para fechar o casco!');
      if (r.grade !== 'falha') { this.tranca = true; sfx('armadura'); this.vfx.spawn('escudo', this.tomo.root.position.clone().setY(1.2)); this.vfx.spawn('escudo', b.root.position.clone().setY(0.9)); await this.banner_('Tranca total!', 0.7); }
      else { sfx('erro'); await this.banner_('O casco emperrou…', 0.7); }
      // tranca lasts through the coming enemy phase (reset at the start of the next player turn)
      return void (await this.returnHome(b, home));
    }
    await this.returnHome(b, home);
  }

  private async swapPartner(): Promise<void> {
    const pt = partner();
    const others = G2.state.partners.filter((id) => id !== pt?.def.id);
    const id = others.length === 1 ? others[0] : await menu(others.map((o) => ({ label: PARTNERS[o].name, value: o, icon: 'equipe' })), { title: 'Trocar parceiro', cls: 'menu-battle' });
    if (!id) return;
    const old = this.buddy!;
    sfx('pagina');
    await tw.run(0.3, (k) => { old.root.rotation.x = -Math.PI / 2 * k; });
    old.dispose();
    G2.state.activePartner = id;
    const np = partner()!;
    const b = new Puppet(np.def.rig);
    for (const [lv, part] of Object.entries(np.def.levelPart ?? {})) b.showProp(part, np.level >= Number(lv));
    b.root.position.set(-5.5, 0.05, 0.3);
    b.face(1, true);
    this.root.add(b.root);
    this.buddy = b;
    b.root.rotation.x = -Math.PI / 2;
    await tw.run(0.4, (k) => { b.root.rotation.x = -Math.PI / 2 * (1 - k); }, 'outBack');
    if (np.hp <= 0) b.play('sleep'); else b.play('ready');
    this.refreshBuddy();
    await this.banner_(`${np.def.name} entrou no palco!`, 0.7);
  }

  private async returnHome(b: Puppet, home: THREE.Vector3): Promise<void> {
    this.partnerBonus = 0;
    b.play('walk');
    await tw.run(0.4, (k) => b.root.position.lerpVectors(b.root.position.clone(), home, k));
    b.face(1);
    b.play('ready');
  }

  private async hurtTomo(d: number, label?: string): Promise<void> {
    const st = game.state.stats;
    st.vigor = Math.max(0, st.vigor - d);
    if (d > 0) this.touched = true;
    hud.refresh();
    sfx('dano');
    this.view.shake(0.22, 0.3);
    this.vfx.spawn('dano', this.tomo.root.position.clone().add(new THREE.Vector3(0, 1.1, 0.3)));
    this.numberAt(this.tomo.root, label ? `${label} ${d}` : String(d), 'hurt');
    this.tomo.setExpression('worried');
    await this.tomo.once('hurt');
    this.tomo.setExpression(st.vigor <= 3 ? 'worried' : 'neutral');
    this.tomo.play(st.vigor > 0 ? 'ready' : 'ko');
  }

  // ================================================================== audience

  private async audienceMoment(): Promise<void> {
    if (this.meter < 25 || Math.random() > 0.2 || !this.foes.some((f) => f.alive)) return;
    const shown = this.doodles.filter((d) => d.shown);
    if (!shown.length) return;
    const d = shown[Math.floor(Math.random() * shown.length)];
    const tack = Math.random() < 0.35;
    await this.banner_(tack ? 'Um rabisco travesso jogou uma *tachinha*!' : 'A plateia jogou uma *borracha*!', 0.6);
    const obj = paperSprite('batalha/arremessos', tack ? 'tachinha' : 'borracha');
    obj.scale.setScalar(0.6);
    obj.position.copy(d.g.position).setY(0.8);
    this.root.add(obj);
    const lead = 0.8;
    const mv = this.hop(obj, this.tomo.root.position.clone().add(new THREE.Vector3(0.2, 1.3, 0.2)), lead, 2.5);
    const g = await cmd.pegar(this.above(this.tomo.root, 2.4), lead, tack);
    await mv;
    obj.removeFromParent();
    const st = game.state.stats;
    if (tack) {
      if (g === 'falha') await this.hurtTomo(1, 'Tachinha!');
      else { this.numberAt(this.tomo.root, 'Desviou!', 'info'); this.addMeter(4); }
    } else if (g !== 'falha') {
      st.vigor = Math.min(st.vigorMax, st.vigor + 1); hud.refresh();
      this.vfx.spawn('coracao', this.tomo.root.position.clone().setY(1.6)); sfx('cura');
      this.numberAt(this.tomo.root, '+1', 'heal');
    }
  }

  // ================================================================== boss

  private async bossIntro(): Promise<void> {
    const f = this.foes[0];
    this.examined.add(f.def.id);
    if (!game.state.bestiary.includes(f.def.id)) game.state.bestiary.push(f.def.id);
    unlockBeast(f.def.id);
    this.refreshTag(f);
    const subtitle: Record<string, string> = { traca_rainha: 'Soberana do Porão', guardiao_casca: 'Guardião das Lanternas', guilhotina: 'Agente do Encadernador', guilhotina2: 'Medida Dupla', guilhotina3: 'Régua Final', gaivota: 'Cortadora de Linhas', maestro: 'Regente das Tempestades', mariposa_lampiao: 'Ladra de Luz', cuco: 'A Hora Errada', colosso: 'Vigia do Oásis Parado' };
    const title = el('div', 'boss-title', `<div class="bt-paper"><span>${f.def.name}</span><small>${subtitle[f.def.id] ?? ''}</small></div>`);
    this.layer.appendChild(title);
    sfx('chefe_titulo');
    this.cheer();
    await wait(2.0);
    title.remove();
    await this.tip('boss1', f.def.examine, true);
  }

  private async bossPhase(f: Foe): Promise<void> {
    if (f.hp <= 4 && !this.furia) {
      this.furia = true;
      f.armor = 0; f.p.showProp('armor', false);
      f.grounded = 99;
      await this.banner_('A Traça-Rainha está *furiosa*!', 0.9);
      audio.swap('chefe_prologo_furia');
      sfx('rainha_grito');
      await tw.to(f.p.root.position, { y: 0.05 }, 0.4, 'outBounce');
      f.p.setExpression('angry');
      f.p.play('grounded');
      this.refreshTag(f);
      await this.tip('furia', 'Ela caiu de vez e vai atacar *duas vezes* por turno! Mas no chão, o *Carimbo* e a *Dobra Sanfona* acertam. Vai com tudo!', true);
    } else if (f.hp <= 10 && f.armor === 0 && f.armorDown === 0 && !this.tipsShown.has('armadura')) {
      await this.armorUp(f);
      await this.tip('armadura', 'Armadura de grampos! *Defesa 2*. Uma *defesa perfeita* contra o ataque dela vai trincar essa armadura!', true);
    }
  }

  private async armorUp(f: Foe): Promise<void> {
    f.armor = 2;
    f.p.showProp('armor', true);
    sfx('grampeia'); sfx('armadura');
    this.vfx.spawn('brilho', f.p.root.position.clone().add(new THREE.Vector3(0, 1.4, 0.5)), { scale: 1.3 });
    await this.banner_('Armadura de Grampos!', 0.8);
    this.refreshTag(f);
  }

  private async armorBreak(f: Foe): Promise<void> {
    f.armor = 0; f.armorDown = 2;
    f.p.showProp('armor', false);
    sfx('armadura_quebra');
    this.vfx.spawn('recortes', f.p.root.position.clone().add(new THREE.Vector3(0, 1.4, 0.5)), { scale: 1.4 });
    this.cheer();
    this.addMeter(10);
    await this.banner_('A armadura *trincou*!', 0.8);
    this.refreshTag(f);
  }

  // ================================================================== end

  private async victory(): Promise<void> {
    audio.play('vitoria', 0.2);
    if (hasBadge('marcador_seda')) { const s0 = G2.state.stats; s0.vigor = Math.min(s0.vigorMax, s0.vigor + 3); s0.tinta = Math.min(s0.tintaMax, s0.tinta + 3); hud.refresh(); }
    this.tomo.play('victory');
    this.ros.play('spin', { restart: true, onEnd: () => this.ros.play('idle') });
    this.cheer();
    const st = game.state.stats;
    let marcos = 0, folhas = 0;
    const drops: string[] = [];
    for (const f of this.foes) {
      const k = f.elite ? ELITE_REWARD : 1;
      marcos += rules.marcosFor(f.def.marcos * k, st.nivel, f.def.tier ?? 1);
      folhas += Math.round(f.def.folhas * k * (hasBadge('folha_dourada') ? 1.5 : 1) * (hasBadge('bussola_mar') ? 1.2 : 1) * (hasBadge('cofrinho') ? 2 : 1));
      for (const [it, ch] of f.def.drops ?? []) if (f.elite || Math.random() < ch) drops.push(it); // elites always drop
      if (f.elite && !(f.def.drops ?? []).length) drops.push('cha');
    }
    if (hasBadge('cofrinho')) marcos = 0;
    count('vitorias'); const eliteKills = this.foes.filter((f) => f.elite).length; if (eliteKills) count('elites', eliteKills);
    st.marcos += marcos;
    st.folhas += folhas;
    const hunt = recordKills(this.foes.map((f) => f.def.id));
    for (const d of drops) game.state.items[d] = (game.state.items[d] ?? 0) + 1;
    hud.refresh();
    const box = el('div', 'victory-card', `<div class="vc-title">Vitória!</div>
      <div class="vc-row">${icon('marcos')} <b>+${marcos}</b> Marcos${marcos === 0 ? ' <small>(fácil demais para você)</small>' : ''}</div>
      <div class="vc-row">${icon('folhas')} <b>+${folhas}</b> Folhas</div>
      ${drops.map((d) => `<div class="vc-row">${icon(ITEMS[d].icon)} ${ITEMS[d].name}</div>`).join('')}
      ${hunt.moved.map((h) => hunt.done.includes(h)
        ? `<div class="vc-row vc-hunt done">${icon('diario')} ${markup(`Caçada concluída: *${h.title}*`)} <b>+${h.marcos}</b> ${icon('marcos')} <b>+${h.folhas}</b> ${icon('folhas')}</div>`
        : `<div class="vc-row vc-hunt">${icon('diario')} ${markup(`Caçada *${h.title}*`)} <b>${huntCount(h)}/${h.count}</b></div>`).join('')}
      <div class="vc-hint">${btnLabels('{a}')}</div>`);
    this.layer.appendChild(box);
    await wait(0.6);
    await new Promise<void>((res) => {
      const l: Layer = { blocking: true, update: () => { if (input.pressed('a') || input.pressed('x')) { ui.pop(l); res(); } } };
      box.addEventListener('click', () => { ui.pop(l); res(); });
      ui.push(l);
      input.consume();
    });
    box.remove();
    while (st.marcos >= rules.LEVEL_MARCOS) await this.levelUp();
    checkAchievements();
  }

  private async levelUp(): Promise<void> {
    const st = game.state.stats;
    audio.play('subiu_nivel', 0.2);
    this.vfx.spawn('marco', this.tomo.root.position.clone().add(new THREE.Vector3(0, 2.6, 0.5)));
    this.vfx.spawn('dourados', this.tomo.root.position.clone().add(new THREE.Vector3(0, 1.4, 0.5)));
    const choice = await menu([
      { label: '+5 Vigor', value: 'vigor', icon: 'vigor', desc: `Vigor máximo ${st.vigorMax} → ${st.vigorMax + 5}` },
      { label: '+5 Tinta', value: 'tinta', icon: 'tinta', desc: `Tinta máxima ${st.tintaMax} → ${st.tintaMax + 5}` },
      { label: '+3 Selos', value: 'selos', icon: 'selos', desc: `Capacidade de emblemas ${st.selos} → ${st.selos + 3}` },
    ], { title: `Marco alcançado! *Nível ${st.nivel + 1}*`, cls: 'menu-levelup', cancel: false });
    rules.levelUp(st, (choice ?? 'vigor') as 'vigor' | 'tinta' | 'selos');
    hud.refresh();
    this.vfx.spawn('selo',this.tomo.root.position.clone().add(new THREE.Vector3(0,1,.4)));
    sfx('item_raro');
  }

  private async defeat(): Promise<void> {
    audio.play('derrota', 0.3);
    this.tomo.play('ko');
    await wait(1.4);
  }
}

void PPU;
