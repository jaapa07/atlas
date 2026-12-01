/** Ateliê de Encadernação: receitas da Oficina do Seu Gaspar. Ingredientes viram itens melhores; Retalhos e Folhas viram emblemas. */
export interface Recipe { id: string; name: string; needs: Record<string, number>; folhas: number; gives: { item?: string; n?: number; badge?: string }; chapter: number; desc: string }

export const RECIPES: Recipe[] = [
  { id: 'r_cha_mate', name: 'Chá-Mate Gelado', needs: { cha: 2, tinteiro: 1 }, folhas: 0, gives: { item: 'cha_mate' }, chapter: 1, desc: 'Dois chás e um tinteiro, sacudidos com gelo de papel.' },
  { id: 'r_bolo', name: 'Bolo de Fubá', needs: { cha: 1, borracha: 2 }, folhas: 4, gives: { item: 'bolo_fuba' }, chapter: 1, desc: 'A receita da Dona Brochura, com borracha no lugar de manteiga. Não pergunte.' },
  { id: 'r_tinta_dupla', name: 'Tinteiro Duplo', needs: { tinteiro: 2 }, folhas: 3, gives: { item: 'tinta_dupla' }, chapter: 1, desc: 'Dois tinteiros, uma tampa a menos.' },
  { id: 'r_confete', name: 'Saquinho de Confete', needs: { bolinha: 3 }, folhas: 2, gives: { item: 'confete' }, chapter: 1, desc: 'Três bolinhas de papel picadas bem miudinho.' },
  { id: 'r_remendo', name: 'Remendo de Fita', needs: { borracha: 1, bolinha: 1 }, folhas: 5, gives: { item: 'remendo', n: 2 }, chapter: 2, desc: 'Fita adesiva, papel e um pouco de paciência.' },
  { id: 'r_vaga_luz', name: 'Pote de Vaga-luz', needs: { tinteiro: 1, confete: 1 }, folhas: 8, gives: { item: 'vaga_luz' }, chapter: 2, desc: 'Confete dourado num tinteiro limpo: brilha que nem lanterna.' },
  { id: 'r_bala', name: 'Bala de Goma', needs: { cha: 1, remendo: 1 }, folhas: 6, gives: { item: 'bala_goma', n: 2 }, chapter: 4, desc: 'Docinho de coxia que gruda nos dentes e cura de verdade.' },
  { id: 'r_po_arroz', name: 'Pó-de-Arroz', needs: { borracha: 2, confete: 1 }, folhas: 6, gives: { item: 'po_arroz' }, chapter: 4, desc: 'Farelo de borracha bem fino, perfumado com confete.' },
  { id: 'r_agua_coco', name: 'Água de Coco de Papel', needs: { cha_mate: 1, cha: 1 }, folhas: 6, gives: { item: 'agua_coco' }, chapter: 5, desc: 'Um coco dobrado, um canudinho e dois chás misturados.' },
  { id: 'r_ancora', name: 'Âncora de Bolso', needs: { bolinha: 2, vaga_luz: 1 }, folhas: 10, gives: { item: 'ancora' }, chapter: 5, desc: 'Peso de papel enrolado em volta de um pote de luz.' },
  { id: 'r_cafe', name: 'Café do Vagão-Restaurante', needs: { cha_mate: 1, tinta_dupla: 1 }, folhas: 8, gives: { item: 'cafe_trem' }, chapter: 6, desc: 'Preto como nanquim, quente como caldeira.' },
  { id: 'r_chocolate', name: 'Chocolate Quente', needs: { bolo_fuba: 1, cafe_trem: 1 }, folhas: 10, gives: { item: 'chocolate' }, chapter: 7, desc: 'Bolo derretido no café. Funciona, de algum jeito.' },
  { id: 'r_marcapagina', name: 'Marca-Página Afiado', needs: { ancora: 1, confete: 2 }, folhas: 15, gives: { item: 'marcapagina' }, chapter: 8, desc: 'Lâmina de papel dobrada vinte vezes. Corta até couro de capa.' },
  { id: 'r_folha_dourada', name: 'Emblema Folha Dourada', needs: { retalho_raro: 1 }, folhas: 60, gives: { badge: 'folha_dourada' }, chapter: 3, desc: 'Um retalho raro dourado com Folhas: mais Folhas em cada vitória.' },
  { id: 'r_dobra', name: 'Emblema Dobra Dupla', needs: { retalho_raro: 1, tinta_dupla: 1 }, folhas: 80, gives: { badge: 'dobra_dupla' }, chapter: 5, desc: 'Um retalho dobrado duas vezes e selado com tinta.' },
];
