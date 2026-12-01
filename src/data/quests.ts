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
  relogio: { id: 'relogio', title: 'O Relógio do Gaspar', giver: 'gaspar', chapter: 2, desc: 'O relógio de bolso do Seu Gaspar parou junto com o deserto. Falta uma *Engrenagem de Cobre*, que alguém guardou num baú do Acampamento.', need: 'item:engrenagem>=1', reward: { folhas: 40, items: { tinta_dupla: 2 } } },
  carta: { id: 'carta', title: 'Uma Carta para Tomo', giver: 'clepsidra', chapter: 2, desc: 'Dona Clepsidra guarda uma *carta da Mestra Odila*… mas só entrega quando o tempo voltar a andar no oásis.', need: 'colosso_vencido', reward: { items: { carta_odila: 1 } } },
  cuco: { id: 'cuco', title: 'Silêncio na Torre', giver: 'tique', chapter: 2, desc: 'O Cuco Desregulado da torre atrás da tenda grita a noite inteira. Tique não consegue vigiar nada assim.', need: 'cuco_vencido', reward: { folhas: 30, badge: 'pe_de_areia' } },
  sementes: { id: 'sementes', title: 'Sementes para o Bosque', giver: 'faisca', chapter: 2, desc: 'Dona Faísca quer plantar palmeiras de papel na Aldeia. O Seu Dromo vende *Pote de Vaga-luz*… e ela trocaria um por uma semente. Leve *1 Pote de Vaga-luz*.', need: 'item:vaga_luz>=1', reward: { badge: 'relogio_parado' } },
  linha: { id: 'linha', title: 'Linha Campeã', giver: 'rabiola', chapter: 3, desc: 'Dona Rabiola perdeu o carretel de *Linha de Ouro* quando a Gaivota-Tesoura atacou o *Mirante das Nuvens*.', need: 'item:linha_ouro>=1', reward: { folhas: 40, badge: 'asa_leve' } },
  bandeirola: { id: 'bandeirola', title: 'A Bandeirola da Bri', giver: 'bri', chapter: 3, desc: 'O vento levou a *bandeirola* favorita da Bri para o *Varal de Bandeirolas*.', need: 'item:bandeirola>=1', reward: { items: { remendo: 2, cha_mate: 2 } } },
  gaivota: { id: 'gaivota', title: 'Linhas Cortadas', giver: 'fole', chapter: 3, desc: 'Alguém está cortando as linhas das pipas do *Mirante das Nuvens*. O Prefeito Fole quer saber quem.', need: 'gaivota_vencida', reward: { folhas: 50, items: { tinta_dupla: 1 } } },
  correio: { id: 'correio', title: 'Correio Aéreo', giver: 'fole', chapter: 3, desc: 'Entregue a *Carta do Prefeito Fole* para Dona Brochura, na Biblioteca do Compasso.', need: 'correio_ok', reward: { folhas: 25, badge: 'rabiola_sorte' } },
  roteiro: { id: 'roteiro', title: 'O Roteiro do Ponto', giver: 'ponto', chapter: 4, desc: 'Seu Ponto perdeu o *roteiro* com todas as falas esquecidas quando fugiu pelo alçapão para o *Fosso da Orquestra*.', need: 'item:roteiro_ponto>=1', reward: { folhas: 40, badge: 'cortina_rapida' } },
  lantejoulas: { id: 'lantejoulas', title: 'Casaca sem Brilho', giver: 'lantejoula', chapter: 4, desc: 'Três *Lantejoulas Douradas* fugiram da casaca da Lantejoula: uma na Plateia, uma no Fosso e uma nas Coxias.', need: 'item:lantejoula>=3', reward: { folhas: 30, badge: 'luz_baixa' } },
  ensaio: { id: 'ensaio', title: 'A Peça Não Pode Parar', giver: 'cortina', chapter: 4, desc: 'Dona Cortina quer o teatro de volta: recupere o nome do Tomo com o *Eco* e derrube a *Máscara Dupla* no urdimento.', need: 'mascara_vencida', reward: { folhas: 60, items: { bala_goma: 2, po_arroz: 1 } } },
  farol: { id: 'farol', title: 'A Luz do Farol', giver: 'faroleiro', chapter: 5, desc: 'O farol da Vovó Luzia apagou quando um pirata levou a lente enroscada numa *rede de pesca*. Procure no *Naufrágio*.', need: 'farol_aceso', reward: { folhas: 50, badge: 'casco_firme' } },
  concha: { id: 'concha', title: 'A Concha-Mapa', giver: 'coral', chapter: 5, desc: 'A Capitã Coral perdeu a *concha com o mapa do avô* no Recife de Coral.', need: 'item:concha_mapa>=1', reward: { items: { agua_coco: 2, ancora: 1 } } },
  pirata: { id: 'pirata', title: 'Pirata de Mata-Borrão', giver: 'coral', chapter: 5, desc: 'Alguém anda chupando a tinta dos barcos do porto. A Capitã Coral desconfia de um pirata no *Naufrágio*.', need: 'mata_borrao_vencido', reward: { folhas: 60, badge: 'sal_grosso' } },
};
