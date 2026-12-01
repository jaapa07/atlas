/** Ink techniques (cost Tinta) and the action command each one runs. */
export type CommandKind = 'momento' | 'segurar' | 'sequencia' | 'alternar' | 'mira';
export interface TechniqueDef {
  id: string; name: string; desc: string; cost: number; command: CommandKind;
  target: 'enemy' | 'todos'; icon: string; hitsFlying: boolean; pierce: boolean;
}

export const TECHNIQUES: Record<string, TechniqueDef> = {
  rascunho: { id: 'rascunho', name: 'Rascunho Rápido', desc: 'Siga a sequência de carimbos. Cada acerto soma traço: até 4 de dano.', cost: 2, command: 'sequencia', target: 'enemy', icon: 'tecnica', hitsFlying: true, pierce: false },
  sanfona: { id: 'sanfona', name: 'Dobra Sanfona', desc: 'Alterne ← → para dobrar o papel. Atinge todos os inimigos no chão: até 3 de dano.', cost: 3, command: 'alternar', target: 'todos', icon: 'sanfona', hitsFlying: false, pierce: false },
  rumo: { id: 'rumo', name: 'Rumo Certeiro', desc: 'Mire com a bússola de Rosinha. Fura a defesa e acerta voadores: 3 de dano (+1 no centro).', cost: 2, command: 'mira', target: 'enemy', icon: 'bussola', hitsFlying: true, pierce: true },
};

/** Basic actions also map to commands. */
export const BASIC = {
  carimbo: { name: 'Carimbo', desc: 'Salto com carimbo. Aperte no instante do impacto para carimbar duas vezes.', command: 'momento' as CommandKind },
  pena: { name: 'Pena', desc: 'Segure para encher de tinta e solte na faixa marcada. Derruba voadores.', command: 'segurar' as CommandKind },
};

/** Técnicas de Atlas: paid with the full Margin meter, each with its own minigame. */
export const ATLAS_TECHNIQUES: Record<string, { id: string; name: string; desc: string; flag: string }> = {
  clarao: { id: 'clarao', name: 'Clarão das Lanternas', desc: 'Medidor de Margem cheio. Alterne ← → para acender as lanternas e mire o clarão: até 4 de dano em todos e derruba quem voa.', flag: 'atlas_clarao' },
  ampulheta: { id: 'ampulheta', name: 'Ampulheta Invertida', desc: 'Medidor de Margem cheio. Segure e solte na faixa para virar a ampulheta: o grupo recupera até 6 de Vigor e os inimigos perdem o próximo ataque.', flag: 'atlas_ampulheta' },
  ventania: { id: 'ventania', name: 'Ventania', desc: 'Medidor de Margem cheio. Alterne ← → para soprar: até 4 de dano em todos e tudo que está no alto cai.', flag: 'atlas_ventania' },
  cortina: { id: 'cortina', name: 'Cortina Final', desc: 'Medidor de Margem cheio. Siga os carimbos: as cortinas do palco desabam sobre todos os inimigos, até 5 de dano que ignora a Defesa, e libertam um parceiro mascarado.', flag: 'atlas_cortina' },
  mare: { id: 'mare', name: 'Maré Cheia', desc: 'Medidor de Margem cheio. Segure e solte na faixa: uma onda de nanquim varre o palco, até 5 de dano em todos e quem estiver de barriga pra cima afunda (dano dobrado).', flag: 'atlas_mare' },
  expresso: { id: 'expresso', name: 'Expresso Noturno', desc: 'Medidor de Margem cheio. Mire os trilhos: um trem de papel atravessa o palco, até 6 de dano no alvo e 2 em todos os outros.', flag: 'atlas_expresso' },
  aurora: { id: 'aurora', name: 'Aurora de Prisma', desc: 'Medidor de Margem cheio. Segure e solte na faixa: a aurora cura o grupo em até 6 e corta todos os inimigos em até 3, ignorando a Defesa.', flag: 'atlas_aurora' },
  atlas_final: { id: 'atlas_final', name: 'Atlas das Dobras', desc: 'Medidor de Margem cheio. Siga sete carimbos: cada parceiro entra na página e acerta 3 que ignoram Defesa; com os sete, uma dobra final em todos.', flag: 'atlas_final' },
  chuva: { id: 'chuva', name: 'Chuva de Recortes', desc: 'Medidor de Margem cheio. Acerte as cinco estrelas: cada uma corta 1 de todos os inimigos (+1 se acertar todas).', flag: 'atlas_chuva' },
};
