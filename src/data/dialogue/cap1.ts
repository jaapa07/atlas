/** Capítulo 1 — Bosque das Lanternas. Também estende falas da Vila para depois do prólogo. */
import type { Step } from '../script';
import { PROLOGO } from './prologo';

const after = (cond: string, then: Step[], before: Step[]): Step[] => [{ if: cond, then, else: before }];

export const CAP1: Record<string, Step[]> = {
  bosque_fechado: [{ say: 'rosinha', text: 'O Bosque fica pra lá… mas antes a gente precisa resolver o que está acontecendo no *porão da biblioteca*.', expr: 'worried' }],

  ferrolho_resgate: [
    { music: 'bosque' },
    { card: 'Capítulo 1 — Bosque das Lanternas', sub: 'Onde as lanternas se apagaram numa noite só, e os vaga-lumes de papel fugiram de casa.' },
    { cam: [4.6, 1.3], time: 0.8 },
    { say: 'narrador', text: '~Ai… ui… alguém… ALGUÉM tira esse tronco de cima do meu casco envernizado!~' },
    { spawn: 'ferrolho', rig: 'ferrolho', at: [4.8, 2.2], clip: 'sleep', face: -1 },
    { say: 'rosinha', text: 'Tomo! Tem um besouro preso debaixo do tronco!', expr: 'worried' },
    { move: 'tomo', to: [2.0, 1.6], speed: 4 },
    { face: 'tomo', dir: 1 },
    { anim: 'tomo', clip: 'stamp_windup', once: true },
    { anim: 'tomo', clip: 'stamp_hit', once: true },
    { sfx: 'carimbo' }, { shake: 0.25 },
    { prop: 'tronco_ferrolho', part: 'main', show: false },
    { set: 'tronco_rolou' },
    { vfx: 'poeira', at: [4.6, 0.6, 1.3], scale: 2 },
    { sfx: 'baque' },
    { anim: 'ferrolho', clip: 'surprise', once: true },
    { anim: 'ferrolho', clip: 'idle' },
    { face: 'ferrolho', dir: 'tomo' },
    { say: 'ferrolho', text: 'Ufa! Obrigado, rapaz. Fazia três dias que eu contava os anéis desse tronco. Quarenta e dois. Um mais sem graça que o outro.', expr: 'happy' },
    { say: 'ferrolho', text: 'Besouro Ferrolho, acendedor de lanternas aposentado. Bom, aposentado à força: as lanternas *apagaram todas*.', expr: 'neutral' },
    { say: 'rosinha', text: 'Apagaram? Como?', expr: 'worried' },
    { say: 'ferrolho', text: 'O velho *Guardião de Casca* — o toco que cuida do Bosque — ficou esquisito. Alguém *grampeou* uma página brilhante no peito dele. Agora ele bate em tudo que acende.', expr: 'worried' },
    { say: 'rosinha', text: 'Uma página brilhante… é um *Selo do Atlas*! Tomo, é o que a gente procura!', expr: 'happy' },
    { say: 'ferrolho', text: 'Selo, página, chame como quiser. Eu conheço cada trinco e cada ferrolho deste Bosque. Se vocês vão até a Raiz Oca, eu vou junto.', expr: 'happy' },
    { partner: 'ferrolho' },
    { set: 'ferrolho' },
    { tutorial: 'parceiro' },
    { cam: null },
  ],

  trilha_tronco: [{ say: 'rosinha', text: 'O tronco está bloqueando o caminho… e tem alguém pedindo socorro debaixo dele!', expr: 'worried' }],

  aldeia_chegada: [
    { set: 'aldeia_chegou' },
    { say: 'ferrolho', text: 'A Aldeia dos Vaga-lumes. As casas são lanternas grandes, sabia? Moram aqui desde antes de mim.', expr: 'neutral' },
    { say: 'ferrolho', text: 'A Dona Faísca é a mais velha. Se alguém sabe do Guardião, é ela.' },
  ],

  faisca: [
    {
      if: 'guardiao_vencido',
      then: [{ say: 'faisca', text: 'As lanternas voltaram, meu bem. E as crianças voltaram a brilhar à noite. Isso é tudo que uma velha vaga-lume pode querer.', expr: 'happy' }],
      else: [
        { say: 'faisca', text: 'Ah, um cartógrafo de papel-cartão. E com o Ferrolho! Que bom. Achei que ele tinha virado tapete de tronco.', expr: 'happy' },
        { say: 'ferrolho', text: 'Quase, Dona Faísca. Quase.', expr: 'worried' },
        { say: 'faisca', text: 'O *Guardião de Casca* se trancou no *Coração da Raiz*. Um homem de régua, pernas de compasso, passou por aqui e o deixou assim.', expr: 'neutral' },
        { say: 'faisca', text: 'O caminho é pela *Trilha do Musgo*, depois a *Raiz Oca*. Tome cuidado, menino. Casca grossa só se abre com paciência.' },
        { if: '!faisca_cha', then: [{ give: 'cha_mate', n: 2 }, { set: 'faisca_cha' }] },
      ],
    },
  ],

  lume: [
    {
      if: 'cap1_fim',
      then: [{ say: 'lume', text: 'Eu vim ver o livro gigante! Olha a página do Bosque: tem até a minha casa desenhada!', expr: 'happy' }],
      else: [{
        if: 'lagoa_acesa',
        then: [
          { say: 'lume', text: 'A LAGOA ACENDEU! Eu vi do alto da casa! Brilhou que nem mil caudas!', expr: 'happy' },
          { if: '!lagoa_premio', then: [{ quest: 'lagoa', op: 'done' }, { set: 'lagoa_premio' }, { say: 'lume', text: 'Toma, achei isso no fundo do baú do vovô. É um *Retalho Raro*. Dizem que deixa os besouros mais fortes!', expr: 'happy' }] },
        ],
        else: [
          { say: 'lume', text: 'Você é cartógrafo? Então você sabe que a *lagoa* lá atrás tinha três lanternas na água, né?', expr: 'neutral' },
          { say: 'lume', text: 'Eu queria tanto ver elas acesas de novo… os ferrolhos ficam na margem, mas ninguém tem força pra puxar.', expr: 'neutral' },
          { say: 'ferrolho', text: 'Ninguém *aqui*, você quer dizer. Força de ferrolho é comigo.', expr: 'happy' },
          { quest: 'lagoa', op: 'start' },
        ],
      }],
    },
  ],

  castanho: [
    { say: 'castanho', text: 'Freguês! Tudo carregado nas costas, tudo com garantia de esquilo.', expr: 'happy' },
    { shop: 'castanho' },
    { say: 'castanho', text: 'Volte sempre! Eu sempre volto. É o que esquilos fazem.', expr: 'happy' },
  ],

  musgo_dica: [
    { set: 'musgo_dica' },
    { say: 'ferrolho', text: 'Olha lá: portão de galhos. Ele abre quando alguém pisa naquela *placa*. Ou quando algo pesado senta nela.', expr: 'neutral' },
    { say: 'ferrolho', text: 'Tipo aquele *bloco de musgo*. Fica atrás dele, de frente, e me chama. Eu empurro.', expr: 'happy' },
    { tutorial: 'empurrar' },
  ],

  placa_musgo: [{ say: 'rosinha', text: '"Raiz Oca →". E embaixo, à esquerda: "Clareira ↑". A letra é de vaga-lume, toda tremida.', expr: 'neutral' }],

  musgo_portao: [
    { sfx: 'portao' }, { shake: 0.15 },
    { vfx: 'poeira', at: [9.6, 1, 1.4], scale: 2 },
    { say: 'ferrolho', text: 'Abriu! Viu? Força de ferrolho.', expr: 'happy' },
  ],

  lagoa_lanterna: [
    {
      if: 'lagoa_l1 && lagoa_l2 && lagoa_l3 && !lagoa_acesa',
      then: [
        { set: 'lagoa_acesa' },
        { sfx: 'restaura' },
        { cam: [4, -1], time: 1 },
        { say: 'rosinha', text: 'As três acesas! Que lindo… a lagoa inteira está brilhando!', expr: 'happy' },
        { sfx: 'asas' }, { shake: 0.2 },
        { spawn: 'mariposa', rig: 'mariposa_lampiao', at: [9, -1], clip: 'idle', face: -1 },
        { say: 'mariposa', text: '~LUZ!~ Luz, luz, luz… quem acendeu tanta luz? Eu quero TODA pra mim!', expr: 'neutral' },
        { say: 'ferrolho', text: 'A *Mariposa-Lampião*! Foi ela que roubou o vidro do lampião da aldeia!', expr: 'worried' },
        { remove: 'mariposa' },
        { battle: ['mariposa_lampiao'], boss: true, music: 'minichefe' },
        { set: 'mariposa_vencida' },
        { say: 'rosinha', text: 'Ela voou embora tontinha. E as lanternas continuam acesas! O Lume vai adorar.', expr: 'happy' },
        { cam: null },
      ],
      else: [{ say: 'ferrolho', text: 'Uma já foi! Faltam as outras.', expr: 'happy' }],
    },
  ],

  raiz_entrada: [
    { set: 'raiz_entrou' },
    { say: 'ferrolho', text: 'A Raiz Oca. Eu acendia as lanternas daqui de olho fechado. Agora preciso de olho aberto e coragem fechada.', expr: 'worried' },
  ],

  raiz_trinco: [
    { sfx: 'portao' },
    { vfx: 'poeira', at: [10.4, 1, 2], scale: 2 },
    { say: 'ferrolho', text: 'Passei por baixo das raízes e — *clac!* — trinco aberto. Profissionalismo.', expr: 'happy' },
  ],

  raiz_trinco_mao: [
    { set: 'raiz_trinco' },
    { sfx: 'portao' },
    { say: 'rosinha', text: 'Daqui de trás o trinco abre com a mão! *Clac!* Caminho livre pros dois lados.', expr: 'happy' },
  ],

  guilhotina: [
    { music: null },
    { sfx: 'corte' },
    { spawn: 'guilhotina', rig: 'guilhotina', at: [5, 1.4], clip: 'idle', face: -1 },
    { say: 'guilhotina', text: 'Alto lá. Este salão está fora da *margem*. E tudo que sai da margem, eu *corto*.', expr: 'angry' },
    { say: 'rosinha', text: 'Foi você que grampeou o Selo no Guardião!', expr: 'worried' },
    { say: 'guilhotina', text: 'Grampear é com as traças. Eu só *meço* e *corto*. O Encadernador quer o mundo em linhas retas, e eu sou a régua dele.', expr: 'neutral' },
    { say: 'guilhotina', text: '^Fiquem parados. Vai ser rápido. E reto.^', expr: 'angry' },
    { remove: 'guilhotina' },
    { battle: ['guilhotina'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'guilhotina_vencido' },
    { sfx: 'restaura' },
    { say: 'ferrolho', text: 'Saiu correndo nas pernas de compasso! E olha: as lanternas do salão acenderam de novo.', expr: 'happy' },
    { say: 'rosinha', text: 'Ele disse "Encadernador". De novo. Tomo, isso é maior que um porão e um bosque.', expr: 'worried' },
    { music: 'raiz' },
  ],

  chefe_bosque: [
    { music: null },
    { cam: [0, 0], time: 1.2 },
    { sfx: 'casulo' }, { shake: 0.3 },
    { spawn: 'guardiao', rig: 'guardiao', at: [0, -1.6], clip: 'idle', face: -1 },
    { say: 'ferrolho', text: 'Chefe! Sou eu, o Ferrolho! Lembra? A gente acendia as lanternas juntos, de tarde!', expr: 'worried' },
    { say: 'guardiao', text: '^…LUZ… DÓI… O SELO… DIZ… APAGUE… TUDO…^', expr: 'angry' },
    { say: 'rosinha', text: 'O Selo grampeado está controlando ele! Se a gente vencer, o grampo solta!', expr: 'worried' },
    { say: 'ferrolho', text: 'A casca dele é grossa demais. Defesa perfeita, Tomo. *Só* defesa perfeita abre aquilo.', expr: 'worried' },
    { remove: 'guardiao' },
    { battle: ['guardiao_casca'], boss: true, music: 'chefe_bosque', noFlee: true },
    { set: 'guardiao_vencido' },
    { spawn: 'guardiao_livre', rig: 'guardiao', at: [0, -1.6], clip: 'idle', face: -1 },
    { expr: 'guardiao_livre', e: 'neutral' },
    { sfx: 'grampeia' },
    { vfx: 'brilho', at: [0, 2, -1], scale: 2 },
    { music: 'fim_prologo' },
    { say: 'guardiao_livre', text: '…Ferrolho? Que barulho de grampo foi esse? Minha cabeça parece um tronco oco.', expr: 'neutral' },
    { say: 'ferrolho', text: 'CHEFE! Você voltou!', expr: 'happy' },
    { anim: 'ferrolho', clip: 'victory' },
    { say: 'guardiao_livre', text: 'Um homem de régua grampeou isto em mim. Tomem. Não quero mais saber de página brilhando no meu peito.', expr: 'neutral' },
    { give: 'pagina_bosque', quiet: true },
    { selo: 1, atlas: 'atlas_clarao' },
    { anim: 'ferrolho', clip: 'idle' },
    { say: 'guardiao_livre', text: 'Vou reacender as lanternas do Bosque. Ferrolho… vá com eles. Lanterna boa é a que anda.', expr: 'neutral' },
    { say: 'ferrolho', text: 'Pode deixar, chefe. Eu ilumino o caminho deles.', expr: 'happy' },
    { set: 'cap1_fim' },
    { fade: 'out', time: 0.6 },
    { goto: 'praca', spawn: [0, 1.2], face: 1 },
    { fade: 'in', time: 0.6 },
    { cam: [0, -0.5], time: 1 },
    { say: 'rosinha', text: 'De volta à Praça! Coloca a *Página do Bosque*, Tomo.', expr: 'happy' },
    { anim: 'tomo', clip: 'throw', once: true },
    { sfx: 'pagina' },
    { prop: 'monumento', part: 'page_bosque', show: true },
    { vfx: 'dourados', at: [1.2, 3, -2.4], scale: 1.4 },
    { sfx: 'restaura' },
    { say: 'ferrolho', text: 'Olha só, o Bosque desenhado no livro. Até a minha lanterna tem um pontinho amarelo!', expr: 'happy' },
    { say: 'rosinha', text: 'Um Selo de oito. E agora sabemos quem trabalha para o Encadernador: traças, régua… gente que quer o mundo *reto*.', expr: 'worried' },
    { say: 'rosinha', text: 'O próximo pedaço do Atlas que está sumindo é o *Deserto dos Relógios*. Dizem que lá o tempo parou.', expr: 'neutral' },
    { chapterEnd: 1 },
    { cam: null },
  ],

  mural_arena: [{ arena: true }],
  quadro: [
    { say: 'rosinha', text: 'O *Quadro de Pedidos*! Gente da vila pede ajuda aqui. Cada pedido vale uma recompensa.', expr: 'happy' },
    { board: true },
  ],

  // ---- Vila depois do prólogo
  tecla: after('prologo_fim', [
    {
      if: 'item:envelope>=3 && !envelopes_ok',
      then: [
        { say: 'tecla', text: 'MEUS ENVELOPES! Os três! Com cheiro de bosque e um pouco de traça, mas inteiros!', expr: 'happy' },
        { take: 'envelope', n: 3 }, { set: 'envelopes_ok' }, { quest: 'envelopes', op: 'done' },
      ],
      else: [
        { say: 'tecla', text: 'A Papelaria está *reaberta*! Lápis, tinta, chá e coragem a preço de custo.', expr: 'happy' },
        { if: '!tecla_presente', then: [{ say: 'tecla', text: 'E isto é por conta da casa, herói do porão.', expr: 'happy' }, { give: 'tinteiro', n: 1 }, { set: 'tecla_presente' }] },
        { if: '!envelopes_pedido', then: [{ say: 'tecla', text: 'Ah, e se achar meus *envelopes* pelo Bosque… as traças levaram três. Pus um pedido no Quadro.', expr: 'neutral' }, { quest: 'envelopes', op: 'start' }, { set: 'envelopes_pedido' }] },
        { shop: 'tecla' },
      ],
    },
  ], PROLOGO.tecla),

  brochura: after('prologo_fim', [
    {
      if: 'item:oculos_brochura>=1 && !oculos_ok',
      then: [
        { say: 'brochura', text: 'Meus óculos! Agora sim enxergo a sua cara de herói. Um pouco mais amassada do que eu lembrava.', expr: 'happy' },
        { take: 'oculos_brochura' }, { set: 'oculos_ok' }, { quest: 'oculos', op: 'done' },
      ],
      else: [
        { say: 'brochura', text: 'Que alívio ver o porão em paz. Só uma coisinha… perdi meus *óculos de leitura* quando fugi das traças. Um vaga-lume disse que viu algo brilhar na *Raiz Oca*.', expr: 'neutral' },
        { quest: 'oculos', op: 'start' },
      ],
    },
  ], PROLOGO.brochura),

  gaspar: after('prologo_fim', [
    {
      if: 'item:jornal_dourado>=1 && !chapeu_ok',
      then: [
        { say: 'gaspar', text: 'Um JORNAL DOURADO! Vou dobrar o chapéu mais elegante do cais. Os peixes vão me tirar o chapéu. Quer dizer, a barbatana.', expr: 'happy' },
        { take: 'jornal_dourado' }, { set: 'chapeu_ok' }, { quest: 'chapeu', op: 'done' },
      ],
      else: [
        { say: 'gaspar', text: 'Meu chapéu de jornal molhou com a maresia. Ouvi falar de um *Jornal Dourado* na Clareira das Samambaias… isso sim seria chapéu.', expr: 'neutral' },
        { quest: 'chapeu', op: 'start' },
      ],
    },
  ], PROLOGO.gaspar),

  oficina: after('prologo_fim', [
    {
      if: 'item:retalho_raro>=1 && ferrolho',
      then: [
        { say: 'rosinha', text: 'A oficina tem a cola especial da Mestra Odila. Com um *Retalho Raro*, dá pra reforçar o Ferrolho!', expr: 'happy' },
        { partnerUp: true },
        { say: 'ferrolho', text: 'Óculos de latão! Agora sim, um acendedor profissional. E aprendi a *Tranca Total*!', expr: 'happy' },
      ],
      else: [{ say: 'rosinha', text: 'A oficina da sua mestra. Se acharmos *Retalhos Raros*, a cola dela reforça os nossos amigos.', expr: 'neutral' }],
    },
  ], PROLOGO.oficina),

  papelaria_porta: after('prologo_fim', [{ say: 'rosinha', text: 'A Tecla está atendendo ali fora mesmo. Fala com ela pra comprar!', expr: 'happy' }], PROLOGO.papelaria_porta),

  monumento: after('cap1_fim', [{ say: 'rosinha', text: 'Duas páginas no lugar: a Vila e o Bosque. Faltam *seis selos*. O Deserto dos Relógios é o próximo.', expr: 'happy' }], PROLOGO.monumento),

  pipoca: after('cap1_fim', [{ say: 'pipoca', text: 'O Lume me ensinou a piscar! Olha! … Tá, eu não tenho cauda. Mas eu pisquei o olho.', expr: 'happy' }], PROLOGO.pipoca),
};
