/** Capítulo 7 — Montanha dos Espelhos: reflexos estão substituindo os moradores. */
import type { Step } from '../script';
import { CAP6 } from './cap6';

export const CAP7: Record<string, Step[]> = {
  monumento: [{
    if: 'cap6_fim',
    then: [
      { say: 'rosinha', text: 'A página da *Montanha dos Espelhos* brilha… e mostra o nosso reflexo. Encosta?', expr: 'happy' },
      {
        choice: ['“Vamos à Montanha dos Espelhos.”', '“Quero ir a outro lugar.”', '“Agora não.”'],
        branches: [
          [{ sfx: 'livro_abre' }, { fade: 'out', time: 0.6 }, { goto: 'sope', spawn: [-10.6, 2], face: 1 }, { fade: 'in', time: 0.6 }],
          CAP6.monumento,
          [{ say: 'rosinha', text: 'Quando quiser, é só voltar aqui.', expr: 'neutral' }],
        ],
      },
    ],
    else: CAP6.monumento,
  }],

  prisma_encontro: [
    { music: 'espelhos' },
    { card: 'Capítulo 7 — Montanha dos Espelhos', sub: 'Uma montanha de papel espelhado onde cada morador tinha um reflexo. Agora os reflexos andam sozinhos… e os moradores somem.' },
    { cam: [-3, 0], time: 0.8 },
    { spawn: 'prisma', rig: 'prisma', at: [-2.4, 1.2], clip: 'surprise', face: 1 },
    { spawn: 'prisma_falso', rig: 'caco', at: [1.6, 1.4], clip: 'idle', face: -1 },
    { say: 'prisma', text: 'Socorro, socorro! Tem um caco me perseguindo e dizendo que *ele* é que é eu!', expr: 'worried' },
    { say: 'rosinha', text: 'Um caco de espelho imitando um camaleão? Esse lugar é estranho.', expr: 'worried' },
    { remove: 'prisma_falso' },
    { battle: ['caco', 'caco'], noFlee: true },
    { anim: 'prisma', clip: 'victory' },
    { say: 'prisma', text: 'Ufa! *Prisma Camaleão*, guia da montanha. Eu mudo de cor, mudo de lado, mudo de ideia… mas nunca de sombra.', expr: 'happy' },
    { say: 'prisma', text: 'O Regente Prismático pegou um Selo e começou a trocar todo mundo por reflexos. Reflexo não reclama, sabe? Mas também não tem sombra.', expr: 'neutral' },
    { say: 'prisma', text: 'Os caminhos daqui têm *pedestais de prisma*. Eu giro a sala e as paredes de gelo trocam de lado. Vem comigo!', expr: 'happy' },
    { partner: 'prisma' },
    { set: 'prisma' },
    { tutorial: 'inverter' },
    { cam: null },
  ],

  aldeia_gelo_chegada: [
    { set: 'aldeia_gelo_chegou' },
    { say: 'iglu', text: 'Visitantes com sombra! Que alegria. Metade da aldeia já virou reflexo. A outra metade tem medo de se olhar no espelho.', expr: 'neutral' },
    { quest: 'regente', op: 'start' },
  ],

  iglu: [{
    if: 'regente_vencido',
    then: [{ say: 'iglu', text: 'Todo mundo voltou! Com sombra e tudo. Até a sombra do meu bigode, que eu nem sabia que tinha.', expr: 'happy' }],
    else: [
      { say: 'iglu', text: 'Vovô Iglu, o mais velho da montanha. O Regente mora no *Pico*, depois do *Salão de Espelhos*. Lá só se passa girando as paredes.', expr: 'neutral' },
      { say: 'iglu', text: 'E cuidado: no Salão tem um espelho que fala. E que devolve tudo o que você atira nele.', expr: 'neutral' },
    ],
  }],

  gelinha: [{
    if: 'item:sombra_gelinha>=1 && !sombra_ok',
    then: [
      { say: 'gelinha', text: 'É… é a minha sombra! Dobradinha! Me dá, me dá!', expr: 'happy' },
      { take: 'sombra_gelinha' }, { sfx: 'restaura' }, { set: 'sombra_ok' },
      { vfx: 'brilho', at: [4.4, 1.4, 2.6], scale: 1.6 },
      { say: 'gelinha', text: 'Pronto! Agora eu sou eu de novo, e não o meu reflexo fingindo. Toma, é o meu cachecol da sorte. Mas é emblema, porque aqui tudo vira emblema.', expr: 'happy' },
      { quest: 'sombra', op: 'done' },
    ],
    else: [{
      if: 'sombra_ok',
      then: [{ say: 'gelinha', text: 'Olha minha sombra patinando! Ela patina melhor que eu.', expr: 'happy' }],
      else: [
        { say: 'gelinha', text: '…oi. Eu sou a Gelinha. Quer dizer, eu sou o reflexo da Gelinha. A Gelinha de verdade perdeu a sombra na *Caverna de Cristal* e virou eu.', expr: 'neutral' },
        { say: 'gelinha', text: 'Se você achar a *sombra* dela, ela volta. Eu acho. Eu não sei muito, eu sou só um reflexo.', expr: 'neutral' },
        { quest: 'sombra', op: 'start' },
      ],
    }],
  }],

  quartzo: [{
    if: 'item:lente_prisma>=1 && !lente_ok',
    then: [
      { say: 'quartzo', text: 'A Lente de Prisma! Perdi no Lago quando o Iéti acordou. Com ela, minha vitrine brilha o dobro.', expr: 'happy' },
      { take: 'lente_prisma' }, { set: 'lente_ok' }, { quest: 'lente', op: 'done' },
      { shop: 'quartzo' },
    ],
    else: [
      { say: 'quartzo', text: 'Vitrine da Dona Quartzo! Tudo que brilha.', expr: 'happy' },
      { if: '!lente_pedido', then: [{ say: 'quartzo', text: 'Se for ao *Lago Espelhado*, procure minha *Lente de Prisma*. Mas o Iéti dorme ali do lado. Acorda de mau humor.', expr: 'neutral' }, { quest: 'lente', op: 'start' }, { set: 'lente_pedido' }] },
      { shop: 'quartzo' },
    ],
  }],

  trilha_gelo_dica: [
    { set: 'trilha_gelo_dica' },
    { say: 'prisma', text: 'Duas cercas de gelo. Quando uma está de pé, a outra some. Me chama *perto do pedestal* e eu giro a sala!', expr: 'happy' },
  ],

  ieti: [
    { music: null },
    { sfx: 'baque' }, { shake: 0.3 },
    { spawn: 'ieti', rig: 'ieti', at: [3, 1.4], clip: 'idle', face: -1 },
    { say: 'ieti', text: '*GRRUUOOO.* Quem… pisou… no meu… lago?', expr: 'angry' },
    { say: 'prisma', text: 'O Iéti! O *casaco de neve* dele é duro. Só um *Carimbo perfeito* racha. E ele veste outro a cada três rodadas!', expr: 'worried' },
    { remove: 'ieti' },
    { battle: ['ieti'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'ieti_vencido' },
    { spawn: 'ieti_fim', rig: 'ieti', at: [3, 1.4], clip: 'idle', face: -1 },
    { expr: 'ieti_fim', e: 'hurt' },
    { say: 'ieti_fim', text: '…desculpa. O meu reflexo no lago ficava dizendo pra eu ser bravo. Eu prefiro ser… fofo.', expr: 'neutral' },
    { remove: 'ieti_fim' },
    { music: 'espelhos' },
  ],

  bau_retalho_lago: [{ say: 'prisma', text: 'Um *Retalho Raro*! A Oficina me deixa mais colorido com isso?', expr: 'happy' }],

  salao_entrada: [
    { set: 'salao_entrou' },
    { say: 'prisma', text: 'O Salão de Espelhos. Três cercas: as das pontas giram juntas e a do meio gira ao contrário. Um pedestal antes de cada uma.', expr: 'neutral' },
  ],

  espelho_falante: [
    { music: null },
    { sfx: 'flash' },
    { spawn: 'espelho', rig: 'espelho_falante', at: [3, 1.2], clip: 'idle', face: -1 },
    { say: 'espelho', text: '^Espelho, espelho meu… ah, não. Eu é que pergunto. Quem é mais bonito que EU? Ninguém. Próximo.^', expr: 'neutral' },
    { say: 'prisma', text: 'O Espelho Falante! Ele *devolve a Pena*, Tomo. Não risca nele!', expr: 'worried' },
    { remove: 'espelho' },
    { battle: ['espelho_falante'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'espelho_vencido' },
    { say: 'rosinha', text: 'Rachou! Agora ele só reflete a verdade. Salve no Marcador antes de subir ao Pico.', expr: 'happy' },
    { music: 'salao' },
  ],

  chefe_espelhos: [
    { music: null },
    { cam: [0, 0], time: 1.2 },
    { sfx: 'flash' }, { shake: 0.25 },
    { spawn: 'regente', rig: 'regente', at: [0, -1.4], clip: 'idle', face: -1 },
    { say: 'regente', text: '^Bem-vindos ao meu reino perfeito. Reflexos não discutem, não envelhecem, não perdem a sombra. Porque não têm.^', expr: 'neutral' },
    { say: 'prisma', text: 'Majestade, o senhor trocou até a própria sombra!', expr: 'worried' },
    { say: 'regente', text: '^E vocês também vão trocar. Escolham: qual de mim é o verdadeiro?^', expr: 'angry' },
    { say: 'rosinha', text: 'Ele *troca de lugar* com os reflexos a cada rodada. Olhem a *sombra* no livro: só o verdadeiro tem!', expr: 'worried' },
    { remove: 'regente' },
    { battle: ['regente', 'regente_reflexo', 'regente_reflexo'], boss: true, music: 'chefe_espelhos', noFlee: true },
    { set: 'regente_vencido' },
    { spawn: 'regente_livre', rig: 'regente', at: [0, -1.4], clip: 'idle', face: -1 },
    { sfx: 'grampeia' },
    { vfx: 'brilho', at: [1.6, 2.6, -1], scale: 2 },
    { music: 'fim_prologo' },
    { say: 'regente_livre', text: 'Minha sombra… voltou. Estava pisando no meu pé esse tempo todo. Que vergonha.', expr: 'neutral' },
    { say: 'regente_livre', text: 'O homem de capa de couro me deu este Selo. Disse que reflexos são *páginas limpas*. Ele quer o mundo assim: liso, sem rabisco nenhum.', expr: 'neutral' },
    { give: 'pagina_espelhos', quiet: true },
    { selo: 7, atlas: 'atlas_aurora' },
    { set: 'cap7_fim' },
    { quest: 'regente', op: 'done' },
    { fade: 'out', time: 0.6 },
    { goto: 'praca', spawn: [0, 1.2], face: 1 },
    { fade: 'in', time: 0.6 },
    { cam: [0, -0.5], time: 1 },
    { anim: 'tomo', clip: 'throw', once: true },
    { sfx: 'pagina' },
    { prop: 'monumento', part: 'page_espelhos', show: true },
    { vfx: 'dourados', at: [1.2, 2.6, -2.4], scale: 1.4 },
    { sfx: 'restaura' },
    { say: 'prisma', text: 'A montanha no livro! E, olha, ela tem sombra.', expr: 'happy' },
    { say: 'rosinha', text: 'Sete Selos. Só falta o *Arquivo do Mundo*. A Mestra Odila está lá… e o Encadernador também.', expr: 'worried' },
    { chapterEnd: 7 },
    { cam: null },
  ],
};
