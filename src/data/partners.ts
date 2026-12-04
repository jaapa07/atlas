/** Partners: field verb, battle moves, level-ups via Retalhos Raros, examine lines per enemy. */
import type { CommandKind } from './techniques';
import { GUESTS } from './guests';

export interface PartnerMove { id: string; name: string; desc: string; cost: number; command: CommandKind; kind: 'ataque' | 'tecnica' | 'suporte'; target: 'enemy' | 'todos' | 'tomo'; minLevel: number; hitsFlying: boolean }
export interface PartnerDef {
  id: string; name: string; rig: string; region: number;
  verb: string; verbDesc: string;
  hp: number[];                 // max Vigor per level (1..3)
  moves: PartnerMove[];
  examine: Record<string, string>;
  levelPart?: Record<number, string>; // sprite accessory shown from that level
  guest?: boolean;              // mission guest: fights along for one mission, then leaves
}

export const PARTNERS: Record<string, PartnerDef> = {
  ferrolho: {
    id: 'ferrolho', name: 'Besouro Ferrolho', rig: 'ferrolho', region: 1,
    verb: 'Empurrar', verbDesc: 'Ferrolho investe para a frente: empurra blocos pesados e aciona ferrolhos de mecanismo, mesmo do outro lado de um vão.',
    hp: [10, 14, 18],
    moves: [
      { id: 'chifrada', name: 'Chifrada', desc: 'Investida com o chifre-ferrolho. Aperte no impacto para dar 2 de dano.', cost: 0, command: 'momento', kind: 'ataque', target: 'enemy', minLevel: 1, hitsFlying: false },
      { id: 'casco', name: 'Casco Giratório', desc: 'Siga os carimbos: o casco gira e atinge todos no chão. Até 3 de dano.', cost: 2, command: 'sequencia', kind: 'tecnica', target: 'todos', minLevel: 1, hitsFlying: false },
      { id: 'lampiao', name: 'Lampião de Bolso', desc: 'Segure e solte na faixa: a lanterna das costas devolve até 4 de Vigor ao Tomo.', cost: 2, command: 'segurar', kind: 'suporte', target: 'tomo', minLevel: 1, hitsFlying: false },
      { id: 'tranca', name: 'Tranca Total', desc: 'Alterne ← → para fechar o casco: Ferrolho e Tomo recebem 1 de dano a menos até o próximo turno.', cost: 3, command: 'alternar', kind: 'suporte', target: 'tomo', minLevel: 2, hitsFlying: false },
    ],
    levelPart: { 2: 'acc_lv2', 3: 'acc_lv3' },
    examine: {
      vagalume: 'Esse aí é um Vagalume Apagado. Fica guardando luz na cauda: quando *acende*, o próximo ataque dói em dobro. Derruba antes!',
      galho: 'Galho Espinhento. Não carimba, garoto, que espeta. Minha *Chifrada* também não presta contra espinho; vai de Pena.',
      lagarta: 'Lagarta Sanfonada. Ataca em *dois tempos*, um gomo depois do outro. Defende os dois.',
      coruja: 'Coruja-Lampião, Defesa 1. O *clarão* ofusca: depois dele, a janela de defesa fica mais curta. Paciência.',
      tatu: 'Tatu-de-Musgo. Carapaça de papelão ondulado, *Defesa 2*. Um Carimbo bem dado vira ele de barriga pra cima.',
      guilhotina: 'Mestre Guilhotina! Agente do tal Encadernador. Quando ele *mede* com a régua, o próximo corte é de 4. Só defesa perfeita segura.',
      mariposa_lampiao: 'Mariposa-Lampião. Engoliu o vidro de um lampião. A *Pena* quebra o vidro e ela perde a defesa.',
      guardiao_casca: 'O Guardião de Casca… era meu chefe de turno, sabia? Alguém grampeou um Selo no peito dele. A casca só abre depois de uma *defesa perfeita*.',
      traca: 'Traça Grampeadora. Voa alto. Pena derruba.', borrao: 'Borrão Espinhoso. Nada de pisar nele.', clipe: 'Clipe Saltitante. Carimbo vira ele.',
    },
  },
  fennec: {
    id: 'fennec', name: 'Areia Fennec', rig: 'fennec', region: 2,
    verb: 'Revelar', verbDesc: 'Fennec lê rastros e inscrições escondidas na areia: perto de uma marca, ela revela pontes, portas e baús que ninguém via.',
    hp: [12, 16, 20],
    moves: [
      { id: 'mordida', name: 'Mordida Ligeira', desc: 'Salto e mordida. Aperte no impacto para dar 2 de dano. Alcança quem voa baixo.', cost: 0, command: 'momento', kind: 'ataque', target: 'enemy', minLevel: 1, hitsFlying: true },
      { id: 'rastros', name: 'Leitura de Rastros', desc: 'Segure e solte na faixa: o inimigo perde 1 de Defesa até o fim da luta.', cost: 2, command: 'segurar', kind: 'tecnica', target: 'enemy', minLevel: 1, hitsFlying: true },
      { id: 'areia', name: 'Areia nos Olhos', desc: 'Alterne ← → para levantar poeira: todos os inimigos erram o próximo ataque.', cost: 3, command: 'alternar', kind: 'suporte', target: 'todos', minLevel: 1, hitsFlying: true },
      { id: 'faro', name: 'Faro Aguçado', desc: 'Siga os carimbos: Fennec fareja um tinteiro perdido e devolve até 4 de Tinta.', cost: 0, command: 'sequencia', kind: 'suporte', target: 'tomo', minLevel: 2, hitsFlying: false },
    ],
    levelPart: { 2: 'acc_lv2', 3: 'acc_lv3' },
    examine: {
      ampulheta: 'Ampulheta Rabugenta. Quando *vira de ponta-cabeça*, recupera areia: vigor. Bate rápido antes.',
      cacto: 'Cacto de papelão. *Espinho* até na sombra. Nada de carimbo, a não ser que você tenha sola grossa.',
      escaravelho: 'Escaravelho-Relógio, *Defesa 2*. Carimba pra virar ele, ou deixa eu ler os rastros dele.',
      cobra_fita: 'Cobra de Fita Métrica. Dá *bote de longe*, mede você antes. Não fica parado.',
      morcego: 'Morcego de Calendário. Arranca páginas: se acertar, rouba *Tinta*. Derruba com a Pena.',
      cuco: 'O Cuco Desregulado grita a hora errada. Quando ele *adianta o relógio*, o próximo golpe vale dobrado.',
      guilhotina2: 'O régua de novo! Agora com *medida dupla*: o Corte Reto dele tira 5.',
      colosso: 'O Colosso tem *Defesa 4*. Os três relógios do palco: use *Acertar Relógio* na Tática. Com os três certos, ele fica sem defesa.',
    },
  },
  andorinha: {
    id: 'andorinha', name: 'Pipa Andorinha', rig: 'andorinha', region: 3,
    verb: 'Planar', verbDesc: 'Na beira de um vão, Pipa agarra o cachecol do Tomo e plana até a próxima ilha.',
    hp: [11, 15, 19],
    moves: [
      { id: 'bicada', name: 'Bicada em Mergulho', desc: 'Mergulho com o bico. Aperte no impacto para 2 de dano. Alcança voadores.', cost: 0, command: 'momento', kind: 'ataque', target: 'enemy', minLevel: 1, hitsFlying: true },
      { id: 'rajada', name: 'Rajada', desc: 'Mire o redemoinho: 3 de dano e derruba voadores (2 em quem está no chão).', cost: 2, command: 'mira', kind: 'tecnica', target: 'enemy', minLevel: 1, hitsFlying: true },
      { id: 'corrente', name: 'Corrente de Ar', desc: 'Alterne ← → para soprar: até 3 de Vigor para o Tomo e o Medidor de Margem sobe.', cost: 2, command: 'alternar', kind: 'suporte', target: 'tomo', minLevel: 1, hitsFlying: false },
      { id: 'rasante', name: 'Voo Rasante', desc: 'Siga os carimbos: atinge todos os voadores com até 3 de dano.', cost: 3, command: 'sequencia', kind: 'tecnica', target: 'todos', minLevel: 2, hitsFlying: true },
    ],
    levelPart: { 2: 'acc_lv2', 3: 'acc_lv3' },
    examine: {
      tesoura: 'Tesourinha Voadora. Corta linha de pipa por esporte. *Rajada* derruba.',
      nuvem: 'Nuvem Elétrica: quem pisa leva *choque*. Nada de carimbo sem sola grossa.',
      pipa_rasgada: 'Pipa Rasgada, minha prima distante. A rabiola chicoteia *duas vezes*.',
      catavento: 'Cata-Vento Tonto. Gira, gira e *rola* em cima de você.',
      balao: 'Balão de Papel. Ele *se enche* de ar e recupera vigor. Estoura logo!',
      gaivota: 'A Gaivota-Tesoura corta as linhas da cidade. Voa: derruba com Rajada ou Pena.',
      guilhotina3: 'O régua, pela terceira vez. *Corte Reto de 6*. Agora sim, vale a defesa perfeita.',
      maestro: 'O Maestro rege o palco: as plataformas *sobem e descem* no compasso. Lá em cima, só Pena, Rajada e técnicas de mira alcançam.',
    },
  },
  veu: {
    id: 'veu', name: 'Véu Mariposa', rig: 'veu', region: 4,
    verb: 'Ocultar', verbDesc: 'Véu cobre o Tomo com as asas de papel vegetal: por alguns segundos ninguém vê vocês, nem holofote, nem sentinela.',
    hp: [12, 16, 20],
    moves: [
      { id: 'asa', name: 'Asa Cortante', desc: 'Rasante com a borda da asa. Aperte no impacto para 2 de dano. Alcança voadores.', cost: 0, command: 'momento', kind: 'ataque', target: 'enemy', minLevel: 1, hitsFlying: true },
      { id: 'po_sombra', name: 'Pó de Sombra', desc: 'Siga os carimbos: todos os inimigos erram o próximo ataque (dois, se for perfeito).', cost: 2, command: 'sequencia', kind: 'tecnica', target: 'todos', minLevel: 1, hitsFlying: true },
      { id: 'casulo', name: 'Casulo de Véu', desc: 'Segure e solte na faixa: o grupo some e o próximo ataque erra (dois, se for perfeito).', cost: 2, command: 'segurar', kind: 'suporte', target: 'tomo', minLevel: 1, hitsFlying: false },
      { id: 'raio_lua', name: 'Raio de Lua', desc: 'Mire o reflexo da asa: 3 de dano que *ignora a Defesa*.', cost: 3, command: 'mira', kind: 'tecnica', target: 'enemy', minLevel: 2, hitsFlying: true },
    ],
    levelPart: { 2: 'acc_lv2', 3: 'acc_lv3' },
    examine: {
      fantoche: 'Fantoche de Meia. Fala com a voz dos outros… um Carimbo e ele fica do avesso, quietinho.',
      holofote: 'Holofote Vivo. Eu passei a vida fugindo desses. O *clarão* atrapalha sua defesa; derruba ele.',
      mascara_riso: 'Máscara Risonha. Ri *duas vezes* antes de morder. Eu acho a risada dela triste.',
      leque: 'Leque Bailarino. *Três varetas* em sequência, no ritmo da valsa. Conta: um, dois, três.',
      sineta: 'Sineta de Camarim. *Espinhos* de grampo e uma badalada que pega todo mundo.',
      eco: 'O Eco… ele está usando o seu nome, Tomo. *Copia o seu último golpe*: se você repetir, ele já sabe. Varie!',
      contrarregra: 'O Contrarregra virou marionete. *Defesa 1* e chama figurantes. Corte o coro primeiro.',
      mascara_dupla: 'A Máscara Dupla *gira a cada rodada*. Riso tem espinhos; Pranto escorre a Pena. E cuidado: ela rouba o *rosto* de quem estiver do seu lado.',
    },
  },
  pinca: {
    id: 'pinca', name: 'Pinça Maré', rig: 'pinca', region: 5,
    verb: 'Navegar', verbDesc: 'Num poste de atracação, Pinça vira jangada: leva o grupo nas costas por cima do nanquim até o outro poste.',
    hp: [14, 18, 22],
    moves: [
      { id: 'pinca', name: 'Pinçada', desc: 'Corre de lado e belisca. Aperte no impacto para 2 de dano; vira quem pode ser virado.', cost: 0, command: 'momento', kind: 'ataque', target: 'enemy', minLevel: 1, hitsFlying: false },
      { id: 'belisco', name: 'Beliscão Duplo', desc: 'Alterne ← → com as duas pinças: 2 de dano, duas vezes se for perfeito.', cost: 2, command: 'alternar', kind: 'tecnica', target: 'enemy', minLevel: 1, hitsFlying: false },
      { id: 'bolha', name: 'Bolha de Maré', desc: 'Segure e solte na faixa: o Tomo leva 1 de dano a menos neste turno e a maré de nanquim não o fere (2 rodadas, se for perfeito).', cost: 2, command: 'segurar', kind: 'suporte', target: 'tomo', minLevel: 1, hitsFlying: false },
      { id: 'maremoto', name: 'Maremoto', desc: 'Siga os carimbos: uma onda de nanquim atinge todos no chão, até 3 de dano.', cost: 3, command: 'sequencia', kind: 'tecnica', target: 'todos', minLevel: 2, hitsFlying: false },
    ],
    levelPart: { 2: 'acc_lv2', 3: 'acc_lv3' },
    examine: {
      peixe_voador: 'Peixe-Voador! Pula alto, cai como dardo. Eu não alcanço lá em cima, chefe. É com a Pena.',
      agua_viva: 'Água-viva arde, chefe. Arde! Nem encosta. Belisco de longe? Também não. Pena, Pena.',
      gota: 'Gota de Nanquim. Tem sede de tinta, a danada. Defende bem que ela não bebe a sua.',
      cavalo_marinho: 'Cavalo-marinho dá *dois coices*. Depois de virado, fica bem quietinho.',
      concha: 'Concha-Tinteiro: *Defesa 2*. Eu viro ela com a pinça e você carimba a barriga!',
      mata_borrao: 'O Capitão Mata-Borrão *bebe toda tinta*! Pena, técnica de tinta… tudo vira suco pra ele. Carimbo e pinça, chefe!',
      polvo: 'O Polvo tem ritmo: *quatro carimbos, sugar tinta, Carimbão*. Guarda a defesa perfeita pro Carimbão.',
      leviata: 'O Leviatã! A *maré troca de lado a cada duas rodadas*. Do nosso lado, eu faço *bolha*. Do lado dele, ele afunda e fica sem defesa: aí é tudo!',
    },
  },
  turfa: {
    id: 'turfa', name: 'Turfa Toupeira', rig: 'turfa', region: 6,
    verb: 'Perfurar', verbDesc: 'Diante de uma parede de papelão, Turfa cava um túnel: abre passagens, atalhos e esconderijos.',
    hp: [15, 19, 23],
    moves: [
      { id: 'garra', name: 'Garra de Alumínio', desc: 'Corre e arranha. Aperte no impacto para 2 de dano. Só no chão.', cost: 0, command: 'momento', kind: 'ataque', target: 'enemy', minLevel: 1, hitsFlying: false },
      { id: 'tunel', name: 'Túnel Surpresa', desc: 'Segure e solte na faixa: Turfa some no chão e sobe debaixo do inimigo. 3 de dano que *ignora Defesa e armadura*; vira quem pode ser virado.', cost: 2, command: 'segurar', kind: 'tecnica', target: 'enemy', minLevel: 1, hitsFlying: false },
      { id: 'torrao', name: 'Chuva de Torrões', desc: 'Alterne ← → para cavar e arremessar: 1 de dano em todos (2 e derruba voadores, se for perfeito).', cost: 2, command: 'alternar', kind: 'tecnica', target: 'todos', minLevel: 1, hitsFlying: true },
      { id: 'lanterna_mina', name: 'Lanterna de Mina', desc: 'Siga os carimbos: o capacete acende, todos os inimigos erram o próximo ataque e o Tomo recupera até 3 de Vigor.', cost: 3, command: 'sequencia', kind: 'suporte', target: 'todos', minLevel: 2, hitsFlying: true },
    ],
    levelPart: { 2: 'acc_lv2', 3: 'acc_lv3' },
    examine: {
      bilhete: 'Bilhete Picotado. Morde em *dois picotes*. Eu não alcanço lá em cima; jogo torrão.',
      parafuso: 'Parafuso Solto, *Defesa 2*. Meu túnel passa por baixo da rosca, viu?',
      faisca_trilho: 'Faísca! *Dá choque*. Não carimba, não. Torrão nela.',
      carvao: 'Carvãozinho. Quando a *brasa acende*, o próximo golpe dobra. Apaga ele antes.',
      lanterna_sinal: 'Lanterna de Sinal. O *clarão* deixa a sua defesa curtinha. Fecha o olho.',
      fiscal: 'O Fiscal! Ele *confere o bilhete* e depois vem a *multa de 6*. Prepara a defesa perfeita.',
      cofre: 'O Cofre tem *porta de 3*. Defesas perfeitas acertam a combinação. Ou… eu cavo por baixo! *Túnel Surpresa* ignora a porta.',
      locomotiva: 'A Locomotiva! Cada *pista* que a gente achou tirou um vagão dela. Depois do *apito longo*, o Expresso vem dobrado!',
    },
  },
  prisma: {
    id: 'prisma', name: 'Prisma Camaleão', rig: 'prisma', region: 7,
    verb: 'Inverter', verbDesc: 'Num pedestal de prisma, Prisma gira a sala inteira um quarto de volta: o que estava de um lado passa para o outro e caminhos novos aparecem.',
    hp: [16, 20, 24],
    moves: [
      { id: 'lingua', name: 'Língua Comprida', desc: 'Aperte no impacto: a língua alcança até quem voa. 2 de dano; perfeito derruba voadores.', cost: 0, command: 'momento', kind: 'ataque', target: 'enemy', minLevel: 1, hitsFlying: true },
      { id: 'copia', name: 'Cópia', desc: 'Mire: Prisma imita o *último golpe inimigo* (até 5 de dano). Perfeito ignora a Defesa.', cost: 3, command: 'mira', kind: 'tecnica', target: 'enemy', minLevel: 1, hitsFlying: true },
      { id: 'camuflagem', name: 'Camuflagem', desc: 'Segure e solte na faixa: Tomo some no cenário; o próximo ataque erra e o seguinte dói 1 a menos.', cost: 2, command: 'segurar', kind: 'suporte', target: 'tomo', minLevel: 1, hitsFlying: false },
      { id: 'arco_iris', name: 'Arco-Íris', desc: 'Siga os carimbos: luz de prisma em todos, 2 de dano que ignora Defesa (3 se perfeito) e *estilhaça reflexos*.', cost: 3, command: 'sequencia', kind: 'tecnica', target: 'todos', minLevel: 2, hitsFlying: true },
    ],
    levelPart: { 2: 'acc_lv2', 3: 'acc_lv3' },
    examine: {
      caco: 'Caco de Espelho. Três lascas. Eu pego com a língua, ó.',
      pinguim: 'Pinguim de Dobradura. Desliza com força; virado, fica de barriga pro céu.',
      floco: 'Floco Rabugento. *Pontas* por todo lado. Nada de pular em cima.',
      boneco_neve: 'Boneco de Neve, *Defesa 2*, e se refaz. Golpe forte, de uma vez só.',
      estalactite: 'Estalactite! Despenca com *4*. Derruba antes!',
      ieti: 'O Iéti veste um *casaco de neve*. Só um *Carimbo perfeito* racha. E ele veste outro a cada três rodadas.',
      espelho_falante: 'O Espelho Falante *devolve a Pena*. Não risca nele, Tomo!',
      regente: 'O Regente troca de lugar com os *reflexos*. Olha a *sombra* no livro: reflexo não tem sombra. E meu *Arco-Íris* quebra todos eles!',
      regente_reflexo: 'Sem sombra. Reflexo. Um golpe e pronto.',
    },
  },
};

/** Partner state saved per partner. */
export interface PartnerState { id: string; level: number; hp: number }

// mission guests (src/data/guests.ts) live in the same table but never join `game.state.partners`
Object.assign(PARTNERS, GUESTS);
