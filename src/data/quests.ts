/** Quadro de Pedidos: side missions. `need` is a condition checked when talking to the giver. */
export interface QuestDef {
  id: string; title: string; giver: string; desc: string; need: string;
  reward: { folhas?: number; items?: Record<string, number>; badge?: string };
  chapter: number;
}

export const QUESTS: Record<string, QuestDef> = {
  envelopes: { id: 'envelopes', title: 'Envelopes da Tecla', giver: 'tecla', chapter: 1, desc: 'As traças espalharam os envelopes da Papelaria pelo Bosque das Lanternas. Traga *3 Envelopes Perdidos* para a Tecla.', need: 'item:envelope>=3', reward: { folhas: 20, badge: 'folha_dourada' } },
  oculos: { id: 'oculos', title: 'Os Óculos da Bibliotecária', giver: 'brochura', chapter: 1, desc: 'Dona Brochura perdeu os óculos de leitura ao fugir do porão… e alguém viu algo brilhando na *Raiz Oca*.', need: 'item:oculos_brochura>=1', reward: { items: { bolo_fuba: 2 }, badge: 'olho_coruja' } },
  lagoa: { id: 'lagoa', title: 'A Lagoa Acesa', giver: 'lume', chapter: 1, desc: 'Lume quer ver as lanternas da *Lagoa das Vitórias-Régias* acesas de novo. Ferrolho sabe acioná-las.', need: 'lagoa_acesa', reward: { items: { retalho_raro: 1 } } },
  chapeu: { id: 'chapeu', title: 'Chapéu Novo do Gaspar', giver: 'gaspar', chapter: 1, desc: 'O chapéu de jornal do Seu Gaspar molhou. Ele sonha com um *Jornal Dourado*, que dizem estar na Clareira das Samambaias.', need: 'item:jornal_dourado>=1', reward: { folhas: 30, badge: 'pe_leve' } },
};
