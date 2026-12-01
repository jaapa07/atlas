/** Castelo do Compasso: optional visit from the Largo da Biblioteca. */
import type { Step } from '../script';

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
      { say: 'capivara', text: 'A *Torre* fica pela porta da direita. A escada rasgou com o vento, mas uma boa Pena resolve. Lá em cima tem um baú que é seu se alcançar.', expr: 'neutral' },
    ],
    else: [{
      if: 'escada_castelo',
      then: [{ say: 'capivara', text: 'Subiu na torre? Que vista, não? Dá pra ver a vila inteira, e até o Monumento piscando lá na praça.', expr: 'happy' }],
      else: [{ say: 'capivara', text: 'Capivara não tem pressa. Mas a escada da torre continua rasgada, viu? Pena na mão!', expr: 'neutral' }],
    }],
  }],

  bau_torre_castelo: [
    { say: 'rosinha', text: 'O *Chá da Mestra Odila*! Recupera tudo, Vigor e Tinta. Guarde pra uma luta difícil.', expr: 'happy' },
  ],
};
