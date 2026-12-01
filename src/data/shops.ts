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
    badges: ['tinteiro_extra', 'coracao_extra', 'primeiro_traco', 'papel_encerado'],
    greet: 'Papelaria reaberta! Lápis, tinta, chá e coragem a preço de custo.', bye: 'Não deixe as traças lerem sua lista de compras.',
  },
  dromo: {
    id: 'dromo', name: 'Caravana do Dromo', owner: 'dromo',
    items: ['cha_mate', 'tinta_dupla', 'bolo_fuba', 'remendo', 'vaga_luz', 'confete'],
    badges: ['ampulheta_cheia', 'lupa_cobre', 'dobra_dupla', 'casca_grossa'],
    greet: 'Freguês! Mercadoria que atravessou três desertos e um mau humor.', bye: 'Volte antes que o tempo ande. Ou depois. Tanto faz, aqui ele não anda.',
  },
};
