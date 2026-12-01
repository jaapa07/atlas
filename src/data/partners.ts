/** Partners: field verb, battle moves, level-ups via Retalhos Raros, examine lines per enemy. */
import type { CommandKind } from './techniques';

export interface PartnerMove { id: string; name: string; desc: string; cost: number; command: CommandKind; kind: 'ataque' | 'tecnica' | 'suporte'; target: 'enemy' | 'todos' | 'tomo'; minLevel: number; hitsFlying: boolean }
export interface PartnerDef {
  id: string; name: string; rig: string; region: number;
  verb: string; verbDesc: string;
  hp: number[];                 // max Vigor per level (1..3)
  moves: PartnerMove[];
  examine: Record<string, string>;
  levelPart?: Record<number, string>; // sprite accessory shown from that level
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
};

/** Partner state saved per partner. */
export interface PartnerState { id: string; level: number; hp: number }
