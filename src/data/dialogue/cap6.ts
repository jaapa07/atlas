/** Capítulo 6 — Ferrovia de Cristal: um passageiro sumiu do trem noturno. */
import type { Step } from '../script';
import { CAP5 } from './cap5';

/** Counts the clues gathered and comments on them. */
const pista = (flagName: string, text: string): Step[] => [
  { set: flagName },
  { sfx: 'acerto_puzzle' },
  { say: 'rosinha', text, expr: 'happy' },
  {
    if: 'pista_bilhete && pista_mala && pista_luva && pista_mapa',
    then: [{ say: 'rosinha', text: 'Quatro pistas! Agora eu sei quem era o passageiro… e a Locomotiva vai ter *um vagão só*.', expr: 'worried' }],
    else: [{ say: 'rosinha', text: 'Mais uma pista no caderno. Cada pista tira um pedaço do trem dela!', expr: 'neutral' }],
  },
];

export const CAP6: Record<string, Step[]> = {
  monumento: [{
    if: 'cap5_fim',
    then: [{ say: 'rosinha', text: 'Cinco páginas! A *Ferrovia de Cristal* abriu um beco atrás da Rua das Oficinas. Dá pra ouvir o apito daqui.', expr: 'happy' }, ...CAP5.monumento],
    else: CAP5.monumento,
  }],

  estacao_fechada: [{ say: 'rosinha', text: 'Um beco… e lá atrás, trilhos enferrujados cobertos de papel. Ainda não tem trem nenhum passando.', expr: 'neutral' }],

  estacao_chegada: [
    { set: 'estacao_chegou' },
    { music: 'ferrovia' },
    { card: 'Capítulo 6 — Ferrovia de Cristal', sub: 'Uma estação de papel metalizado onde os trens nunca se atrasam. Até que, numa noite, um passageiro sumiu do vagão-dormitório.' },
    { say: 'apito', text: '*Priiiii!* Bem-vindos à Estação de Cristal. Seu Apito, chefe de estação há trinta e oito anos. Nunca um atraso. Nunca!', expr: 'neutral' },
    { say: 'apito', text: 'Até anteontem. O trem noturno chegou com uma cabine vazia e a locomotiva… ela não quer mais parar. Fica apitando sozinha na Plataforma 6.', expr: 'neutral' },
    { say: 'rosinha', text: 'Um passageiro sumido? Tomo, isso é trabalho de cartógrafo-detetive!', expr: 'happy' },
    { say: 'apito', text: 'Procurem *pistas*. Quanto mais souberem, menos vagões aquela locomotiva vai conseguir puxar contra vocês.', expr: 'neutral' },
    { quest: 'pistas', op: 'start' },
  ],

  apito: [{
    if: 'locomotiva_vencida',
    then: [{ say: 'apito', text: '*Priiii!* Trem das sete e quinze, saindo às sete e quinze! Que alegria. Obrigado, cartógrafo.', expr: 'happy' }],
    else: [{
      if: 'pista_bilhete && pista_mala && pista_luva && pista_mapa && !pistas_ok',
      then: [
        { say: 'apito', text: 'Quatro pistas! Bilhete, mala, luva e mapa… Isso é coisa de detetive de verdade. Leve este *Bilhete Dourado*: viaja de graça em qualquer trem.', expr: 'happy' },
        { set: 'pistas_ok' }, { quest: 'pistas', op: 'done' },
      ],
      else: [{ say: 'apito', text: 'Pistas, menino, pistas! A cabine ficava no Vagão-Dormitório. E o Fiscal passou a noite no Pátio de Manobras.', expr: 'neutral' }],
    }],
  }],

  bitoca: [
    { say: 'bitoca', text: 'Quiosque da Bitoca! Café, apito, emblema… e fofoca: dizem que a passageira sumida usava *luvas de cartógrafa*.', expr: 'happy' },
    { shop: 'bitoca' },
  ],

  plataforma_chegada: [
    { set: 'plataforma_chegou' },
    { sfx: 'assobio' }, { shake: 0.15 },
    { say: 'prata', text: 'Cuidado, a porta do trem está lacrada. Alguém pregou papelão por dentro. E a locomotiva não para de apitar.', expr: 'neutral' },
    { say: 'prata', text: 'Dona Prata, condutora do noturno. A passageira da cabine 6 subiu em Compasso. Nunca desceu.', expr: 'neutral' },
    { say: 'rosinha', text: 'Em Compasso? Na nossa vila?!', expr: 'worried' },
    { quest: 'passageira', op: 'start' },
  ],

  prata: [{
    if: 'locomotiva_vencida',
    then: [{ if: 'cofre_vencido && !malas_ok', then: [{ say: 'prata', text: 'As malas voltaram! Todas! Até a da senhora do guarda-chuva verde. Tome, é seu.', expr: 'happy' }, { set: 'malas_ok' }, { quest: 'malas', op: 'done' }] }, { say: 'prata', text: 'O noturno vai voltar a rodar. Sem a passageira da cabine 6, mas… pelo menos agora sabemos para onde ela foi.', expr: 'neutral' }],
    else: [{
      if: 'cofre_vencido && !malas_ok',
      then: [{ say: 'prata', text: 'As malas voltaram! Todas! Até a da senhora do guarda-chuva verde. Tome, é seu.', expr: 'happy' }, { set: 'malas_ok' }, { quest: 'malas', op: 'done' }],
      else: [
        { say: 'prata', text: 'Ouvi barulho de cavar no túnel, atrás do muro do fundo. Alguém está lá embaixo há dias.', expr: 'neutral' },
        { if: '!malas_pedido', then: [{ say: 'prata', text: 'E tem mais: o cofre do vagão de bagagens *engoliu as malas* dos passageiros. Se passar por lá…', expr: 'neutral' }, { quest: 'malas', op: 'start' }, { set: 'malas_pedido' }] },
      ],
    }],
  }],

  trem_trancado: [{ say: 'rosinha', text: 'A porta do trem está lacrada com papelão grosso. Precisava de alguém que cavasse…', expr: 'neutral' }],
  cofre_porta: [{ say: 'rosinha', text: 'O cofre está bem na frente da passagem. Primeiro ele, depois a locomotiva.', expr: 'worried' }],

  pista_bilhete: pista('pista_bilhete', 'Pista! Meio *bilhete rasgado* da cabine 6… e no verso, uma *rosa-dos-ventos* desenhada a lápis. Igual às da Mestra Odila.'),
  pista_mala: pista('pista_mala', 'Pista! Uma *mala* com etiqueta: "COMPASSO → ARQUIVO". Arquivo? Arquivo do quê?'),
  pista_luva: pista('pista_luva', 'Pista! Uma *luva de cartógrafa*, manchada de tinta azul. A Bitoca tinha razão.'),
  pista_mapa: pista('pista_mapa', 'Pista! Um *mapa num guardanapo*: a ferrovia inteira… e um trilho novo que vai para um lugar sem nome. Só um ponto preto.'),

  turfa_encontro: [
    { music: null },
    { cam: [-4, 0], time: 0.8 },
    { sfx: 'baque' }, { shake: 0.2 },
    { spawn: 'turfa', rig: 'turfa', at: [-3, 1.6], clip: 'idle', face: -1 },
    { vfx: 'poeira', at: [-3, 0.4, 1.6], scale: 2 },
    { say: 'turfa', text: 'Ô! Gente! Gente de verdade! Eu cavei três dias pra fugir de uma lanterna malvada e cheguei… no mesmo lugar.', expr: 'worried' },
    { say: 'turfa', text: '*Turfa Toupeira*, mineira de cristal. Eu cavo os túneis da ferrovia. Ou cavava, antes de a locomotiva enlouquecer e lacrar tudo com papelão.', expr: 'neutral' },
    { spawn: 'lanterna_a', rig: 'lanterna_sinal', at: [1, 1.2], clip: 'idle', face: -1 },
    { say: 'turfa', text: 'Ela de novo! A Lanterna de Sinal! Não deixa ninguém passar!', expr: 'worried' },
    { remove: 'lanterna_a' },
    { battle: ['lanterna_sinal', 'carvao'], noFlee: true },
    { say: 'turfa', text: 'Ufa. Vocês querem entrar no trem? Papelão é comigo. Me põe de frente pra parede e eu cavo!', expr: 'happy' },
    { partner: 'turfa' },
    { set: 'turfa' },
    { tutorial: 'perfurar' },
    { music: 'vagao' },
    { cam: null },
  ],

  fiscal: [
    { music: null },
    { sfx: 'assobio' },
    { spawn: 'fiscal', rig: 'fiscal', at: [3, 1.4], clip: 'idle', face: -1 },
    { say: 'fiscal', text: 'BILHETES, POR FAVOR. Sem bilhete? MULTA. Com bilhete? Bilhete vencido. MULTA.', expr: 'angry' },
    { say: 'turfa', text: 'O Fiscal! Ele *confere o bilhete* e na rodada seguinte vem a *multa*: seis de dano!', expr: 'worried' },
    { remove: 'fiscal' },
    { battle: ['fiscal'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'fiscal_vencido' },
    { spawn: 'fiscal_fim', rig: 'fiscal', at: [3, 1.4], clip: 'idle', face: -1 },
    { expr: 'fiscal_fim', e: 'hurt' },
    { say: 'fiscal_fim', text: 'Multa… cancelada. Eu só cumpria ordens. A passageira da cabine 6 tinha bilhete, sabe? Válido. Mas um homem de capa de couro disse que era *inválido*.', expr: 'neutral' },
    { say: 'fiscal_fim', text: 'Ela deixou cair uma *luva* ali, perto do relógio, quando levaram ela.', expr: 'neutral' },
    { remove: 'fiscal_fim' },
    { music: 'ferrovia' },
  ],

  bau_retalho_patio: [{ say: 'turfa', text: 'Um *Retalho Raro*! A Oficina faz um capacete novo pra mim com isso?', expr: 'happy' }],

  cofre: [
    { music: null },
    { sfx: 'ferrolho_trava' }, { shake: 0.25 },
    { spawn: 'cofre', rig: 'cofre', at: [2, 1.4], clip: 'idle', face: -1 },
    { say: 'cofre', text: '*Clanc.* Tudo que entra, fica. Malas, bilhetes, passageiros. *Clanc, clanc.*', expr: 'angry' },
    { say: 'turfa', text: 'A porta dele é grossa! Cada *defesa perfeita* acerta um número da combinação… ou eu passo por baixo com o *Túnel*.', expr: 'worried' },
    { remove: 'cofre' },
    { battle: ['cofre'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'cofre_vencido' },
    { say: 'rosinha', text: 'Ele cuspiu tudo que guardava! Malas, guarda-chuvas… e nada da passageira. Ela deve estar na locomotiva.', expr: 'worried' },
    { say: 'turfa', text: 'A porta da frente está lacrada com papelão. Comigo, chefe!', expr: 'happy' },
    { music: 'vagao' },
  ],

  chefe_ferrovia: [
    { music: null },
    { cam: [0, 0], time: 1.2 },
    { sfx: 'assobio' }, { shake: 0.35 },
    { spawn: 'locomotiva', rig: 'locomotiva', at: [0, -1.4], clip: 'idle', face: -1 },
    { say: 'locomotiva', text: '^PRIIIII! Próxima estação: NENHUMA! Expresso direto para o ARQUIVO! Sem paradas, sem atrasos, sem passageiros!^', expr: 'angry' },
    { say: 'turfa', text: 'Foi ela que levou a passageira!', expr: 'worried' },
    {
      if: 'pista_bilhete && pista_mala && pista_luva && pista_mapa',
      then: [{ say: 'rosinha', text: 'Com *quatro pistas* a gente sabe todo o trajeto dela: *um vagão só*! Depois do apito longo, defesa perfeita!', expr: 'happy' }],
      else: [{
        if: 'pista_bilhete && pista_mala || pista_bilhete && pista_luva || pista_bilhete && pista_mapa || pista_mala && pista_luva || pista_mala && pista_mapa || pista_luva && pista_mapa',
        then: [{ say: 'rosinha', text: 'Com as pistas que temos, ela só engata *dois vagões*. Depois do apito longo, defesa perfeita!', expr: 'neutral' }],
        else: [{ say: 'rosinha', text: 'Sem pistas suficientes ela engata *três vagões*! Vai ser uma viagem longa… Depois do apito longo, defesa perfeita!', expr: 'worried' }],
      }],
    },
    { remove: 'locomotiva' },
    { battle: ['locomotiva'], boss: true, music: 'chefe_ferrovia', noFlee: true },
    { set: 'locomotiva_vencida' },
    { spawn: 'locomotiva_livre', rig: 'locomotiva', at: [0, -1.4], clip: 'idle', face: -1 },
    { sfx: 'grampeia' },
    { vfx: 'brilho', at: [-1.2, 2.2, -1], scale: 2 },
    { music: 'fim_prologo' },
    { say: 'locomotiva_livre', text: '^…pri? Ai, meus pistões. Desculpem. Um homem de capa de couro aparafusou isso no meu peito e eu só pensava em correr.^', expr: 'neutral' },
    { say: 'locomotiva_livre', text: '^A passageira da cabine 6… ele levou ela para o *Arquivo do Mundo*. Ela deixou um bilhete na minha caldeira, pra quem viesse procurar.^', expr: 'neutral' },
    { give: 'carta_odila2' },
    { say: 'rosinha', text: '"Tomo: o Encadernador me levou para o Arquivo do Mundo. Não venha sozinho. — O." … Tomo. É a *Mestra Odila*.', expr: 'worried' },
    { say: 'turfa', text: 'Então a gente não vai sozinho. A gente vai cavando!', expr: 'happy' },
    { give: 'pagina_ferrovia', quiet: true },
    { selo: 6, atlas: 'atlas_expresso' },
    { set: 'cap6_fim' },
    { quest: 'passageira', op: 'done' },
    { fade: 'out', time: 0.6 },
    { goto: 'praca', spawn: [0, 1.2], face: 1 },
    { fade: 'in', time: 0.6 },
    { cam: [0, -0.5], time: 1 },
    { anim: 'tomo', clip: 'throw', once: true },
    { sfx: 'pagina' },
    { prop: 'monumento', part: 'page_ferrovia', show: true },
    { vfx: 'dourados', at: [-1.2, 2.6, -2.4], scale: 1.4 },
    { sfx: 'restaura' },
    { say: 'rosinha', text: 'Seis Selos. Faltam a *Montanha dos Espelhos*… e o próprio Arquivo. A Mestra Odila está esperando, Tomo.', expr: 'neutral' },
    { chapterEnd: 6 },
    { cam: null },
  ],
};
