/** Torre das 50 Páginas (pós-jogo): cada página é uma luta escrita à mão. A cada 10 páginas, um chefe revisitado e um prêmio; páginas de descanso curam o grupo. */
export interface TowerFloor { party: string[]; stage: string; music?: string; boss?: boolean; rest?: boolean; reward?: { folhas?: number; items?: Record<string, number>; badge?: string } }

const F = (party: string[], stage: string, extra: Partial<TowerFloor> = {}): TowerFloor => ({ party, stage, ...extra });
const REST = (stage: string): TowerFloor => ({ party: [], stage, rest: true });

export const TOWER: TowerFloor[] = [
  // 1–10: Vila e Bosque
  F(['traca', 'traca'], 'vila'), F(['borrao', 'clipe'], 'vila'), F(['vagalume', 'galho'], 'bosque'), F(['lagarta', 'coruja'], 'bosque'), REST('vila'),
  F(['tatu', 'galho', 'vagalume'], 'bosque'), F(['mariposa_lampiao'], 'raiz', { music: 'minichefe' }), F(['coruja', 'coruja', 'lagarta'], 'raiz'), F(['guilhotina', 'traca'], 'raiz', { music: 'minichefe' }),
  F(['guardiao_casca'], 'raiz', { boss: true, music: 'chefe_bosque', reward: { folhas: 100, items: { tinta_dupla: 2 } } }),
  // 11–20: Deserto e Cidade
  F(['ampulheta', 'cacto'], 'deserto'), F(['escaravelho', 'cobra_fita'], 'deserto'), F(['morcego', 'morcego', 'ampulheta'], 'deserto'), F(['cuco'], 'deserto', { music: 'minichefe' }), REST('deserto'),
  F(['tesoura', 'nuvem'], 'cidade'), F(['pipa_rasgada', 'catavento', 'balao'], 'cidade'), F(['gaivota', 'tesoura'], 'cidade', { music: 'minichefe' }), F(['guilhotina3'], 'cidade', { music: 'minichefe' }),
  F(['maestro'], 'cidade', { boss: true, music: 'chefe_cidade', reward: { folhas: 150, items: { bolo_fuba: 3 }, badge: 'margem_larga' } }),
  // 21–30: Teatro e Arquipélago
  F(['fantoche', 'holofote'], 'teatro'), F(['mascara_riso', 'leque', 'sineta'], 'teatro'), F(['eco'], 'teatro', { music: 'minichefe' }), F(['contrarregra', 'fantoche'], 'coxias', { music: 'minichefe' }), REST('teatro'),
  F(['peixe_voador', 'agua_viva'], 'arquipelago'), F(['gota', 'gota', 'concha'], 'arquipelago'), F(['cavalo_marinho', 'concha', 'peixe_voador'], 'gruta'), F(['mata_borrao'], 'arquipelago', { music: 'minichefe' }),
  F(['mascara_dupla'], 'teatro', { boss: true, music: 'chefe_teatro', reward: { folhas: 200, items: { cha_mate: 3 }, badge: 'eco_amigo' } }),
  // 31–40: Ferrovia e Espelhos
  F(['bilhete', 'parafuso'], 'ferrovia'), F(['faisca_trilho', 'carvao', 'lanterna_sinal'], 'vagao'), F(['polvo'], 'gruta', { music: 'minichefe' }), F(['fiscal', 'bilhete'], 'ferrovia', { music: 'minichefe' }), REST('ferrovia'),
  F(['caco', 'floco', 'estalactite'], 'espelhos'), F(['pinguim', 'boneco_neve'], 'espelhos'), F(['cofre'], 'vagao', { music: 'minichefe' }), F(['ieti', 'floco'], 'espelhos', { music: 'minichefe' }),
  F(['leviata'], 'arquipelago', { boss: true, music: 'chefe_arquipelago', reward: { folhas: 250, items: { chocolate: 2 }, badge: 'gelo_fino' } }),
  // 41–50: Arquivo e os grandes
  F(['grampo_vivo', 'cola', 'agulha'], 'estantes'), F(['borracha_viva', 'etiqueta', 'etiqueta'], 'estantes'), F(['espelho_falante'], 'salao', { music: 'minichefe' }), F(['tesourao', 'agulha'], 'estantes', { music: 'minichefe' }), REST('arquivo'),
  F(['locomotiva'], 'ferrovia', { boss: true, music: 'chefe_ferrovia' }), F(['carimbo_mor', 'grampo_vivo'], 'estantes', { music: 'minichefe' }), F(['regente', 'regente_reflexo', 'regente_reflexo'], 'salao', { boss: true, music: 'chefe_espelhos' }), F(['colosso'], 'deserto', { boss: true, music: 'chefe_deserto' }),
  F(['encadernador'], 'arquivo', { boss: true, music: 'chefe_final', reward: { folhas: 500, items: { cha_odila: 3 }, badge: 'lombada' } }),
];
