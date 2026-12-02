/** Serra das Dobras and the Mago Jabuti: the Estrelas de Papel are Rosinha's lost memories. */
import type { Step } from '../script';

interface Memoria { flag: string; need: number; title: string; card: string; steps: Step[] }

const MEMORIAS: Memoria[] = [
  {
    flag: 'mem_1', need: 5, title: 'Memória I — O Primeiro Norte',
    card: 'Uma bancada cheia de lápis. Uma lobinha de língua de fora desenha oito pontas, uma por uma. A última, a do norte, ela pinta de vermelho: "pra você nunca se perder".',
    steps: [
      { say: 'rosinha', text: 'Eu… eu lembro disso. A tinta ainda estava molhada. Foi a Mestra Odila que me desenhou, Tomo!', expr: 'happy' },
      { say: 'jabuti', text: 'Hmmm. Cinco estrelas, uma lembrança. A Rosa-dos-Ventos do primeiro Atlas está voltando a apontar. Tome: força para as pernas de quem a carrega.', expr: 'happy' },
      { gain: 'vigorMax', n: 3 },
    ],
  },
  {
    flag: 'mem_2', need: 10, title: 'Memória II — A Agulha',
    card: 'Um rapaz quieto, de dedos rápidos, costura uma agulha fina no centro da rosa. Quando termina, a agulha gira, gira… e aponta para ele. Ele sorri, coisa rara.',
    steps: [
      { say: 'rosinha', text: 'O Cólofon. Foi ele quem me deu a agulha. A primeira coisa que eu apontei na vida foi pra ele.', expr: 'worried' },
      { say: 'rosinha', text: 'Ele não era mau, Tomo. Ele só… gostava demais das coisas no lugar.', expr: 'neutral' },
      { say: 'jabuti', text: 'Ninguém é uma página só. Leve isto: tinta a mais para as técnicas.', expr: 'neutral' },
      { gain: 'tintaMax', n: 2 },
    ],
  },
  {
    flag: 'mem_3', need: 15, title: 'Memória III — A Grande Mancha',
    card: 'A noite da tempestade. O nanquim desce a colina feito rio. A rosa gira sem norte nenhum, bate na parede, e as pontas se soltam, uma a uma, voando para longe como estrelas.',
    steps: [
      { say: 'rosinha', text: 'Foi assim que eu me parti. Trinta pedacinhos espalhados pelo mundo. E eu esqueci quem eu era.', expr: 'worried' },
      { say: 'jabuti', text: 'Eu vi do alto desta serra. Choveram estrelas de papel a noite inteira. Fiquei esperando alguém com paciência de juntar. Paciência de jabuti, por exemplo.', expr: 'neutral' },
      { gain: 'nanquimMax', n: 1 },
    ],
  },
  {
    flag: 'mem_4', need: 20, title: 'Memória IV — A Gaveta da Oficina',
    card: 'Anos depois, Odila encontra a rosa, sem pontas e sem memória, no fundo de uma gaveta. Cola com cuidado o que sobrou. Guarda. Espera um aprendiz.',
    steps: [
      { say: 'rosinha', text: 'Por isso eu acordei na Oficina no dia em que você chegou. Ela estava me guardando pra você.', expr: 'happy' },
      { say: 'jabuti', text: 'A Odila sempre soube que mapa precisa de bússola, e bússola precisa de alguém pra seguir. Tome, isto aquece até coração de papel.', expr: 'happy' },
      { gain: 'vigorMax', n: 3 },
      { give: 'chocolate', n: 2 },
    ],
  },
  {
    flag: 'mem_5', need: 25, title: 'Memória V — A Promessa na Torre',
    card: 'O alto da torre do castelo. Dois aprendizes juram fazer juntos o Atlas das Dobras. Entre eles, no parapeito, uma rosa-dos-ventos de papel serve de testemunha.',
    steps: [
      { say: 'rosinha', text: 'Eu estava lá. Eu ouvi a promessa. É por isso que eu não desisti do Cólofon… e nem você.', expr: 'happy' },
      { say: 'jabuti', text: 'Uma testemunha não esquece. Só precisa de tempo para lembrar. Leve o chá da escola: ele lembra o corpo do que é estar inteiro.', expr: 'neutral' },
      { gain: 'tintaMax', n: 3 },
      { give: 'cha_odila', n: 1 },
    ],
  },
  {
    flag: 'mem_6', need: 30, title: 'Memória VI — Rosa Inteira',
    card: 'Trinta estrelas sobem do bolso do Tomo e se encaixam, ponta por ponta. A rosa-dos-ventos gira uma vez, devagar… e para, firme, apontando para o aprendiz.',
    steps: [
      { say: 'rosinha', text: 'Tomo… eu lembro de tudo. Quem me desenhou, quem me costurou, por que eu me parti. E sabe pra onde eu aponto agora?', expr: 'happy' },
      { say: 'rosinha', text: 'Pra você. O meu norte é você, cartógrafo.', expr: 'happy' },
      { say: 'jabuti', text: 'Cem anos olhando estrelas, e nunca vi uma constelação tão bonita. A Rosa está inteira. Leve tudo o que este velho guardou.', expr: 'happy' },
      { gain: 'vigorMax', n: 4 }, { gain: 'tintaMax', n: 2 }, { gain: 'folhas', n: 200 },
      { quest: 'estrelas', op: 'done' },
    ],
  },
];

const playMem = (m: Memoria): Step[] => [{ sfx: 'restaura' }, { vfx: 'dourados', at: [2.4, 2.4, -0.4], scale: 1.6 }, { card: m.title, sub: m.card }, ...m.steps, { set: m.flag }];

function memChain(i: number): Step[] {
  if (i >= MEMORIAS.length) return [{ say: 'jabuti', text: 'A Rosa está inteira e o céu está em ordem. Volte quando quiser olhar pela luneta, aprendiz.', expr: 'happy' }];
  const m = MEMORIAS[i];
  return [{
    if: `!${m.flag}`,
    then: [{
      if: `item:estrela>=${m.need}`,
      then: [{ say: 'jabuti', text: `${m.need} estrelas! Segure firme, Rosinha. Lá vem uma lembrança.`, expr: 'happy' }, ...playMem(m), ...memChain(i + 1).filter((s) => !('say' in s))],
      else: [{ say: 'jabuti', text: `A próxima lembrança precisa de *${m.need} Estrelas de Papel*. Procure nos cantos difíceis… e dentro de barris, caixotes e estantes. Estrela gosta de esconderijo.`, expr: 'neutral' }],
    }],
    else: memChain(i + 1),
  }];
}

export const SERRA: Record<string, Step[]> = {
  serra_fechada: [{ say: 'rosinha', text: 'Uma escadinha de pedra subindo a serra… mas a neblina tá fechada. Melhor voltar quando o Bosque estiver em paz.', expr: 'neutral' }],

  serra_chegada: [
    { set: 'serra_chegou' },
    { card: 'Serra das Dobras', sub: 'Uma serra de papel-pedra dobrada em degraus. No alto, dizem, mora um mago que conversa com as estrelas.' },
    { say: 'rosinha', text: 'Que altura! Tomo, esses pedregulhos são de verdade… de três dimensões! A gente vai ter que *pular* de pedra em pedra.', expr: 'happy' },
    { quest: 'serra', op: 'start' },
  ],

  serra_placa: [{ say: 'rosinha', text: '"Observatório do Mago Jabuti — 3 pedras acima. Não alimente os vaga-lumes. Não traga pressa."', expr: 'happy' }],

  serra2_chegada: [
    { set: 'serra2_chegou' },
    { say: 'rosinha', text: 'Um portão de galhos fechando a subida. E quatro placas no chão com setas… e aquela pedra cheia de desenhos.', expr: 'neutral' },
  ],

  serra_constelacao: [
    { say: 'rosinha', text: 'A pedra das constelações! Tem um verso: "Primeiro acorda a estrela do *Sul*, que ilumina o *Poente*. O *Norte* boceja por último… antes do *Nascente* abrir os olhos."', expr: 'neutral' },
    { say: 'rosinha', text: 'Sul, Oeste, Norte, Leste. Carimba as placas nessa ordem!', expr: 'happy' },
  ],

  serra_portao_abre: [
    { sfx: 'portao' }, { shake: 0.15 },
    { vfx: 'dourados', at: [3.2, 1.4, -0.9], scale: 1.4 },
    { say: 'rosinha', text: 'O portão se abriu! Agora é escalar. E cuidado com o vão entre a segunda e a terceira pedra: *corra e pule*.', expr: 'happy' },
  ],

  serra3_chegada: [
    { set: 'serra3_chegou' },
    { music: 'salao' },
    { say: 'rosinha', text: 'O cume! E um observatório de verdade, com cúpula e luneta! Olha o tamanho do céu.', expr: 'happy' },
    { quest: 'serra', op: 'done' },
  ],

  serra_luneta: [
    { say: 'rosinha', text: 'Pela luneta dá pra ver a vila inteira: a praça, o castelo, até a fumacinha da chaminé da Dona Biscoita.', expr: 'happy' },
    { if: 'item:estrela<30', then: [{ say: 'rosinha', text: 'E… umas luzinhas douradas piscando aqui e ali pelo mundo. Estrelas de Papel. Ainda faltam algumas.', expr: 'neutral' }] },
  ],

  jabuti: [{
    if: '!jabuti_conhece',
    then: [
      { say: 'jabuti', text: 'Hmmm… visitas. Faz tempo. Sou o *Mago Jabuti*, astrônomo da antiga escola do castelo. Subi esta serra quando a Duquesa ainda era filhote.', expr: 'neutral' },
      { say: 'jabuti', text: 'E essa bússola no seu ombro… não é qualquer bússola. É a *Rosa-dos-Ventos do primeiro Atlas*.', expr: 'happy' },
      { say: 'rosinha', text: 'Eu? Do primeiro Atlas? Mas eu não lembro de nada antes da Oficina…', expr: 'worried' },
      { say: 'jabuti', text: 'Porque você se partiu, pequena. Trinta pontas viraram *Estrelas de Papel* e se espalharam pelo mundo. Cada uma guarda um pedaço de você.', expr: 'neutral' },
      { say: 'jabuti', text: 'Traga as estrelas, aprendiz. A cada cinco, eu devolvo uma lembrança à Rosinha. E um presente a você, que velho mago não aceita favor de graça.', expr: 'happy' },
      { set: 'jabuti_conhece' },
      { quest: 'estrelas', op: 'start' },
      ...memChain(0),
    ],
    else: memChain(0),
  }],
};
