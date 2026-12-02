/**
 * Searchable scenery: barrels, crates, vases, suitcases, shelves… can be rummaged once per save.
 * The outcome is fixed per room+prop (a hash), so the same barrel always holds the same thing:
 * usually nothing (with a line that fits the object), sometimes Folhas, an item, a stronger item — or a Paper Star.
 */
export const SEARCHABLE = /\/(barril|caixote|vaso|mala|pilha_livros|livros|estante|arara|arquivo|poltronas|armadura|toco|caixa_ponto|mesa_costura|coral_prop|banco_estacao)$/;

/** Line shown when there is nothing inside, by object. */
export const EMPTY_LINES: Record<string, string[]> = {
  barril: ['Só tem água de chuva e uma folha boiando.', 'Vazio. Cheira a peixe salgado.', 'Uma traça dormindo lá no fundo. Melhor deixar quieta.'],
  caixote: ['Palha e mais palha.', 'Só papel de embrulho amassado.', 'Vazio, mas o caixote é bem cheiroso.'],
  vaso: ['Terra fofa e uma minhoca de papel.', 'Nada além de flores de crepom.'],
  mala: ['Meias de papel e um mapa de outra cidade.', 'Trancada com um laço. Melhor não mexer.', 'Roupas dobradas em origami. Bem arrumadinho.'],
  pilha_livros: ['Livros de receita e um almanaque de 1902.', 'Só capítulos soltos de romance.'],
  livros: ['Dicionário de papelês. Interessante, mas pesado.', 'Livros com marcadores esquecidos.'],
  estante: ['Prateleiras cheias de pó e títulos ilegíveis.', 'Atlas antigos… todos com páginas faltando.', 'Um livro chamado "Como Achar Coisas em Estantes". Irônico.'],
  arara: ['Fantasias de pirata, de astronauta, de ovo frito…', 'Cabides vazios balançando.'],
  arquivo: ['Fichas catalogadas em ordem alfabética… de trás pra frente.', 'Gavetas emperradas.'],
  poltronas: ['Entre as almofadas: farelo de pipoca.', 'Só um programa de teatro amassado.'],
  armadura: ['A armadura está vazia. Ufa.', 'Ecoa quando você bate. Nada dentro.'],
  toco: ['Um toco oco com um ninho vazio.', 'Formigas de papel em fila. Nada pra você.'],
  caixa_ponto: ['Roteiros rabiscados e um lápis sem ponta.'],
  mesa_costura: ['Carretéis de linha e alfinetes. Cuidado com os dedos.'],
  tenda: ['Lá dentro só tem uma esteira e uma lamparina apagada.'],
  coral_prop: ['Peixinhos de papel fogem quando você olha.'],
  banco_estacao: ['Debaixo do banco: um bilhete de trem usado.', 'Chiclete de papel grudado. Eca.'],
};

export type SearchLoot = { kind: 'nada' } | { kind: 'folhas'; n: number } | { kind: 'item'; id: string } | { kind: 'estrela' };

const COMMON = ['cha', 'borracha', 'bolinha', 'tinteiro', 'biscoito'];
const MID = ['bolo_fuba', 'cha_mate', 'remendo', 'confete', 'vaga_luz'];
const RARE = ['tinta_dupla', 'chocolate', 'cafe_trem', 'marcapagina', 'agua_coco', 'ancora'];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967296;
}

/** Fixed loot of the k-th searchable prop of a room. `tier` grows with the region (later regions pay better). */
export function lootFor(room: string, k: number, tier: number): SearchLoot {
  const r = hash(`${room}#${k}`), r2 = hash(`${k}#${room}`);
  if (r < 0.5) return { kind: 'nada' };
  if (r < 0.76) return { kind: 'folhas', n: 2 + Math.floor(r2 * 4) + tier };
  if (r < 0.92) return { kind: 'item', id: (tier >= 2 ? MID : COMMON)[Math.floor(r2 * 5)] };
  return { kind: 'item', id: (tier >= 2 ? RARE : MID)[Math.floor(r2 * (tier >= 2 ? 6 : 5))] };
}

/**
 * Distance used for the "Revistar" prompt. Props standing behind the walkable floor (against a back wall) are
 * measured from the floor's back edge at that x, so shelves and racks on the wall stay reachable.
 */
export function searchReach(p: { x: number; z: number; y?: number; s?: number }, px: number, pz: number, walk: { x0: number; x1: number; z0: number }[]): number {
  const s = p.s ?? 1;
  const edges = walk.filter((w) => p.x >= w.x0 - 0.6 && p.x <= w.x1 + 0.6).map((w) => w.z0);
  const back = edges.length ? Math.min(...edges) + 0.17 : p.z;
  const z = Math.max(p.z, Math.min(back, pz));
  const reach = Math.max(0, Math.abs(pz - z) - 0.8 * s);
  return Math.hypot((p.x - px) / Math.max(1, s * 0.9), reach);
}
export const SEARCH_RADIUS = 1.25;

/** Save key of a searchable prop: by sprite and position, so reordering room data never moves it. */
export const searchKey = (room: string, p: { sprite: string; x: number; z: number }): string => `busca:${room}:${p.sprite.split('/').pop()}@${p.x.toFixed(1)},${p.z.toFixed(1)}`;

/**
 * Index key written by earlier builds ("busca:room:k"). Tents used to be searchable and were numbered first in
 * the Acampamento (k 0,1) and Oásis (k 0): their old numbers are shifted or retired here.
 */
export function legacySearchKey(room: string, k: number): string | null {
  if (room === 'oasis') return null;
  return `busca:${room}:${room === 'acampamento' ? k + 2 : k}`;
}

/** Rough reward tier by region. */
export const REGION_TIER: Record<string, number> = { vila: 0, porao: 0, bosque: 1, deserto: 1, cidade: 1, teatro: 2, arquipelago: 2, ferrovia: 2, espelhos: 3, arquivo: 3 };
