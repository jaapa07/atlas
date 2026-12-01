/** Enemy species: stats, readable weaknesses, attacks and Rosinha's examine card. */
export type AttackKind = 'mergulho' | 'bote' | 'respingo' | 'leque' | 'invocar' | 'cetro';
export interface AttackDef { id: string; name: string; kind: AttackKind; dmg: number; hits?: number; weight: number }
export interface EnemyDef {
  id: string; name: string; rig: string;
  hp: number; atk: number; def: number;
  flying?: boolean; spiky?: boolean; flippable?: boolean;
  marcos: number; folhas: number;
  drops?: [string, number][];
  attacks: AttackDef[];
  card: string;        // catalogue blurb
  examine: string;     // Rosinha's comment
  boss?: boolean;
  scale?: number;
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
};
