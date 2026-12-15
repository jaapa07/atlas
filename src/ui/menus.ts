/** Pause binder (fichário), options with key remapping, save slots, touch controls. */
import { rigPortrait } from './gallery';
import { LEVEL_MARCOS } from '../battle/rules';
import { ACHIEVEMENTS } from '../core/achievements';
import { input, RUN_PUSH, BUTTONS, keyName, DEFAULT_KEYS, type Btn } from '../core/input';
import { audio, sfx } from '../core/audio';
import { game, saveOptions, readSlot, writeSlot, SLOTS, effectiveQuality, type GameState } from '../core/state';
import { getLang, tr } from '../core/i18n';

/** Display hooks the boot code fills in (the view lives in main). */
export const display = { setQuality: (_q: 'alta' | 'leve'): void => undefined };

const canFullscreen = (): boolean => !!document.documentElement.requestFullscreen;
/** Asks the service worker to store every file; progress shows as toasts. */
function cacheAll(): void {
  const sw = navigator.serviceWorker;
  if (!sw?.controller) return;
  const onMsg = (e: MessageEvent): void => {
    const d = e.data as { type?: string; done?: number; total?: number; failed?: number };
    if (d?.type !== 'cache-progress') return;
    if (d.done === d.total) { toast(d.failed?'Download incompleto. Confira a conexão e tente novamente.':'Atlas disponível offline.'); sw.removeEventListener('message', onMsg); }
    else if ((d.done ?? 0) % 250 === 0) toast(`Baixando… ${Math.round(((d.done ?? 0) / (d.total ?? 1)) * 100)}%`);
  };
  sw.addEventListener('message', onMsg);
  sw.controller.postMessage({ type: 'cache-all' });
  toast('Baixando o Atlas para jogar offline…');
}

/** Full screen, and on phones lock to landscape where the browser allows it. */
export async function toggleFullscreen(): Promise<void> {
  try {
    if (document.fullscreenElement) { await document.exitFullscreen(); return; }
    await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
    await o.lock?.('landscape').catch(() => undefined);
  } catch { /* not allowed here (iOS Safari, iframes) */ }
}
import { ROOMS } from '../data/rooms';
import { ITEMS, KEY_ITEMS } from '../data/items';
import { TECHNIQUES, ATLAS_TECHNIQUES } from '../data/techniques';
import { ENEMIES } from '../data/enemies';
import { test } from '../core/cond';
import { ui, el, menu, markup, toast, type Layer, type MenuItem, confirm, btnLabels, NAMES } from './ui';
import { icon } from './icons';
import { hud } from './hud';
import { BADGES } from '../data/badges';
import { SHOPS } from '../data/shops';
import { QUESTS } from '../data/quests';
import type { HuntDef } from '../data/hunts';
import { huntsOpen, huntDone, huntCount } from '../core/hunts';
import { PARTNERS } from '../data/partners';
import { toggleBadge, selosUsed, partner, setPartnerHp } from '../core/party';
import { RECIPES, type Recipe } from '../data/recipes';

const fmtTime = (s: number): string => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return `${h}h${String(m).padStart(2, '0')}`; };

export function slotLabel(s: GameState | null): string {
  if (!s) return '<i>— página em branco —</i>';
  return `${ROOMS[s.room]?.name ?? s.room} · Nível ${s.stats.nivel} · ${fmtTime(s.playTime)}${s.mode === 'dificil' ? ` · ${tr('Difícil')}` : ''}${s.ngplus ? ` · NG+${s.ngplus > 1 ? s.ngplus : ''}` : ''}`;
}

/** Choose a slot to write. Resolves true if saved. */
export async function saveSlots(): Promise<boolean> {
  const items: MenuItem<number>[] = SLOTS.map((n) => ({ label: `Caderno ${n}`, value: n, icon: 'salvar', note: slotLabel(readSlot(n)) }));
  const n = await menu(items, { title: 'Salvar em qual caderno?', cls: 'menu-slots', start: game.slot - 1 });
  if (n === null) return false;
  if (readSlot(n) && n !== game.slot && !(await confirm('Escrever por cima deste caderno?'))) return false;
  game.slot = n;
  writeSlot(n, game.state);
  sfx('salvou');
  toast('Progresso salvo no *Marcador*!', 'salvar');
  return true;
}

// ------------------------------------------------------------------ objectives

export function objective(): string {
  const f = game.state.flags;
  if (!f.intro) return 'Conhecer a Vila do Compasso.';
  if (!f.pena) return 'Buscar a *Pena de Cartógrafo* na Oficina da Mestra Odila, na Rua da Oficina.';
  if (!f.ponte_rua) return 'Redesenhar o *rasgo* da Rua da Oficina com a Pena.';
  if (!f.porao_liberado) return 'Falar com *Dona Brochura* no Largo da Biblioteca.';
  if (!f.portao_aberto) return 'Atravessar o Porão da Biblioteca e abrir o *portão* dos arquivos.';
  if (!f.chefe_prologo) return 'Enfrentar quem se esconde na *Câmara do Casulo*.';
  if (!f.prologo_fim) return 'Devolver a *Página da Vila* ao monumento da Praça.';
  return 'Prólogo concluído! O caminho para o *Bosque das Lanternas* abre no Capítulo 1.';
}

/** Diário: the Caçadas list, open ones first, with progress and reward. */
function huntsHtml(): string {
  const list = huntsOpen().sort((a, b) => Number(huntDone(a)) - Number(huntDone(b)) || b.chapter - a.chapter);
  if (!list.length) return '';
  const names = (h: HuntDef): string => h.targets.map((id) => tr(ENEMIES[id]?.name ?? id)).join(', ');
  return `<h3>Caçadas</h3>${list.map((h) => huntDone(h)
    ? `<p>✔ <b>${h.title}</b></p>`
    : `<p>• <b>${h.title}</b> <b class="hunt-n">${huntCount(h)}/${h.count}</b><br><small>${markup(`Derrote: ${names(h)}`)}<br>${markup(`Onde: ${h.where}`)}<br>${markup(`Recompensa: ${h.marcos} Marcos e ${h.folhas} Folhas`)}</small></p>`).join('')}`;
}

// ------------------------------------------------------------------ pause binder

export function pauseMenu(onTitle: () => void): Promise<void> {
  return new Promise((resolve) => {
    const tabs = [
      { id: 'equipe', label: 'Equipe', ic: 'equipe' },
      { id: 'itens', label: 'Itens', ic: 'itens' },
      ...(game.state.badges.length ? [{ id: 'emblemas', label: 'Emblemas', ic: 'emblemas' }] : []),
      { id: 'atlas', label: 'Atlas', ic: 'atlas' },
      { id: 'diario', label: 'Diário', ic: 'diario' },
      { id: 'conquistas', label: 'Conquistas', ic: 'selos' },
      { id: 'opcoes', label: 'Opções', ic: 'opcoes' },
    ];
    let tab = 0;
    const box = el('div', 'binder');
    const tabBar = el('div', 'binder-tabs');
    const page = el('div', 'binder-page');
    // footer: tappable buttons (the touch A/B pad is covered by the binder), plus the key hint on keyboards
    const foot = el('div', 'binder-foot');
    const keyHint = el('span', 'bf-keys', `${btnLabels('{left}')}/${btnLabels('{right}')} trocar aba · `.replace('{left}', '←').replace('{right}', '→'));
    const actBtn = el('button', 'bf-btn bf-act', '');
    const closeBtn = el('button', 'bf-btn', '');
    actBtn.type = 'button'; closeBtn.type = 'button';
    foot.append(keyHint, actBtn, closeBtn);
    const xBtn = el('button', 'binder-x', '✕');
    xBtn.type = 'button'; xBtn.setAttribute('aria-label', 'Fechar');
    const ACTION: Record<string, string> = { itens: 'Usar item', emblemas: 'Equipar emblemas', opcoes: 'Abrir opções' };
    tabs.forEach((t, i) => {
      const b = el('button', 'tab', `${icon(t.ic)}<span>${t.label}</span>`);
      b.type = 'button';
      b.addEventListener('click', () => { tab = i; render(); });
      tabBar.appendChild(b);
    });
    box.append(tabBar, page, foot, xBtn);
    const render = (): void => {
      [...tabBar.children].forEach((c, i) => c.classList.toggle('on', i === tab));
      page.innerHTML = renderTab(tabs[tab].id);
      const id = tabs[tab].id;
      const act = id === 'equipe' && game.state.partners.length > 1 ? 'Trocar parceiro' : ACTION[id];
      actBtn.innerHTML = act ? `<span>${btnLabels('{a}')} ${act}</span>` : '';
      actBtn.style.display = act ? '' : 'none';
      closeBtn.innerHTML = `<span>${btnLabels('{b}')} Fechar</span>`;
    };
    let busy = false;
    const open = async (): Promise<void> => {
      busy = true;
      const id = tabs[tab].id;
      if (id === 'itens') await useFieldItem();
      else if (id === 'equipe' && game.state.partners.length > 1) await switchPartner();
      else if (id === 'emblemas') await badgeMenu();
      else if (id === 'opcoes') { const r = await optionsMenu(true); if (r === 'titulo') { close(); onTitle(); return; } }
      render();
      busy = false;
    };
    const close = (): void => { ui.pop(layer); audio.setDuck(1); resolve(); };
    const layer: Layer = {
      blocking: true, el: box,
      update: () => {
        if (busy) return;
        if (input.pressed('left')) { tab = (tab - 1 + tabs.length) % tabs.length; sfx('ui_page'); render(); }
        else if (input.pressed('right')) { tab = (tab + 1) % tabs.length; sfx('ui_page'); render(); }
        else if (input.pressed('a')) void open();
        else if (input.pressed('b') || input.pressed('start')) { sfx('ui_back'); close(); }
      },
    };
    page.addEventListener('click', (e) => {
      if (busy) return;
      // Itens: only the Bolsa page (left) opens the use menu; the key items page (right) is just for reading
      if (tabs[tab].id === 'itens') { const card = (e.target as HTMLElement).closest('.bp-card'); if (!card || card !== page.querySelector('.bp-card')) return; }
      void open();
    });
    actBtn.addEventListener('click', (e) => { e.stopPropagation(); if (!busy) { sfx('ui_ok'); void open(); } });
    const tapClose = (e: Event): void => { e.stopPropagation(); if (!busy) { sfx('ui_back'); close(); } };
    closeBtn.addEventListener('click', tapClose); xBtn.addEventListener('click', tapClose);
    audio.setDuck(0.5);
    sfx('fichario');
    ui.push(layer);
    input.consume();
    render();
  });
}

function partnerCard(): string {
  const p = partner();
  if (!p) return '';
  const moves = p.def.moves.filter((m) => m.minLevel <= p.level);
  return `<div class="bp-card"><div class="hero-stamp">${rigPortrait(p.def.rig,93,false,p.level)}</div><h3>${p.def.name}</h3><p class="sub">Parceiro · Nível ${p.level}/3 · ${icon('vigor')} ${p.hp}/${p.max}</p>
    <p><b>${p.def.verb}</b> (${btnLabels('{y}')}): ${markup(p.def.verbDesc)}</p>
    ${moves.map((m) => `<p><b>${m.name}</b> <small>${m.cost ? `${m.cost} Tinta` : 'grátis'}</small><br>${markup(m.desc)}</p>`).join('')}
    <p class="hint">${tr('Retalhos Raros')}: ${game.state.items.retalho_raro ?? 0}. ${tr('Use na Oficina para subir de nível.')}${game.state.partners.length > 1 ? ` ${btnLabels('{a}')} ${tr('trocar parceiro.')}` : ''}</p></div>`;
}

function renderTab(id: string): string {
  const s = game.state, st = s.stats;
  if (id === 'equipe') {
    const techs = s.techniques.map((t) => TECHNIQUES[t]).filter(Boolean);
    const atlas = Object.values(ATLAS_TECHNIQUES).filter((t) => s.flags[t.flag]);
    return `<div class="bp-cols"><div class="bp-card"><div class="hero-stamp">${rigPortrait('tomo',98,false,st.nivel)}<div>${[1,2,3,4,5].map(v=>v<=st.nivel?'◆':'◇').join('')}</div></div><h3>Tomo Ruma</h3><p class="sub">Cartógrafo aprendiz · Nível ${st.nivel}</p>
      <ul class="stats"><li>${icon('vigor')} Vigor <b>${st.vigor}/${st.vigorMax}</b></li><li>${icon('tinta')} Tinta <b>${st.tinta}/${st.tintaMax}</b></li>
      <li>${icon('selos')} Selos <b>${st.selos}</b></li><li>${icon('marcos')} Marcos <b>${st.marcos}/${LEVEL_MARCOS}</b></li><li>${icon('folhas')} Folhas <b>${st.folhas}</b></li><li>${icon('nanquim')} Nanquim <b>${s.nanquim}/${s.nanquimMax}</b></li></ul></div>
      <div class="bp-card"><h3>Técnicas</h3>${techs.map((t) => `<p><b>${t.name}</b> <small>${t.cost} Tinta</small><br>${markup(t.desc)}</p>`).join('') || '<p>Nenhuma ainda.</p>'}
      ${atlas.length ? `<h3>Técnicas de Atlas</h3>${atlas.map((t) => `<p><b>${t.name}</b><br>${markup(t.desc)}</p>`).join('')}` : ''}
      ${s.flags.rosinha ? '<h3>Rosinha</h3><p>Bússola do Atlas. Lê fichas de inimigos (<b>Examinar</b>) e dá dicas com o botão de dica.</p>' : ''}</div>
      ${partnerCard()}</div>`;
  }
  if (id === 'itens') {
    const its = Object.entries(s.items).filter(([k, n]) => ITEMS[k] && n > 0);
    const keys = Object.entries(s.items).filter(([k, n]) => KEY_ITEMS[k] && n > 0);
    its.sort(([a],[b])=>Number(ITEMS[b].field)-Number(ITEMS[a].field) || ITEMS[a].name.localeCompare(ITEMS[b].name));
    return `<div class="bp-cols bag"><div class="bp-card"><h3>Bolsa <small>×${its.reduce((sum,[,n])=>sum+n,0)}</small></h3>${its.map(([k, n]) => `<p class="supply ${ITEMS[k].kind}"><span class="qty">×${n}</span>${icon(ITEMS[k].icon)} <b>${ITEMS[k].name}</b><br><small>${markup(ITEMS[k].desc)}</small></p>`).join('') || '<p>Vazia.</p>'}<p class="hint">${btnLabels('{a}')} usar um item de cura</p></div>
      <div class="bp-card"><h3>Objetos importantes</h3>${keys.map(([k]) => `<p>${icon(KEY_ITEMS[k].icon)} <b>${KEY_ITEMS[k].name}</b><br><small>${markup(KEY_ITEMS[k].desc)}</small></p>`).join('') || '<p>Nenhum.</p>'}</div></div>`;
  }
  if (id === 'emblemas') {
    return `<div class="bp-card wide"><h3>Emblemas</h3><p class="sub">Selos usados: <b>${selosUsed()}/${st.selos}</b></p>
      <div class="badge-grid">${s.badges.map((b) => { const d = BADGES[b]; return `<div class="badge ${s.equipped.includes(b) ? 'eq' : ''}"><span class="bdg" style="--c:${d.color}">${icon('emblemas')}</span><b>${d.name}</b><small>${d.cost} selo${d.cost > 1 ? 's' : ''}</small><span>${markup(d.desc)}</span></div>`; }).join('')}</div>
      <p class="hint">${btnLabels('{a}')} ${tr('equipar / tirar')}</p></div>`;
  }
  if (id === 'atlas') return atlasMap(s);
  if (id === 'diario') {
    const best = s.bestiary.map((b) => ENEMIES[b]).filter(Boolean);
    return `<div class="bp-cols"><div class="bp-card"><h3>Objetivo</h3><p class="goal">${markup(objective())}</p><h3>Pedidos</h3>${Object.entries(s.quests).map(([q, st2]) => `<p>${st2 === 'feita' ? '✔' : '•'} <b>${QUESTS[q]?.title ?? q}</b>${st2 === 'feita' ? '' : `<br><small>${markup(QUESTS[q]?.desc ?? '')}</small>`}</p>`).join('') || '<p>Nenhum pedido aceito. Veja o Quadro de Pedidos na Praça.</p>'}${huntsHtml()}<h3>Tempo de jogo</h3><p>${fmtTime(s.playTime)}</p></div>
      <div class="bp-card"><h3>Bestiário</h3>${best.map((e) => `<p><b>${e.name}</b> <small>Vigor ${e.hp} · Ataque ${e.atk} · Defesa ${e.def}</small><br>${markup(e.card)}</p>`).join('') || '<p>Examine inimigos com a Rosinha para preencher.</p>'}</div></div>`;
  }
  if (id === 'conquistas') {
    const got = ACHIEVEMENTS.filter((a) => s.flags[`conq_${a.id}`]).length;
    return `<div class="bp-card wide"><h3>Conquistas</h3><p class="sub">Carimbos: <b>${got}/${ACHIEVEMENTS.length}</b>${s.mode === 'dificil' ? ` · <b>${tr('Difícil')}</b>` : ''}${s.ngplus ? ` · <b>${tr('Novo Jogo+')} ${s.ngplus}</b>` : ''}</p>
      <div class="badge-grid stamps">${ACHIEVEMENTS.map((a) => { const on = !!s.flags[`conq_${a.id}`]; return `<div class="badge stamp ${on ? 'eq' : 'off'}"><span class="bdg" style="--c:${on ? a.color : '#b9ad9a'}">${icon('selos')}</span><b>${on ? a.name : '???'}</b><span>${markup(a.desc)}</span></div>`; }).join('')}</div></div>`;
  }
  return `<div class="bp-card wide"><h3>Opções</h3><p>${btnLabels('{a}')} para abrir áudio, texto, acessibilidade e controles.</p></div>`;
}

async function switchPartner(): Promise<void> {
  if (game.state.guest) { toast(`*${PARTNERS[game.state.guest].name}* está acompanhando você nesta missão. Termine a missão para trocar.`, 'equipe'); sfx('erro'); return; }
  const id = await menu(game.state.partners.map((p) => ({ label: PARTNERS[p].name, value: p, icon: 'equipe', right: p === game.state.activePartner ? 'Ativo' : '', desc: PARTNERS[p].verbDesc })), { title: 'Parceiro ativo' });
  if (!id || id === game.state.activePartner) return;
  game.state.activePartner = id;
  sfx('ui_ok');
  toast(`*${PARTNERS[id].name}* agora acompanha você.`, 'equipe');
  partnerChanged?.();
}
export let partnerChanged: (() => void) | null = null;
export function onPartnerChanged(f: () => void): void { partnerChanged = f; }

/** Loads a saved badge set: unequips everything, then equips the set in order while Selos last. */
function loadLoadout(i: number): number {
  for (const b of [...game.state.equipped]) toggleBadge(b);
  let n = 0;
  for (const b of game.state.loadouts[i] ?? []) if (game.state.badges.includes(b) && toggleBadge(b)) n++;
  return n;
}

async function loadoutMenu(i: number): Promise<void> {
  const set = game.state.loadouts[i] ?? [];
  const names = set.map((b) => BADGES[b]?.name).filter(Boolean).join(', ') || tr('vazio');
  const v = await menu([
    { label: 'Usar este conjunto', value: 'load', icon: 'emblemas', desc: names, disabled: !set.length },
    { label: 'Guardar os emblemas atuais aqui', value: 'save', icon: 'salvar', desc: game.state.equipped.map((b) => BADGES[b].name).join(', ') || tr('nenhum equipado') },
  ], { title: `Conjunto ${i + 1}` });
  if (v === 'load') { const n = loadLoadout(i); sfx('carimbo_ui'); hud.refresh(); toast(n < set.length ? `Conjunto ${i + 1}: ${n} de ${set.length} emblemas (Selos insuficientes)` : `Conjunto ${i + 1} equipado!`, 'emblemas'); }
  else if (v === 'save') { game.state.loadouts[i] = [...game.state.equipped]; sfx('carimbo_ui'); toast(`Conjunto ${i + 1} guardado.`, 'emblemas'); }
}

async function badgeMenu(): Promise<void> {
  let start = 0;
  game.state.loadouts ??= [[], [], []];
  for (;;) {
    const st = game.state.stats;
    const sets: MenuItem<string>[] = [0, 1, 2].map((i) => ({ label: `Conjunto ${i + 1}`, value: `set:${i}`, icon: 'salvar', right: `${game.state.loadouts[i]?.length ?? 0}`, desc: (game.state.loadouts[i] ?? []).map((b) => BADGES[b]?.name).join(', ') || 'Vazio: guarde aqui os emblemas que estão equipados.' }));
    const items: MenuItem<string>[] = [...sets, ...game.state.badges.map((b) => ({ label: BADGES[b].name, value: b, icon: 'emblemas', right: `${game.state.equipped.includes(b) ? '✔ ' : ''}${BADGES[b].cost}`, desc: BADGES[b].desc }))];
    const v = await menu(items, { title: `Emblemas · Selos ${selosUsed()}/${st.selos}`, start });
    if (!v) return;
    start = items.findIndex((i) => i.value === v);
    if (v.startsWith('set:')) { await loadoutMenu(+v.slice(4)); continue; }
    if (toggleBadge(v)) { sfx('carimbo_ui'); hud.refresh(); }
    else { sfx('erro'); toast('Selos insuficientes. Tire outro emblema ou suba de nível.'); }
  }
}

/** Shop: buy items and badges with Folhas. */
export async function shopMenu(id: string): Promise<void> {
  const sh = SHOPS[id];
  let start = 0;
  for (;;) {
    const f = game.state.stats.folhas;
    const items: MenuItem<string>[] = [
      ...sh.items.map((i) => ({ label: ITEMS[i].name, value: `i:${i}`, icon: ITEMS[i].icon, right: `${ITEMS[i].price}`, rightIcon: 'folhas', desc: `${tr(ITEMS[i].desc)} <i>(${tr('tem')} ${game.state.items[i] ?? 0})</i>`, disabled: f < ITEMS[i].price })),
      ...sh.badges.filter((b) => !game.state.badges.includes(b)).map((b) => ({ label: `Emblema: ${BADGES[b].name}`, value: `b:${b}`, icon: 'emblemas', right: `${BADGES[b].price}`, rightIcon: 'folhas', desc: `${BADGES[b].desc} · custa ${BADGES[b].cost} selo(s)`, disabled: f < BADGES[b].price })),
    ];
    const v = await menu(items, { title: `${sh.name} · [[ic:folhas]] ${f}`, cls: 'menu-shop', start });
    if (!v) return;
    start = items.findIndex((i) => i.value === v);
    const [kind, key] = v.split(':');
    if (kind === 'i') { game.state.stats.folhas -= ITEMS[key].price; game.state.items[key] = (game.state.items[key] ?? 0) + 1; toast(`Comprou *${ITEMS[key].name}*.`, ITEMS[key].icon); }
    else { game.state.stats.folhas -= BADGES[key].price; game.state.badges.push(key); toast(`Comprou o emblema *${BADGES[key].name}*!`, 'emblemas'); }
    sfx('folha');
    hud.refresh();
  }
}

// ------------------------------------------------------------------ Atlas map

const REGION_NAMES: Record<string, string> = {
  vila: 'Vila do Compasso', porao: 'Porão da Biblioteca', bosque: 'Bosque das Lanternas', deserto: 'Deserto dos Relógios', cidade: 'Cidade Suspensa',
  teatro: 'Teatro dos Ecos', arquipelago: 'Arquipélago de Tinta', ferrovia: 'Ferrovia de Cristal', espelhos: 'Montanha dos Espelhos', arquivo: 'Arquivo do Mundo',
};

/** The current region drawn from the rooms themselves: side exits make the rows, back/front paths and doors hang off each room. */
function atlasMap(s: GameState): string {
  const here = ROOMS[s.room];
  const R = here.region;
  const inR = Object.values(ROOMS).filter((r) => r.region === R);
  const left = (e: { x1: number }): boolean => e.x1 <= -12.3;
  const right = (e: { x0: number }): boolean => e.x0 >= 12.3;
  const nextRight = (id: string): string | undefined => ROOMS[id].exits.find((e) => right(e) && ROOMS[e.to]?.region === R)?.to;
  const hasLeftIn = (id: string): boolean => ROOMS[id].exits.some((e) => left(e) && ROOMS[e.to]?.region === R);
  // rows: chains of rooms joined left ↔ right
  const placed = new Set<string>();
  const rows: string[][] = [];
  const chain = (start: string): void => {
    const row: string[] = [];
    for (let id: string | undefined = start; id && !placed.has(id); id = nextRight(id)) { placed.add(id); row.push(id); }
    if (row.length) rows.push(row);
  };
  for (const r of inR) if (!hasLeftIn(r.id)) chain(r.id);
  for (const r of inR) chain(r.id); // loops, if any
  rows.sort((a, b) => Number(b.includes(s.room)) - Number(a.includes(s.room)) || b.length - a.length);
  // saves from before room tracking: a region whose chapter is over counts as explored
  const REGION_DONE: Record<string, string> = { vila: 'prologo_fim', porao: 'prologo_fim', bosque: 'cap1_fim', deserto: 'cap2_fim', cidade: 'cap3_fim', teatro: 'cap4_fim', arquipelago: 'cap5_fim', ferrovia: 'cap6_fim', espelhos: 'cap7_fim', arquivo: 'cap8_fim' };
  const seen = (id: string): boolean => s.seen.includes(id) || id === s.room || !!s.flags[REGION_DONE[ROOMS[id].region] ?? ''];
  // a place next to one you've been to shows its name (you can see the way there); farther ones stay unexplored
  const links = (id: string): string[] => [...ROOMS[id].exits.map((e) => e.to), ...ROOMS[id].objects.flatMap((o) => ((o.kind === 'door' || o.kind === 'gate') && o.to ? [o.to] : []))].filter((t) => ROOMS[t]);
  const near = new Set(Object.keys(ROOMS).filter(seen).flatMap(links));
  const name = (id: string): string => (seen(id) || near.has(id) ? tr(ROOMS[id].name) : '???');
  const branches = (id: string): string => {
    const r = ROOMS[id];
    const out: string[] = [];
    for (const e of r.exits) {
      if (left(e) || right(e) || !ROOMS[e.to]) continue;
      out.push(`<span class="map-branch">${e.z1 <= -2 ? '↑ ' + tr('fundo') : '↓ ' + tr('frente')}: ${name(e.to)}</span>`);
    }
    for (const o of r.objects) {
      if ((o.kind === 'door' || o.kind === 'gate') && o.to && ROOMS[o.to]) out.push(`<span class="map-branch">${icon('seta')} ${tr('porta')}: ${name(o.to)}</span>`);
    }
    return out.join('');
  };
  const cell = (id: string): string => `<div class="map-cell"><div class="map-room ${id === s.room ? 'here' : ''} ${seen(id) ? '' : 'unseen'}">${name(id)}${id === s.room ? `<span class="you">${icon('tatica')}</span>` : ''}</div>${branches(id)}</div>`;
  const edge = (id: string, side: 'L' | 'R'): string => {
    const e = ROOMS[id].exits.find((x) => (side === 'L' ? left(x) : right(x)) && ROOMS[x.to] && ROOMS[x.to].region !== R);
    if (!e) return '';
    const reg = REGION_NAMES[ROOMS[e.to].region] ?? '';
    return `<span class="map-edge">${side === 'L' ? '← ' : ''}${tr(reg)}${side === 'R' ? ' →' : ''}</span>`;
  };
  const rowHtml = (row: string[]): string => `<div class="map-row">${edge(row[0], 'L')}${row.map(cell).join('<span class="map-link">—</span>')}${edge(row[row.length - 1], 'R')}</div>`;
  const pages = ['prologo_fim', 'cap1_fim', 'cap2_fim', 'cap3_fim', 'cap4_fim', 'cap5_fim', 'cap6_fim', 'cap7_fim', 'cap8_fim'].filter((f) => s.flags[f]).length;
  const known = inR.filter((r) => seen(r.id)).length;
  return `<div class="bp-card wide"><h3>${tr(REGION_NAMES[R] ?? R)}</h3>
    <p class="sub">${tr('Você está em')} <b>${tr(here.name)}</b> · ${tr('lugares explorados')}: <b>${known}/${inR.length}</b></p>
    <div class="map-rows">${rows.map(rowHtml).join('')}</div>
    <p class="sub">${tr('Páginas do Atlas restauradas')}: <b>${pages}/9</b></p></div>`;
}

/** Quadro de Pedidos: read and accept side missions. */
export async function questBoard(): Promise<void> {
  // quests that begin in a scene (talk: true) only show up once started there
  const avail = Object.values(QUESTS).filter((q) => q.chapter <= Math.max(1, game.state.chapter) && (!q.talk || game.state.quests[q.id]));
  let start = 0;
  for (;;) {
    const items: MenuItem<string>[] = avail.map((q) => {
      const st = game.state.quests[q.id];
      return { label: q.title, value: q.id, icon: 'diario', right: st === 'feita' ? 'Feito ✔' : st === 'ativa' ? 'Aceito' : 'Novo', desc: q.desc, foot: `Pedido de ${PARTNER_NAMES[q.giver] ?? q.giver}.` };
    });
    const v = await menu(items, { title: 'Quadro de Pedidos', cls: 'menu-board', start });
    if (!v) return;
    start = items.findIndex((i) => i.value === v);
    if (!game.state.quests[v]) { game.state.quests[v] = 'ativa'; sfx('carimbo_ui'); toast(`Pedido aceito: *${QUESTS[v].title}*`, 'diario'); }
  }
}

const PARTNER_NAMES: Record<string, string> = { ...NAMES, tecla: 'Tecla', brochura: 'Dona Brochura', lume: 'Lume', gaspar: 'Seu Gaspar', ...Object.fromEntries(Object.values(PARTNERS).map((p) => [p.id, p.name])) };

async function useFieldItem(): Promise<void> {
  const its = Object.entries(game.state.items).filter(([k, n]) => ITEMS[k]?.field && n > 0);
  if (!its.length) { sfx('erro'); return; }
  const id = await menu(its.map(([k, n]) => ({ label: ITEMS[k].name, value: k, icon: ITEMS[k].icon, right: `×${n}`, desc: ITEMS[k].desc })), { title: 'Usar item' });
  if (!id) return;
  const it = ITEMS[id], st = game.state.stats;
  const pt = partner();
  if (it.partner === 'only') {
    if (!pt) { toast('Nenhum parceiro na equipe.'); sfx('erro'); return; }
    if (pt.hp >= pt.def.hp[pt.level - 1]) { toast('Já está no máximo.'); sfx('erro'); return; }
  } else if ((it.heal && st.vigor >= st.vigorMax && !it.tinta && !(it.partner === 'also' && pt && pt.hp < pt.def.hp[pt.level - 1])) || (it.tinta && st.tinta >= st.tintaMax && !it.heal)) { toast('Já está no máximo.'); sfx('erro'); return; }
  game.state.items[id]--;
  if (it.heal && it.partner && pt) setPartnerHp(pt.hp + it.heal);
  if (it.heal && it.partner !== 'only') st.vigor = Math.min(st.vigorMax, st.vigor + it.heal);
  if (it.tinta) st.tinta = Math.min(st.tintaMax, st.tinta + it.tinta);
  sfx('cura');
  hud.refresh();
  toast(`Usou *${it.name}*.`, it.icon);
}

// ------------------------------------------------------------------ options

const pct = (v: number): string => `${'▮'.repeat(Math.round(v * 10))}${'▯'.repeat(10 - Math.round(v * 10))}`;

export async function optionsMenu(inGame: boolean): Promise<string | null> {
  const o = game.options;
  let start = 0;
  for (;;) {
    const items: MenuItem<string>[] = [
      { label: 'Música', value: 'music', right: pct(o.music), desc: '← → ajusta.' },
      { label: 'Efeitos', value: 'sfx', right: pct(o.sfx), desc: '← → ajusta.' },
      { label: 'Vozes de lápis', value: 'voice', right: pct(o.voice), desc: 'Os "blips" de fala de cada personagem.' },
      { label: 'Janela de precisão', value: 'precision', right: { normal: 'Normal', ampla: 'Ampla', assistida: 'Assistida' }[o.precision], desc: '*Ampla* alarga as janelas de tempo. *Assistida* acerta todos os comandos automaticamente. Também deixa os holofotes do mapa menos atentos.' },
      { label: 'Tamanho do texto', value: 'text', right: { normal: 'Normal', grande: 'Grande', enorme: 'Enorme' }[o.textSize] },
      { label: 'Velocidade do texto', value: 'speed', right: o.textSpeed >= 2 ? 'Rápida' : o.textSpeed <= 0.6 ? 'Lenta' : 'Normal' },
      { label: 'Alto contraste', value: 'contrast', right: o.contrast ? 'Ligado' : 'Desligado' },
      { label: 'Reduzir tremor de câmera', value: 'shake', right: o.reduceShake ? 'Ligado' : 'Desligado' },
      { label: 'Qualidade gráfica', value: 'quality', right: { auto: `Automática (${effectiveQuality('auto') === 'leve' ? 'leve' : 'alta'})`, alta: 'Alta', leve: 'Leve' }[o.quality], desc: '*Leve* desenha em resolução menor (até 1,5×) e sem sombras: mais fluido em celulares. As sombras mudam ao recarregar a página.' },
      ...(canFullscreen() ? [{ label: 'Tela cheia', value: 'fullscreen', right: document.fullscreenElement ? 'Ligada' : 'Desligada', desc: 'No celular, também trava a tela na horizontal.' }] : []),
      ...(navigator.serviceWorker?.controller ? [{ label: 'Baixar para jogar offline', value: 'offline', desc: 'Guarda todas as artes, músicas e sons no aparelho (cerca de 40 MB).' }] : []),
      { label: 'Idioma / Language', value: 'lang', right: getLang() === 'en' ? 'English' : 'Português', desc: 'Português ou English. O jogo recarrega a tela (o progresso salvo no Marcador continua).' },
      { label: 'Remapear teclado', value: 'keys', desc: 'Escolha a tecla principal de cada ação.' },
      ...(inGame ? [{ label: 'Voltar ao título', value: 'titulo', desc: 'O progresso desde o último Marcador será perdido.' }] : []),
    ];
    const lr = (dir: number, key: string): void => {
      const step = (v: number): number => Math.round(Math.min(1, Math.max(0, v + dir * 0.1)) * 10) / 10;
      if (key === 'music') { o.music = step(o.music); audio.refresh(); }
      else if (key === 'sfx') { o.sfx = step(o.sfx); sfx('ui_move'); }
      else if (key === 'voice') { o.voice = step(o.voice); audio.voice('rosinha'); }
      else return;
      saveOptions(o);
    };
    let focus = start;
    const res = await new Promise<string | null>((resolve) => {
      let live = true;
      const hook: Layer = { blocking: false, update: () => { if (!live) return; if (input.pressed('left')) { lr(-1, items[focus].value); refresh(); } if (input.pressed('right')) { lr(1, items[focus].value); refresh(); } } };
      const refresh = (): void => {
        const rows = document.querySelectorAll('.menu-options .mi-right');
        const vals = [pct(o.music), pct(o.sfx), pct(o.voice)];
        vals.forEach((v, i) => { if (rows[i]) rows[i].textContent = v; });
      };
      ui.push(hook);
      void menu(items, { title: 'Opções', cls: 'menu-options', start, onFocus: (i) => { focus = i; } }).then((v) => { live = false; ui.pop(hook); resolve(v); });
    });
    if (res === null) return null;
    start = items.findIndex((i) => i.value === res);
    if (res === 'precision') o.precision = o.precision === 'normal' ? 'ampla' : o.precision === 'ampla' ? 'assistida' : 'normal';
    else if (res === 'text') o.textSize = o.textSize === 'normal' ? 'grande' : o.textSize === 'grande' ? 'enorme' : 'normal';
    else if (res === 'speed') o.textSpeed = o.textSpeed >= 2 ? 0.6 : o.textSpeed <= 0.6 ? 1 : 2;
    else if (res === 'contrast') o.contrast = !o.contrast;
    else if (res === 'shake') o.reduceShake = !o.reduceShake;
    else if (res === 'quality') { o.quality = o.quality === 'auto' ? 'alta' : o.quality === 'alta' ? 'leve' : 'auto'; display.setQuality(effectiveQuality(o.quality)); }
    else if (res === 'fullscreen') await toggleFullscreen();
    else if (res === 'offline') cacheAll();
    else if (res === 'lang') { if (await confirm(getLang() === 'en' ? 'Switch to Português? The screen reloads (progress since the last Bookmark is lost).' : 'Mudar para English? A tela recarrega (o progresso desde o último Marcador se perde).')) { o.lang = getLang() === 'en' ? 'pt' : 'en'; saveOptions(o); location.reload(); return null; } }
    else if (res === 'keys') await remapMenu();
    else if (res === 'titulo') { if (await confirm('Voltar à tela de título?')) return 'titulo'; }
    applyOptions();
    saveOptions(o);
  }
}

const BTN_NAMES: Record<Btn, string> = { up: 'Cima', down: 'Baixo', left: 'Esquerda', right: 'Direita', a: 'Pular / Confirmar', b: 'Pena / Voltar', x: 'Interagir / Carimbo', y: 'Dica da Rosinha', start: 'Fichário (pausa)', run: 'Correr' };

async function remapMenu(): Promise<void> {
  let start = 0;
  for (;;) {
    const items: MenuItem<string>[] = [
      ...BUTTONS.map((b) => ({ label: BTN_NAMES[b], value: b as string, right: keyName(input.keys[b][0] ?? '?') })),
      { label: 'Restaurar padrão', value: 'reset' },
    ];
    const v = await menu(items, { title: 'Remapear teclado', cls: 'menu-options', start });
    if (v === null) return;
    start = items.findIndex((i) => i.value === v);
    if (v === 'reset') { input.keys = structuredClone(DEFAULT_KEYS); game.options.keys = input.keys; saveOptions(game.options); continue; }
    const b = v as Btn;
    const code = await new Promise<string>((res) => {
      const box = el('div', 'menu remap-wait', `<div class="menu-title">Pressione a nova tecla para<br><b>${BTN_NAMES[b]}</b></div>`);
      const l: Layer = { blocking: true, el: box, update: () => {} };
      ui.push(l);
      input.capture = (c) => { ui.pop(l); res(c); };
    });
    // move the key away from any other action that used it
    for (const other of BUTTONS) input.keys[other] = input.keys[other].filter((k) => k !== code || other === b);
    input.keys[b] = [code, ...input.keys[b].filter((k) => k !== code)];
    game.options.keys = input.keys;
    saveOptions(game.options);
    sfx('ui_ok');
  }
}

export function applyOptions(): void {
  const o = game.options;
  document.documentElement.dataset.text = o.textSize;
  document.documentElement.classList.toggle('contrast', o.contrast);
  input.keys = structuredClone(o.keys);
  audio.refresh();
}

// ------------------------------------------------------------------ touch controls

export function initTouch(root: HTMLElement): void {
  const pad = el('div', 'touch', `
    <div class="stick"><div class="knob"></div></div>
    <div class="tbtns">
      <button class="tb tb-y" data-b="y">Y</button><button class="tb tb-x" data-b="x">X</button>
      <button class="tb tb-b" data-b="b">B</button><button class="tb tb-a" data-b="a">A</button>
    </div>
    <button class="tb tb-start" data-b="start">☰</button>
    <button class="tb tb-run" data-b="run">»</button>
    <button class="tb tb-full" aria-label="Tela cheia">⛶</button>`);
  root.appendChild(pad);
  const show = (): void => { pad.classList.add('on'); };
  const full = pad.querySelector('.tb-full') as HTMLButtonElement;
  if (!canFullscreen()) full.remove();
  else full.addEventListener('pointerdown', (e) => { e.preventDefault(); void toggleFullscreen(); });
  window.addEventListener('touchstart', show, { passive: true, once: true });
  if (matchMedia('(pointer: coarse)').matches) show();
  input.onDevice((d) => pad.classList.toggle('dim', d !== 'touch'));
  pad.querySelectorAll<HTMLButtonElement>('.tb[data-b]').forEach((b) => {
    const btn = b.dataset.b as Btn;
    if (btn === 'run') {
      // a tap locks running on (no need to hold it with the stick thumb busy); another tap turns it off
      let lock = false;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); lock = !lock; input.setVirtual('run', lock); b.classList.toggle('lock', lock); });
      return;
    }
    const on = (e: Event): void => { e.preventDefault(); input.setVirtual(btn, true); b.classList.add('down'); };
    const off = (e: Event): void => { e.preventDefault(); input.setVirtual(btn, false); b.classList.remove('down'); };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
  });
  const stick = pad.querySelector('.stick') as HTMLElement, knob = pad.querySelector('.knob') as HTMLElement;
  let id = -1, cx = 0, cy = 0;
  stick.addEventListener('pointerdown', (e) => { id = e.pointerId; stick.setPointerCapture(id); const r = stick.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; move(e); });
  const move = (e: PointerEvent): void => {
    if (e.pointerId !== id) return;
    let dx = (e.clientX - cx) / 50, dy = (e.clientY - cy) / 50;
    const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
    knob.style.transform = `translate(${dx * 34}px, ${dy * 34}px)`;
    stick.classList.toggle('run', Math.min(1, l) >= RUN_PUSH);
    input.setTouchStick(dx, dy);
  };
  stick.addEventListener('pointermove', move);
  const end = (e: PointerEvent): void => { if (e.pointerId !== id) return; id = -1; knob.style.transform = ''; stick.classList.remove('run'); input.setTouchStick(0, 0); };
  stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
}

void test;

// ------------------------------------------------------------------ ateliê

/** Ateliê de Encadernação: turn ingredients (and Folhas) into better items and badges. */
export async function atelieMenu(): Promise<void> {
  const st = game.state;
  const name = (id: string): string => ITEMS[id]?.name ?? KEY_ITEMS[id]?.name ?? id;
  for (;;) {
    const list = RECIPES.filter((r) => r.chapter <= Math.max(1, st.chapter));
    const can = (r: Recipe): boolean => st.stats.folhas >= r.folhas && Object.entries(r.needs).every(([id, n]) => (st.items[id] ?? 0) >= n) && !(r.gives.badge && st.badges.includes(r.gives.badge));
    const pick = await menu(list.map((r) => ({
      label: r.name, value: r.id, icon: r.gives.badge ? 'emblemas' : ITEMS[r.gives.item ?? '']?.icon ?? 'itens', disabled: !can(r),
      right: r.gives.badge && st.badges.includes(r.gives.badge) ? 'Feito ✔' : r.folhas ? `${r.folhas} Folhas` : '',
      desc: r.desc, foot: `Precisa: ${Object.entries(r.needs).map(([id, n]) => `${n}× ${name(id)} (tem ${st.items[id] ?? 0})`).join(', ')}.`,
    })), { title: `Ateliê de Encadernação · ${RECIPES.filter((r) => r.gives.badge && st.badges.includes(r.gives.badge)).length + list.filter((r) => !r.gives.badge).length}/${RECIPES.length} receitas`, cls: 'menu-gallery' });
    if (!pick) return;
    const r = RECIPES.find((x) => x.id === pick)!;
    if (!can(r)) { sfx('erro'); continue; }
    for (const [id, n] of Object.entries(r.needs)) { st.items[id] -= n; if (st.items[id] <= 0) delete st.items[id]; }
    st.stats.folhas -= r.folhas;
    if (r.gives.item) { st.items[r.gives.item] = (st.items[r.gives.item] ?? 0) + (r.gives.n ?? 1); toast(`Encadernou: *${name(r.gives.item)}*${(r.gives.n ?? 1) > 1 ? ` ×${r.gives.n}` : ''}`, ITEMS[r.gives.item]?.icon ?? 'itens'); }
    if (r.gives.badge) { st.badges.push(r.gives.badge); toast(`Emblema encadernado: *${BADGES[r.gives.badge]?.name}*`, 'emblemas'); }
    if (!st.flags[`receita_${r.id}`]) st.flags[`receita_${r.id}`] = 1;
    sfx('carimbo'); hud.refresh();
  }
}
