/** Emblemas: equipped with Selos; effects are read by battle/world via `hasBadge`. */
import { EXTRAS } from './extras';
export interface BadgeDef { id: string; name: string; desc: string; cost: number; price: number; color: string }

export const BADGES: Record<string, BadgeDef> = {
  ponta_fina: { id: 'ponta_fina', name: 'Ponta Fina', desc: '+1 de dano com a Pena.', cost: 1, price: 30, color: '#24315c' },
  dobra_dupla: { id: 'dobra_dupla', name: 'Dobra Dupla', desc: 'Se os dois pulos do Carimbo forem EXATO, ele carimba uma terceira vez.', cost: 2, price: 40, color: '#c23b2e' },
  papel_encerado: { id: 'papel_encerado', name: 'Papel Encerado', desc: 'Respingos, pó e clarões causam 1 de dano a menos.', cost: 1, price: 25, color: '#e7c77a' },
  casca_grossa: { id: 'casca_grossa', name: 'Casca Grossa', desc: 'Todo dano recebido por Tomo cai em 1.', cost: 3, price: 60, color: '#6a4a2c' },
  tinteiro_extra: { id: 'tinteiro_extra', name: 'Tinteiro Extra', desc: '+3 de Tinta máxima.', cost: 1, price: 30, color: '#3f63a8' },
  coracao_extra: { id: 'coracao_extra', name: 'Coração de Papel', desc: '+5 de Vigor máximo.', cost: 2, price: 40, color: '#e2483a' },
  margem_larga: { id: 'margem_larga', name: 'Margem Larga', desc: 'O Medidor de Margem enche 50% mais rápido.', cost: 1, price: 35, color: '#f0c33c' },
  olho_coruja: { id: 'olho_coruja', name: 'Olho de Coruja', desc: 'Janelas de comando e de defesa 25% maiores.', cost: 1, price: 35, color: '#8a6440' },
  primeiro_traco: { id: 'primeiro_traco', name: 'Primeiro Traço', desc: 'Começa toda batalha com 30% do Medidor de Margem.', cost: 1, price: 25, color: '#4d8a7a' },
  folha_dourada: { id: 'folha_dourada', name: 'Folha Dourada', desc: '+50% de Folhas nas vitórias.', cost: 1, price: 30, color: '#cf9a24' },
  pe_leve: { id: 'pe_leve', name: 'Pé Leve', desc: 'Inimigos no mapa demoram mais para perceber você.', cost: 1, price: 20, color: '#6f8f55' },
  sola_grossa: { id: 'sola_grossa', name: 'Sola Grossa', desc: 'O Carimbo não se machuca em inimigos com espinhos.', cost: 2, price: 45, color: '#5a3726' },
  pe_de_areia: { id: 'pe_de_areia', name: 'Pé de Areia', desc: 'O Carimbo causa +1 de dano em inimigos no chão.', cost: 2, price: 45, color: '#d9a85c' },
  relogio_parado: { id: 'relogio_parado', name: 'Relógio Parado', desc: 'Toda defesa perfeita recupera 1 de Tinta.', cost: 2, price: 50, color: '#2a9d9a' },
  ampulheta_cheia: { id: 'ampulheta_cheia', name: 'Ampulheta Cheia', desc: '+3 de Vigor e +3 de Tinta máximos.', cost: 2, price: 55, color: '#b86b2c' },
  vento_de_cauda: { id: 'vento_de_cauda', name: 'Vento de Cauda', desc: 'Fugir sempre dá certo.', cost: 1, price: 30, color: '#bcd3df' },
  asa_leve: { id: 'asa_leve', name: 'Asa Leve', desc: 'O parceiro causa +1 de dano em ataques e técnicas.', cost: 2, price: 55, color: '#3f63a8' },
  rabiola_sorte: { id: 'rabiola_sorte', name: 'Rabiola da Sorte', desc: 'Itens de batalha têm 25% de chance de não serem gastos.', cost: 2, price: 50, color: '#f0c33c' },
  sopro_firme: { id: 'sopro_firme', name: 'Sopro Firme', desc: 'Técnicas de tinta causam +1 de dano.', cost: 3, price: 75, color: '#cfe0e8' },
  bandeira_vento: { id: 'bandeira_vento', name: 'Bandeira de Vento', desc: 'Golpes de surpresa no mapa causam +1 de dano.', cost: 1, price: 40, color: '#e2483a' },
  tesoura_cega: { id: 'tesoura_cega', name: 'Tesoura Cega', desc: 'Inimigos voadores causam 1 de dano a menos em Tomo.', cost: 2, price: 60, color: '#9aa6b2' },
  lupa_cobre: { id: 'lupa_cobre', name: 'Lupa de Cobre', desc: 'Técnicas custam 1 de Tinta a menos (mínimo 1).', cost: 3, price: 70, color: '#8a4e1e' },
  // Capítulo 4
  aplauso: { id: 'aplauso', name: 'Aplauso Fácil', desc: 'Toda batalha começa com o Medidor de Margem em 30%.', cost: 1, price: 35, color: '#9c2a44' },
  cortina_rapida: { id: 'cortina_rapida', name: 'Cortina Rápida', desc: 'O Fôlego do parceiro devolve 2 de Tinta em vez de 1.', cost: 1, price: 30, color: '#7a1f34' },
  luz_baixa: { id: 'luz_baixa', name: 'Luz Baixa', desc: 'O Véu dura o dobro do tempo no mapa.', cost: 1, price: 30, color: '#b49ad0' },
  eco_amigo: { id: 'eco_amigo', name: 'Eco Amigo', desc: 'Cada defesa perfeita devolve 1 de Vigor a quem defendeu.', cost: 2, price: 55, color: '#e0bf62' },
  // Capítulo 5
  casco_firme: { id: 'casco_firme', name: 'Casco Firme', desc: 'O parceiro recebe 1 de dano a menos.', cost: 2, price: 50, color: '#e2725b' },
  sal_grosso: { id: 'sal_grosso', name: 'Sal Grosso', desc: 'O Carimbo causa +1 de dano em inimigos virados.', cost: 1, price: 35, color: '#f2e6c8' },
  mata_borrao: { id: 'mata_borrao', name: 'Mata-Borrão', desc: 'Inimigos não conseguem roubar a sua Tinta.', cost: 1, price: 30, color: '#e8b4b0' },
  bussola_mar: { id: 'bussola_mar', name: 'Bússola do Mar', desc: 'Vitórias rendem 20% mais Folhas.', cost: 1, price: 40, color: '#2f4f7a' },
  // Capítulo 6
  bilhete_ida: { id: 'bilhete_ida', name: 'Bilhete de Ida', desc: 'O primeiro golpe de cada batalha vale +2 de dano.', cost: 1, price: 40, color: '#9fd8e0' },
  capacete: { id: 'capacete', name: 'Capacete de Mina', desc: 'Pisões e ataques pesados (Porta, Freio, Onda) causam 1 de dano a menos.', cost: 1, price: 35, color: '#c7ccd4' },
  trilho_duplo: { id: 'trilho_duplo', name: 'Trilho Duplo', desc: 'O Carimbo acerta também o inimigo ao lado com 1 de dano.', cost: 2, price: 60, color: '#5a6470' },
  relogio_corda: { id: 'relogio_corda', name: 'Relógio de Corda', desc: 'Começa cada batalha com +3 de Tinta (até o máximo).', cost: 1, price: 40, color: '#e0bf62' },
  // Capítulo 7
  gelo_fino: { id: 'gelo_fino', name: 'Gelo Fino', desc: 'Defesas perfeitas deixam o atacante virado (se puder ser virado).', cost: 2, price: 55, color: '#b8e0f2' },
  sombra_fiel: { id: 'sombra_fiel', name: 'Sombra Fiel', desc: 'Quando o Vigor do Tomo cai a 3 ou menos, ele recebe 1 de dano a menos.', cost: 1, price: 40, color: '#3a3a52' },
  prisma_bolso: { id: 'prisma_bolso', name: 'Prisma de Bolso', desc: 'Técnicas de Atlas causam +1 de dano.', cost: 2, price: 60, color: '#d6c4f0' },
  cachecol: { id: 'cachecol', name: 'Cachecol Arco-Íris', desc: 'O parceiro recupera 1 de Vigor no começo de cada rodada.', cost: 2, price: 50, color: '#f2b8c6' },
  // Capítulo 8
  linha_dourada: { id: 'linha_dourada', name: 'Linha Dourada', desc: 'O parceiro age mesmo quando costurado ou mascarado.', cost: 2, price: 70, color: '#e0bf62' },
  marcador_seda: { id: 'marcador_seda', name: 'Marcador de Seda', desc: 'Ao vencer, recupera 3 de Vigor e 3 de Tinta.', cost: 1, price: 50, color: '#7a2f22' },
  lombada: { id: 'lombada', name: 'Lombada Firme', desc: '+10 de Vigor máximo.', cost: 3, price: 90, color: '#5a3826' },
  ex_libris: { id: 'ex_libris', name: 'Ex-Líbris', desc: 'A Margem nunca cai abaixo de 20% depois de enchida uma vez na batalha.', cost: 1, price: 45, color: '#c9a878' },
  // Estilos de jogo: vantagem com um preço
  vidro_fino: { id: 'vidro_fino', name: 'Vidro Fino', desc: 'Todos os golpes do Tomo causam +1, mas ele recebe +1 de dano.', cost: 1, price: 35, color: '#bfe3ec' },
  cofrinho: { id: 'cofrinho', name: 'Cofrinho', desc: 'Vitórias rendem o dobro de Folhas, mas nenhum Marco.', cost: 1, price: 30, color: '#e88aa0' },
  pena_de_corvo: { id: 'pena_de_corvo', name: 'Pena de Corvo', desc: 'A Pena causa +2 de dano, mas o Carimbo causa 1 a menos.', cost: 2, price: 50, color: '#1e1e2a' },
  tudo_ou_nada: { id: 'tudo_ou_nada', name: 'Tudo ou Nada', desc: 'Carimbo EXATO causa +2; Carimbo que falha não causa dano.', cost: 2, price: 55, color: '#c23b2e' },
  ultimo_folego: { id: 'ultimo_folego', name: 'Último Fôlego', desc: 'Com 5 de Vigor ou menos, os golpes do Tomo causam +2.', cost: 2, price: 55, color: '#6b1d1d' },
  espinho_reverso: { id: 'espinho_reverso', name: 'Espelho de Espinhos', desc: 'Defesas perfeitas devolvem +1 e já rebatem tiros na primeira; defesa comum não reduz dano.', cost: 2, price: 60, color: '#7d8fa0' },
  tinta_sangue: { id: 'tinta_sangue', name: 'Tinta de Sangue', desc: 'Técnicas não gastam Tinta, mas custam 2 de Vigor.', cost: 2, price: 65, color: '#8e1f2c' },
  mancha_teimosa: { id: 'mancha_teimosa', name: 'Mancha Teimosa', desc: 'Manchado dura 2 turnos a mais e Carimbo na tinta dá +3 em vez de +2; Pena causa 1 a menos.', cost: 1, price: 40, color: '#2b3f6e' },
  // Arena dos Desafios: só se ganha vencendo um desafio
  luva_campea: { id: 'luva_campea', name: 'Luva de Campeã', desc: 'Carimbo EXATO causa +1 de dano.', cost: 1, price: 0, color: '#d94f3d' },
  pena_relampago: { id: 'pena_relampago', name: 'Pena-Relâmpago', desc: 'No primeiro turno da batalha, a Pena causa +2.', cost: 1, price: 0, color: '#f2d64b' },
  fita_azul: { id: 'fita_azul', name: 'Fita Azul', desc: 'Toda batalha começa com a Margem em 50%.', cost: 2, price: 0, color: '#3b6fd1' },
  trofeu_dourado: { id: 'trofeu_dourado', name: 'Troféu Dourado', desc: 'Inimigos de elite aparecem no mapa com o dobro de frequência.', cost: 1, price: 0, color: '#e8b931' },
  cinturao: { id: 'cinturao', name: 'Cinturão do Atlas', desc: 'Todos os golpes do Tomo causam +1 contra chefes.', cost: 2, price: 0, color: '#7a4a9e' },
};

for (const p of EXTRAS) Object.assign(BADGES, p.badges ?? {});
