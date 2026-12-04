import { EXTRAS } from './extras';
/**
 * Caçadas: small hunting missions that run all game long. Each unlocks with its chapter, counts victories over
 * the listed species (map enemies come back after a while, so every count is reachable) and pays Marcos and
 * Folhas the moment the last one falls. Marcos here skip the anti-grind rule on purpose: hunts are the steady,
 * modest source of experience between bosses.
 */
export interface HuntDef { id: string; title: string; chapter: number; targets: string[]; count: number; where: string; marcos: number; folhas: number }

const h = (id: string, chapter: number, title: string, targets: string[], count: number, where: string): HuntDef =>
  ({ id, title, chapter, targets, count, where, marcos: 15 + chapter * 3, folhas: 12 + chapter * 6 });

export const HUNTS: HuntDef[] = [
  h('c_traca', 0, 'Traças no Porão', ['traca'], 6, 'Porão da Biblioteca e Rua da Oficina'),
  h('c_manchas', 0, 'Manchas e Molas', ['borrao', 'clipe'], 5, 'Porão da Biblioteca'),
  h('c_vagalume', 1, 'Lanternas Apagadas', ['vagalume'], 8, 'Trilha, Musgo, Lagoa e Raiz Oca'),
  h('c_bosque', 1, 'Bichos do Bosque', ['galho', 'lagarta', 'tatu', 'coruja'], 6, 'Bosque das Lanternas'),
  h('c_relogios', 2, 'Areia nas Engrenagens', ['escaravelho', 'cobra_fita'], 6, 'Ruínas, Acampamento e Pirâmide'),
  h('c_deserto', 2, 'Dunas Inquietas', ['ampulheta', 'cacto', 'morcego'], 6, 'Dunas, Ruínas e Pirâmide'),
  h('c_esqueletos', 2, 'Ossos de Papiro', ['esqueleto_papiro', 'esqueleto_guarda', 'esqueleto_escriba', 'esqueleto_ladino'], 6, 'Ruínas e Pirâmide'),
  h('c_tesoura', 3, 'Tesouras Soltas', ['tesoura'], 6, 'Ancoradouro, Ilhas e Torre dos Ventos'),
  h('c_ceu', 3, 'Céu Bagunçado', ['balao', 'catavento', 'nuvem', 'pipa_rasgada'], 8, 'Cidade Suspensa'),
  h('c_telhados', 3, 'Telhados Ventosos', ['tesoura', 'balao', 'nuvem'], 10, 'Telhados do Varal e Ninho'),
  h('c_holofote', 4, 'Luz Demais', ['holofote'], 6, 'Palco, Fosso e Coxias'),
  h('c_teatro', 4, 'Elenco Rebelde', ['fantoche', 'leque', 'mascara_riso', 'sineta'], 8, 'Teatro dos Ecos'),
  h('c_gota', 5, 'Maré de Nanquim', ['gota'], 6, 'Praia, Recife e Gruta'),
  h('c_mar', 5, 'Fundo do Mar', ['cavalo_marinho', 'peixe_voador', 'agua_viva', 'concha'], 8, 'Arquipélago de Tinta'),
  h('c_bilhete', 6, 'Bilhetes Picotados', ['bilhete'], 6, 'Plataforma e Vagões'),
  h('c_trem', 6, 'Oficina do Trem', ['carvao', 'faisca_trilho', 'parafuso', 'lanterna_sinal'], 8, 'Túnel e Vagões'),
  h('c_caco', 7, 'Cacos de Espelho', ['caco'], 6, 'Trilha de Gelo, Caverna e Salões'),
  h('c_gelo', 7, 'Frio de Rachar', ['floco', 'pinguim', 'boneco_neve', 'estalactite'], 8, 'Montanha dos Espelhos'),
  h('c_arquivo', 8, 'Arquivo em Ordem', ['grampo_vivo', 'etiqueta', 'cola', 'agulha', 'borracha_viva'], 10, 'Arquivo do Mundo'),
];

/** After defeating a map group, it comes back once Tomo has walked through this many other rooms. */
export const RESPAWN_ROOMS = 6;

for (const p of EXTRAS) HUNTS.push(...(p.hunts ?? []));
