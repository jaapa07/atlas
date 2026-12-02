/**
 * Extra village errands, layered on top of the existing NPC scripts (each wrapper runs first when its condition
 * holds, otherwise the NPC's usual lines play):
 *  - Correio do Compasso: Tecla → Brochura → Biscoita → Duquesa Capivara → Seu Gaspar → Tecla.
 *  - A Pipa do Pipoca: the wind carried Pipoca's kite to the top of the Serra das Dobras.
 */
import type { Step } from '../script';

type Wrap = { npc: string; cond: string; steps: Step[] };

const WRAPS: Wrap[] = [
  // ---------------------------------------------------------------- Correio do Compasso
  {
    npc: 'tecla', cond: 'item:selo_postal>=1 && !correio_ok',
    steps: [
      { say: 'tecla', text: 'O SELO DO CASTELO! Isso quer dizer que a corrente de entregas deu a volta na vila inteira. Você é o carteiro mais rápido do Compasso!', expr: 'happy' },
      { take: 'selo_postal' }, { sfx: 'carimbo_ui' }, { set: 'correio_ok' },
      { say: 'tecla', text: 'Fica com essa bolsa de carteiro… quer dizer, com o que tinha dentro. E com o meu muito obrigada.', expr: 'happy' },
      { quest: 'correio_vila', op: 'done' },
    ],
  },
  {
    npc: 'tecla', cond: 'prologo_fim && !correio_pedido',
    steps: [
      { say: 'tecla', text: 'Tomo! Preciso de um favor de cartógrafo: a Papelaria virou agência do *Correio do Compasso*, e eu não posso largar o balcão.', expr: 'neutral' },
      { say: 'tecla', text: 'Leve este *pacote* pra Dona Brochura, na Biblioteca. Ela sempre manda alguma coisa de volta pra alguém… é uma corrente. Siga a corrente!', expr: 'happy' },
      { give: 'pacote_tecla' }, { set: 'correio_pedido' },
      { quest: 'correio_vila', op: 'start' },
    ],
  },
  {
    npc: 'brochura', cond: 'item:pacote_tecla>=1',
    steps: [
      { say: 'brochura', text: 'Ah, o pacote da Tecla! Fitas de marcar página, minhas favoritas. Em troca… me faz uma gentileza?', expr: 'happy' },
      { take: 'pacote_tecla' },
      { say: 'brochura', text: 'Devolva este *livro de receitas* para a Dona Biscoita, na casa azul da Praça. Peguei emprestado faz… bem, faz muito tempo.', expr: 'neutral' },
      { give: 'livro_receitas' },
    ],
  },
  {
    npc: 'biscoita', cond: 'item:livro_receitas>=1',
    steps: [
      { say: 'biscoita', text: 'Meu livro de receitas! A Brochura devolveu! Agora sim posso fazer a torta de goiabada de papel.', expr: 'happy' },
      { take: 'livro_receitas' },
      { say: 'biscoita', text: 'Já que você está de entregador: leva esta *cesta de biscoitos* pra Duquesa Capivara, lá no castelo. Ela adora, mas não pode saber que eu contei.', expr: 'happy' },
      { give: 'cesta_biscoitos' },
    ],
  },
  {
    npc: 'capivara', cond: 'item:cesta_biscoitos>=1',
    steps: [
      { say: 'capivara', text: 'Biscoitos da Biscoita! Que felicidade lenta e profunda. Capivara agradece.', expr: 'happy' },
      { take: 'cesta_biscoitos' },
      { say: 'capivara', text: 'Leve esta *carta lacrada* ao Seu Gaspar, no Cais. É um convite. Ele vai entender.', expr: 'neutral' },
      { give: 'carta_lacrada' },
    ],
  },
  {
    npc: 'gaspar', cond: 'item:carta_lacrada>=1',
    steps: [
      { say: 'gaspar', text: 'Uma carta do castelo? Pra mim? "Seu Gaspar, a escola precisa de alguém que ensine a dobrar barcos." Eu? Professor?!', expr: 'happy' },
      { take: 'carta_lacrada' },
      { say: 'gaspar', text: 'Aceito, aceito! Leva esse *selo* pra Tecla carimbar a resposta. Ela vai saber que a corrente fechou.', expr: 'happy' },
      { give: 'selo_postal' },
    ],
  },

  // ---------------------------------------------------------------- A Pipa do Pipoca
  {
    npc: 'pipoca', cond: 'item:pipa_pipoca>=1 && !pipa_ok',
    steps: [
      { say: 'pipoca', text: 'MINHA PIPA! Você subiu a Serra inteirinha?! Você é o cartógrafo mais corajoso do mundo!', expr: 'happy' },
      { take: 'pipa_pipoca' }, { set: 'pipa_ok' },
      { quest: 'pipa', op: 'done' },
    ],
  },
  {
    npc: 'pipoca', cond: 'serra_chegou && !pipa_pedido',
    steps: [
      { say: 'pipoca', text: 'Tomo… o vento levou a minha *pipa* lá pro alto da Serra das Dobras. Eu vi ela enroscar perto das pedras mais altas do Paredão.', expr: 'neutral' },
      { say: 'pipoca', text: 'A mamãe não me deixa subir sozinho. Você pega pra mim? Por favor por favor por favor?', expr: 'neutral' },
      { set: 'pipa_pedido' }, { quest: 'pipa', op: 'start' },
    ],
  },
];

/** Applies the errands on top of the merged scripts. */
export function withVilaExtras(S: Record<string, Step[]>): Record<string, Step[]> {
  for (const w of [...WRAPS].reverse()) {
    const base = S[w.npc];
    if (!base) continue;
    S[w.npc] = [{ if: w.cond, then: w.steps, else: base }];
  }
  return S;
}
