/** Shops: what each vendor sells. Prices come from the item/badge definitions. */
export interface ShopDef { id: string; name: string; owner: string; items: string[]; badges: string[]; greet: string; bye: string }

export const SHOPS: Record<string, ShopDef> = {
  castanho: {
    id: 'castanho', name: 'Mascate do Castanho', owner: 'castanho',
    items: ['cha', 'borracha', 'bolo_fuba', 'tinteiro', 'remendo', 'vaga_luz'],
    badges: ['ponta_fina', 'sola_grossa', 'margem_larga'],
    greet: 'Freguês! Tudo carregado nas costas, tudo com garantia de esquilo.', bye: 'Volte sempre! Eu sempre volto. É o que esquilos fazem.',
  },
  tecla: {
    id: 'tecla', name: 'Papelaria da Tecla', owner: 'tecla',
    items: ['cha', 'tinteiro', 'tinta_dupla', 'cha_mate', 'bolinha', 'confete'],
    badges: ['tinteiro_extra', 'coracao_extra', 'primeiro_traco', 'papel_encerado', 'vidro_fino', 'cofrinho'],
    greet: 'Papelaria reaberta! Lápis, tinta, chá e coragem a preço de custo.', bye: 'Não deixe as traças lerem sua lista de compras.',
  },
  rabiola: {
    id: 'rabiola', name: 'Pipas da Rabiola', owner: 'rabiola',
    items: ['cha_mate', 'tinta_dupla', 'bolo_fuba', 'remendo', 'vaga_luz', 'confete', 'bolinha'],
    badges: ['rabiola_sorte', 'sopro_firme', 'vento_de_cauda', 'olho_coruja', 'pena_de_corvo', 'mancha_teimosa'],
    greet: 'Pipa nova, linha nova, coragem nova! Escolha com calma, o vento espera.', bye: 'Segure firme a linha!',
  },
  dromo: {
    id: 'dromo', name: 'Caravana do Dromo', owner: 'dromo',
    items: ['cha_mate', 'tinta_dupla', 'bolo_fuba', 'remendo', 'vaga_luz', 'confete'],
    badges: ['ampulheta_cheia', 'lupa_cobre', 'dobra_dupla', 'casca_grossa', 'tudo_ou_nada'],
    greet: 'Freguês! Mercadoria que atravessou três desertos e um mau humor.', bye: 'Volte antes que o tempo ande. Ou depois. Tanto faz, aqui ele não anda.',
  },
  lantejoula: {
    id: 'lantejoula', name: 'Bilheteria da Lantejoula', owner: 'lantejoula',
    items: ['bala_goma', 'po_arroz', 'cha_mate', 'tinta_dupla', 'remendo', 'confete'],
    badges: ['aplauso', 'eco_amigo', 'margem_larga', 'olho_coruja', 'ultimo_folego'],
    greet: 'Ingresso, figurino ou um docinho de coxia? Tudo com desconto de ensaio.', bye: 'Merda! Quer dizer, boa sorte. É assim que se diz no teatro.',
  },
  saveiro: {
    id: 'saveiro', name: 'Mercado Flutuante do Saveiro', owner: 'saveiro',
    items: ['agua_coco', 'ancora', 'bala_goma', 'tinta_dupla', 'remendo', 'po_arroz'],
    badges: ['casco_firme', 'sal_grosso', 'bussola_mar', 'tinteiro_extra', 'espinho_reverso'],
    greet: 'Tudo fresquinho, direto do papo! Bom, quase tudo. Não pergunte do que está no fundo.', bye: 'Bons ventos e pouca tinta!',
  },
  bitoca: {
    id: 'bitoca', name: 'Quiosque da Bitoca', owner: 'bitoca',
    items: ['cafe_trem', 'apito_lata', 'agua_coco', 'ancora', 'tinta_dupla', 'remendo'],
    badges: ['bilhete_ida', 'capacete', 'relogio_corda', 'trilho_duplo', 'tinta_sangue'],
    greet: 'Pipoca, café, apito, emblema… e fofoca de graça. A fofoca é a melhor parte.', bye: 'Boa viagem! Cuidado com o fiscal.',
  },
  quartzo: {
    id: 'quartzo', name: 'Vitrine da Dona Quartzo', owner: 'quartzo',
    items: ['chocolate', 'bola_neve', 'cafe_trem', 'apito_lata', 'tinta_dupla', 'remendo'],
    badges: ['gelo_fino', 'sombra_fiel', 'prisma_bolso', 'cachecol'],
    greet: 'Tudo que brilha está à venda. O que não brilha, eu faço brilhar.', bye: 'Volte quando quiser. Eu estou sempre aqui. Ou o meu reflexo está.',
  },
  folio: {
    id: 'folio', name: 'Balcão do Fólio', owner: 'folio',
    items: ['cha_odila', 'marcapagina', 'chocolate', 'bola_neve', 'cafe_trem', 'tinta_dupla'],
    badges: ['linha_dourada', 'marcador_seda', 'lombada', 'ex_libris'],
    greet: 'Huu-huu. Tudo o que ainda não foi reencadernado está aqui. Escolha antes que ele escolha por você.', bye: 'Huu. Volte inteiro.',
  },
};
