/** Enemy species: stats, readable weaknesses, attacks and Rosinha's examine card. */
export type AttackKind = 'mergulho' | 'bote' | 'respingo' | 'leque' | 'invocar' | 'cetro' | 'acender' | 'dois_tempos' | 'clarao' | 'rolar' | 'medir' | 'corte' | 'po' | 'pisao' | 'clava' | 'folhas' | 'raizes';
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
    id: 'guardiao_casca', name: 'Guardião de Casca', rig: 'guardiao', hp: 24, atk: 2, def: 3, tier: 2, boss: true, stage: 'bosque',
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
};
