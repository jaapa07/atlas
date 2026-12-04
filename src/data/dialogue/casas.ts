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

  // ------------------------------------------------------------------ Cidade Suspensa
  atelie_chegada: [
    { set: 'atelie_entrou' },
    { say: 'rosinha', text: 'O ateliê da Rabiola! Papel de seda, varetas… e uma *Rosa dos Ventos* no chão, com quatro placas.', expr: 'happy' },
    { say: 'rosinha', text: 'Aposto que tem um segredo aí. Carimbe as placas na ordem certa. Deve ter uma pista nas paredes.', expr: 'neutral' },
  ],
  rabiola_quadro: [
    { say: 'rosinha', text: '“Treino da pipa campeã, por Rabiola”. Tem uma lista com a letra dela:', expr: 'neutral' },
    { say: 'rosinha', text: '“Primeiro, o vento que vem do *mar*. Depois, o vento de onde o *sol se põe*. Então, o vento gelado das *montanhas*. Por fim, o vento de onde o *sol nasce*.”', expr: 'neutral' },
    { say: 'rosinha', text: 'Mar, pôr do sol, montanhas, nascer do sol… Embaixo tem um rabisco: o mar fica ao *Sul* da cidade, e as montanhas ao *Norte*.', expr: 'happy' },
  ],
  rabiola_bancada: [
    { say: 'rosinha', text: 'Uma pipa pela metade. A vareta de bambu ainda está cheirando a cola. Sem mexer, Tomo, ela ainda vai voar!', expr: 'neutral' },
  ],
  atelie_vento_abre: [
    { sfx: 'portao' }, { shake: 0.12 },
    { vfx: 'dourados', at: [3.6, 1.2, 1.5], scale: 1.6 },
    { say: 'rosinha', text: 'Sul, Oeste, Norte, Leste! Olha, o chão se abriu no meio da Rosa: um esconderijo!', expr: 'happy' },
    { badge: 'bandeira_vento' },
    { gain: 'folhas', n: 25 },
    { say: 'rosinha', text: 'A *Bandeira de Vento*! Com ela, quando a gente pega um inimigo de surpresa no mapa, o golpe vem mais forte.', expr: 'happy' },
  ],

  prefeitura_chegada: [
    { set: 'prefeitura_entrou' },
    { say: 'rosinha', text: 'A Prefeitura dos Ventos. Que eco! E aquele sino enorme lá no fundo… tem uma plaquinha embaixo.', expr: 'neutral' },
  ],
  fole_retratos: [
    { say: 'rosinha', text: 'Retratos dos prefeitos antigos: um acordeão, uma gaita, um apito… e o Fole, com cara de quem segurou a respiração pra foto.', expr: 'happy' },
  ],
  fole_mapa: [
    { say: 'rosinha', text: 'Um mapa das ilhas preso com alfinetes. Cada alfinete vermelho é uma linha cortada. Tem muitos perto do *Mirante*.', expr: 'worried' },
  ],
  sino_ventos: [{
    if: 'desafio_ventos_ok',
    then: [{ say: 'rosinha', text: 'O sino ainda vibra com a nossa vitória. Seu nome está na plaquinha, Tomo: “Campeão dos Três Ventos”.', expr: 'happy' }],
    else: [
      { say: 'rosinha', text: '“*Desafio dos Três Ventos*. Quem tocar o sino enfrenta três ventanias seguidas, sem fugir. Quem vencer leva o fôlego da cidade.”', expr: 'neutral' },
      { say: 'rosinha', text: 'Três batalhas, uma atrás da outra, e sem descanso no meio. Melhor estar com o Vigor e a Tinta cheios.', expr: 'worried' },
      {
        choice: ['“Tocar o sino.”', '“Ainda não.”'],
        branches: [
          [
            { sfx: 'exato' }, { shake: 0.2 },
            { say: 'rosinha', text: 'Primeiro vento: o *Redemoinho*!', expr: 'worried' },
            { battle: ['catavento', 'nuvem', 'catavento'], noFlee: true },
            { say: 'rosinha', text: 'Segundo vento: a *Rajada Cortante*! Lá vêm elas!', expr: 'worried' },
            { battle: ['tesoura', 'pipa_rasgada', 'tesoura'], noFlee: true },
            { say: 'rosinha', text: 'Último vento: a *Tempestade*! Aguenta firme, Tomo!', expr: 'worried' },
            { battle: ['balao', 'nuvem', 'pipa_rasgada'], noFlee: true },
            { sfx: 'item_raro' }, { vfx: 'dourados', at: [0, 2.2, -2.2], scale: 2 },
            { set: 'desafio_ventos_ok' },
            { say: 'rosinha', text: 'CONSEGUIMOS! O sino tocou sozinho! Sinto um vento quentinho por dentro…', expr: 'happy' },
            { gain: 'vigorMax', n: 3 },
            { gain: 'tintaMax', n: 2 },
            { gain: 'folhas', n: 60 },
            { toast: '+3 de Vigor máximo · +2 de Tinta máxima' },
          ],
          [{ say: 'rosinha', text: 'Boa ideia. Primeiro a gente se prepara.', expr: 'neutral' }],
        ],
      },
    ],
  }],

  bri_ninho: [
    { sfx: 'corte' }, { shake: 0.15 },
    { say: 'rosinha', text: 'Tec-tec-tec… TESOURAS! Fizeram ninho no quarto da Bri!', expr: 'worried' },
    { battle: ['tesoura', 'tesoura', 'tesoura'], noFlee: true },
    { set: 'bri_ninho_ok' },
    { say: 'rosinha', text: 'Ufa! Quarto livre. A Bri vai adorar saber. E aquele baú ali deve ter coisa boa.', expr: 'happy' },
  ],
  bri_birutas: [
    { say: 'rosinha', text: 'Birutas de todas as cores, cada uma com uma etiqueta: “vento bravo”, “vento preguiçoso”, “vento que cheira a bolo”.', expr: 'happy' },
  ],
  bri_cama: [
    { say: 'rosinha', text: 'A cama balança junto com a casa. Deve ser ótimo pra dormir. Ou péssimo, se você enjoa.', expr: 'neutral' },
  ],
};
