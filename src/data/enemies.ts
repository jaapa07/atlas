/** Enemy species: stats, readable weaknesses, attacks and Rosinha's examine card. */
export type AttackKind = 'mergulho' | 'bote' | 'respingo' | 'leque' | 'invocar' | 'cetro' | 'acender' | 'dois_tempos' | 'clarao' | 'rolar' | 'medir' | 'corte' | 'po' | 'pisao' | 'clava' | 'folhas' | 'raizes' | 'virar' | 'roubar' | 'adiantar' | 'inflar' | 'compasso' | 'mascarar';
export interface AttackDef { id: string; name: string; kind: AttackKind; dmg: number; hits?: number; weight: number }
export interface EnemyDef {
  id: string; name: string; rig: string;
  hp: number; atk: number; def: number;
  flying?: boolean; spiky?: boolean; flippable?: boolean; miniboss?: boolean; stage?: string;
  marcos: number; folhas: number;
  drops?: [string, number][];
  attacks: AttackDef[];
  card: string;        // catalogue blurb
  examine: string;     // Rosinha's comment
  boss?: boolean;
  scale?: number;
  tier?: number;       // chapter tier for anti-grind (prologue = 1)
  minion?: string;     // what 'raizes'/'invocar' summons
  clocks?: boolean;
  beat?: boolean;      // stands on a platform that rises/falls each turn (high = treated as flying)    // stage clocks must be aligned (Tática → Acertar Relógio) to remove its defense
}

export const ENEMIES: Record<string, EnemyDef> = {
  traca: {
    id: 'traca', name: 'Traça Grampeadora', rig: 'traca', hp: 3, atk: 1, def: 0, flying: true,
    marcos: 4, folhas: 2, drops: [['borracha', 0.2]],
    attacks: [{ id: 'mergulho', name: 'Mergulho Grampeador', kind: 'mergulho', dmg: 1, weight: 1 }],
    card: 'Mariposa de escritório que rói margens e grampeia o que sobra. Voa alto demais para o Carimbo.',
    examine: 'Ela voa! O *Carimbo* não alcança. Uma pincelada de *Pena* derruba ela no chão — aí é só carimbar.',
  },
  borrao: {
    id: 'borrao', name: 'Borrão Espinhoso', rig: 'borrao', hp: 4, atk: 1, def: 0, spiky: true,
    marcos: 5, folhas: 3, drops: [['tinteiro', 0.15]],
    attacks: [{ id: 'respingo', name: 'Respingo', kind: 'respingo', dmg: 1, weight: 1 }],
    card: 'Mancha de nanquim que criou pontas de tanto ser esquecida aberta. Tudo nele espeta.',
    examine: 'Cheio de espinhos de tinta! Se você *carimbar*, quem se espeta é você. Use a *Pena* ou uma técnica.',
  },
  clipe: {
    id: 'clipe', name: 'Clipe Saltitante', rig: 'clipe', hp: 4, atk: 2, def: 1, flippable: true,
    marcos: 6, folhas: 3, drops: [['cha', 0.2]],
    attacks: [{ id: 'bote', name: 'Bote de Mola', kind: 'bote', dmg: 2, weight: 1 }],
    card: 'Clipe de arquivo que virou mola. O capacete de aço segura 1 de dano.',
    examine: 'Capacete de aço: *Defesa 1*. Um *Carimbo* bem dado vira ele de cabeça pra baixo, sem defesa e sem pular por um turno!',
  },
  traca_rainha: {
    id: 'traca_rainha', name: 'Traça-Rainha', rig: 'traca_rainha', hp: 16, atk: 2, def: 0, flying: true, boss: true,
    marcos: 52, folhas: 30, drops: [],
    attacks: [
      { id: 'mergulho_real', name: 'Mergulho Real', kind: 'mergulho', dmg: 2, weight: 2 },
      { id: 'leque', name: 'Grampos em Leque', kind: 'leque', dmg: 1, hits: 3, weight: 2 },
      { id: 'invocar', name: 'Chamado da Colmeia', kind: 'invocar', dmg: 0, weight: 1 },
      { id: 'cetro', name: 'Cetro Grampeador', kind: 'cetro', dmg: 2, weight: 0 },
    ],
    card: 'Soberana das traças do porão. Coroa de grampos, asas de renda e nenhum respeito por índice remissivo.',
    examine: 'É a rainha delas! Quando as asas *piscarem*, prepare a *defesa*: aperte no instante do golpe. Voando, só a *Pena* ou o *Rumo Certeiro* alcançam.',
    scale: 1,
  },

  // ------------------------------------------------------------ Capítulo 1 — Bosque das Lanternas
  vagalume: {
    id: 'vagalume', name: 'Vagalume Apagado', rig: 'vagalume', hp: 3, atk: 1, def: 0, flying: true, tier: 2,
    marcos: 6, folhas: 3, drops: [['cha', 0.15]],
    attacks: [{ id: 'acender', name: 'Acender a Cauda', kind: 'acender', dmg: 0, weight: 1 }, { id: 'mergulho', name: 'Rasante Luminoso', kind: 'mergulho', dmg: 1, weight: 1 }],
    card: 'Vaga-lume que deixou a lanterna da cauda apagar de tanto susto. Quando acende, morde em dobro.',
    examine: 'Ele *acende a cauda* num turno e ataca com força dobrada no outro. Derruba com a *Pena* antes!',
  },
  galho: {
    id: 'galho', name: 'Galho Espinhento', rig: 'galho', hp: 5, atk: 2, def: 0, spiky: true, tier: 2,
    marcos: 7, folhas: 3, drops: [['borracha', 0.2]],
    attacks: [{ id: 'bote', name: 'Espetada', kind: 'bote', dmg: 2, weight: 1 }],
    card: 'Graveto rabugento coberto de espinhos de papel recortado. Odeia ser pisado; odeia mais ainda ser carimbado.',
    examine: 'Espinhos pra todo lado! *Carimbo* espeta você. Use *Pena*, técnicas ou o casco do Ferrolho.',
  },
  lagarta: {
    id: 'lagarta', name: 'Lagarta Sanfonada', rig: 'lagarta', hp: 6, atk: 1, def: 0, tier: 2,
    marcos: 8, folhas: 4, drops: [['bolo_fuba', 0.12]],
    attacks: [{ id: 'dois_tempos', name: 'Sanfonada em Dois Tempos', kind: 'dois_tempos', dmg: 1, hits: 2, weight: 1 }],
    card: 'Lagarta de papel crepom que se dobra feito sanfona. Bate com um gomo, depois com o outro.',
    examine: 'Ela ataca em *dois tempos*. Uma defesa pra cada gomo!',
  },
  coruja: {
    id: 'coruja', name: 'Coruja-Lampião', rig: 'coruja', hp: 5, atk: 2, def: 1, flying: true, tier: 2,
    marcos: 9, folhas: 4, drops: [['tinteiro', 0.15]],
    attacks: [{ id: 'clarao', name: 'Clarão', kind: 'clarao', dmg: 1, weight: 1 }, { id: 'mergulho', name: 'Voo Silencioso', kind: 'mergulho', dmg: 2, weight: 1 }],
    card: 'Coruja de papelão que carrega um lampião no peito. O clarão deixa qualquer um vendo estrelinhas.',
    examine: '*Defesa 1* e voa. Depois do *clarão*, a janela de defesa fica mais curta por um turno.',
  },
  tatu: {
    id: 'tatu', name: 'Tatu-de-Musgo', rig: 'tatu', hp: 5, atk: 2, def: 2, flippable: true, tier: 2,
    marcos: 9, folhas: 5, drops: [['cha_mate', 0.12]],
    attacks: [{ id: 'rolar', name: 'Bola de Musgo', kind: 'rolar', dmg: 2, weight: 1 }],
    card: 'Tatuzinho de papelão ondulado coberto de musgo. Encolhe e rola como uma bola de feltro furiosa.',
    examine: 'Carapaça de *Defesa 2*! Um *Carimbo* bem dado vira ele de barriga pra cima: sem defesa por um turno.',
  },
  guilhotina: {
    id: 'guilhotina', name: 'Mestre Guilhotina', rig: 'guilhotina', hp: 14, atk: 2, def: 1, tier: 2, miniboss: true,
    marcos: 30, folhas: 20, drops: [['bolo_fuba', 1]],
    attacks: [{ id: 'medir', name: 'Medir com a Régua', kind: 'medir', dmg: 0, weight: 1 }, { id: 'corte', name: 'Corte Reto', kind: 'corte', dmg: 4, weight: 0 }, { id: 'bote', name: 'Passo de Compasso', kind: 'bote', dmg: 2, weight: 1 }],
    card: 'Guilhotina de escritório com pernas de compasso. Trabalha para o Encadernador e corta tudo que sai da margem.',
    examine: 'Quando ele *mede com a régua*, o próximo golpe é o *Corte Reto*: 4 de dano. Defesa *perfeita* segura tudo!',
  },
  mariposa_lampiao: {
    id: 'mariposa_lampiao', name: 'Mariposa-Lampião', rig: 'mariposa_lampiao', hp: 12, atk: 2, def: 1, flying: true, tier: 2, miniboss: true,
    marcos: 26, folhas: 16, drops: [['tinta_dupla', 1]],
    attacks: [{ id: 'po', name: 'Pó de Asa', kind: 'po', dmg: 1, weight: 1 }, { id: 'mergulho', name: 'Rasante de Vidro', kind: 'mergulho', dmg: 2, weight: 1 }],
    card: 'Mariposa gigante que roubou o vidro de um lampião da Aldeia. Brilha muito, pensa pouco.',
    examine: 'Ela voa e o *vidro* dá Defesa 1. Uma pincelada de *Pena* derruba e trinca o vidro: aí a defesa some.',
  },
  guardiao_casca: {
    id: 'guardiao_casca', name: 'Guardião de Casca', rig: 'guardiao', hp: 24, atk: 2, def: 3, tier: 2, boss: true, stage: 'bosque', minion: 'galho',
    marcos: 70, folhas: 45, drops: [],
    attacks: [
      { id: 'clava', name: 'Clava de Raiz', kind: 'clava', dmg: 3, weight: 2 },
      { id: 'pisao', name: 'Pisão de Raiz', kind: 'pisao', dmg: 2, weight: 1 },
      { id: 'folhas', name: 'Chuva de Folhas', kind: 'folhas', dmg: 1, hits: 3, weight: 1 },
      { id: 'raizes', name: 'Chamar Raízes', kind: 'raizes', dmg: 0, weight: 0 },
    ],
    card: 'O velho guardião das lanternas, um toco-cavaleiro de casca grossa. Tem um Selo do Atlas grampeado no peito.',
    examine: 'A *casca* dá Defesa 3! Só abre depois de uma *defesa perfeita*: aí, ataca com tudo enquanto está aberta.',
  },

  // ------------------------------------------------------------ Capítulo 2 — Deserto dos Relógios
  ampulheta: {
    id: 'ampulheta', name: 'Ampulheta Rabugenta', rig: 'ampulheta', hp: 6, atk: 2, def: 0, tier: 3,
    marcos: 9, folhas: 5, drops: [['cha_mate', 0.15]],
    attacks: [{ id: 'bote', name: 'Tombo de Vidro', kind: 'bote', dmg: 2, weight: 2 }, { id: 'virar', name: 'Virar de Ponta-Cabeça', kind: 'virar', dmg: 0, weight: 1 }],
    card: 'Ampulheta de cobre de mau humor. Quando a areia acaba, ela se vira e começa tudo de novo.',
    examine: 'Quando ela *vira*, recupera Vigor. Acaba com ela rápido!',
  },
  cacto: {
    id: 'cacto', name: 'Cacto de Papelão', rig: 'cacto', hp: 6, atk: 2, def: 0, spiky: true, tier: 3,
    marcos: 9, folhas: 5, drops: [['borracha', 0.2]],
    attacks: [{ id: 'bote', name: 'Abraço Espinhento', kind: 'bote', dmg: 2, weight: 1 }],
    card: 'Cacto de papelão ondulado com flor de crepom. Gosta de abraços. Ninguém gosta dos abraços dele.',
    examine: 'Espinhos! *Carimbo* só com a Sola Grossa. Use Pena ou técnicas.',
  },
  escaravelho: {
    id: 'escaravelho', name: 'Escaravelho-Relógio', rig: 'escaravelho', hp: 6, atk: 2, def: 2, flippable: true, tier: 3,
    marcos: 10, folhas: 6, drops: [['tinteiro', 0.15]],
    attacks: [{ id: 'rolar', name: 'Rolar Pontual', kind: 'rolar', dmg: 2, weight: 1 }],
    card: 'Besouro de cobre com um relógio no casco. Chega sempre na hora — na hora de rolar em cima de você.',
    examine: '*Defesa 2*. Carimbo vira ele de barriga pra cima.',
  },
  cobra_fita: {
    id: 'cobra_fita', name: 'Cobra de Fita Métrica', rig: 'cobra_fita', hp: 5, atk: 2, def: 0, tier: 3,
    marcos: 9, folhas: 5, drops: [['bolo_fuba', 0.12]],
    attacks: [{ id: 'dois_tempos', name: 'Medir e Morder', kind: 'dois_tempos', dmg: 1, hits: 2, weight: 1 }],
    card: 'Fita métrica que enrolou tanto que virou cobra. Mede antes de morder: duas vezes.',
    examine: 'Ela ataca em *dois tempos*: mede e morde. Defende os dois.',
  },
  morcego: {
    id: 'morcego', name: 'Morcego de Calendário', rig: 'morcego', hp: 4, atk: 2, def: 0, flying: true, tier: 3,
    marcos: 9, folhas: 5, drops: [['tinteiro', 0.2]],
    attacks: [{ id: 'roubar', name: 'Arrancar Folhinha', kind: 'roubar', dmg: 1, weight: 1 }, { id: 'mergulho', name: 'Rasante de Domingo', kind: 'mergulho', dmg: 2, weight: 1 }],
    card: 'Morcego feito de folhas de calendário arrancadas. Cada vez que acerta, leva um dia — e um pouco de Tinta.',
    examine: 'Se ele acertar o *Arrancar Folhinha*, rouba *2 de Tinta*. Pena derruba.',
  },
  cuco: {
    id: 'cuco', name: 'Cuco Desregulado', rig: 'cuco', hp: 16, atk: 2, def: 1, tier: 3, miniboss: true,
    marcos: 34, folhas: 24, drops: [['tinta_dupla', 1]],
    attacks: [{ id: 'po', name: 'Grito da Hora Errada', kind: 'po', dmg: 2, weight: 1 }, { id: 'clava', name: 'Pêndulo de Pinha', kind: 'clava', dmg: 3, weight: 1 }, { id: 'adiantar', name: 'Adiantar o Relógio', kind: 'adiantar', dmg: 0, weight: 1 }],
    card: 'Relógio-cuco do oásis que enlouqueceu quando o tempo parou. O passarinho grita qualquer hora.',
    examine: 'Quando ele *adianta o relógio*, o próximo golpe dói em dobro. Defesa certinha!',
  },
  guilhotina2: {
    id: 'guilhotina2', name: 'Mestre Guilhotina', rig: 'guilhotina', hp: 20, atk: 3, def: 1, tier: 3, miniboss: true,
    marcos: 40, folhas: 30, drops: [['bolo_fuba', 1]],
    attacks: [{ id: 'medir', name: 'Medida Dupla', kind: 'medir', dmg: 0, weight: 1 }, { id: 'corte', name: 'Corte Reto', kind: 'corte', dmg: 5, weight: 0 }, { id: 'bote', name: 'Passo de Compasso', kind: 'bote', dmg: 2, weight: 1 }],
    card: 'De volta, mais afiado. Ainda corta tudo o que sai da margem, agora com medida dupla.',
    examine: 'Mediu? *Corte Reto de 5*. Só a defesa perfeita segura!',
  },
  colosso: {
    id: 'colosso', name: 'Colosso de Areia', rig: 'colosso', hp: 30, atk: 3, def: 4, tier: 3, boss: true, stage: 'deserto', minion: 'cacto', clocks: true,
    marcos: 90, folhas: 60, drops: [],
    attacks: [
      { id: 'clava', name: 'Punho de Arenito', kind: 'clava', dmg: 4, weight: 2 },
      { id: 'pisao', name: 'Tremor de Duna', kind: 'pisao', dmg: 2, weight: 1 },
      { id: 'po', name: 'Tempestade de Areia', kind: 'po', dmg: 2, weight: 1 },
      { id: 'raizes', name: 'Erguer Cactos', kind: 'raizes', dmg: 0, weight: 0 },
    ],
    card: 'Gigante de arenito que vigia o oásis. Com o Selo cravado no peito, parou o próprio tempo para não ter que acordar.',
    examine: '*Defesa 4!* Na *Tática*, use *Acertar Relógio* três vezes: com os três relógios certos ele fica sem defesa por dois turnos.',
  },

  // ------------------------------------------------------------ Capítulo 3 — Cidade Suspensa
  tesoura: {
    id: 'tesoura', name: 'Tesourinha Voadora', rig: 'tesoura', hp: 6, atk: 2, def: 0, flying: true, tier: 4,
    marcos: 11, folhas: 6, drops: [['bolinha', 0.2]],
    attacks: [{ id: 'mergulho', name: 'Corte em Voo', kind: 'mergulho', dmg: 3, weight: 1 }],
    card: 'Tesoura escolar de pontas redondas. Não devia cortar ninguém. Corta mesmo assim.',
    examine: 'Voa e corta com força: *3 de dano*. Derruba antes de carimbar.',
  },
  nuvem: {
    id: 'nuvem', name: 'Nuvem Elétrica', rig: 'nuvem', hp: 7, atk: 2, def: 0, spiky: true, tier: 4,
    marcos: 11, folhas: 6, drops: [['cha_mate', 0.15]],
    attacks: [{ id: 'po', name: 'Garoa de Choque', kind: 'po', dmg: 2, weight: 1 }],
    card: 'Nuvem de papel vegetal amassado cheia de faíscas de papel-alumínio. Pisar nela dá choque.',
    examine: 'Choque em quem *carimba*! E a garoa pega o grupo todo.',
  },
  pipa_rasgada: {
    id: 'pipa_rasgada', name: 'Pipa Rasgada', rig: 'pipa_rasgada', hp: 7, atk: 1, def: 1, flying: true, tier: 4,
    marcos: 11, folhas: 6, drops: [['remendo', 0.25]],
    attacks: [{ id: 'dois_tempos', name: 'Rabiola Dupla', kind: 'dois_tempos', dmg: 2, hits: 2, weight: 1 }],
    card: 'Pipa que perdeu a linha e o juízo. Costurada às pressas, com uma rabiola que chicoteia.',
    examine: 'Voa, *Defesa 1*, e a rabiola bate *duas vezes*.',
  },
  catavento: {
    id: 'catavento', name: 'Cata-Vento Tonto', rig: 'catavento', hp: 7, atk: 2, def: 1, flippable: true, tier: 4,
    marcos: 11, folhas: 6, drops: [['tinteiro', 0.2]],
    attacks: [{ id: 'rolar', name: 'Roda de Vento', kind: 'rolar', dmg: 3, weight: 1 }],
    card: 'Cata-vento num lápis que gira tanto que ficou tonto. Rola em cima de quem estiver por perto.',
    examine: '*Defesa 1*. O Carimbo derruba ele de cabeça pra baixo.',
  },
  balao: {
    id: 'balao', name: 'Balão de Papel', rig: 'balao', hp: 6, atk: 2, def: 0, flying: true, tier: 4,
    marcos: 10, folhas: 7, drops: [['bolo_fuba', 0.15]],
    attacks: [{ id: 'inflar', name: 'Encher de Ar', kind: 'inflar', dmg: 0, weight: 1 }, { id: 'mergulho', name: 'Trombada', kind: 'mergulho', dmg: 2, weight: 1 }],
    card: 'Balão sanfonado de papel de seda. Quando murcha, sopra a si mesmo de novo.',
    examine: 'Ele *se enche* e recupera vigor. Dano alto de uma vez é o melhor remédio.',
  },
  gaivota: {
    id: 'gaivota', name: 'Gaivota-Tesoura', rig: 'gaivota', hp: 18, atk: 3, def: 1, flying: true, tier: 4, miniboss: true,
    marcos: 40, folhas: 30, drops: [['tinta_dupla', 1]],
    attacks: [{ id: 'leque', name: 'Penas Afiadas', kind: 'leque', dmg: 1, hits: 3, weight: 1 }, { id: 'mergulho', name: 'Mergulho de Tesoura', kind: 'mergulho', dmg: 3, weight: 1 }],
    card: 'Gaivota com bico de tesoura de costura. Corta as linhas das pipas que seguram a cidade.',
    examine: 'Voa e corta. *Penas afiadas* em leque: três defesas seguidas.',
  },
  guilhotina3: {
    id: 'guilhotina3', name: 'Mestre Guilhotina', rig: 'guilhotina', hp: 26, atk: 3, def: 2, tier: 4, miniboss: true,
    marcos: 50, folhas: 40, drops: [['bolo_fuba', 1]],
    attacks: [{ id: 'medir', name: 'Régua Final', kind: 'medir', dmg: 0, weight: 1 }, { id: 'corte', name: 'Corte Reto', kind: 'corte', dmg: 6, weight: 0 }, { id: 'leque', name: 'Aparas', kind: 'leque', dmg: 1, hits: 3, weight: 1 }],
    card: 'A terceira e última medida do Mestre Guilhotina. Desta vez, sem margem para erro.',
    examine: 'Mediu? *Corte Reto de 6*. Defesa perfeita ou dor!',
  },
  maestro: {
    id: 'maestro', name: 'Maestro dos Ventos', rig: 'maestro', hp: 34, atk: 3, def: 1, tier: 4, boss: true, stage: 'cidade', minion: 'balao', beat: true,
    marcos: 110, folhas: 70, drops: [],
    attacks: [
      { id: 'clava', name: 'Batuta Cortante', kind: 'clava', dmg: 4, weight: 2 },
      { id: 'po', name: 'Fortíssimo', kind: 'po', dmg: 2, weight: 1 },
      { id: 'leque', name: 'Colcheias', kind: 'leque', dmg: 1, hits: 4, weight: 1 },
      { id: 'raizes', name: 'Chamar Balões', kind: 'raizes', dmg: 0, weight: 0 },
    ],
    card: 'O regente que mantinha os ventos da cidade afinados. Com o Selo na lapela, rege só tempestades.',
    examine: 'O palco *sobe e desce* no compasso. Quando ele estiver *alto*, só Pena, Rumo, Rajada e técnicas alcançam. *Baixo*: carimba!',
  },
  // ---- Capítulo 4: Teatro dos Ecos (tier 5)
  fantoche: {
    id: 'fantoche', name: 'Fantoche de Meia', rig: 'fantoche', hp: 9, atk: 2, def: 1, flippable: true, tier: 5,
    marcos: 13, folhas: 7, drops: [['remendo', 0.2]],
    attacks: [{ id: 'bote', name: 'Bocada de Papelão', kind: 'bote', dmg: 3, weight: 1 }],
    card: 'Meia listrada de feltro que perdeu o titereiro. Agora fala sozinha, sempre a fala dos outros.',
    examine: '*Defesa 1*. O Carimbo vira ele do avesso, e de avesso a meia não morde.',
  },
  holofote: {
    id: 'holofote', name: 'Holofote Vivo', rig: 'holofote', hp: 8, atk: 2, def: 0, flying: true, tier: 5,
    marcos: 13, folhas: 7, drops: [['tinteiro', 0.2]],
    attacks: [{ id: 'clarao', name: 'Luz na Cara', kind: 'clarao', dmg: 2, weight: 1 }, { id: 'mergulho', name: 'Facho', kind: 'mergulho', dmg: 3, weight: 1 }],
    card: 'Refletor de lata que acordou com a mania de seguir quem anda pelo palco.',
    examine: 'Voa. O *clarão* deixa a próxima defesa mais apertada. Derruba com a Pena.',
  },
  mascara_riso: {
    id: 'mascara_riso', name: 'Máscara Risonha', rig: 'mascara_riso', hp: 8, atk: 2, def: 1, flying: true, tier: 5,
    marcos: 13, folhas: 8, drops: [['confete', 0.2]],
    attacks: [{ id: 'dois_tempos', name: 'Gargalhada Dupla', kind: 'dois_tempos', dmg: 2, hits: 2, weight: 1 }],
    card: 'Máscara de papel machê dourado presa em fitas. Ri de tudo, inclusive de você, duas vezes.',
    examine: 'Voa, *Defesa 1*, e ri *duas vezes*: duas defesas no tempo da risada.',
  },
  leque: {
    id: 'leque', name: 'Leque Bailarino', rig: 'leque', hp: 9, atk: 2, def: 1, tier: 5,
    marcos: 13, folhas: 8, drops: [['cha_mate', 0.15]],
    attacks: [{ id: 'leque', name: 'Pirueta de Varetas', kind: 'leque', dmg: 1, hits: 3, weight: 1 }],
    card: 'Leque plissado que dança sem parar no próprio cabo. Cada vareta é uma lâmina de papel.',
    examine: '*Defesa 1*. A pirueta solta *três varetas*: três defesas seguidas.',
  },
  sineta: {
    id: 'sineta', name: 'Sineta de Camarim', rig: 'sineta', hp: 10, atk: 2, def: 1, spiky: true, tier: 5,
    marcos: 14, folhas: 8, drops: [['bolinha', 0.2]],
    attacks: [{ id: 'po', name: 'Badalada de Eco', kind: 'po', dmg: 2, weight: 1 }],
    card: 'O sino que chama os atores para a cena. Cheio de grampos espetados, ecoa até doer.',
    examine: '*Espinhos*: nada de Carimbo. A badalada pega o *grupo todo*.',
  },
  eco: {
    id: 'eco', name: 'Eco Sem Rosto', rig: 'eco', hp: 24, atk: 3, def: 1, tier: 5, miniboss: true,
    marcos: 55, folhas: 40, drops: [['tinta_dupla', 1]],
    attacks: [{ id: 'roubar', name: 'Pegar Emprestado', kind: 'roubar', dmg: 2, weight: 1 }],
    card: 'Uma silhueta de papel-carbono com o crachá do Tomo no peito. Repete tudo o que vê, até o nome dos outros.',
    examine: 'Ele *copia o seu último golpe* e devolve. E se você repetir o mesmo golpe, ele já *decorou*: alterne Carimbo e Pena!',
  },
  contrarregra: {
    id: 'contrarregra', name: 'Contrarregra Marionete', rig: 'contrarregra', hp: 28, atk: 3, def: 2, tier: 5, miniboss: true, minion: 'fantoche',
    marcos: 60, folhas: 45, drops: [['bolo_fuba', 1]],
    attacks: [
      { id: 'clava', name: 'Martelada de Cenário', kind: 'clava', dmg: 4, weight: 1 },
      { id: 'leque', name: 'Chuva de Pregos', kind: 'leque', dmg: 1, hits: 3, weight: 1 },
      { id: 'raizes', name: 'Chamar Figurantes', kind: 'raizes', dmg: 0, weight: 0 },
    ],
    card: 'O maquinista do teatro virou marionete do Encadernador. Os fios sobem até o urdimento.',
    examine: '*Defesa 2*. Ele chama *figurantes* (fantoches). Virados pelo Carimbo, eles param de morder.',
  },
  mascara_dupla: {
    id: 'mascara_dupla', name: 'Máscara Dupla', rig: 'mascara_dupla', hp: 38, atk: 3, def: 1, tier: 5, boss: true, stage: 'teatro', minion: 'mascara_riso',
    marcos: 120, folhas: 80, drops: [],
    attacks: [
      { id: 'leque', name: 'Confete Cortante', kind: 'leque', dmg: 1, hits: 3, weight: 1 },
      { id: 'dois_tempos', name: 'Riso em Dois Atos', kind: 'dois_tempos', dmg: 2, hits: 2, weight: 1 },
      { id: 'clava', name: 'Lamento Pesado', kind: 'clava', dmg: 4, weight: 1 },
      { id: 'po', name: 'Lágrimas de Papel', kind: 'po', dmg: 2, weight: 1 },
      { id: 'mascarar', name: 'Roubar Identidade', kind: 'mascarar', dmg: 0, weight: 0 },
      { id: 'raizes', name: 'Chamar o Coro', kind: 'raizes', dmg: 0, weight: 0 },
    ],
    card: 'A estrela do Teatro dos Ecos. Com o Selo no broche, trocou de rosto tantas vezes que esqueceu o próprio.',
    examine: 'A máscara *gira a cada rodada*. *Riso*: espinhos, nada de Carimbo. *Pranto*: lágrimas, a Pena escorrega. Ferida, ela *rouba a identidade* do parceiro: defesa perfeita para escapar!',
  },
  // ---- Capítulo 5: Arquipélago de Tinta (tier 6)
  peixe_voador: {
    id: 'peixe_voador', name: 'Peixe-Voador de Origami', rig: 'peixe_voador', hp: 9, atk: 3, def: 0, flying: true, tier: 6,
    marcos: 15, folhas: 8, drops: [['bolinha', 0.25]],
    attacks: [{ id: 'mergulho', name: 'Salto-Dardo', kind: 'mergulho', dmg: 3, weight: 1 }],
    card: 'Peixe dobrado em papel aquarela que salta do nanquim e cai como um dardo de papel.',
    examine: 'Voa (salta, na verdade). Dardo de *3*. A Pena derruba, e no chão ele só se debate.',
  },
  agua_viva: {
    id: 'agua_viva', name: 'Água-Viva de Seda', rig: 'agua_viva', hp: 10, atk: 2, def: 0, spiky: true, tier: 6,
    marcos: 15, folhas: 8, drops: [['cha_mate', 0.15]],
    attacks: [{ id: 'po', name: 'Tentáculos Ardidos', kind: 'po', dmg: 2, weight: 1 }],
    card: 'Água-viva de papel de seda coral. Os tentáculos de fita crepe ardem como corte de papel.',
    examine: '*Queima* quem encosta: nada de Carimbo. Os tentáculos pegam o *grupo todo*.',
  },
  gota: {
    id: 'gota', name: 'Gota de Nanquim', rig: 'gota', hp: 10, atk: 2, def: 1, tier: 6,
    marcos: 15, folhas: 9, drops: [['tinteiro', 0.3]],
    attacks: [{ id: 'respingo', name: 'Respingo de Nanquim', kind: 'respingo', dmg: 2, weight: 1 }, { id: 'roubar', name: 'Chupar Tinta', kind: 'roubar', dmg: 1, weight: 1 }],
    card: 'Um pingo do mar de nanquim que ganhou vontade própria. Tem sede de tinta alheia.',
    examine: '*Defesa 1*. Respinga e *chupa a sua Tinta*. Defesa perfeita guarda o tinteiro.',
  },
  cavalo_marinho: {
    id: 'cavalo_marinho', name: 'Cavalo-Marinho Sanfonado', rig: 'cavalo_marinho', hp: 10, atk: 2, def: 1, flippable: true, tier: 6,
    marcos: 15, folhas: 9, drops: [['remendo', 0.2]],
    attacks: [{ id: 'dois_tempos', name: 'Coice Duplo', kind: 'dois_tempos', dmg: 2, hits: 2, weight: 1 }],
    card: 'Dobradura de cavalo-marinho com pregas de sanfona. Dá coice com a cauda enrolada, duas vezes.',
    examine: '*Defesa 1*, *dois coices*. O Carimbo o deixa de pernas pro ar.',
  },
  concha: {
    id: 'concha', name: 'Concha-Tinteiro', rig: 'concha', hp: 12, atk: 2, def: 2, flippable: true, tier: 6,
    marcos: 16, folhas: 10, drops: [['tinta_dupla', 0.15]],
    attacks: [{ id: 'rolar', name: 'Rolar na Maré', kind: 'rolar', dmg: 3, weight: 1 }],
    card: 'Concha de papelão pregueado que guarda um poço de nanquim. Fecha e vira pedra.',
    examine: '*Defesa 2*. Carimba pra virar: de barriga pra cima, a concha não tem defesa nenhuma.',
  },
  mata_borrao: {
    id: 'mata_borrao', name: 'Capitão Mata-Borrão', rig: 'mata_borrao', hp: 30, atk: 3, def: 1, tier: 6, miniboss: true,
    marcos: 65, folhas: 50, drops: [['tinta_dupla', 1]],
    attacks: [{ id: 'clava', name: 'Gancho de Clipe', kind: 'clava', dmg: 4, weight: 1 }, { id: 'roubar', name: 'Abraço Absorvente', kind: 'roubar', dmg: 2, weight: 1 }],
    card: 'Pirata de papel mata-borrão. Saqueia tinta de barcos, mapas e cartógrafos distraídos.',
    examine: 'Ele *bebe tinta*: a Pena e as técnicas de tinta *curam* ele! Só Carimbo, itens e o parceiro.',
  },
  polvo: {
    id: 'polvo', name: 'Polvo Carimbador', rig: 'polvo', hp: 32, atk: 3, def: 2, tier: 6, miniboss: true,
    marcos: 70, folhas: 50, drops: [['bolo_fuba', 1]],
    attacks: [
      { id: 'leque', name: 'Oito Carimbos', kind: 'leque', dmg: 1, hits: 4, weight: 1 },
      { id: 'roubar', name: 'Sugar Tinteiro', kind: 'roubar', dmg: 2, weight: 1 },
      { id: 'clava', name: 'Carimbão', kind: 'clava', dmg: 5, weight: 1 },
    ],
    card: 'Polvo que guardava a Gruta do Tinteiro. Agora carimba "PROPRIEDADE DO ENCADERNADOR" em tudo.',
    examine: '*Defesa 2*. Ciclo fixo: *quatro carimbos*, *sugar tinta*, *Carimbão de 5*. Conte as rodadas e guarde a defesa perfeita pro Carimbão.',
  },
  leviata: {
    id: 'leviata', name: 'Leviatã de Nanquim', rig: 'leviata', hp: 44, atk: 3, def: 2, tier: 6, boss: true, stage: 'arquipelago', minion: 'gota',
    marcos: 140, folhas: 90, drops: [],
    attacks: [
      { id: 'clava', name: 'Rabada de Maré', kind: 'clava', dmg: 4, weight: 1 },
      { id: 'leque', name: 'Escamas de Pena', kind: 'leque', dmg: 1, hits: 3, weight: 1 },
      { id: 'pisao', name: 'Onda Pesada', kind: 'pisao', dmg: 3, weight: 1 },
      { id: 'respingo', name: 'Jato de Nanquim', kind: 'respingo', dmg: 2, weight: 1 },
      { id: 'raizes', name: 'Chamar Gotas', kind: 'raizes', dmg: 0, weight: 0 },
    ],
    card: 'A serpente que nasceu do tinteiro rachado. Com o Selo preso na garganta, quer cobrir todas as ilhas de nanquim.',
    examine: 'A *maré troca de lado a cada duas rodadas*. Do seu lado: nada de Carimbo e o nanquim fere no fim da rodada. Do lado dele: *submerso, sem defesa*. A *Bolha* da Pinça segura a maré.',
  },
  // ---- Capítulo 6: Ferrovia de Cristal (tier 7)
  bilhete: {
    id: 'bilhete', name: 'Bilhete Picotado', rig: 'bilhete', hp: 10, atk: 3, def: 0, flying: true, tier: 7,
    marcos: 17, folhas: 9, drops: [['bolinha', 0.25]],
    attacks: [{ id: 'dois_tempos', name: 'Picote Duplo', kind: 'dois_tempos', dmg: 2, hits: 2, weight: 1 }],
    card: 'Passagem de trem que ficou sem passageiro. Voa batendo as bordas e morde em dois picotes.',
    examine: 'Voa e morde *duas vezes*. Pena derruba; no chão, carimba.',
  },
  parafuso: {
    id: 'parafuso', name: 'Parafuso Solto', rig: 'parafuso', hp: 12, atk: 3, def: 2, flippable: true, tier: 7,
    marcos: 17, folhas: 10, drops: [['remendo', 0.2]],
    attacks: [{ id: 'rolar', name: 'Rosca Rolante', kind: 'rolar', dmg: 4, weight: 1 }],
    card: 'Parafuso de papel-alumínio que se soltou do trilho e saiu rolando atrás de quem o perdeu.',
    examine: '*Defesa 2* e rola forte: *4*. O Carimbo deita ele de lado.',
  },
  faisca_trilho: {
    id: 'faisca_trilho', name: 'Faísca de Trilho', rig: 'faisca_trilho', hp: 9, atk: 2, def: 0, flying: true, spiky: true, tier: 7,
    marcos: 17, folhas: 9, drops: [['tinteiro', 0.25]],
    attacks: [{ id: 'mergulho', name: 'Choque de Roda', kind: 'mergulho', dmg: 3, weight: 1 }],
    card: 'Estrelinha de papel laminado que pula das rodas do trem. Dá choque em quem a toca.',
    examine: 'Voa e *dá choque*: nem pense em carimbar. Pena, técnicas ou o parceiro.',
  },
  carvao: {
    id: 'carvao', name: 'Carvãozinho', rig: 'carvao', hp: 12, atk: 2, def: 1, tier: 7,
    marcos: 17, folhas: 10, drops: [['cha_mate', 0.2]],
    attacks: [{ id: 'po', name: 'Fuligem', kind: 'po', dmg: 2, weight: 1 }, { id: 'acender', name: 'Brasa', kind: 'acender', dmg: 0, weight: 1 }],
    card: 'Pedra de carvão de papel crepom com brasas acesas por dentro. Solta fuligem em todo mundo.',
    examine: '*Defesa 1*. Quando a *brasa acende*, o próximo golpe dobra. A fuligem pega o *grupo todo*.',
  },
  lanterna_sinal: {
    id: 'lanterna_sinal', name: 'Lanterna de Sinal', rig: 'lanterna_sinal', hp: 11, atk: 2, def: 1, tier: 7,
    marcos: 17, folhas: 10, drops: [['tinta_dupla', 0.15]],
    attacks: [{ id: 'clarao', name: 'Sinal Vermelho', kind: 'clarao', dmg: 2, weight: 1 }, { id: 'bote', name: 'Balanço de Alça', kind: 'bote', dmg: 3, weight: 1 }],
    card: 'Lampião de ferroviário que mandava os trens pararem. Agora manda você parar.',
    examine: '*Defesa 1*. O *sinal* ofusca: a próxima defesa fica mais curta.',
  },
  fiscal: {
    id: 'fiscal', name: 'Fiscal de Papelão', rig: 'fiscal', hp: 34, atk: 3, def: 2, tier: 7, miniboss: true,
    marcos: 75, folhas: 55, drops: [['tinta_dupla', 1]],
    attacks: [
      { id: 'medir', name: 'Conferir Bilhete', kind: 'medir', dmg: 0, weight: 1 },
      { id: 'corte', name: 'Multa Picotada', kind: 'corte', dmg: 6, weight: 0 },
      { id: 'roubar', name: 'Cobrar Tarifa', kind: 'roubar', dmg: 2, weight: 1 },
    ],
    card: 'O inspetor do trem noturno. Feito de caixa de papelão, carimbado de cima a baixo. Multa até sombra.',
    examine: '*Defesa 2*. Ele *confere o bilhete* e depois aplica a *multa de 6*: defesa perfeita na multa!',
  },
  cofre: {
    id: 'cofre', name: 'Cofre-Mímico', rig: 'cofre', hp: 32, atk: 3, def: 1, tier: 7, miniboss: true,
    marcos: 75, folhas: 70, drops: [['bolo_fuba', 1]],
    attacks: [
      { id: 'pisao', name: 'Porta Pesada', kind: 'pisao', dmg: 3, weight: 1 },
      { id: 'roubar', name: 'Guardar Tudo', kind: 'roubar', dmg: 2, weight: 1 },
      { id: 'clava', name: 'Mordida de Moedas', kind: 'clava', dmg: 5, weight: 1 },
    ],
    card: 'O cofre do vagão de bagagens. Ganhou dentes de moeda e a mania de guardar passageiros.',
    examine: 'A porta é uma *armadura de 3*. Cada *defesa perfeita* acerta um número da combinação; com três, a porta abre. O *Túnel* da Turfa passa por baixo da porta.',
  },
  locomotiva: {
    id: 'locomotiva', name: 'Locomotiva Viva', rig: 'locomotiva', hp: 28, atk: 3, def: 2, tier: 7, boss: true, stage: 'ferrovia', minion: 'faisca_trilho',
    marcos: 160, folhas: 100, drops: [],
    attacks: [
      { id: 'rolar', name: 'Expresso', kind: 'rolar', dmg: 5, weight: 1 },
      { id: 'adiantar', name: 'Apito Longo', kind: 'adiantar', dmg: 0, weight: 0 },
      { id: 'po', name: 'Fumaça Preta', kind: 'po', dmg: 2, weight: 1 },
      { id: 'leque', name: 'Brasas', kind: 'leque', dmg: 1, hits: 3, weight: 1 },
      { id: 'pisao', name: 'Freio de Emergência', kind: 'pisao', dmg: 3, weight: 1 },
      { id: 'raizes', name: 'Soltar Faíscas', kind: 'raizes', dmg: 0, weight: 0 },
    ],
    card: 'O trem noturno da Ferrovia de Cristal. Com o Selo aparafusado no peito, decidiu que não para em estação nenhuma.',
    examine: 'Cada *vagão* é uma fase: quanto mais *pistas* vocês juntaram, menos vagões ela tem. Depois do *apito longo*, o *Expresso* vem dobrado: defesa perfeita!',
  },
  // ---- Capítulo 7: Montanha dos Espelhos (tier 8)
  caco: {
    id: 'caco', name: 'Caco de Espelho', rig: 'caco', hp: 11, atk: 3, def: 0, flying: true, tier: 8,
    marcos: 19, folhas: 10, drops: [['bolinha', 0.25]],
    attacks: [{ id: 'leque', name: 'Lascas', kind: 'leque', dmg: 1, hits: 3, weight: 1 }],
    card: 'Estilhaço de um espelho quebrado no Salão. Gira no ar e solta lascas afiadas.',
    examine: 'Voa e solta *três lascas*. A Pena derruba; no chão, ele racha fácil.',
  },
  pinguim: {
    id: 'pinguim', name: 'Pinguim de Dobradura', rig: 'pinguim', hp: 13, atk: 3, def: 1, flippable: true, tier: 8,
    marcos: 19, folhas: 11, drops: [['cha_mate', 0.2]],
    attacks: [{ id: 'rolar', name: 'Tobogã de Barriga', kind: 'rolar', dmg: 4, weight: 1 }],
    card: 'Origami de pinguim que descobriu que escorregar de barriga é mais rápido que andar.',
    examine: '*Defesa 1*. Desliza com força. Carimbado, fica de barriga pra cima e não levanta.',
  },
  floco: {
    id: 'floco', name: 'Floco Rabugento', rig: 'floco', hp: 10, atk: 2, def: 0, flying: true, spiky: true, tier: 8,
    marcos: 19, folhas: 10, drops: [['tinteiro', 0.25]],
    attacks: [{ id: 'po', name: 'Granizo', kind: 'po', dmg: 2, weight: 1 }],
    card: 'Floco de neve de papel de seda com seis braços de picote. Mal-humorado desde que derreteu uma vez.',
    examine: 'Voa e tem *pontas*: nada de Carimbo. O granizo pega o *grupo todo*.',
  },
  boneco_neve: {
    id: 'boneco_neve', name: 'Boneco de Neve Espelhado', rig: 'boneco_neve', hp: 15, atk: 3, def: 2, tier: 8,
    marcos: 20, folhas: 12, drops: [['agua_coco', 0.15]],
    attacks: [{ id: 'clava', name: 'Galhada', kind: 'clava', dmg: 4, weight: 1 }, { id: 'inflar', name: 'Juntar Neve', kind: 'inflar', dmg: 0, weight: 1 }],
    card: 'Três bolas de papel amassado e uma cartola espelhada. Se perde neve, junta mais.',
    examine: '*Defesa 2* e se *recompõe* com neve. Bata forte e de uma vez.',
  },
  estalactite: {
    id: 'estalactite', name: 'Estalactite Pendurada', rig: 'estalactite', hp: 10, atk: 4, def: 1, flying: true, tier: 8,
    marcos: 19, folhas: 10, drops: [['remendo', 0.2]],
    attacks: [{ id: 'mergulho', name: 'Despencar', kind: 'mergulho', dmg: 4, weight: 1 }],
    card: 'Pingente de gelo com asinhas de morcego. Fica quieto no teto até alguém passar embaixo.',
    examine: 'Voa, *Defesa 1*, e despenca com *4*. Derruba antes que ela caia em você.',
  },
  ieti: {
    id: 'ieti', name: 'Iéti de Papel', rig: 'ieti', hp: 36, atk: 3, def: 1, tier: 8, miniboss: true,
    marcos: 85, folhas: 60, drops: [['tinta_dupla', 1]],
    attacks: [
      { id: 'clava', name: 'Patada de Neve', kind: 'clava', dmg: 5, weight: 1 },
      { id: 'po', name: 'Nevasca', kind: 'po', dmg: 2, weight: 1 },
      { id: 'inflar', name: 'Casaco Novo', kind: 'inflar', dmg: 0, weight: 0 },
    ],
    card: 'O guardião peludo da trilha do Lago Espelhado. Veste um casaco de neve dura que se refaz com o frio.',
    examine: 'O *casaco de neve* é uma armadura de 2. Só um *Carimbo perfeito* racha o casaco. A cada três rodadas ele veste outro.',
  },
  espelho_falante: {
    id: 'espelho_falante', name: 'Espelho Falante', rig: 'espelho_falante', hp: 34, atk: 3, def: 1, tier: 8, miniboss: true,
    marcos: 85, folhas: 60, drops: [['bolo_fuba', 1]],
    attacks: [
      { id: 'clarao', name: 'Reflexo Ofuscante', kind: 'clarao', dmg: 2, weight: 1 },
      { id: 'leque', name: 'Estilhaços', kind: 'leque', dmg: 1, hits: 3, weight: 1 },
      { id: 'bote', name: 'Moldura Pesada', kind: 'bote', dmg: 4, weight: 1 },
    ],
    card: 'O espelho mais vaidoso do Salão. Fala com a voz de quem estiver na frente dele.',
    examine: 'Ele *devolve a Pena*: o golpe volta em você! Carimbo, itens, técnicas e o parceiro.',
  },
  regente: {
    id: 'regente', name: 'Regente Prismático', rig: 'regente', hp: 46, atk: 3, def: 2, tier: 8, boss: true, stage: 'salao', minion: 'regente_reflexo',
    marcos: 180, folhas: 110, drops: [],
    attacks: [
      { id: 'leque', name: 'Leque de Prisma', kind: 'leque', dmg: 1, hits: 4, weight: 1 },
      { id: 'clarao', name: 'Luz Branca', kind: 'clarao', dmg: 2, weight: 1 },
      { id: 'clava', name: 'Cetro Facetado', kind: 'clava', dmg: 5, weight: 1 },
      { id: 'mergulho', name: 'Salto Refletido', kind: 'mergulho', dmg: 3, weight: 1 },
      { id: 'raizes', name: 'Novos Reflexos', kind: 'raizes', dmg: 0, weight: 0 },
    ],
    card: 'O monarca da Montanha. Com o Selo no cetro, começou a trocar os moradores por reflexos obedientes.',
    examine: 'Ele *troca de lugar com os reflexos* a cada rodada. Só o *verdadeiro tem sombra* no livro. O *Arco-Íris* da Prisma estilhaça todos os reflexos.',
  },
  regente_reflexo: {
    id: 'regente_reflexo', name: 'Reflexo do Regente', rig: 'regente', hp: 1, atk: 1, def: 0, tier: 8,
    marcos: 0, folhas: 0, drops: [],
    attacks: [{ id: 'leque', name: 'Brilho Falso', kind: 'leque', dmg: 1, hits: 1, weight: 1 }],
    card: 'Uma cópia de luz do Regente. Bonita, brilhante… e sem sombra.',
    examine: '*Sem sombra*: é só um reflexo. Um golpe e ele se desfaz, mas o Regente faz outro.',
  },
};
