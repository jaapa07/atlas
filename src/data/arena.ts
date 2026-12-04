/** Arena dos Desafios (Mural da Praça): lutas com regras. Cada desafio vencido pela primeira vez dá um emblema exclusivo. */
import type { ArenaRule } from '../world/world';

export interface Challenge {
  id: string; name: string; desc: string;
  party: string[]; stage: string; music?: string;
  rules: ArenaRule[]; turns?: number;
  need: string;           // flag that unlocks it
  badge: string;          // exclusive reward (first clear)
  folhas: number;         // reward on every clear after the first
}

export const CHALLENGES: Challenge[] = [
  { id: 'sem_truques', name: 'Sem Truques', desc: 'Vença sem usar técnicas: só Carimbo, Pena e coragem.', party: ['tatu', 'galho', 'vagalume'], stage: 'bosque', rules: ['sem_tecnicas'], need: 'cap1_fim', badge: 'luva_campea', folhas: 20 },
  { id: 'relampago', name: 'Relâmpago', desc: 'Vença em até 3 turnos.', party: ['ampulheta', 'cacto'], stage: 'deserto', rules: [], turns: 3, need: 'cap2_fim', badge: 'pena_relampago', folhas: 25 },
  { id: 'intocavel', name: 'Intocável', desc: 'Vença sem levar um único ponto de dano. Defesas perfeitas são obrigatórias!', party: ['tesoura', 'nuvem'], stage: 'cidade', rules: ['intocavel'], need: 'cap3_fim', badge: 'fita_azul', folhas: 30 },
  { id: 'solo', name: 'Voo Solo', desc: 'Vença sem parceiro e sem itens.', party: ['fantoche', 'holofote', 'sineta'], stage: 'teatro', rules: ['sozinho', 'sem_itens'], need: 'cap4_fim', badge: 'trofeu_dourado', folhas: 35 },
  { id: 'fio_navalha', name: 'Fio da Navalha', desc: 'Comece com só 5 de Vigor, sem itens, contra o Ieti.', party: ['ieti', 'floco'], stage: 'espelhos', music: 'minichefe', rules: ['fragil', 'sem_itens'], need: 'cap7_fim', badge: 'cinturao', folhas: 50 },
];
