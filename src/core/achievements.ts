/**
 * Conquistas: carimbos colecionáveis no Diário. Each one is a check over the save; once it passes, the flag
 * `conq_<id>` is set for good and a toast announces the new stamp. Counters live in flags (cnt_*).
 */
import { game, flag, setFlag } from './state';
import { ENEMIES } from '../data/enemies';
import { CHALLENGES } from '../data/arena';
import { toast } from '../ui/ui';

export interface Achievement { id: string; name: string; desc: string; color: string; test: () => boolean }

const s = () => game.state;
export const count = (k: string, n = 1): void => setFlag(`cnt_${k}`, flag(`cnt_${k}`) + n);

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'primeira', name: 'Primeira Página', desc: 'Vença a primeira batalha.', color: '#c9a878', test: () => flag('cnt_vitorias') >= 1 },
  { id: 'cem', name: 'Cem Batalhas', desc: 'Vença 100 batalhas.', color: '#8a6440', test: () => flag('cnt_vitorias') >= 100 },
  { id: 'mao_firme', name: 'Mão Firme', desc: 'Faça 10 defesas perfeitas.', color: '#3f63a8', test: () => flag('cnt_perfeitas') >= 10 },
  { id: 'pedra', name: 'Defesa de Pedra', desc: 'Faça 100 defesas perfeitas.', color: '#24315c', test: () => flag('cnt_perfeitas') >= 100 },
  { id: 'caca_ouro', name: 'Caça-Ouro', desc: 'Derrote um inimigo de elite.', color: '#e8b931', test: () => flag('cnt_elites') >= 1 },
  { id: 'ouro10', name: 'Colecionador de Ouro', desc: 'Derrote 10 inimigos de elite.', color: '#c99a1e', test: () => flag('cnt_elites') >= 10 },
  { id: 'andarilho', name: 'Andarilho', desc: 'Encontre 5 eventos pelo caminho.', color: '#6a8f4e', test: () => flag('cnt_eventos') >= 5 },
  { id: 'naturalista', name: 'Naturalista', desc: 'Examine 30 inimigos diferentes.', color: '#4e8f7a', test: () => s().bestiary.length >= 30 },
  { id: 'enciclopedia', name: 'Enciclopédia', desc: 'Complete o Bestiário.', color: '#2b6e5a', test: () => s().bestiary.length >= Object.keys(ENEMIES).length },
  { id: 'emblemas', name: 'Peito Cheio', desc: 'Tenha 20 emblemas.', color: '#c23b2e', test: () => s().badges.length >= 20 },
  { id: 'pe_de_meia', name: 'Pé-de-Meia', desc: 'Junte 1000 Folhas de uma vez.', color: '#7aa04a', test: () => s().stats.folhas >= 1000 },
  { id: 'veterano', name: 'Veterano', desc: 'Chegue ao nível 10.', color: '#6b1d1d', test: () => s().stats.nivel >= 10 },
  { id: 'gladiador', name: 'Gladiador de Papel', desc: 'Vença um desafio da Arena.', color: '#d94f3d', test: () => CHALLENGES.some((c) => flag(`arena_${c.id}`)) },
  { id: 'campeao', name: 'Campeão da Arena', desc: 'Vença todos os desafios da Arena.', color: '#7a4a9e', test: () => CHALLENGES.every((c) => flag(`arena_${c.id}`)) },
  { id: 'torre', name: 'Topo da Torre', desc: 'Mapeie as 50 páginas da Torre.', color: '#5a3826', test: () => flag('torre_completa') > 0 },
  { id: 'atlas', name: 'O Atlas Inteiro', desc: 'Restaure todas as páginas do Atlas.', color: '#f0c33c', test: () => flag('cap8_fim') > 0 },
  { id: 'ferro', name: 'Mão de Ferro', desc: 'Restaure o Atlas no modo Difícil.', color: '#3a3a46', test: () => s().mode === 'dificil' && flag('cap8_fim') > 0 },
  { id: 'segunda', name: 'Segunda Edição', desc: 'Comece um Novo Jogo+.', color: '#e88aa0', test: () => s().ngplus >= 1 },
];

/** Stamps every newly earned achievement. Cheap: call after battles, room changes and rewards. */
export function checkAchievements(): void {
  for (const a of ACHIEVEMENTS) {
    if (flag(`conq_${a.id}`) || !a.test()) continue;
    setFlag(`conq_${a.id}`);
    toast(`Conquista: *${a.name}*!`, 'selos');
  }
}
