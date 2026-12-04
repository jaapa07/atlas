import { EXTRAS } from './extras';
/** Consumables. Effects are applied by battle/field systems by `kind`. */
export type ItemKind = 'cura' | 'tinta' | 'ataque' | 'misto' | 'cegar';
export interface ItemDef {
  id: string; name: string; desc: string; icon: string; kind: ItemKind;
  heal?: number; tinta?: number; dmg?: number; target: 'self' | 'enemy' | 'todos';
  price: number; field: boolean;
  partner?: 'only' | 'also';   // heals the partner instead of / as well as Tomo
}

export const ITEMS: Record<string, ItemDef> = {
  cha: { id: 'cha', name: 'Chá de Cidreira', desc: 'Recupera 5 de Vigor. Morno, como chá de bibliotecária deve ser.', icon: 'cha', kind: 'cura', heal: 5, target: 'self', price: 6, field: true },
  tinteiro: { id: 'tinteiro', name: 'Tinteiro de Bolso', desc: 'Recupera 5 de Tinta. Não sacuda.', icon: 'tinteiro', kind: 'tinta', tinta: 5, target: 'self', price: 8, field: true },
  biscoito: { id: 'biscoito', name: 'Biscoito de Mel', desc: 'Recupera 4 de Vigor do Tomo e do parceiro. Assado pela Dona Biscoita, com formato de bússola.', icon: 'bolo', kind: 'cura', heal: 4, target: 'self', price: 9, field: true, partner: 'also' },
  borracha: { id: 'borracha', name: 'Borracha Macia', desc: 'Recupera 3 de Vigor apagando os amassados.', icon: 'borracha', kind: 'cura', heal: 3, target: 'self', price: 4, field: true },
  bolo_fuba: { id: 'bolo_fuba', name: 'Bolo de Fubá', desc: 'Recupera 8 de Vigor. Receita da Dona Brochura, com erva-doce.', icon: 'bolo', kind: 'cura', heal: 8, target: 'self', price: 12, field: true },
  tinta_dupla: { id: 'tinta_dupla', name: 'Tinteiro Duplo', desc: 'Recupera 10 de Tinta. Duas tampas, zero paciência.', icon: 'tinteiro', kind: 'tinta', tinta: 10, target: 'self', price: 15, field: true },
  cha_mate: { id: 'cha_mate', name: 'Chá-Mate Gelado', desc: 'Recupera 4 de Vigor e 4 de Tinta. Com limão, claro.', icon: 'cha', kind: 'misto', heal: 4, tinta: 4, target: 'self', price: 14, field: true },
  remendo: { id: 'remendo', name: 'Remendo de Fita', desc: 'Recupera 6 de Vigor do parceiro, mesmo desmaiado.', icon: 'remendo', kind: 'cura', heal: 6, target: 'self', price: 10, field: true, partner: 'only' },
  confete: { id: 'confete', name: 'Saquinho de Confete', desc: 'Alterne ← → para espalhar: até 3 de dano em todos os inimigos.', icon: 'confete', kind: 'ataque', dmg: 3, target: 'todos', price: 12, field: false },
  vaga_luz: { id: 'vaga_luz', name: 'Pote de Vaga-luz', desc: 'Mire o clarão: 4 de dano e o inimigo voador cai.', icon: 'vagaluz', kind: 'ataque', dmg: 4, target: 'enemy', price: 16, field: false },
  bala_goma: { id: 'bala_goma', name: 'Bala de Goma', desc: 'Recupera 5 de Vigor do Tomo e do parceiro. Doce de coxia, gruda nos dentes.', icon: 'bala', kind: 'cura', heal: 5, target: 'self', price: 14, field: true, partner: 'also' },
  po_arroz: { id: 'po_arroz', name: 'Pó-de-Arroz', desc: 'Uma nuvem de maquiagem: todos os inimigos erram o próximo ataque.', icon: 'po', kind: 'cegar', target: 'todos', price: 15, field: false },
  agua_coco: { id: 'agua_coco', name: 'Água de Coco de Papel', desc: 'Recupera 10 de Vigor. Vem num coco dobrado com canudinho.', icon: 'cha', kind: 'cura', heal: 10, target: 'self', price: 18, field: true },
  ancora: { id: 'ancora', name: 'Âncora de Bolso', desc: 'Mire e solte: 6 de dano em um inimigo no chão. Pesada, mas cabe na bolsa.', icon: 'ancora', kind: 'ataque', dmg: 6, target: 'enemy', price: 22, field: false },
  cafe_trem: { id: 'cafe_trem', name: 'Café do Vagão-Restaurante', desc: 'Recupera 6 de Vigor e 6 de Tinta. Servido em xícara de papel com pires de lata.', icon: 'cha', kind: 'misto', heal: 6, tinta: 6, target: 'self', price: 22, field: true },
  apito_lata: { id: 'apito_lata', name: 'Apito de Lata', desc: 'Um silvo agudo: todos os inimigos erram o próximo ataque e quem voa cai.', icon: 'apito', kind: 'cegar', target: 'todos', price: 20, field: false },
  chocolate: { id: 'chocolate', name: 'Chocolate Quente', desc: 'Recupera 12 de Vigor do Tomo e do parceiro. Com chantili de papel crepom.', icon: 'cha', kind: 'cura', heal: 12, target: 'self', price: 26, field: true, partner: 'also' },
  bola_neve: { id: 'bola_neve', name: 'Bola de Neve', desc: 'Alterne ← → para arremessar: até 4 de dano em todos os inimigos.', icon: 'bolinha', kind: 'ataque', dmg: 4, target: 'todos', price: 20, field: false },
  cha_odila: { id: 'cha_odila', name: 'Chá da Mestra Odila', desc: 'Recupera todo o Vigor e toda a Tinta. Receita secreta de cartógrafa.', icon: 'cha', kind: 'misto', heal: 99, tinta: 99, target: 'self', price: 60, field: true },
  marcapagina: { id: 'marcapagina', name: 'Marca-Página Afiado', desc: 'Mire: 8 de dano que ignora Defesa em um inimigo.', icon: 'pagina', kind: 'ataque', dmg: 8, target: 'enemy', price: 40, field: false },
  bolinha: { id: 'bolinha', name: 'Bolinha de Papel', desc: 'Arremesse com mira: 3 de dano em um inimigo, voando ou não.', icon: 'bolinha', kind: 'ataque', dmg: 3, target: 'enemy', price: 5, field: false },
};

/** Key items: story objects, never consumed in battle. */
export const KEY_ITEMS: Record<string, { name: string; desc: string; icon: string }> = {
  pacote_tecla: { name: 'Pacote da Tecla', desc: 'Embrulhado em papel kraft e barbante. Para a Dona Brochura, na Biblioteca.', icon: 'envelope' },
  livro_receitas: { name: 'Livro de Receitas', desc: 'Emprestado pela Dona Biscoita há muito tempo. Volta para a casa azul da Praça.', icon: 'pagina' },
  cesta_biscoitos: { name: 'Cesta de Biscoitos', desc: 'Quentinha. Para a Duquesa Capivara, no castelo. Não coma no caminho.', icon: 'bolo' },
  carta_lacrada: { name: 'Carta Lacrada', desc: 'Lacre de cera com a rosa-dos-ventos do castelo. Para o Seu Gaspar, no Cais.', icon: 'envelope' },
  selo_postal: { name: 'Selo do Castelo', desc: 'Selo postal dourado. A Tecla vai carimbar a resposta do Gaspar.', icon: 'selos' },
  pipa_pipoca: { name: 'Pipa do Pipoca', desc: 'Pipa de papel de seda com rabiola colorida. Enroscou no alto da Serra das Dobras.', icon: 'confete' },
  estrela: { name: 'Estrela de Papel', desc: 'Um pedacinho dobrado de luz. Brilha mais perto da Rosinha. O Mago Jabuti, no alto da Serra das Dobras, sabe o que fazer com elas.', icon: 'atlas' },
  balde: { name: 'Balde d\'Água do Mar', desc: 'Da cabana do Seu Gaspar. Cheio até a boca, com uma estrela-do-mar de brinde. Apaga qualquer lareira.', icon: 'cha' },
  receita_vo: { name: 'Receita da Vó Quindim', desc: 'Cartão chamuscado com a receita secreta do Bolo de Fubá. Estava preso na chaminé da Dona Biscoita.', icon: 'pagina' },
  chave_latao: { name: 'Chave de Latão', desc: 'Grande, com uma âncora na argola. Caiu dentro da chaminé da Dona Biscoita… mas tem cara de ser de algum capitão.', icon: 'ancora' },
  pena: { name: 'Pena de Cartógrafo', desc: 'Caneta-tinteiro da Mestra Odila. Redesenha o que foi apagado do mundo, gastando Nanquim.', icon: 'pena' },
  retalho_raro: { name: 'Retalho Raro', desc: 'Pedaço de papel antigo e resistente. Na Oficina, faz um parceiro subir de nível.', icon: 'retalho' },
  envelope: { name: 'Envelope Perdido', desc: 'Um dos envelopes que as traças levaram da Papelaria da Tecla.', icon: 'envelope' },
  oculos_brochura: { name: 'Óculos de Leitura', desc: 'Meia-lua, armação dourada, corrente de contas. Com certeza da Dona Brochura.', icon: 'oculos' },
  jornal_dourado: { name: 'Jornal Dourado', desc: 'Uma folha de jornal impressa com tinta dourada. Daria um chapéu e tanto.', icon: 'pagina' },
  pagina_bosque: { name: 'Página do Bosque', desc: 'A folha do Atlas com o mapa do Bosque das Lanternas, ainda com um grampo.', icon: 'pagina' },
  selo_bosque: { name: 'Selo do Bosque', desc: 'O primeiro dos oito Selos do Atlas. Morno como uma lanterna.', icon: 'selos' },
  engrenagem: { name: 'Engrenagem de Cobre', desc: 'Uma engrenagem pequena e brilhante. Exatamente do tamanho que falta num relógio de bolso.', icon: 'selos' },
  carta_odila: { name: 'Carta da Mestra Odila', desc: 'Uma carta selada com o carimbo de compasso da sua mestra.', icon: 'envelope' },
  pagina_deserto: { name: 'Página do Deserto', desc: 'A folha do Atlas com o mapa do Deserto dos Relógios, ainda quente de sol.', icon: 'pagina' },
  selo_deserto: { name: 'Selo do Deserto', desc: 'O segundo Selo do Atlas. Faz tique-taque quando você encosta o ouvido.', icon: 'selos' },
  linha_ouro: { name: 'Linha de Ouro', desc: 'Um carretel de linha dourada, fina e forte. Linha de pipa campeã.', icon: 'retalho' },
  bandeirola: { name: 'Bandeirola Perdida', desc: 'Uma bandeirola triangular azul com uma estrela costurada. Tem nome bordado: "Bri".', icon: 'pagina' },
  pipinha: { name: 'Pipinha Perdida', desc: 'Uma pipa pequena de papel de seda, da coleção da Dona Rabiola. O vento espalhou várias pela cidade.', icon: 'retalho' },
  carta_fole: { name: 'Carta do Prefeito Fole', desc: 'Envelope de papel vegetal endereçado à Biblioteca do Compasso.', icon: 'envelope' },
  pagina_cidade: { name: 'Página da Cidade', desc: 'A folha do Atlas com o mapa da Cidade Suspensa. Leve como uma pipa.', icon: 'pagina' },
  selo_cidade: { name: 'Selo da Cidade', desc: 'O terceiro Selo do Atlas. Assobia quando venta.', icon: 'selos' },
  roteiro_ponto: { name: 'Roteiro do Ponto', desc: 'Um roteiro enrolado, cheio de anotações a lápis. Na capa: "Seu Ponto — não perder!!!".', icon: 'diario' },
  lantejoula: { name: 'Lantejoula Dourada', desc: 'Uma lantejoula grande, do tamanho de uma moeda. Caiu da casaca de alguém.', icon: 'selos' },
  pagina_teatro: { name: 'Página do Teatro', desc: 'A folha do Atlas com o mapa do Teatro dos Ecos. Faz eco quando você a vira.', icon: 'pagina' },
  selo_teatro: { name: 'Selo do Teatro', desc: 'O quarto Selo do Atlas. Repete baixinho o que você diz.', icon: 'selos' },
  rede_farol: { name: 'Rede do Farol', desc: 'Uma rede de pesca enroscada com uma lente de farol no meio. Brilha mesmo sem luz.', icon: 'retalho' },
  concha_mapa: { name: 'Concha-Mapa', desc: 'Uma concha com um mapinha pintado por dentro. Pertence a alguém do porto.', icon: 'selos' },
  pagina_arquipelago: { name: 'Página do Arquipélago', desc: 'A folha do Atlas com o mapa do Arquipélago de Tinta. Ainda úmida nas bordas.', icon: 'pagina' },
  selo_arquipelago: { name: 'Selo do Arquipélago', desc: 'O quinto Selo do Atlas. Cheira a maresia e nanquim.', icon: 'selos' },
  bilhete_rasgado: { name: 'Bilhete Rasgado', desc: 'Metade de um bilhete do trem noturno. No verso, uma rosa-dos-ventos desenhada a lápis.', icon: 'envelope' },
  bilhete_dourado: { name: 'Bilhete Dourado', desc: 'Passe livre para todos os trens da ferrovia. O Seu Apito guarda um para quem merece.', icon: 'envelope' },
  carta_odila2: { name: 'Bilhete da Mestra Odila', desc: '"Tomo: o Encadernador me levou para o Arquivo do Mundo. Não venha sozinho. — O."', icon: 'envelope' },
  pagina_ferrovia: { name: 'Página da Ferrovia', desc: 'A folha do Atlas com o mapa da Ferrovia de Cristal. Tem cheiro de fumaça e chá.', icon: 'pagina' },
  selo_ferrovia: { name: 'Selo da Ferrovia', desc: 'O sexto Selo do Atlas. Apita baixinho quando está perto de uma estação.', icon: 'selos' },
  sombra_gelinha: { name: 'Sombra da Gelinha', desc: 'Uma sombra de papel carbono dobrada em quatro. Tem o formato exato de uma menina de cachecol.', icon: 'retalho' },
  lente_prisma: { name: 'Lente de Prisma', desc: 'Uma lente triangular que espalha arco-íris. A Dona Quartzo a procura há anos.', icon: 'selos' },
  pagina_espelhos: { name: 'Página dos Espelhos', desc: 'A folha do Atlas com o mapa da Montanha dos Espelhos. O desenho aparece ao contrário até você virar a folha.', icon: 'pagina' },
  selo_espelhos: { name: 'Selo dos Espelhos', desc: 'O sétimo Selo do Atlas. Mostra o seu reflexo… com um segundo de atraso.', icon: 'selos' },
  chave_arquivo: { name: 'Chave do Arquivo', desc: 'Uma chave de lombada dourada. Abre a cela onde a Mestra Odila está presa.', icon: 'selos' },
  pagina_arquivo: { name: 'Página do Arquivo', desc: 'A última folha do Atlas: o mapa do próprio Atlas. Tem um Tomo desenhado num canto.', icon: 'pagina' },
  selo_arquivo: { name: 'Selo do Arquivo', desc: 'O oitavo Selo. Com ele, o Atlas das Dobras está inteiro de novo.', icon: 'selos' },
  pagina_vila: { name: 'Página da Vila', desc: 'A folha arrancada do Atlas com o mapa da Vila do Compasso.', icon: 'pagina' },
};

for (const p of EXTRAS) { Object.assign(ITEMS, p.items ?? {}); Object.assign(KEY_ITEMS, p.keyItems ?? {}); }
