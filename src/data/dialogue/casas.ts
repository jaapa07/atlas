/** Village houses: Dona Biscoita (Pipoca's mum) and Seu Gaspar's cabin. */
import type { Step } from '../script';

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
      { say: 'biscoita', text: 'E se o Pipoca aprontar lá na praça, pode me contar. Ele acha que é cartógrafo também, sabia?', expr: 'neutral' },
    ],
    else: [{
      if: 'cap8_fim',
      then: [{ say: 'biscoita', text: 'Dizem que a Duquesa reabriu a escola do castelo. O Pipoca já se matriculou. Vou ter que fazer biscoito pra turma inteira!', expr: 'happy' }],
      else: [{
        if: 'cap4_fim',
        then: [
          { say: 'biscoita', text: 'Você está crescendo, menino. Já é metade do mapa! Leva mais uns biscoitos pra estrada.', expr: 'happy' },
          { if: '!biscoita_2', then: [{ give: 'biscoito', n: 3 }, { set: 'biscoita_2' }] },
        ],
        else: [{
          if: 'castelo_chegou',
          then: [{ say: 'biscoita', text: 'Foi ao castelo? A Duquesa Capivara adora meus biscoitos. Eu levo uma fornada por semana… e ela conta uma história em troca.', expr: 'neutral' }],
          else: [{ say: 'biscoita', text: 'Já viu o castelo lá no alto? Tem um arco de pedra no fundo do Largo da Biblioteca. Vale a subida.', expr: 'neutral' }],
        }],
      }],
    }],
  }],

  lareira_biscoita: [{ say: 'rosinha', text: 'Lareira acesa, relógio no consolo, duas xícaras azuis. Essa casa tem cara de domingo.', expr: 'happy' }],
  estante_biscoita: [{ say: 'rosinha', text: '"Mil e Uma Receitas de Papel", "Como Dobrar um Bolo", "O Pequeno Cartógrafo"… Esse último tá todo rabiscado. Aposto que é do Pipoca.', expr: 'happy' }],

  aquario_gaspar: [{ say: 'rosinha', text: 'Três peixinhos de papel: um laranja, um amarelo e um vermelho. O Seu Gaspar deu nome pra eles: Manchete, Rodapé e Errata.', expr: 'happy' }],
  chapeus_gaspar: [{ say: 'rosinha', text: 'Uma coleção de chapéus de jornal! Cada um de uma edição diferente. Esse aqui é de quando choveu peixe na vila.', expr: 'happy' }],
  cama_gaspar: [
    { say: 'rosinha', text: 'Uma cama de beliche de navio, mesmo morando em terra firme. Coisa de morsa.', expr: 'neutral' },
    { if: '!cama_gaspar_folha', then: [{ say: 'rosinha', text: 'Ei, tem umas Folhas debaixo do travesseiro. Ele não vai sentir falta… ou vai?', expr: 'happy' }, { gain: 'folhas', n: 5 }, { set: 'cama_gaspar_folha' }] },
  ],
};
