/** Castelo do Compasso: optional visit from the Largo da Biblioteca. */
import type { Step } from '../script';

/** One page of the Crônicas do Compasso: unlocked by a story flag, read once, with a small reward. */
interface Cronica { flag: string; unlock: string; title: string; card: string; steps: Step[] }


// ------------------------------------------------------------------ Crônicas do Compasso
// The castle's history, told by the Duquesa: how Odila and Cólofon (the Encadernador) learned their trade here.

const CRONICAS: Cronica[] = [
  {
    flag: 'cron_1', unlock: '', title: 'Crônica I — O Primeiro Mapa',
    card: 'Antes da vila, havia só uma folha em branco no alto da colina. Alguém dobrou a primeira casa, depois um caminho até ela. O mundo começou assim: com um rabisco.',
    steps: [
      { say: 'capivara', text: 'Eu era bem novinha. Vi a Vila do Compasso nascer dobra por dobra. E vi este castelo virar escola: a *Escola de Cartografia do Compasso*.', expr: 'neutral' },
      { say: 'capivara', text: 'Aqui se aprendia a desenhar mapas e a encadernar atlas. Um desenha o mundo, o outro costura as páginas. Um sem o outro não funciona.', expr: 'neutral' },
      { say: 'rosinha', text: 'Tipo eu e o Tomo! Eu aponto o norte e ele tropeça até lá.', expr: 'happy' },
      { gain: 'folhas', n: 20 },
    ],
  },
  {
    flag: 'cron_2', unlock: 'cap1_fim', title: 'Crônica II — Dois Aprendizes',
    card: 'Numa mesma primavera chegaram dois alunos: uma lobinha que desenhava linhas tortas rindo alto, e um rapaz quieto que costurava páginas sem deixar um ponto fora do lugar.',
    steps: [
      { say: 'capivara', text: 'A lobinha era a *Odila*. Sim, a sua Mestra. O rapaz se chamava *Cólofon*.', expr: 'happy' },
      { say: 'rosinha', text: 'A Mestra Odila já foi aprendiz? Ela nasceu de óculos, eu tinha certeza.', expr: 'happy' },
      { say: 'capivara', text: 'Viraram unha e carne. Fizeram uma promessa no alto da torre: um dia fariam juntos o *Atlas das Dobras*. Ela desenharia o mundo. Ele costuraria.', expr: 'neutral' },
      { give: 'cha_mate', n: 2 },
    ],
  },
  {
    flag: 'cron_3', unlock: 'cap2_fim', title: 'Crônica III — A Costura Perfeita',
    card: 'Cólofon nunca deixou um ponto torto. Odila nunca fez uma linha reta. Discutiam toda tarde, e toda tarde terminavam o trabalho juntos.',
    steps: [
      { say: 'capivara', text: '"O mundo é bonito porque é torto", dizia a Odila. "O mundo é bonito quando está no lugar", dizia o Cólofon.', expr: 'neutral' },
      { say: 'capivara', text: 'Os dois tinham razão. O problema é quando um esquece que o outro também tem.', expr: 'neutral' },
      { say: 'rosinha', text: 'Hmm. Agulha, costura, tudo no lugar… Tomo, isso tá me lembrando alguém de capa.', expr: 'worried' },
      { give: 'tinteiro', n: 2 },
    ],
  },
  {
    flag: 'cron_4', unlock: 'cap3_fim', title: 'Crônica IV — A Grande Mancha',
    card: 'Numa noite de tempestade, o tinteiro mestre da escola tombou. Um rio de nanquim desceu pela oficina e engoliu um ano inteiro de trabalho: o primeiro atlas de Cólofon.',
    steps: [
      { say: 'capivara', text: 'A mancha escorreu colina abaixo e virou mar. O *Arquipélago de Tinta* nasceu naquela noite, sabia?', expr: 'neutral' },
      { say: 'capivara', text: 'A Odila olhou o estrago e riu: "olha, Cólofon, virou ilha!". Ele não riu. Ele só via as páginas perdidas.', expr: 'neutral' },
      { say: 'rosinha', text: 'Ai. Às vezes rir da bagunça ajuda. Às vezes só machuca mais.', expr: 'worried' },
      { give: 'agua_coco', n: 2 },
    ],
  },
  {
    flag: 'cron_5', unlock: 'cap4_fim', title: 'Crônica V — A Capa de Couro',
    card: 'Depois da Grande Mancha, Cólofon costurou para si uma capa de couro que tinta nenhuma atravessava. Parou de desenhar. Passou a corrigir. Depois, a apagar.',
    steps: [
      { say: 'capivara', text: 'Ele começou a apagar os mapas dos outros alunos. "Rasura", dizia. "Margem torta". Um dia apagou um rio inteiro do mapa da Odila.', expr: 'neutral' },
      { say: 'capivara', text: 'Eu pedi que ele fosse embora da escola até lembrar por que tinha vindo. Ele foi. Com a capa. E nunca mais voltou.', expr: 'neutral' },
      { say: 'rosinha', text: 'O homem de capa de couro… Tomo, o Encadernador é o *Cólofon*.', expr: 'worried' },
      { gain: 'folhas', n: 40 },
    ],
  },
  {
    flag: 'cron_6', unlock: 'cap5_fim', title: 'Crônica VI — Os Oito Selos',
    card: 'Para que nenhuma tempestade espalhasse o mundo de novo, a escola fez oito Selos: um para prender cada página ao Atlas. Quem costurou os Selos foi Cólofon.',
    steps: [
      { say: 'capivara', text: 'Por isso ele sabia onde estava cada Selo. Ele mesmo os tinha costurado, com aquele ponto perfeito dele.', expr: 'neutral' },
      { say: 'capivara', text: 'Quando arrancou os Selos, as páginas se soltaram. Cada lugar do mundo ficou à deriva, pronto para ser "corrigido".', expr: 'neutral' },
      { say: 'rosinha', text: 'E a gente tá costurando tudo de volta. Torto, mas firme.', expr: 'happy' },
      { give: 'bala_goma', n: 2 },
    ],
  },
  {
    flag: 'cron_7', unlock: 'cap6_fim', title: 'Crônica VII — A Carta que Não Chegou',
    card: 'Durante anos, Odila escreveu cartas a Cólofon. Nenhuma voltou respondida. Uma delas ficou aqui, sem endereço para onde ir.',
    steps: [
      { say: 'capivara', text: 'Ela me pediu para guardar. Diz assim: "Cólofon, a gente pode errar junto. É mais divertido do que acertar sozinho."', expr: 'neutral' },
      { say: 'capivara', text: 'Leve com você, Tomo. Se um dia encontrar o meu velho aluno, talvez seja hora de a carta chegar.', expr: 'happy' },
      { say: 'rosinha', text: 'Pode deixar. A gente entrega em mãos. Ou em capas.', expr: 'happy' },
      { give: 'chocolate', n: 2 },
    ],
  },
  {
    flag: 'cron_8', unlock: 'cap7_fim', title: 'Crônica VIII — A Página em Branco',
    card: 'A última página das Crônicas está em branco. Não porque alguém a apagou: porque ninguém a escreveu ainda.',
    steps: [
      { say: 'capivara', text: 'Esta é sua, Tomo. O que acontece no Arquivo do Mundo, quem escreve é você. A Odila, o Cólofon, a escola… tudo cabe nela.', expr: 'neutral' },
      { say: 'capivara', text: 'Só não deixe em branco. Página em branco é justamente o que ele quer.', expr: 'neutral' },
      { say: 'rosinha', text: 'Então vamos encher de rabisco. Do jeito que a Mestra gosta.', expr: 'happy' },
      { give: 'cha_odila', n: 1 },
      { quest: 'cronicas', op: 'done' },
    ],
  },
];

const playCronica = (c: Cronica): Step[] => [
  { sfx: 'livro_abre' },
  { card: c.title, sub: c.card },
  ...c.steps,
  { set: c.flag },
  { sfx: 'restaura' },
];

/** Reads the next unlocked, unread page; otherwise says what opens the next one. */
function chain(i: number): Step[] {
  if (i >= CRONICAS.length) return [{ say: 'capivara', text: 'As oito Crônicas estão lidas. O resto da história você está escrevendo lá fora, aprendiz.', expr: 'happy' }];
  const c = CRONICAS[i];
  const cond = c.unlock ? `${c.unlock} && !${c.flag}` : `!${c.flag}`;
  const locked = c.unlock ? [{ if: `!${c.unlock}`, then: [{ say: 'capivara', text: 'A próxima página das Crônicas ainda está grudada. Ela só abre quando *outro Selo* voltar ao Atlas. Capivara espera, capivara não tem pressa.', expr: 'neutral' } as Step], else: chain(i + 1) } as Step] : chain(i + 1);
  return [{ if: cond, then: [{ say: 'capivara', text: 'Uma página nova se soltou das Crônicas! Escute só.', expr: 'happy' }, ...playCronica(c)], else: locked }];
}
const CRONICAS_PLAY: Step[] = chain(0);

export const CASTELO: Record<string, Step[]> = {
  castelo_chegada: [
    { set: 'castelo_chegou' },
    { say: 'rosinha', text: 'O *Castelo do Compasso*! Eu sempre via lá de baixo. Nunca pensei que o portão ficasse aberto.', expr: 'happy' },
    { say: 'rosinha', text: 'Olha essas árvores… Será que caem *Folhas* se a gente sacudir?', expr: 'neutral' },
  ],

  castelo_placa: [
    { say: 'rosinha', text: '"Castelo do Compasso. Visitas de manhã, de tarde e de noite. Favor limpar os pés antes de pisar no tapete." Bem educado.', expr: 'happy' },
  ],

  capivara: [{
    if: '!capivara_presente',
    then: [
      { say: 'capivara', text: 'Ora, visitas! Sou a *Duquesa Capivara*. Este castelo guarda o primeiro mapa da vila, desenhado quando tudo aqui ainda era rascunho.', expr: 'happy' },
      { say: 'capivara', text: 'Você é o aprendiz de cartógrafo? Então leve um lanche. Aventura de barriga vazia rasga fácil.', expr: 'neutral' },
      { give: 'bolo_fuba', n: 2 },
      { set: 'capivara_presente' },
      { say: 'capivara', text: 'E já que está aqui… este castelo também guarda as *Crônicas do Compasso*. Oito páginas sobre como o Atlas nasceu, e sobre duas pessoas que você vai conhecer bem.', expr: 'neutral' },
      { say: 'capivara', text: 'As páginas são teimosas: só se abrem quando um *Selo* volta ao Atlas. Cada Selo que você trouxer, uma página nova. Venha me ver sempre.', expr: 'happy' },
      { quest: 'cronicas', op: 'start' },
      { say: 'capivara', text: 'A primeira já está aberta. Sente aí no tapete, que eu leio.', expr: 'happy' },
      ...CRONICAS_PLAY,
    ],
    else: [{
      if: 'cap8_fim && !epilogo_castelo',
      then: [{ say: 'capivara', text: 'Tem visita pra você no salão. Duas, na verdade. Faz tempo que eu não via esses dois juntos.', expr: 'happy' }],
      else: CRONICAS_PLAY,
    }],
  }],

  estante_cronicas: CRONICAS_PLAY,

  bau_torre_castelo: [
    { say: 'rosinha', text: 'O *Chá da Mestra Odila*! Recupera tudo, Vigor e Tinta. Guarde pra uma luta difícil.', expr: 'happy' },
  ],
};


// After the end: Odila brings her old friend back to the school.
Object.assign(CASTELO, {
  colofon: [{
    if: '!epilogo_castelo',
    then: [
      { music: 'fim_prologo' },
      { say: 'colofon', text: '^…aprendiz. A Odila disse que você ia aparecer. Eu queria… devolver uma coisa.^', expr: 'neutral' },
      { say: 'colofon', text: '^A capa. Não preciso mais dela. Tinta pode me atravessar à vontade.^', expr: 'neutral' },
      { say: 'odila_castelo', text: 'E eu entreguei a carta. Com quarenta anos de atraso, mas entreguei. Ele leu inteirinha. Duas vezes.', expr: 'happy' },
      { say: 'colofon', text: '^A Duquesa reabriu a escola. Vou ser aluno de novo. Aula de desenho. Linha torta. Odila diz que eu tenho talento para borrão.^', expr: 'happy' },
      { say: 'capivara', text: 'E você, Tomo, é o primeiro *Cartógrafo do Compasso* formado em quarenta anos. Isto é seu.', expr: 'happy' },
      { badge: 'ex_libris' },
      { gain: 'folhas', n: 100 },
      { set: 'epilogo_castelo' },
      { say: 'rosinha', text: 'Tomo… a gente escreveu a última página. E ela ficou cheia de rabisco.', expr: 'happy' },
      { music: 'salao' },
    ],
    else: [{ say: 'colofon', text: '^Hoje aprendi a desenhar uma nuvem. Ficou parecendo uma batata. A Odila disse que está perfeita.^', expr: 'happy' }],
  }],
  odila_castelo: [{ say: 'odila_castelo', text: 'Voltar à escola depois de velha. Quem diria. Desta vez quem ensina a ficar torto sou eu.', expr: 'happy' }],
});
