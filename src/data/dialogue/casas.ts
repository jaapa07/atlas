/** Village houses: Dona Biscoita (Pipoca's mum) and Seu Gaspar's cabin. */
import type { Step } from '../script';

const PEDIDO_RECEITA: Step[] = [
  { say: 'biscoita', text: 'Ai, aproveitando que você está aqui… Hoje de manhã o vento entrou pela janela e levou a *receita da Vó Quindim* direto pra dentro da chaminé!', expr: 'neutral' },
  { say: 'biscoita', text: 'Ficou enroscada lá no alto, eu vejo a pontinha. Mas com a lareira acesa ninguém chega perto, e a casa gela sem ela.', expr: 'neutral' },
  { say: 'biscoita', text: 'O *Seu Gaspar* guarda um *balde de água do mar* na cabana dele, ali na Rua da Oficina. Ele não liga se pegar emprestado.', expr: 'happy' },
  { set: 'receita_pedido' },
  { quest: 'receita', op: 'start' },
];

/** Reaching up the cold chimney: the recipe, a brass key and a few Folhas. */
const CHAMINE: Step[] = [
  { anim: 'tomo', clip: 'stamp_hit', once: true },
  { sfx: 'caixote' }, { shake: 0.15 },
  { vfx: 'poeira', at: [0, 2.2, -2.4], scale: 1.8 },
  { say: 'rosinha', text: 'Fuligem pra todo lado! Mas… olha só o que caiu!', expr: 'happy' },
  { give: 'receita_vo' },
  { vfx: 'brilho', at: [0, 1.4, -2.0], scale: 1.2 }, { sfx: 'item_raro' },
  { give: 'chave_latao' },
  { gain: 'folhas', n: 15 },
  { set: 'chamine_vazia' },
  { say: 'rosinha', text: 'A receita e uma *chave de latão* com uma âncora! Âncora… isso é coisa do Seu Gaspar. Tinha um baú trancado na cabana dele!', expr: 'happy' },
  { quest: 'bau_capitao', op: 'start' },
];

export const CASAS: Record<string, Step[]> = {
  casa_biscoita_chegada: [
    { set: 'casa_biscoita_entrou' },
    { say: 'rosinha', text: 'Que cheirinho! Tomo, isso é casa de quem faz biscoito. Limpa os pés.', expr: 'happy' },
  ],

  biscoita: [{
    if: '!biscoita_presente',
    then: [
      { say: 'biscoita', text: 'Ora, ora, o aprendiz da Mestra Odila! O Pipoca não para de falar de você. Eu sou a *Biscoita*, a mãe dele.', expr: 'happy' },
      { say: 'biscoita', text: 'Toma, que saíram agora do forno. *Biscoito de Mel*: dá força pra você e pra quem estiver do seu lado.', expr: 'happy' },
      { give: 'biscoito', n: 3 },
      { set: 'biscoita_presente' },
      ...PEDIDO_RECEITA,
    ],
    else: [{
      if: 'item:receita_vo>=1 && !receita_ok',
      then: [
        { say: 'biscoita', text: 'A RECEITA DA VÓ QUINDIM! Chamuscada, cheirando a fumaça… e inteirinha. Ai, menino, você é um anjo de papel.', expr: 'happy' },
        { take: 'receita_vo' }, { sfx: 'restaura' },
        { say: 'biscoita', text: 'Vou acender a lareira de novo e assar o primeiro bolo com ela. O primeiro pedaço é seu. Os três primeiros, aliás.', expr: 'happy' },
        { set: 'receita_ok' },
        { quest: 'receita', op: 'done' },
      ],
      else: [{
        if: 'receita_pedido && !receita_ok',
        then: [{
          if: 'lareira_apagada',
          then: [{ say: 'biscoita', text: 'O fogo apagou! Agora é só enfiar o braço na chaminé e procurar. Cuidado com a fuligem!', expr: 'neutral' }],
          else: [{ say: 'biscoita', text: 'A receita continua lá na chaminé. O fogo não deixa ninguém chegar perto. O *Seu Gaspar* tem um *balde de água do mar* na cabana dele, na Rua da Oficina.', expr: 'neutral' }],
        }],
        else: [{
          if: '!receita_pedido',
          then: PEDIDO_RECEITA,
          else: [{
            if: 'cap8_fim',
            then: [{ say: 'biscoita', text: 'Dizem que a Duquesa reabriu a escola do castelo. O Pipoca já se matriculou. Vou ter que fazer bolo pra turma inteira!', expr: 'happy' }],
            else: [{
              if: 'cap4_fim && !biscoita_2',
              then: [{ say: 'biscoita', text: 'Você está crescendo, menino. Já é metade do mapa! Leva mais uns biscoitos pra estrada.', expr: 'happy' }, { give: 'biscoito', n: 3 }, { set: 'biscoita_2' }],
              else: [{ say: 'biscoita', text: 'O bolo da Vó Quindim fez sucesso até no castelo. A Duquesa Capivara pediu a receita… eu disse que é segredo de família.', expr: 'happy' }],
            }],
          }],
        }],
      }],
    }],
  }],

  lareira_biscoita: [{
    if: 'chamine_vazia || receita_ok',
    then: [{ say: 'rosinha', text: 'Lareira acesa, relógio no consolo, duas xícaras azuis. Essa casa tem cara de domingo.', expr: 'happy' }],
    else: [{
      if: 'lareira_apagada',
      then: CHAMINE,
      else: [{
        if: 'item:balde>=1',
        then: [
          { say: 'rosinha', text: 'Balde na mão! Joga, Tomo!', expr: 'happy' },
          { anim: 'tomo', clip: 'throw', once: true },
          { sfx: 'respingo' }, { vfx: 'respingo', at: [0, 0.8, -2.4], scale: 1.6 }, { sfx: 'chuva' },
          { take: 'balde' },
          { set: 'lareira_apagada' },
          { vfx: 'poeira', at: [0, 1.2, -2.4], scale: 1.4 },
          { say: 'rosinha', text: 'Fssss… apagou! Agora dá pra procurar lá dentro.', expr: 'happy' },
          ...CHAMINE,
        ],
        else: [{
          if: 'receita_pedido',
          then: [{ say: 'rosinha', text: 'Ai, ai, quente demais! Com esse fogo ninguém alcança a chaminé. Precisa *apagar primeiro*: o Seu Gaspar tem um balde d\'água na cabana dele.', expr: 'worried' }],
          else: [{ say: 'rosinha', text: 'Lareira acesa, relógio no consolo, duas xícaras azuis. Essa casa tem cara de domingo.', expr: 'happy' }],
        }],
      }],
    }],
  }],

  estante_biscoita: [{ say: 'rosinha', text: '"Mil e Uma Receitas de Papel", "Como Dobrar um Bolo", "O Pequeno Cartógrafo"… Esse último tá todo rabiscado. Aposto que é do Pipoca.', expr: 'happy' }],

  bau_capitao: [{
    if: 'bau_capitao_aberto',
    then: [{ say: 'rosinha', text: 'O baú do capitão, vazio e feliz. Só ficou o cheiro de maresia.', expr: 'neutral' }],
    else: [{
      if: 'item:chave_latao>=1',
      then: [
        { say: 'rosinha', text: 'A chave da chaminé tem a mesma âncora da fechadura. Gira, Tomo!', expr: 'happy' },
        { take: 'chave_latao' }, { sfx: 'bau' },
        { set: 'bau_capitao_aberto' },
        { vfx: 'brilho', at: [1.0, 1.2, -1.6], scale: 1.6 }, { sfx: 'item_raro' },
        { say: 'rosinha', text: 'Tem um bilhete: "Para quem achar a minha chave: pode ficar com o tesouro. Eu esqueci onde guardei há uns dez anos. — G." Típico do Seu Gaspar.', expr: 'happy' },
        { quest: 'bau_capitao', op: 'done' },
      ],
      else: [{ say: 'rosinha', text: 'Um baú de capitão trancado, com uma *âncora desenhada na fechadura*. A chave deve estar perdida por aí.', expr: 'neutral' }],
    }],
  }],

  aquario_gaspar: [{ say: 'rosinha', text: 'Três peixinhos de papel: um laranja, um amarelo e um vermelho. O Seu Gaspar deu nome pra eles: Manchete, Rodapé e Errata.', expr: 'happy' }],
  chapeus_gaspar: [{ say: 'rosinha', text: 'Uma coleção de chapéus de jornal! Cada um de uma edição diferente. Esse aqui é de quando choveu peixe na vila.', expr: 'happy' }],
  cama_gaspar: [
    { say: 'rosinha', text: 'Uma cama de beliche de navio, mesmo morando em terra firme. Coisa de morsa.', expr: 'neutral' },
    { if: '!cama_gaspar_folha', then: [{ say: 'rosinha', text: 'Ei, tem umas Folhas debaixo do travesseiro. Ele não vai sentir falta… ou vai?', expr: 'happy' }, { gain: 'folhas', n: 5 }, { set: 'cama_gaspar_folha' }] },
  ],
};
