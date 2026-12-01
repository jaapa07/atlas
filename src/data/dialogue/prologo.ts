/**
 * Prólogo — Vila do Compasso e Porão da Biblioteca.
 * Markup in text: *palavra* = destaque carimbado · ~frase~ = balão tremendo · ^frase^ = letras recortadas (ameaça).
 */
import type { Step } from '../script';

export const PROLOGO: Record<string, Step[]> = {
  intro: [
    { hideRosinha: true },
    { card: 'Vila do Compasso', sub: 'Onde todo mapa começa — e onde, nesta manhã, um mapa terminou rasgado.' },
    { music: 'vila' },
    { cam: 'tomo', time: 0 },
    { anim: 'tomo', clip: 'idle' },
    { face: 'gaspar', dir: 'tomo' },
    { say: 'gaspar', text: 'Bom dia, Tomo! Entregou os mapas da maré? Os pescadores ficam perdidos sem eles.', expr: 'happy' },
    { anim: 'tomo', clip: 'nod', once: true },
    { say: 'gaspar', text: 'Bom rapaz. A Mestra Odila saiu cedinho de novo. Disse que ia "costurar uma conversa" com alguém. Coisa de cartógrafa.' },
    { sfx: 'assobio' },
    { wait: 0.6 },
    { say: 'gaspar', text: '~Ué?~ Que assobio é esse vindo do céu?', expr: 'neutral' },
    { spawn: 'rosinha', rig: 'rosinha', at: [-7.6, 1.6], clip: 'fall' },
    { wait: 0.62 },
    { sfx: 'baque' }, { shake: 0.25 }, { vfx: 'poeira', at: 'rosinha' },
    { anim: 'tomo', clip: 'surprise', once: true },
    { wait: 0.5 },
    { anim: 'rosinha', clip: 'idle' },
    { say: 'rosinha', text: 'Ai, ai, ai… Norte? Sul? Quem foi que desenhou esse chão tão *duro*?', expr: 'worried' },
    { face: 'tomo', dir: 'rosinha' },
    { say: 'rosinha', text: 'Ah! Você! Você tem cara de quem sabe ler mapa. Óculos redondos, cachecol listrado… é, é cara de cartógrafo.', expr: 'happy' },
    { say: 'rosinha', text: 'Eu sou a *Rosa-dos-Ventos* do Atlas do Mundo! Pode me chamar de *Rosinha*. Todo mundo chama. Quer dizer, chamaria, se eu tivesse conhecido alguém antes.' },
    {
      choice: ['“Prazer, Rosinha.”', '“Você caiu do céu?”'],
      branches: [
        [{ say: 'rosinha', text: 'Prazer é meu! Viu? Educado. Já sei que escolhi bem onde cair.', expr: 'happy' }],
        [{ say: 'rosinha', text: 'Caí do *Atlas*, que é mais alto que o céu. O céu é só a capa de trás.', expr: 'neutral' }],
      ],
    },
    { say: 'rosinha', text: 'Escuta, é sério: alguém está *desmontando o Atlas do Mundo*. Arrancando página por página.', expr: 'worried' },
    { say: 'rosinha', text: 'Eu fui arrancada junto com uma folha e vim rodopiando até aqui. Onde uma página some, o lugar fica… *em branco*.' },
    { say: 'gaspar', text: 'Em branco? Hoje cedo a *Rua da Oficina* amanheceu com um buraco no chão. Dava pra ver papel quadriculado lá embaixo!', expr: 'neutral' },
    { say: 'rosinha', text: 'Um *rasgo*! Só uma *Pena de Cartógrafo* consegue redesenhar o que foi apagado.', expr: 'worried' },
    { anim: 'tomo', clip: 'nod', once: true },
    { say: 'rosinha', text: 'Você tem uma?! Sua mestra tem? Melhor ainda! Vamos até a oficina — eu vou junto. Bússola que se preza não deixa ninguém se perder.', expr: 'happy' },
    { join: 'rosinha' },
    { set: 'atlas_chuva' },
    { set: 'intro' },
    { tutorial: 'mover' },
    { cam: null },
  ],

  placa_cais: [
    { say: 'rosinha', text: '"Praça da Rosa-dos-Ventos →". Olha só, uma praça com o meu nome. Eu sabia que essa vila tinha bom gosto.', expr: 'happy' },
  ],

  gaspar: [
    {
      if: 'prologo_fim',
      then: [{ say: 'gaspar', text: 'O monumento da praça ganhou uma página nova! Nunca vi o Atlas tão bonito. Quer dizer… tão *menos rasgado*.', expr: 'happy' }],
      else: [{
        if: 'pena',
        then: [{ say: 'gaspar', text: 'Ficou sabendo? Dizem que tem barulho de mastigação vindo da *Biblioteca*. Traça, aposto. Odeio traça. Elas comem meu jornal de chapéu.' }],
        else: [{ say: 'gaspar', text: 'A *Oficina* fica depois da Praça, Tomo. Pega a Pena da Mestra antes que o rasgo cresça.' }],
      }],
    },
  ],

  tecla: [
    {
      if: 'prologo_fim',
      then: [
        { say: 'tecla', text: 'Herói do porão! Quando a gente reabrir a loja direito, você vai ter desconto de cartógrafo.', expr: 'happy' },
        { say: 'tecla', text: 'Por enquanto, leva isso. É por conta da casa.', expr: 'happy' },
        { if: '!tecla_presente', then: [{ give: 'tinteiro', n: 1 }, { set: 'tecla_presente' }] },
      ],
      else: [
        { say: 'tecla', text: 'As traças comeram meu estoque inteiro de envelopes! Só deixaram os grampos. Quem come o envelope e deixa o grampo?', expr: 'neutral' },
        { say: 'rosinha', text: 'Traça *Grampeadora*. Elas reaproveitam.', expr: 'worried' },
        { say: 'tecla', text: 'Que nojo organizado. Ouvi um barulhão vindo do lado da *Biblioteca* a noite toda.' },
        { if: '!tecla_cha', then: [{ say: 'tecla', text: 'Toma, leva um chá. Cartógrafo com fome desenha torto.', expr: 'happy' }, { give: 'cha', n: 1 }, { set: 'tecla_cha' }] },
      ],
    },
  ],

  pipoca: [
    {
      if: 'prologo_fim',
      then: [{ say: 'pipoca', text: 'Quando eu crescer vou ser cartógrafo também! Ou rainha das traças. Ainda tô decidindo.', expr: 'happy' }],
      else: [
        { say: 'pipoca', text: 'Você viu?! O livro gigante da praça *rasgou sozinho* ontem à noite! Fez um barulho de ~rrrrrrrasssc~!', expr: 'happy' },
        { say: 'pipoca', text: 'Minha mãe disse que foi o vento. Mas o vento não tem dente.' },
        { say: 'rosinha', text: 'Criança esperta. O vento não tem dente. Eu sou do ramo, eu sei.', expr: 'neutral' },
      ],
    },
  ],

  monumento: [
    {
      if: 'prologo_fim',
      then: [{ say: 'rosinha', text: 'A página da Vila voltou pro lugar. Faltam *oito selos* para o Atlas ficar inteiro. Um de cada vez, Tomo.', expr: 'happy' }],
      else: [
        { say: 'rosinha', text: 'O *Atlas da Praça*… é uma cópia do Atlas do Mundo. Quando uma página some lá em cima, rasga aqui embaixo também.', expr: 'worried' },
        { say: 'rosinha', text: 'Olha esses buracos. Alguém arrancou a *página da Vila*. Se a gente achar, dá pra colar de volta.' },
      ],
    },
  ],

  papelaria_porta: [
    { say: 'rosinha', text: 'Fechada para balanço. "Balanço" aqui quer dizer "as traças comeram tudo".', expr: 'neutral' },
  ],

  oficina: [
    {
      if: 'pena',
      then: [{ say: 'rosinha', text: 'A oficina da sua mestra. Cheira a nanquim e chá frio. Gostei.', expr: 'happy' }],
      else: [
        { fade: 'out', time: 0.4 },
        { sfx: 'porta' },
        { card: 'Oficina de Cartografia', sub: 'Mapas pendurados, compassos sobre a mesa. Ao centro, uma caneta-tinteiro do tamanho de um braço — e um bilhete.' },
        { say: 'rosinha', text: 'Tem um bilhete preso na Pena. Lê aí, eu não alcanço. Eu sou uma bússola, não uma girafa.', expr: 'neutral' },
        { say: 'narrador', text: '"Tomo, fui atrás de quem anda roendo as bordas do mundo. Se o mapa rasgar, *redesenhe*. Use nanquim de verdade, não aquele de feira. — O."' },
        { give: 'pena', quiet: true },
        { set: 'pena' },
        { gain: 'nanquim', n: 2 },
        { technique: 'rascunho' },
        { fade: 'in', time: 0.4 },
        { anim: 'tomo', clip: 'victory' },
        { sfx: 'item_raro' },
        { vfx: 'dourados', at: 'tomo' },
        { toast: 'Você obteve a *Pena de Cartógrafo*!' },
        { wait: 1.2 },
        { anim: 'tomo', clip: 'idle' },
        { say: 'rosinha', text: 'A *Pena de Cartógrafo*! E dois potes de *Nanquim*. Cada rasgo gasta tinta, então guarda bem.', expr: 'happy' },
        { tutorial: 'pena' },
        { say: 'rosinha', text: 'E esse *Carimbo* de madeira no seu cinto? Serve pra apertar placas, quebrar caixotes e dar o primeiro golpe em monstrinhos.' },
        { tutorial: 'carimbo' },
      ],
    },
  ],

  rasgo_aviso: [
    { say: 'rosinha', text: 'Um *rasgo*! Olha a página em branco lá embaixo… sem a Pena não dá pra atravessar.', expr: 'worried' },
  ],

  pena_sem_nanquim: [
    { say: 'rosinha', text: 'Acabou o *Nanquim*! Procura potes azuis pelo caminho. Ou salva num Marcador: Dona Brochura deixa uns de reserva perto deles.', expr: 'worried' },
  ],

  sem_pena: [
    { say: 'rosinha', text: 'Precisa da *Pena de Cartógrafo* pra redesenhar isso.', expr: 'worried' },
  ],

  rasgo_ponte: [
    { say: 'rosinha', text: 'Uma *ponte*! Desenhada na hora! Tomo, sua mestra ia ficar orgulhosa. Ou ia corrigir a perspectiva. As duas coisas.', expr: 'happy' },
  ],

  rasgo_escada: [
    { say: 'rosinha', text: 'Uma escada de livros! Subir pela literatura, que poético.', expr: 'happy' },
  ],

  tutorial_batalha: [
    { spawn: 'traca_tut', rig: 'traca', at: [11.6, 2.2], clip: 'idle', face: -1 },
    { sfx: 'asas' },
    { say: 'rosinha', text: 'Uma *Traça Grampeadora*! Ela veio da Biblioteca, com certeza. E tá com fome de margem!', expr: 'worried' },
    { say: 'rosinha', text: 'Vou te ensinar a lutar como gente de papel: no *Atlas*. Segura firme!' },
    { remove: 'traca_tut' },
    { battle: ['traca'], tutorial: true, noFlee: true },
    { set: 'tutorial_batalha' },
    { say: 'rosinha', text: 'Isso! Lembra: *Pena* derruba quem voa, *Carimbo* acerta quem está no chão. E apertar *no instante certo* faz toda a diferença.', expr: 'happy' },
  ],

  brochura: [
    {
      if: 'prologo_fim',
      then: [{ say: 'brochura', text: 'O porão está quieto de novo. Só o barulhinho bom de página virando. Obrigada, querido.', expr: 'happy' }],
      else: [{
        if: 'porao_liberado',
        then: [{ say: 'brochura', text: 'O porão fica logo depois da porta. Cuidado com as *estantes caídas*, e não deixe as traças roerem o *Índice do Mundo*!' }],
        else: [
          { say: 'brochura', text: 'Ah, Tomo! Graças às boas margens. As *traças* tomaram o porão da biblioteca!', expr: 'neutral' },
          { say: 'brochura', text: 'Estão roendo tudo: dicionários, atlas, a minha coleção de receitas de bolo de fubá…' },
          { say: 'rosinha', text: 'Elas estão roendo os *mapas*? Então é por isso que a vila está rasgando!', expr: 'worried' },
          { say: 'brochura', text: 'Quem é essa bússola falante tão bem dobrada? Tanto faz, toda ajuda é bem-vinda.', expr: 'happy' },
          { say: 'brochura', text: 'Leve estes chás. E a chave do porão é o meu *sorriso*: a porta já está destrancada.', expr: 'happy' },
          { give: 'cha', n: 2 },
          { set: 'porao_liberado' },
          { say: 'brochura', text: 'Ah, e aquele *Marcador de Página* vermelho ali guarda o seu progresso. Use sempre antes de descer.' },
          { tutorial: 'salvar' },
        ],
      }],
    },
  ],

  biblioteca_trancada: [
    { say: 'rosinha', text: 'A porta da biblioteca. Melhor falar com aquela senhora preocupada antes de entrar.', expr: 'neutral' },
  ],

  porao_entrada: [
    { set: 'porao_entrou' },
    { say: 'rosinha', text: '~Brrr~. Porão de biblioteca é sempre mais escuro do que precisa ser.', expr: 'worried' },
    { say: 'rosinha', text: 'Olha esse chão… roído. Tem traça pra todo lado. Se alguém aqui sabe onde está a *página da Vila*, é a chefona delas.' },
  ],

  bau_sanfona: [
    { say: 'rosinha', text: 'O *Caderno de Dobras* da Mestra Odila! Tem uma técnica anotada aqui: *Dobra Sanfona*. Acerta todo mundo que estiver no chão!', expr: 'happy' },
    { tutorial: 'sanfona' },
  ],

  gravura_bussola: [
    { say: 'rosinha', text: 'Uma gravura de bússola na parede. Embaixo está escrito: "*Quem segue o vento, segue o relógio*".', expr: 'neutral' },
    { say: 'rosinha', text: 'Norte, depois Leste, depois Sul, depois Oeste. Sentido horário! Ai, eu amo quando a decoração é a resposta.', expr: 'happy' },
  ],

  rosinha_rumo: [
    { say: 'rosinha', text: 'Tomo, espera. Esse corredor dá direto no ninho delas. Eu sinto daqui: a *rainha* está acordando.', expr: 'worried' },
    { say: 'rosinha', text: 'Quero te emprestar o meu *norte*. Quando você mirar, eu aponto o caminho. Ninguém escapa de uma bússola decidida.', expr: 'happy' },
    { technique: 'rumo' },
    { tutorial: 'rumo' },
  ],

  portao_abre: [
    { sfx: 'portao' },
    { shake: 0.15 },
    { prop: 'portao', part: 'bars', show: false },
    { vfx: 'poeira', at: [0, 1, -2.6] },
    { say: 'rosinha', text: 'Abriu! Norte, Leste, Sul, Oeste. A gente deveria abrir um escritório de portões.', expr: 'happy' },
  ],

  portao_fechado: [
    { say: 'rosinha', text: 'Trancado. Tem quatro placas no chão… e uma gravura na parede à esquerda. Aposto que uma explica a outra.', expr: 'neutral' },
  ],

  placa_errada: [
    { say: 'rosinha', text: 'Hmm, voltaram pro lugar. Ordem errada! Lembra da gravura: o vento segue o relógio.', expr: 'worried' },
  ],

  chefe_prologo: [
    { music: null },
    { cam: [0, 0], time: 1.2 },
    { sfx: 'casulo' },
    { shake: 0.2 },
    { wait: 0.6 },
    { say: 'rosinha', text: 'O casulo… está se mexendo.', expr: 'worried' },
    { sfx: 'casulo' }, { shake: 0.35 },
    { wait: 0.4 },
    { prop: 'casulo', part: 'main', show: false },
    { vfx: 'recortes', at: [0, 2, -2.6], scale: 2 },
    { vfx: 'fumaca', at: [0, 1.5, -2.6], scale: 2 },
    { spawn: 'rainha', rig: 'traca_rainha', at: [0, -1.4], clip: 'idle', face: -1 },
    { sfx: 'rainha_grito' },
    { say: 'rainha', text: '^Quem ousa pisar no MEU índice remissivo?^', expr: 'angry' },
    { say: 'rainha', text: 'Um cartografozinho de papel-cartão. E uma bússola falante. Que *petisco* mais bem encadernado.', expr: 'neutral' },
    { say: 'rosinha', text: 'Foi você que arrancou a *página da Vila*!', expr: 'worried' },
    { say: 'rainha', text: 'Arrancar? Eu *colhi*. O Encadernador paga muito bem por páginas soltas. E as margens… ah, as margens são minhas.', expr: 'neutral' },
    { say: 'rainha', text: '^Agora sumam do meu porão, ou vou grampear vocês na contracapa!^', expr: 'angry' },
    { remove: 'rainha' },
    { battle: ['traca_rainha'], boss: true, music: 'chefe_prologo', noFlee: true },
    { set: 'chefe_prologo' },
    { music: 'porao' },
    { spawn: 'rainha_mini', rig: 'traca', at: [0, -0.4], clip: 'idle', face: -1 },
    { say: 'rosinha', text: 'Ela… encolheu! Virou uma traça normal!', expr: 'happy' },
    { anim: 'rainha_mini', clip: 'hurt', once: true },
    { say: 'rainha_mini', text: 'Minha coroa de grampos… minhas asas de renda… ~bzzz~ isso não acabou! O *Encadernador* vai costurar vocês dois!', expr: 'hurt' },
    { move: 'rainha_mini', to: [6, -6], speed: 6, wait: false },
    { sfx: 'asas' },
    { wait: 1 },
    { remove: 'rainha_mini' },
    { vfx: 'brilho', at: [0, 0.8, -0.6] },
    { sfx: 'item_raro' },
    { give: 'pagina_vila', quiet: true },
    { say: 'rosinha', text: 'Olha o que ela deixou cair: a *Página da Vila*! Vamos levar pro monumento da praça!', expr: 'happy' },
    { fade: 'out', time: 0.6 },
    { goto: 'praca', spawn: [0, 1.2], face: 1 },
    { fade: 'in', time: 0.6 },
    { spawn: 'ev_tecla', rig: 'tecla', at: [-3.4, 1.8], face: 1 },
    { spawn: 'ev_brochura', rig: 'brochura', at: [3.6, 1.6], face: -1 },
    { spawn: 'ev_gaspar', rig: 'gaspar', at: [-5.8, 2.6], face: 1 },
    { cam: [0, -0.5], time: 1 },
    { face: 'tomo', dir: -1 },
    { say: 'rosinha', text: 'Pronto, Tomo. Coloca a página no lugar.', expr: 'happy' },
    { anim: 'tomo', clip: 'throw', once: true },
    { sfx: 'pagina' },
    { prop: 'monumento', part: 'page_vila', show: true },
    { vfx: 'dourados', at: [0.2, 3, -2.4], scale: 1.4 },
    { sfx: 'restaura' },
    { anim: 'ev_tecla', clip: 'happy' }, { anim: 'ev_brochura', clip: 'happy' }, { anim: 'ev_gaspar', clip: 'happy' },
    { music: 'fim_prologo' },
    { say: 'brochura', text: 'O mapa da vila! Inteirinho, com o porão e tudo!', expr: 'happy' },
    { say: 'gaspar', text: 'E o cais desenhado certinho. Até minha estaca torta.', expr: 'happy' },
    { say: 'tecla', text: 'Tomo, você é um *cartógrafo de verdade*.', expr: 'happy' },
    { anim: 'tomo', clip: 'victory' },
    { wait: 1.2 },
    { anim: 'tomo', clip: 'idle' },
    { say: 'rosinha', text: 'Mas ainda faltam páginas… muitas. A rainha falou de um tal *Encadernador*.', expr: 'worried' },
    { shake: 0.15 },
    { say: 'narrador', text: '^Cada página fora do lugar será costurada de novo. Do jeito CERTO.^' },
    { say: 'rosinha', text: 'Você… ouviu isso? Parecia linha passando por agulha.', expr: 'worried' },
    { say: 'rosinha', text: 'Tomo. O Atlas tem *oito selos*. Se o Encadernador quer reencadernar o mundo, a gente vai redesenhar ele primeiro. Começando pelo *Bosque das Lanternas*.', expr: 'happy' },
    { remove: 'ev_tecla' }, { remove: 'ev_brochura' }, { remove: 'ev_gaspar' },
    { set: 'prologo_fim' },
    { chapterEnd: 0 },
    { cam: null },
  ],
};
