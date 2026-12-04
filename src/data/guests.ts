/**
 * Mission guests: friends from earlier chapters who come along for one side mission, fight next to Tomo
 * and go home once the monsters are beaten (`{ guest }` / `{ guestLeave }` script steps).
 * They reuse partner battle move ids (the battle code dispatches by id) with their own names and flavour.
 * They never join `game.state.partners`: the permanent team stays the seven partners.
 */
import type { PartnerDef, PartnerMove } from './partners';

const mv = (id: string, name: string, desc: string, cost: number, command: PartnerMove['command'], kind: PartnerMove['kind'], target: PartnerMove['target'], hitsFlying: boolean): PartnerMove =>
  ({ id, name, desc, cost, command, kind, target, minLevel: 1, hitsFlying });

const guest = (id: string, name: string, rig: string, region: number, verbDesc: string, hp: number, moves: PartnerMove[]): PartnerDef =>
  ({ id, name, rig, region, verb: 'Convidado', verbDesc, hp: [hp, hp, hp], moves, examine: {}, guest: true });

export const GUESTS: Record<string, PartnerDef> = {
  pipoca: guest('pipoca', 'Pipoca', 'pipoca', 1, 'Pipoca veio da Vila escondida na mochila. Só por esta missão!', 10, [
    mv('mordida', 'Cabeçada Saltitante', 'Pipoca pula de cabeça. Aperte no impacto para dar 2 de dano. Alcança voadores.', 0, 'momento', 'ataque', 'enemy', true),
    mv('casco', 'Pipoca Estourando', 'Siga os carimbos: Pipoca quica em todos no chão. Até 3 de dano.', 2, 'sequencia', 'tecnica', 'todos', false),
    mv('corrente', 'Torcida Animada', 'Alterne ← → para torcer: devolve até 3 de Vigor ao Tomo.', 2, 'alternar', 'suporte', 'tomo', false),
  ]),
  castanho: guest('castanho', 'Seu Castanho', 'castanho', 2, 'Seu Castanho atravessou o deserto atrás das Cobras-Fita. Vai embora assim que elas sumirem.', 14, [
    mv('chifrada', 'Coice de Castanho', 'Investida pesada. Aperte no impacto para dar 2 de dano.', 0, 'momento', 'ataque', 'enemy', false),
    mv('casco', 'Rolar na Areia', 'Siga os carimbos: rola por cima de todos no chão. Até 3 de dano.', 2, 'sequencia', 'tecnica', 'todos', false),
    mv('lampiao', 'Castanha Assada', 'Segure e solte na faixa: um lanche quentinho devolve até 4 de Vigor ao Tomo.', 2, 'segurar', 'suporte', 'tomo', false),
  ]),
  clepsidra: guest('clepsidra', 'Dona Clepsidra', 'clepsidra', 3, 'Dona Clepsidra subiu até a Cidade Suspensa atrás de um bando de tesouras. Só nesta missão.', 12, [
    mv('bicada', 'Gota Certeira', 'Uma gota pesada cai do alto. Aperte no impacto: 2 de dano, alcança voadores.', 0, 'momento', 'ataque', 'enemy', true),
    mv('raio_lua', 'Areia do Tempo', 'Mire no alvo: um jato de areia do tempo. 3 de dano que atravessa a defesa.', 2, 'mira', 'tecnica', 'enemy', true),
    mv('casulo', 'Pausa na Ampulheta', 'Segure e solte na faixa: o tempo para e os inimigos perdem o Tomo de vista.', 2, 'segurar', 'suporte', 'tomo', false),
  ]),
  rabiola: guest('rabiola', 'Dona Rabiola', 'rabiola', 4, 'Dona Rabiola veio ver a peça e acabou no meio da confusão. Ajuda só nesta missão.', 12, [
    mv('rajada', 'Pipa de Ponta', 'Mire no alvo: a pipa corta o ar. Até 3 de dano em voadores.', 0, 'mira', 'tecnica', 'enemy', true),
    mv('rasante', 'Linha Cortante', 'Siga os carimbos: a linha passa raspando por todos.', 2, 'sequencia', 'tecnica', 'todos', true),
    mv('corrente', 'Vento a Favor', 'Alterne ← → para soprar: devolve até 3 de Vigor ao Tomo.', 2, 'alternar', 'suporte', 'tomo', false),
  ]),
  lantejoula: guest('lantejoula', 'Lantejoula', 'lantejoula', 5, 'A Lantejoula saiu em turnê pelo Arquipélago. Brilha ao seu lado só nesta missão.', 12, [
    mv('bicada', 'Lantejoulada', 'Uma lantejoula voa girando. Aperte no impacto: 2 de dano, alcança voadores.', 0, 'momento', 'ataque', 'enemy', true),
    mv('arco_iris', 'Número de Encerramento', 'Siga os carimbos: um clarão de palco atinge todos, sem defesa.', 3, 'sequencia', 'tecnica', 'todos', true),
    mv('bolha', 'Capa de Cetim', 'Segure e solte na faixa: a capa protege o Tomo do próximo golpe.', 2, 'segurar', 'suporte', 'tomo', false),
  ]),
  coral: guest('coral', 'Capitã Coral', 'coral', 6, 'A Capitã Coral veio de trem visitar a Ferrovia. Ajuda só nesta missão.', 16, [
    mv('pinca', 'Remada', 'Um golpe de remo. Aperte no impacto para dar 2 de dano.', 0, 'momento', 'ataque', 'enemy', false),
    mv('maremoto', 'Onda de Proa', 'Siga os carimbos: uma onda varre todos no chão.', 3, 'sequencia', 'tecnica', 'todos', false),
    mv('corrente', 'Ração de Bordo', 'Alterne ← → para dividir o lanche: devolve até 3 de Vigor ao Tomo.', 2, 'alternar', 'suporte', 'tomo', false),
  ]),
  apito: guest('apito', 'Seu Apito', 'apito', 7, 'Seu Apito tirou o primeiro dia de folga em trinta e oito anos. Ajuda só nesta missão.', 14, [
    mv('chifrada', 'Bandeirada', 'Golpe de bandeira de sinal. Aperte no impacto para dar 2 de dano.', 0, 'momento', 'ataque', 'enemy', false),
    mv('rajada', 'Priiiii!', 'Mire no alvo: o apito estoura nos ouvidos. Até 3 de dano em voadores.', 2, 'mira', 'tecnica', 'enemy', true),
    mv('lampiao', 'Lanterna de Sinal', 'Segure e solte na faixa: a lanterna verde devolve até 4 de Vigor ao Tomo.', 2, 'segurar', 'suporte', 'tomo', false),
  ]),
  gelinha: guest('gelinha', 'Gelinha', 'gelinha', 8, 'A Gelinha fugiu do frio e foi parar no Arquivo. Ajuda só nesta missão.', 12, [
    mv('mordida', 'Bola de Neve', 'Uma bola de neve certeira. Aperte no impacto: 2 de dano, alcança voadores.', 0, 'momento', 'ataque', 'enemy', true),
    mv('areia', 'Nevasca', 'Alterne ← → para soprar neve: todos os inimigos ficam cegos no próximo ataque.', 2, 'alternar', 'suporte', 'todos', true),
    mv('casulo', 'Iglu de Bolso', 'Segure e solte na faixa: um iglu esconde o Tomo dos próximos ataques.', 2, 'segurar', 'suporte', 'tomo', false),
  ]),
};
