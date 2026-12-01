/** Capítulo 8 — Arquivo do Mundo: o Encadernador reencaderna a realidade. Todos os parceiros reunidos. */
import type { Step } from '../script';
import { CAP7 } from './cap7';
import { CAP5 } from './cap5';
import { PROLOGO } from './prologo';

export const CAP8: Record<string, Step[]> = {
  monumento: [{
    if: 'encadernador_vencido',
    then: [{ say: 'rosinha', text: 'O Atlas inteiro, Tomo. Oito páginas, oito Selos, uma lombada costurada de ouro. E a nossa vila bem no meio.', expr: 'happy' }, ...CAP7.monumento],
    else: [{
      if: 'cap7_fim',
      then: [
        { say: 'rosinha', text: 'Sete Selos… e a lombada do Atlas se abriu num caminho escuro: o *Arquivo do Mundo*. A Mestra Odila está lá.', expr: 'worried' },
        {
          choice: ['“Vamos ao Arquivo do Mundo.”', '“Quero ir a outro lugar.”', '“Ainda não.”'],
          branches: [
            [{ sfx: 'livro_abre' }, { fade: 'out', time: 0.8 }, { goto: 'portal', spawn: [-10.6, 2], face: 1 }, { fade: 'in', time: 0.8 }],
            CAP7.monumento,
            [{ say: 'rosinha', text: 'Respire. Prepare a bolsa. A gente vai quando você estiver pronto.', expr: 'neutral' }],
          ],
        },
      ],
      else: CAP7.monumento,
    }],
  }],

  arquivo_chegada: [
    { set: 'arquivo_chegou' },
    { music: 'arquivo' },
    { card: 'Capítulo 8 — Arquivo do Mundo', sub: 'A biblioteca onde cada lugar do mundo guarda a sua página. O Encadernador está desmontando tudo para costurar um mundo liso, reto e sem rabiscos.' },
    { say: 'rosinha', text: 'Que silêncio… só um barulho de agulha, lá no fundo. *Tchic. Tchic. Tchic.*', expr: 'worried' },
    { say: 'rosinha', text: 'Tomo, a Mestra Odila disse pra não vir sozinho. Então vamos chamar *todo mundo*.', expr: 'happy' },
  ],

  reencontro: [
    { set: 'reencontro' },
    { music: 'fim_prologo' },
    { cam: [0, 0], time: 1 },
    { spawn: 'r_ferrolho', rig: 'ferrolho', at: [-6, 2.6], clip: 'victory', face: 1 },
    { say: 'ferrolho', text: 'Chegou o casco! Alguém pediu um empurrão?', expr: 'happy' },
    { spawn: 'r_fennec', rig: 'fennec', at: [-4, 3.4], clip: 'victory', face: 1 },
    { say: 'fennec', text: 'Eu li os rastros até aqui. Todos levam pro mesmo lugar: a mesa de costura dele.', expr: 'neutral' },
    { spawn: 'r_pipa', rig: 'andorinha', at: [-2, 1.8], clip: 'victory', face: 1 },
    { say: 'andorinha', text: 'Piu! Vão na página em branco? Eu plano por cima de qualquer vão!', expr: 'happy' },
    { spawn: 'r_veu', rig: 'veu', at: [2, 1.8], clip: 'victory', face: -1 },
    { say: 'veu', text: 'Eu cuido das lanternas de leitura. Ninguém vê a gente chegar.', expr: 'happy' },
    { spawn: 'r_pinca', rig: 'pinca', at: [4, 3.4], clip: 'victory', face: -1 },
    { say: 'pinca', text: 'Tem nanquim derramado lá dentro, chefe? Então tem jangada!', expr: 'happy' },
    { spawn: 'r_turfa', rig: 'turfa', at: [6, 2.6], clip: 'victory', face: -1 },
    { say: 'turfa', text: 'E papelão pra cavar, aposto. Trouxe o capacete.', expr: 'happy' },
    { spawn: 'r_prisma', rig: 'prisma', at: [0, 3.8], clip: 'victory', face: 1 },
    { say: 'prisma', text: 'E se as paredes estiverem do lado errado, eu giro a sala. Simples assim.', expr: 'happy' },
    { say: 'rosinha', text: 'Sete parceiros, uma bússola e um cartógrafo. O Encadernador não sabe com quem se meteu.', expr: 'happy' },
    { say: 'rosinha', text: 'Cada sala das *Estantes Vivas* pede um jeito diferente. Troque de parceiro no menu, na aba *Equipe*, sempre que precisar.', expr: 'neutral' },
    { remove: 'r_ferrolho' }, { remove: 'r_fennec' }, { remove: 'r_pipa' }, { remove: 'r_veu' }, { remove: 'r_pinca' }, { remove: 'r_turfa' }, { remove: 'r_prisma' },
    { quest: 'odila', op: 'start' },
    { music: 'arquivo' },
    { cam: null },
  ],

  folio: [
    { say: 'folio', text: 'Huu-huu. Fólio, arquivista. Escondi este balcão entre duas estantes que ele ainda não reencadernou. Compre depressa.', expr: 'neutral' },
    { if: 'bestiario>=40 && !catalogo_ok', then: [{ say: 'folio', text: 'Quarenta espécies catalogadas! O mundo continua cheio de bichos estranhos. Que alívio. Tome.', expr: 'happy' }, { set: 'catalogo_ok' }, { quest: 'catalogo', op: 'done' }] },
    { if: '!catalogo_pedido', then: [{ set: 'catalogo_pedido' }, { say: 'folio', text: 'E se puder, registre *quarenta espécies* no seu Bestiário. Quero ter certeza de que nenhuma foi apagada.', expr: 'neutral' }, { quest: 'catalogo', op: 'start' }] },
    { if: '!folio_dica', then: [{ set: 'folio_dica' }, { say: 'folio', text: 'A Chave do Arquivo fica na *Sala de Costura*, depois das três Estantes Vivas. Com ela, a cela da cartógrafa abre.', expr: 'neutral' }] },
    { shop: 'folio' },
  ],

  cela_trancada: [{ say: 'rosinha', text: 'Uma porta de lombada trancada. Tem um buraco de chave no formato de um livro pequeno…', expr: 'neutral' }],
  trono_fechado: [{ say: 'rosinha', text: 'Primeiro a Mestra Odila. Depois, o Encadernador.', expr: 'worried' }],

  estantes1_dica: [
    { set: 'estantes1_dica' },
    { say: 'rosinha', text: 'Bloco de livros e placa de pressão: *Ferrolho*. E uma inscrição escondida no chão: *Fennec*. Troca no menu!', expr: 'neutral' },
  ],
  estantes_portao: [{ say: 'ferrolho', text: 'As estantes deslizaram! Peso no lugar certo, sempre funciona.', expr: 'happy' }],
  estantes_runa: [{ say: 'fennec', text: 'A inscrição diz: "Atrás da última estante, a porta para o mar de rasuras." Ela se abriu!', expr: 'happy' }],

  tesourao: [
    { music: null },
    { sfx: 'corte' }, { shake: 0.2 },
    { spawn: 'tesourao', rig: 'tesourao', at: [-5, 1.4], clip: 'idle', face: -1 },
    { say: 'tesourao', text: '*Shhk. Shhk.* Margens largas demais. Desenhos tortos demais. Vou aparar vocês… *direitinho*.', expr: 'angry' },
    { say: 'rosinha', text: 'Ele *alinha a margem* e depois vem o *Refile de 7*. Defesa perfeita na hora do corte!', expr: 'worried' },
    { remove: 'tesourao' },
    { battle: ['tesourao'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'tesourao_vencido' },
    { say: 'rosinha', text: 'Ficou cego de tanto alinhar. A chave está atrás das cercas de gelo: *Prisma* nos pedestais!', expr: 'happy' },
    { music: 'estantes' },
  ],

  chave_achada: [
    { say: 'rosinha', text: 'A *Chave do Arquivo*! A porta da esquerda volta direto ao Saguão. A cela fica no fundo de lá.', expr: 'happy' },
  ],

  carimbo_mor: [
    { music: null },
    { sfx: 'carimbo' }, { shake: 0.35 },
    { spawn: 'carimbo_mor', rig: 'carimbo_mor', at: [-1, 1.4], clip: 'idle', face: -1 },
    { say: 'carimbo_mor', text: 'APAGADO. APAGADO. Cartógrafa? APAGADA. Mapa? APAGADO. Você? Vamos ver.', expr: 'angry' },
    { say: 'odila', text: 'Tomo! Ele tem *Defesa 3*! Uma *defesa perfeita* vira esse carimbo de cabo pra baixo!', expr: 'neutral' },
    { remove: 'carimbo_mor' },
    { battle: ['carimbo_mor'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'carimbo_mor_vencido' },
    { music: 'estantes' },
    { say: 'rosinha', text: 'Agora a Mestra Odila!', expr: 'happy' },
  ],

  odila: [{
    if: 'odila_livre',
    then: [
      { say: 'odila', text: 'Eu fico aqui guardando a saída, Tomo. Vá. O Encadernador está no trono, à direita. E lembre: na última página, a plateia é sua.', expr: 'neutral' },
    ],
    else: [{
      if: 'carimbo_mor_vencido',
      then: [
        { anim: 'tomo', clip: 'pena_strike', once: true },
        { sfx: 'corte' },
        { prop: 'odila', part: 'presa', show: false },
        { set: 'odila_livre' },
        { music: 'fim_prologo' },
        { say: 'odila', text: 'Tomo… você veio. E trouxe a vila inteira dentro de um livro.', expr: 'happy' },
        { say: 'rosinha', text: 'Mestra Odila! A gente juntou sete Selos, sete parceiros, um mapa de cada lugar…', expr: 'happy' },
        { say: 'odila', text: 'Eu sei. Eu ouvia as páginas voltando, uma por uma, aqui de dentro. Cada uma fazia um barulhinho de papel feliz.', expr: 'happy' },
        { say: 'odila', text: 'O Encadernador acha que o mundo é bagunçado demais. Quer um livro liso, reto, sem rabisco. Mas mapa sem rabisco não leva ninguém a lugar nenhum.', expr: 'neutral' },
        { say: 'odila', text: 'Pegue isto: a dobra que eu guardei a vida inteira. Quando a plateia encher a margem, *dobre o Atlas com todos os seus amigos*.', expr: 'neutral' },
        { set: 'atlas_final' },
        { sfx: 'margem_cheia' },
        { card: 'Técnica de Atlas: Atlas das Dobras', sub: 'Sete carimbos, um por parceiro: cada um entra na página e acerta o inimigo. Com os sete, uma dobra final em todos.' },
        { give: 'cha_odila', n: 2 },
        { quest: 'odila', op: 'done' },
        { quest: 'edicao_final', op: 'start' },
        { music: 'estantes' },
      ],
      else: [{ say: 'odila', text: 'Tomo, cuidado! O Carimbo-Mor guarda esta cela!', expr: 'neutral' }],
    }],
  }],

  chefe_final: [
    { music: null },
    { cam: [0, 0], time: 1.4 },
    { sfx: 'grampeia' }, { sfx: 'grampeia' },
    { spawn: 'encadernador', rig: 'encadernador', at: [0, -1.4], clip: 'idle', face: -1 },
    { say: 'encadernador', text: '^Tchic. Tchic. Ah. O aprendiz. O que trouxe as páginas de volta. Obrigado. Elas estavam fora de ordem.^', expr: 'neutral' },
    { say: 'encadernador', text: '^O mundo é uma edição ruim. Rasuras, margens tortas, mapas que mudam. Eu só quero um livro limpo. Uma página em branco, para sempre.^', expr: 'neutral' },
    { say: 'rosinha', text: 'Página em branco não é mundo! É só… nada!', expr: 'worried' },
    { say: 'encadernador', text: '^Nada não tem erro.^', expr: 'angry' },
    { say: 'rosinha', text: 'Três fases: a *Capa* de couro (defesas perfeitas rasgam), a *Costura* (ele costura uma ação por rodada) e a *Página em Branco*. Aí é a plateia que nos salva!', expr: 'worried' },
    { remove: 'encadernador' },
    { battle: ['encadernador'], boss: true, music: 'chefe_final', noFlee: true },
    { set: 'encadernador_vencido' },
    { spawn: 'encadernador_fim', rig: 'encadernador', at: [0, -1.4], clip: 'idle', face: -1 },
    { expr: 'encadernador_fim', e: 'hurt' },
    { music: 'fim_prologo' },
    { say: 'encadernador_fim', text: '^…as linhas… estão tortas. E mesmo assim… seguram.^', expr: 'hurt' },
    { say: 'odila', text: 'Seguram porque cada um puxou um pouquinho. É assim que se costura um mundo, meu velho amigo.', expr: 'neutral' },
    { say: 'encadernador_fim', text: '^Talvez… eu precise de uma margem. Uma bem larga. Para aprender a rabiscar.^', expr: 'neutral' },
    { remove: 'encadernador_fim' },
    { give: 'pagina_arquivo', quiet: true },
    { quest: 'edicao_final', op: 'done' },
    { selo: 8 },
    { set: 'cap8_fim' },
    { fade: 'out', time: 0.8 },
    { goto: 'praca', spawn: [0, 1.2], face: 1 },
    { fade: 'in', time: 0.8 },
    { cam: [0, -0.5], time: 1.2 },
    { anim: 'tomo', clip: 'throw', once: true },
    { sfx: 'pagina' },
    { prop: 'monumento', part: 'page_arquivo', show: true },
    { vfx: 'dourados', at: [0, 3.2, -2.4], scale: 2.2 },
    { sfx: 'restaura' }, { sfx: 'plateia' },
    { spawn: 'f_odila', rig: 'odila', at: [-2.4, 1.6], clip: 'idle', face: 1 },
    { say: 'f_odila', text: 'Pronto. O Atlas das Dobras, inteiro. E bem rabiscado, do jeito que eu gosto.', expr: 'happy' },
    { say: 'rosinha', text: 'Tomo… você é cartógrafo agora. De verdade. Para onde a gente vai?', expr: 'happy' },
    { say: 'f_odila', text: 'Ah, e tem uma torre de cinquenta páginas no fim do píer que ninguém nunca mapeou. Só comentando.', expr: 'happy' },
    { remove: 'f_odila' },
    { chapterEnd: 8 },
    { cam: null },
  ],

  barco_cais: [{
    if: 'jogo_completo',
    then: [
      { say: 'rosinha', text: 'O barquinho agora conhece três caminhos. E tem uma torre de páginas que a Mestra Odila não para de comentar…', expr: 'happy' },
      {
        choice: ['“Torre das 50 Páginas.”', '“Arquipélago de Tinta.”', '“Deserto dos Relógios.”', '“Agora não.”'],
        branches: [
          [{ sfx: 'dobra' }, { fade: 'out', time: 0.6 }, { goto: 'torre_paginas', spawn: [-10.6, 2], face: 1 }, { fade: 'in', time: 0.6 }],
          [{ sfx: 'dobra' }, { fade: 'out', time: 0.6 }, { goto: 'porto', spawn: [-10.6, 2], face: 1 }, { fade: 'in', time: 0.6 }],
          [{ sfx: 'dobra' }, { fade: 'out', time: 0.6 }, { goto: 'dunas', spawn: [-8.5, 1.6], face: 1 }, { fade: 'in', time: 0.6 }],
          [],
        ],
      },
    ],
    else: CAP5.barco_cais,
  }],

  odila_torre: [
    { if: 'torre_recorde>=25 && !torre_meio_ok', then: [{ say: 'odila', text: 'Página vinte e cinco! Metade do caminho. Tome, um chá pra subida.', expr: 'happy' }, { set: 'torre_meio_ok' }, { quest: 'torre_meio', op: 'done' }] },
    { if: 'torre_completa && !torre_ok', then: [{ set: 'torre_ok' }, { quest: 'torre', op: 'done' }] },
    { if: '!torre_pedido', then: [{ set: 'torre_pedido' }, { quest: 'torre_meio', op: 'start' }, { quest: 'torre', op: 'start' }] },
    {
    if: 'torre_completa',
    then: [{ say: 'odila', text: 'Cinquenta páginas! Você mapeou a torre inteira. Eu levei trinta anos pra chegar na página vinte e nove.', expr: 'happy' }],
    else: [{ say: 'odila', text: 'Essa torre é feita de todas as lutas que este mundo já viu. Suba quando quiser; a cada dez páginas eu guardo o seu marcador.', expr: 'neutral' }],
  }],

  torre_subir: [{ torre: true }],

  oficina: [{
    if: 'prologo_fim',
    then: [
      { say: 'rosinha', text: 'A oficina da Mestra Odila. A cola especial reforça parceiros, e o *Ateliê de Encadernação* transforma o que a gente junta.', expr: 'neutral' },
      { if: '!receitas_pedido', then: [{ set: 'receitas_pedido' }, { quest: 'receitas', op: 'start' }] },
      { if: 'receita_r_bolo && receita_r_cafe && receita_r_chocolate && !receitas_ok', then: [{ set: 'receitas_ok' }, { quest: 'receitas', op: 'done' }] },
      {
        choice: ['“Ateliê de Encadernação.”', '“Reforçar o parceiro atual (Retalho Raro).”', '“Sair.”'],
        branches: [[{ atelie: true }], [{ partnerUp: true }], []],
      },
    ],
    else: PROLOGO.oficina,
  }],
};
