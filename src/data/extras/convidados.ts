/**
 * Convidados — one side mission per chapter where a friend from an earlier chapter joins as a GUEST partner:
 * they fight next to Tomo through two waves, thank him and go home. The permanent team stays the seven partners.
 * Giver: an NPC placed in a hub room (hidden once the mission is accepted). Fight: a trigger in a nearby room.
 */
import type { ExtraPack } from './types';
import type { Step } from '../script';
import type { QuestDef } from '../quests';
import type { RoomDef } from '../rooms';

interface Conv {
  id: string; chapter: number;
  giver: { room: string; x: number; z: number; face?: number };
  fight: { room: string; x0: number; x1: number; z0?: number; z1?: number };
  waves: [string[], string[]];
  title: string; desc: string; reward: QuestDef['reward'];
  ask: Step[]; yes: string; no: string;
  before: Step[]; between: string; thanks: Step[];
}

const say = (who: string, text: string, expr = 'neutral'): Step => ({ say: who, text, expr });

const CONVS: Conv[] = [
  {
    id: 'pipoca', chapter: 1, title: 'Pipoca no Bosque',
    giver: { room: 'aldeia', x: -1.6, z: 3.4 }, fight: { room: 'lagoa', x0: -3, x1: 6 },
    waves: [['vagalume', 'vagalume', 'coruja'], ['tatu', 'lagarta', 'coruja']],
    desc: 'O *Pipoca* veio escondido da Vila e quer espantar os bichos da *Lagoa das Vitórias-Régias*. Leve ele junto e proteja o pequeno.',
    reward: { folhas: 45, items: { biscoito: 2, retalho_raro: 1 } },
    ask: [
      say('pipoca', 'Tomo! Surpresa! Eu vim escondido na tua mochila desde a Vila!', 'happy'),
      say('pipoca', 'Os vaga-lumes disseram que tem bicho apagado assustando a *Lagoa*. Deixa eu ir junto? Eu sei dar cabeçada!', 'happy'),
    ],
    yes: 'Ebaaa! Eu vou na frente! … Não, vai você na frente. Eu vou do lado.',
    no: 'Tá bom… eu fico aqui contando vaga-lume. Mas me chama, hein!',
    before: [say('pipoca', 'Olha eles ali! Tomo, segura minha mão… quer dizer, minha pata… vai!', 'worried')],
    between: 'Mais um bando! Esse tatu tá me olhando feio!',
    thanks: [
      say('pipoca', 'A gente conseguiu! Eu dei VINTE cabeçadas. Ou duas. Mas foram fortes!', 'happy'),
      say('pipoca', 'Agora eu tenho que voltar pra Vila antes que a minha mãe perceba. Obrigado, Tomo! Você é o melhor cartógrafo do mundo!', 'happy'),
    ],
  },
  {
    id: 'castanho', chapter: 2, title: 'O Castanho na Areia',
    giver: { room: 'acampamento', x: 1.6, z: 0.6, face: 1 }, fight: { room: 'dunas', x0: -3, x1: 4 },
    waves: [['cobra_fita', 'cobra_fita', 'escaravelho'], ['ampulheta', 'cacto', 'cobra_fita']],
    desc: 'O *Castanho* atravessou o deserto atrás das Cobras-Fita que roubaram a carga do Bosque. Ajude ele nas *Dunas do Desembarque*.',
    reward: { folhas: 55, items: { cha_mate: 2, retalho_raro: 1 } },
    ask: [
      say('castanho', 'Tomo! Que calor, hein? Eu vim do Bosque seguindo umas *Cobras-Fita* que levaram nossas castanhas.', 'worried'),
      say('castanho', 'Elas se enrolaram nas *Dunas do Desembarque*. Sozinho eu não dou conta. Vamos juntos? Depois eu volto pra casa, prometo.', 'neutral'),
    ],
    yes: 'Bora! Eu dou os coices, você carimba.',
    no: 'Entendo. Vou esperar a areia esfriar um pouco.',
    before: [say('castanho', 'Ali! Tão enroladas na minha carga! Pra cima delas!', 'angry')],
    between: 'Tem mais vindo das dunas! Segura firme!',
    thanks: [
      say('castanho', 'Castanhas recuperadas! Nem uma rachada. Você luta bem, garoto.', 'happy'),
      say('castanho', 'Vou levar isso de volta pro Bosque. Muito obrigado, Tomo. A Aldeia vai saber o que você fez!', 'happy'),
    ],
  },
  {
    id: 'clepsidra', chapter: 3, title: 'A Ampulheta no Céu',
    giver: { room: 'ilhas', x: -3, z: 0.6, face: 1 }, fight: { room: 'mirante', x0: -5.4, x1: -1.6 },
    waves: [['tesoura', 'pipa_rasgada', 'tesoura'], ['nuvem', 'catavento', 'tesoura', 'pipa_rasgada']],
    desc: 'A *Clepsidra* subiu até a Cidade Suspensa atrás de um bando que cortou as cordas das ilhas. O bando está no *Mirante das Nuvens*.',
    reward: { folhas: 65, items: { tinta_dupla: 2, retalho_raro: 1 } },
    ask: [
      say('clepsidra', 'Tomo. Que bom. Cada grão de areia conta, e eu já gastei muitos procurando você.', 'neutral'),
      say('clepsidra', 'Um bando de tesouras está cortando as cordas das ilhas lá no *Mirante*. Me leve junto. Quando acabar, eu volto ao Deserto.', 'worried'),
    ],
    yes: 'Ótimo. Eu marco o tempo, você marca os golpes.',
    no: 'O tempo espera. Um pouco.',
    before: [say('clepsidra', 'Ali estão. Não deixe cortarem mais nenhuma corda!', 'angry')],
    between: 'Uma nuvem carregada vem chegando com mais deles. Prepare-se.',
    thanks: [
      say('clepsidra', 'As cordas aguentam. A Cidade não vai cair hoje.', 'happy'),
      say('clepsidra', 'Obrigada, Tomo. Voltarei ao Deserto antes que a minha areia acabe. Até a próxima virada de ampulheta.', 'happy'),
    ],
  },
  {
    id: 'rabiola', chapter: 4, title: 'Pipa na Plateia',
    giver: { room: 'bilheteria', x: -6.8, z: 1.0, face: 1 }, fight: { room: 'plateia', x0: -4, x1: 5 },
    waves: [['fantoche', 'fantoche', 'leque'], ['holofote', 'sineta', 'fantoche']],
    desc: 'A *Dona Rabiola* veio assistir à peça e encontrou a *Plateia* tomada por fantoches. Ela quer ajudar antes de voltar à Cidade.',
    reward: { folhas: 70, items: { bala_goma: 2, retalho_raro: 1 } },
    ask: [
      say('rabiola', 'Tomo, querido! Comprei ingresso para a estreia e olha só: a *Plateia* virou um ninho de fantoches!', 'worried'),
      say('rabiola', 'Minhas pipas cortam qualquer fio de marionete. Vamos limpar aquilo juntos? Depois eu volto pra Cidade, que as pipas não se soltam sozinhas.', 'happy'),
    ],
    yes: 'Linha esticada, rabiola pronta. Vamos!',
    no: 'Tudo bem. Eu fico guardando o meu lugar na fila.',
    before: [say('rabiola', 'Olha os fios! Corta, Tomo, corta!', 'angry')],
    between: 'Acenderam os holofotes! Mais um ato vindo aí!',
    thanks: [
      say('rabiola', 'Bravo! Bravíssimo! Nem precisava de peça, o espetáculo foi nosso.', 'happy'),
      say('rabiola', 'Vou voltar pra Cidade Suspensa contar pra todo mundo. Obrigada, Tomo! Qualquer vento me traz de volta.', 'happy'),
    ],
  },
  {
    id: 'lantejoula', chapter: 5, title: 'Turnê no Arquipélago',
    giver: { room: 'porto', x: 8, z: 2.8, face: -1 }, fight: { room: 'recife', x0: 6, x1: 10 },
    waves: [['agua_viva', 'peixe_voador', 'gota'], ['concha', 'cavalo_marinho', 'agua_viva']],
    desc: 'A *Lantejoula* saiu em turnê pelo Arquipélago, mas o *Recife de Coral* está cheio de bichos de tinta. Ela quer abrir caminho para o show.',
    reward: { folhas: 75, items: { agua_coco: 2, retalho_raro: 1 } },
    ask: [
      say('lantejoula', 'Tomo! Meu cartógrafo favorito! Estou em *turnê* pelo Arquipélago!', 'happy'),
      say('lantejoula', 'Só que o palco seria no *Recife*, e ele está infestado de águas-vivas. Me acompanha? Depois do show eu sigo viagem.', 'worried'),
    ],
    yes: 'Luzes, Tomo! Ação!',
    no: 'Tudo bem. Vou ensaiar mais um pouquinho aqui no porto.',
    before: [say('lantejoula', 'Plateia difícil essa. Vamos dar um show!', 'happy')],
    between: 'Bis? Eles querem bis! Mais uma leva vindo do fundo!',
    thanks: [
      say('lantejoula', 'Que estreia! O recife até brilhou de volta pra mim.', 'happy'),
      say('lantejoula', 'A turnê continua, querido. Muito obrigada por dividir o palco comigo. Nunca vou esquecer!', 'happy'),
    ],
  },
  {
    id: 'coral', chapter: 6, title: 'Capitã a Bordo do Trem',
    giver: { room: 'estacao', x: 8.4, z: 2.6, face: -1 }, fight: { room: 'vagao_1', x0: -3, x1: 4, z0: -0.4, z1: 3.6 },
    waves: [['lanterna_sinal', 'bilhete', 'faisca_trilho'], ['carvao', 'parafuso', 'lanterna_sinal']],
    desc: 'A *Capitã Coral* veio de trem visitar a Ferrovia, mas o *Vagão-Dormitório* foi tomado por bichos de carvão. Ela quer tomar o vagão de volta.',
    reward: { folhas: 80, items: { cafe_trem: 2, retalho_raro: 1 } },
    ask: [
      say('coral', 'Ahoy, Tomo! Resolvi conhecer esse tal de trem. Navio que anda em terra, quem diria!', 'happy'),
      say('coral', 'Mas o *Vagão-Dormitório* está tomado por pirata de carvão! Me leve até lá. Quando o vagão estiver limpo, eu volto pro meu porto.', 'angry'),
    ],
    yes: 'Todos a bordo! Ninguém fica pra trás!',
    no: 'Hm. Vou ficar olhando os trilhos. Parecem ondas paradas.',
    before: [say('coral', 'Abordagem! Remos em riste!', 'angry')],
    between: 'Mais um vagão de encrenca! Firme no convés, marujo!',
    thanks: [
      say('coral', 'Vagão limpo, beliches arrumados! Nem no meu barco eu vi tanta ordem.', 'happy'),
      say('coral', 'Vou pegar o próximo trem pro Arquipélago. Obrigada, marujo. O porto é seu sempre que quiser!', 'happy'),
    ],
  },
  {
    id: 'apito', chapter: 7, title: 'A Folga do Seu Apito',
    giver: { room: 'aldeia_espelho', x: -9.6, z: 3.2, face: 1 }, fight: { room: 'trilha_gelo', x0: -3, x1: 4 },
    waves: [['pinguim', 'floco', 'boneco_neve'], ['estalactite', 'caco', 'pinguim']],
    desc: 'O *Seu Apito* tirou a primeira folga em 38 anos para ver a neve, mas a *Trilha das Paredes de Gelo* está bloqueada por bichos. Ajude ele a abrir caminho.',
    reward: { folhas: 85, items: { chocolate: 2, retalho_raro: 1 } },
    ask: [
      say('apito', '*Priiii!* Tomo! Primeiro dia de folga em trinta e oito anos e veja só: a *Trilha de Gelo* está parada! Atrasada!', 'angry'),
      say('apito', 'Isso eu não admito. Me leve junto e a gente põe essa trilha no horário. Depois eu volto pra Estação, claro.', 'neutral'),
    ],
    yes: 'Partida autorizada! *Priii!*',
    no: 'Hm. Vou anotar o atraso no meu caderninho.',
    before: [say('apito', 'Bloqueio na linha! Liberar a via!', 'angry')],
    between: 'Segunda composição chegando! Atenção na plataforma!',
    thanks: [
      say('apito', 'Trilha liberada. No horário. Nenhum segundo de atraso!', 'happy'),
      say('apito', 'Foi a melhor folga da minha vida, rapaz. Obrigado. Agora, de volta à Estação: os trens não se apitam sozinhos!', 'happy'),
    ],
  },
  {
    id: 'gelinha', chapter: 8, title: 'Gelinha no Arquivo',
    giver: { room: 'saguao_arquivo', x: -2, z: 3, face: 1 }, fight: { room: 'estantes_1', x0: -3, x1: 5 },
    waves: [['cola', 'grampo_vivo', 'etiqueta'], ['borracha_viva', 'agulha', 'cola']],
    desc: 'A *Gelinha* veio ao Arquivo procurar um livro de histórias de neve, mas as *Estantes Vivas* estão cheias de bichos de papelaria.',
    reward: { folhas: 95, items: { bola_neve: 2, retalho_raro: 1 } },
    ask: [
      say('gelinha', 'Tomo! Eu queria ler o *livro das nevascas*, mas ele está lá nas *Estantes Vivas*…', 'worried'),
      say('gelinha', 'E elas estão cheias de grampos que mordem! Vem comigo? Eu jogo bola de neve. Depois eu volto pra Aldeia dos Reflexos.', 'happy'),
    ],
    yes: 'Oba! Minha sombra também vai, olha!',
    no: 'Tá… eu espero aqui. Tá quentinho.',
    before: [say('gelinha', 'Aí estão eles! Bola de neve neles!', 'angry')],
    between: 'Tem mais! Saindo das prateleiras!',
    thanks: [
      say('gelinha', 'Achei o livro! Tem até figura de iglu!', 'happy'),
      say('gelinha', 'Vou ler ele inteirinho lá na Aldeia. Obrigada, Tomo! Você e a Rosinha são os melhores!', 'happy'),
    ],
  },
];

const scripts: Record<string, Step[]> = {};
const quests: Record<string, QuestDef> = {};
for (const c of CONVS) {
  const q = `conv_${c.id}`;
  quests[q] = { id: q, talk: true, title: c.title, giver: c.id, chapter: c.chapter, desc: c.desc, need: `${q}_ok`, reward: c.reward };
  scripts[`${q}_pede`] = [
    ...c.ask,
    {
      choice: ['“Vamos juntos!”', '“Agora não.”'],
      branches: [
        [
          { guest: c.id },
          { set: `${q}_aceito` },
          { quest: q, op: 'start' },
          say(c.id, c.yes, 'happy'),
          say('rosinha', ['pipoca', 'castanho', 'apito'].includes(c.id) ? 'Só por esta missão, viu? Depois ele volta pra casa.' : 'Só por esta missão, viu? Depois ela volta pra casa.', 'happy'),
        ],
        [say(c.id, c.no, 'neutral')],
      ],
    },
  ];
  scripts[`${q}_luta`] = [
    ...c.before,
    { battle: c.waves[0], noFlee: true },
    say(c.id, c.between, 'worried'),
    { battle: c.waves[1], noFlee: true },
    ...c.thanks,
    { guestLeave: true },
    { set: `${q}_ok` },
    { quest: q, op: 'done' },
  ];
}

export const PACK: ExtraPack = {
  quests,
  scripts,
  patch(rooms: Record<string, RoomDef>) {
    for (const c of CONVS) {
      const q = `conv_${c.id}`;
      rooms[c.giver.room].npcs.push({ id: c.id, rig: c.id, x: c.giver.x, z: c.giver.z, face: c.giver.face, talk: `${q}_pede`, cond: `!${q}_aceito` });
      const r = rooms[c.fight.room];
      const main = r.walk[0];
      r.objects.push({ kind: 'trigger', id: `${q}_area`, area: { x0: c.fight.x0, x1: c.fight.x1, z0: c.fight.z0 ?? main.z0, z1: c.fight.z1 ?? main.z1 }, script: `${q}_luta`, cond: `${q}_aceito && !${q}_ok` });
    }
  },
};
