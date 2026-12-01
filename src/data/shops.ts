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
};
