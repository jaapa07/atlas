/** Consumables. Effects are applied by battle/field systems by `kind`. */
export type ItemKind = 'cura' | 'tinta' | 'ataque' | 'misto';
export interface ItemDef {
  id: string; name: string; desc: string; icon: string; kind: ItemKind;
  heal?: number; tinta?: number; dmg?: number; target: 'self' | 'enemy' | 'todos';
  price: number; field: boolean;
}

export const ITEMS: Record<string, ItemDef> = {
  cha: { id: 'cha', name: 'Chá de Cidreira', desc: 'Recupera 5 de Vigor. Morno, como chá de bibliotecária deve ser.', icon: 'cha', kind: 'cura', heal: 5, target: 'self', price: 6, field: true },
  tinteiro: { id: 'tinteiro', name: 'Tinteiro de Bolso', desc: 'Recupera 5 de Tinta. Não sacuda.', icon: 'tinteiro', kind: 'tinta', tinta: 5, target: 'self', price: 8, field: true },
  borracha: { id: 'borracha', name: 'Borracha Macia', desc: 'Recupera 3 de Vigor apagando os amassados.', icon: 'borracha', kind: 'cura', heal: 3, target: 'self', price: 4, field: true },
  bolinha: { id: 'bolinha', name: 'Bolinha de Papel', desc: 'Arremesse com mira: 3 de dano em um inimigo, voando ou não.', icon: 'bolinha', kind: 'ataque', dmg: 3, target: 'enemy', price: 5, field: false },
};

/** Key items: story objects, never consumed in battle. */
export const KEY_ITEMS: Record<string, { name: string; desc: string; icon: string }> = {
  pena: { name: 'Pena de Cartógrafo', desc: 'Caneta-tinteiro da Mestra Odila. Redesenha o que foi apagado do mundo, gastando Nanquim.', icon: 'pena' },
  pagina_vila: { name: 'Página da Vila', desc: 'A folha arrancada do Atlas com o mapa da Vila do Compasso.', icon: 'pagina' },
};
