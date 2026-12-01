/** Capítulo 2 — Deserto dos Relógios. */
import type { Step } from '../script';
import { CAP1 } from './cap1';

export const CAP2: Record<string, Step[]> = {
  deserto_fechado: [{ say: 'rosinha', text: 'O barquinho só sai quando o Bosque estiver resolvido. Uma página de cada vez, Tomo!', expr: 'neutral' }],

  fennec_encontro: [
    { music: 'deserto' },
    { card: 'Capítulo 2 — Deserto dos Relógios', sub: 'Onde o tempo parou ao meio-dia, e um grão de areia está suspenso no ar há três semanas.' },
    { say: 'rosinha', text: 'Que calor parado… olha, Tomo, a areia está *flutuando*. O tempo não anda aqui.', expr: 'worried' },
    { spawn: 'fennec', rig: 'fennec', at: [6.4, 1.6], clip: 'read', face: -1 },
    { cam: [5, 1.4], time: 0.8 },
    { say: 'fennec', text: 'Rastro de botina, rastro de bússola… e rastro de besouro. Vocês três chegaram de barco às onze e cinquenta e nove.', expr: 'neutral' },
    { say: 'ferrolho', text: 'Ela leu tudo isso na areia?', expr: 'worried' },
    { say: 'fennec', text: 'Areia Fennec, leitora de rastros. A areia guarda tudo. Até o que alguém tentou apagar.', expr: 'happy' },
    { say: 'fennec', text: 'Por exemplo: um gigante de arenito subiu a Pirâmide de Ampulhetas com uma página brilhando no peito. Desde então, sempre meio-dia.', expr: 'worried' },
    { say: 'rosinha', text: 'Outro *Selo*! Vem com a gente?', expr: 'happy' },
    { sfx: 'asas' },
    { spawn: 'amp1', rig: 'ampulheta', at: [9.2, 2.6], clip: 'idle', face: -1 },
    { say: 'fennec', text: 'Antes, um problema pontual. Ampulhetas rabugentas não gostam de visita.', expr: 'worried' },
    { remove: 'amp1' },
    { battle: ['ampulheta', 'ampulheta'] },
    { say: 'fennec', text: 'Vocês lutam bem para gente de papel-cartão. Eu leio os rastros, vocês carimbam. Combinado?', expr: 'happy' },
    { partner: 'fennec' },
    { set: 'fennec' },
    { tutorial: 'revelar' },
    { cam: null },
  ],

  dunas_sozinho: [{ say: 'rosinha', text: 'Tem alguém lendo rastros ali na frente… vamos falar com ela primeiro.', expr: 'neutral' }],

  oasis_chegada: [
    { set: 'oasis_chegou' },
    { say: 'fennec', text: 'O Oásis Parado. A água não ondula, o relógio de sol não anda. A Dona Clepsidra conserta relógios aqui desde antes do tempo parar.', expr: 'neutral' },
  ],

  clepsidra: [
    {
      if: 'colosso_vencido',
      then: [
        { say: 'clepsidra', text: 'Ouça! Tique-taque! O tempo voltou e meus ponteiros também. Obrigada, menino.', expr: 'happy' },
        { if: '!carta_ok', then: [
          { say: 'clepsidra', text: 'E agora posso entregar isto. Uma senhora de compasso deixou para "o aprendiz de óculos redondos".', expr: 'neutral' },
          { quest: 'carta', op: 'done' }, { set: 'carta_ok' },
          { say: 'narrador', text: '"Tomo: se você chegou até aqui, já sabe que o Encadernador está desmontando o Atlas. Ele não quer destruir o mundo; quer *corrigi-lo*. Isso é pior. Siga os Selos. — O."' },
          { say: 'rosinha', text: 'Corrigir o mundo… apagando tudo que é torto. Tomo, a gente precisa achar sua mestra.', expr: 'worried' },
        ] },
      ],
      else: [
        { say: 'clepsidra', text: 'Visitantes! Com o tempo parado, faz três semanas que é meio-dia. Eu nem sei mais se já almocei.', expr: 'happy' },
        { say: 'clepsidra', text: 'O *Colosso de Areia* vigia o oásis do topo da Pirâmide. Alguém cravou uma página no peito dele e ele parou o próprio tempo para não acordar.', expr: 'neutral' },
        { say: 'clepsidra', text: 'Guardo uma *carta* para um aprendiz de óculos redondos… Mas carta é coisa do tempo andando. Quando o relógio de sol voltar, eu entrego.', expr: 'neutral' },
        { quest: 'carta', op: 'start' },
      ],
    },
  ],

  tique: [
    {
      if: 'cap2_fim',
      then: [{ say: 'tique', text: 'Vim conhecer a vila! Aqui o tempo anda rápido demais, já fiquei com fome duas vezes.', expr: 'happy' }],
      else: [{
        if: 'cuco_vencido',
        then: [
          { say: 'tique', text: 'Silêncio! Finalmente! Consigo vigiar as dunas de novo. Sentinela Tique, ao seu dispor!', expr: 'happy' },
          { if: '!cuco_premio', then: [{ quest: 'cuco', op: 'done' }, { set: 'cuco_premio' }] },
        ],
        else: [
          { say: 'tique', text: 'Sentinela Tique, vigiando! Quer dizer… tentando. Aquele *Cuco* da torre atrás da tenda grita a hora errada sem parar.', expr: 'neutral' },
          { quest: 'cuco', op: 'start' },
        ],
      }],
    },
  ],

  dromo: [
    { say: 'dromo', text: 'Freguês! Mercadoria que atravessou três desertos e um mau humor.', expr: 'happy' },
    { shop: 'dromo' },
    { say: 'dromo', text: 'Volte antes que o tempo ande. Ou depois. Tanto faz, aqui ele não anda.', expr: 'neutral' },
  ],

  ruinas_dica: [
    { set: 'ruinas_dica' },
    { say: 'fennec', text: 'Areia movediça. Ninguém atravessa… a não ser que saiba onde os antigos puseram as lajes.', expr: 'neutral' },
    { say: 'fennec', text: 'Tem uma *marca* na areia ali. Chegue perto e me chame: eu leio.', expr: 'happy' },
  ],

  glifo_ponte: [
    { sfx: 'portao' },
    { say: 'fennec', text: '"Pisem onde o relógio pisou." Lajes antigas debaixo da areia! Pode passar.', expr: 'happy' },
  ],

  bau_retalho_cuco: [{ say: 'fennec', text: 'Um *Retalho Raro*! Na Oficina da sua mestra, isso vira força pra um de nós.', expr: 'happy' }],

  cuco_chefe: [
    { music: null },
    { sfx: 'flash' }, { shake: 0.2 },
    { spawn: 'cuco', rig: 'cuco', at: [0, -0.4], clip: 'rage', face: -1 },
    { say: 'cuco', text: '^CU-CO! CU-CO! São TREZE HORAS! Não, são MEIA-NOITE E QUATRO! CU-CO!^', expr: 'angry' },
    { say: 'ferrolho', text: 'Ele está completamente desregulado!', expr: 'worried' },
    { remove: 'cuco' },
    { battle: ['cuco'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'cuco_vencido' },
    { say: 'rosinha', text: 'Silêncio… só um "cuquinho" baixinho. Acho que ele só precisava de alguém que acertasse a hora dele.', expr: 'happy' },
    { music: 'deserto' },
  ],

  piramide_entrada: [
    { set: 'piramide_entrou' },
    { say: 'fennec', text: 'A Pirâmide de Ampulhetas. Cada andar é uma ampulheta gigante virada. Cuidado com a areia que cai.', expr: 'worried' },
  ],

  guilhotina2: [
    { music: null },
    { sfx: 'corte' },
    { spawn: 'guilhotina', rig: 'guilhotina', at: [5, 1.4], clip: 'idle', face: -1 },
    { say: 'guilhotina', text: 'Vocês de novo. Atravessaram minha margem no Bosque e agora sujam de areia a minha régua.', expr: 'angry' },
    { say: 'guilhotina', text: 'Desta vez trouxe a *medida dupla*. O Encadernador quer este Selo bem quietinho no peito do Colosso.', expr: 'neutral' },
    { say: 'fennec', text: 'Ele mede antes de cortar. Leio o rastro da régua: *defesa perfeita* no corte!', expr: 'worried' },
    { remove: 'guilhotina' },
    { battle: ['guilhotina2'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'guilhotina2_vencido' },
    { say: 'guilhotina', text: 'Medida… errada… isso não acaba aqui. Ainda falta *um corte*, cartógrafo.', expr: 'hurt' } as Step,
    { say: 'rosinha', text: 'Ele fugiu de novo. O topo está logo acima!', expr: 'worried' },
    { music: 'piramide' },
  ],

  chefe_deserto: [
    { music: null },
    { cam: [0, 0], time: 1.2 },
    { sfx: 'baque' }, { shake: 0.35 },
    { spawn: 'colosso', rig: 'colosso', at: [0, -1.6], clip: 'idle', face: -1 },
    { say: 'colosso', text: '^…MEIO-DIA. SEMPRE MEIO-DIA. NINGUÉM ACORDA. NINGUÉM SOBE.^', expr: 'angry' },
    { say: 'fennec', text: 'Os três relógios do topo! O tempo dele está preso neles. Se a gente acertar os três, ele acorda — e a pedra amolece.', expr: 'worried' },
    { say: 'rosinha', text: 'Na *Tática*, Tomo: *Acertar Relógio*. Três vezes!', expr: 'happy' },
    { remove: 'colosso' },
    { battle: ['colosso'], boss: true, music: 'chefe_deserto', noFlee: true },
    { set: 'colosso_vencido' },
    { spawn: 'colosso_livre', rig: 'colosso', at: [0, -1.6], clip: 'idle', face: -1 },
    { sfx: 'grampeia' },
    { vfx: 'brilho', at: [0, 2.2, -1], scale: 2 },
    { music: 'fim_prologo' },
    { say: 'colosso_livre', text: '…Tique. Taque. Eu ouço o vento de novo. Quanto tempo eu dormi de olho aberto?', expr: 'neutral' },
    { say: 'fennec', text: 'Três semanas, um almoço e meia-dúzia de rastros apagados.', expr: 'happy' },
    { say: 'colosso_livre', text: 'Levem esta página. Ela pesa mais do que a pirâmide inteira.', expr: 'neutral' },
    { give: 'pagina_deserto', quiet: true },
    { selo: 2, atlas: 'atlas_ampulheta' },
    { set: 'cap2_fim' },
    { fade: 'out', time: 0.6 },
    { goto: 'praca', spawn: [0, 1.2], face: 1 },
    { fade: 'in', time: 0.6 },
    { cam: [0, -0.5], time: 1 },
    { say: 'rosinha', text: 'Mais uma página pro Atlas, Tomo.', expr: 'happy' },
    { anim: 'tomo', clip: 'throw', once: true },
    { sfx: 'pagina' },
    { prop: 'monumento', part: 'page_deserto', show: true },
    { vfx: 'dourados', at: [-0.6, 2.6, -2.4], scale: 1.4 },
    { sfx: 'restaura' },
    { say: 'fennec', text: 'Então é isso que vocês fazem: costuram o mundo de volta, página por página. Gostei.', expr: 'happy' },
    { say: 'rosinha', text: 'Dois Selos de oito. E a sua mestra deixou uma pista: o Encadernador quer *corrigir* o mundo.', expr: 'worried' },
    { say: 'rosinha', text: 'O próximo pedaço que está sumindo é a *Cidade Suspensa*. As pipas que seguram ela estão sendo cortadas.', expr: 'neutral' },
    { chapterEnd: 2 },
    { cam: null },
  ],

  // ---- extensões de falas da Vila e do Bosque
  gaspar: [{
    if: 'item:engrenagem>=1 && !relogio_ok',
    then: [
      { say: 'gaspar', text: 'A engrenagem! Tique… taque! Meu relógio andou! Pela primeira vez desde que o deserto parou.', expr: 'happy' },
      { take: 'engrenagem' }, { set: 'relogio_ok' }, { quest: 'relogio', op: 'done' },
    ],
    else: [{
      if: 'cap1_fim && !relogio_pedido',
      then: [
        { say: 'gaspar', text: 'Meu barquinho está pronto pra levar vocês ao Deserto. Só… meu relógio de bolso parou no mesmo dia que o tempo lá. Falta uma *Engrenagem de Cobre*.', expr: 'neutral' },
        { quest: 'relogio', op: 'start' }, { set: 'relogio_pedido' },
        ...CAP1.gaspar,
      ],
      else: CAP1.gaspar,
    }],
  }],

  faisca: [{
    if: 'item:vaga_luz>=1 && !sementes_ok && cap1_fim',
    then: [
      { say: 'faisca', text: 'Um pote de vaga-luz! Em troca, uma semente de palmeira do meu pomar de papel… e este emblema antigo.', expr: 'happy' },
      { take: 'vaga_luz' }, { set: 'sementes_ok' }, { quest: 'sementes', op: 'done' },
    ],
    else: [{ if: 'cap1_fim && !sementes_pedido', then: [{ say: 'faisca', text: 'Dizem que um camelo vende *potes de vaga-luz* no deserto. Me traz um? Troco por algo bonito.', expr: 'happy' }, { quest: 'sementes', op: 'start' }, { set: 'sementes_pedido' }], else: CAP1.faisca }],
  }],

  monumento: [{ if: 'cap2_fim', then: [{ say: 'rosinha', text: 'Vila, Bosque e Deserto. Três páginas, dois Selos. A *Cidade Suspensa* é a próxima.', expr: 'happy' }], else: CAP1.monumento }],
};
