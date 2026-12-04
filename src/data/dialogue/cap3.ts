/** Capítulo 3 — Cidade Suspensa. */
import type { Step } from '../script';
import { CAP1 } from './cap1';
import { CAP2 } from './cap2';

export const CAP3: Record<string, Step[]> = {
  monumento: [{
    if: 'cap2_fim',
    then: [
      { say: 'rosinha', text: 'O Atlas da Praça pulsa na página da *Cidade Suspensa*. Se a gente encostar nela… ela leva a gente!', expr: 'happy' },
      {
        choice: ['“Vamos à Cidade Suspensa.”', '“Agora não.”'],
        branches: [
          [{ sfx: 'livro_abre' }, { fade: 'out', time: 0.6 }, { goto: 'ancoradouro', spawn: [-10.6, 2], face: 1 }, { fade: 'in', time: 0.6 }],
          [{ say: 'rosinha', text: 'Quando quiser, é só voltar aqui.', expr: 'neutral' }],
        ],
      },
    ],
    else: CAP2.monumento,
  }],

  anc_sozinho: [{ say: 'rosinha', text: 'Tem alguém enroscado numa linha de pipa ali atrás!', expr: 'worried' }],

  andorinha_encontro: [
    { music: 'cidade' },
    { card: 'Capítulo 3 — Cidade Suspensa', sub: 'Uma cidade de papel vegetal presa ao céu por mil pipas. Toda noite, uma linha a menos.' },
    { cam: [-3, -1], time: 0.8 },
    { spawn: 'andorinha', rig: 'andorinha', at: [-3, 0.2], clip: 'sleep', face: 1 },
    { say: 'narrador', text: '~Piu! Piu! Alguém me desenrosca desta linha antes que eu vire rabiola!~' },
    { say: 'rosinha', text: 'Uma andorinha presa na linha de uma pipa cortada!', expr: 'worried' },
    { move: 'tomo', to: [-4.6, 1.2], speed: 4 },
    { face: 'tomo', dir: 1 },
    { anim: 'tomo', clip: 'pena_windup', once: false },
    { wait: 0.6 },
    { sfx: 'corte' },
    { anim: 'tomo', clip: 'pena_strike', once: true },
    { set: 'andorinha_livre' },
    { prop: 'anc_k2', part: 'main', show: false },
    { anim: 'andorinha', clip: 'idle' },
    { sfx: 'asas' },
    { say: 'andorinha', text: 'Livre! Livre! Obrigada, cartógrafo! Pipa Andorinha, mensageira do Prefeito Fole. Bom, ex-mensageira: todas as minhas linhas foram cortadas.', expr: 'happy' },
    { say: 'andorinha', text: 'Alguém corta as pipas que seguram a cidade. E o *Maestro dos Ventos*, que afinava as brisas, só rege tempestade agora. Tem uma página brilhante na lapela dele.', expr: 'worried' },
    { say: 'rosinha', text: 'O terceiro Selo! Vem com a gente, Pipa?', expr: 'happy' },
    { say: 'andorinha', text: 'Eu planejo melhor do que ando. Seguro seu cachecol e a gente plana por cima de qualquer vão!', expr: 'happy' },
    { battle: ['tesoura'] },
    { partner: 'andorinha' },
    { set: 'andorinha' },
    { tutorial: 'planar' },
    { cam: null },
  ],

  praca_ceu_chegada: [
    { set: 'praca_ceu_chegou' },
    { say: 'andorinha', text: 'A Praça das Pipas! Cada pipa aqui segura uma casa. Se cortar a linha… a casa desce. Devagar, mas desce.', expr: 'worried' },
  ],

  rabiola: [
    {
      if: 'item:linha_ouro>=1 && !linha_ok',
      then: [{ say: 'rabiola', text: 'Minha Linha de Ouro! Com ela eu seguro a cidade inteira sozinha. Tome, um emblema de asa: sua amiga vai voar mais forte.', expr: 'happy' }, { take: 'linha_ouro' }, { set: 'linha_ok' }, { quest: 'linha', op: 'done' }],
      else: [{
        if: 'item:pipinha>=6 && !pipinhas_ok',
        then: [
          { say: 'rabiola', text: 'Seis! Todas as minhas pipinhas de volta, e nenhuma rasgada! Você tem olho de gavião, menino.', expr: 'happy' },
          { take: 'pipinha', n: 6 }, { set: 'pipinhas_ok' }, { quest: 'pipinhas', op: 'done' },
        ],
        else: [
        { say: 'rabiola', text: 'Pipa nova, linha nova, coragem nova! O que vai querer?', expr: 'happy' },
        { if: 'linha_pedido && !pipinhas_pedido', then: [{ say: 'rabiola', text: 'Ah, e aquele vento de ontem espalhou as *6 pipinhas* da minha coleção pela cidade inteira. Se achar alguma, traga! Umas caíram onde só a sua Pipa chega.', expr: 'neutral' }, { quest: 'pipinhas', op: 'start' }, { set: 'pipinhas_pedido' }] },
        { if: 'pipinhas_pedido && !pipinhas_ok && item:pipinha>=1', then: [{ say: 'rabiola', text: 'Já achou algumas pipinhas! Faltam as outras. Olhe nos cantos e do outro lado dos vãos.', expr: 'happy' }] },
        { if: '!linha_pedido', then: [{ say: 'rabiola', text: 'E se passar pelo *Mirante das Nuvens*, procure meu carretel de *Linha de Ouro*. A gaivota me assustou e eu deixei cair.', expr: 'neutral' }, { quest: 'linha', op: 'start' }, { set: 'linha_pedido' }] },
        { shop: 'rabiola' },
        ],
      }],
    },
  ],

  fole: [
    {
      if: 'maestro_vencido',
      then: [{ say: 'fole', text: '*Fffff*… ah, ouviu? Brisa de verdade. Afinada. A cidade agradece, cartógrafo.', expr: 'happy' }],
      else: [
        {
          if: 'gaivota_vencida && !gaivota_ok',
          then: [{ say: 'fole', text: 'Uma gaivota com bico de tesoura! Então era ela. A cidade dorme tranquila hoje. Pelo menos as casas que ainda flutuam.', expr: 'happy' }, { quest: 'gaivota', op: 'done' }, { set: 'gaivota_ok' }],
          else: [
            { say: 'fole', text: '*Fffff*… desculpe, sou feito de fole. Suspiro vento. Prefeito Fole, a seu dispor.', expr: 'neutral' },
            { say: 'fole', text: 'Alguém corta as linhas do *Mirante das Nuvens*. E o Maestro se trancou na *Torre dos Ventos*. Não sei o que é pior.', expr: 'neutral' },
            { quest: 'gaivota', op: 'start' },
          ],
        },
        { if: '!correio_pedido', then: [{ say: 'fole', text: 'Ah, e se voltar à sua vila, entregue esta carta à bibliotecária. Correio aéreo está meio… cortado.', expr: 'neutral' }, { give: 'carta_fole' }, { quest: 'correio', op: 'start' }, { set: 'correio_pedido' }] },
      ],
    },
  ],

  bri: [
    {
      if: 'item:bandeirola>=1 && !bandeirola_ok',
      then: [{ say: 'bri', text: 'MINHA BANDEIROLA! A da estrelinha! Toma, a mamãe me deu pra emergências, mas isto É uma emergência de felicidade.', expr: 'happy' }, { take: 'bandeirola' }, { set: 'bandeirola_ok' }, { quest: 'bandeirola', op: 'done' }],
      else: [{
        if: 'cap3_fim',
        then: [{ say: 'bri', text: 'Vim ver a sua vila! Aqui o chão fica parado. Que estranho. E que bom.', expr: 'happy' }],
        else: [{
          if: 'tesourona_vencida && !ninho_ok',
          then: [{ say: 'bri', text: 'Você derrubou a RAINHA DAS TESOURAS? Agora as birutas param de amanhecer picotadas! Toma, é bolo da minha avó.', expr: 'happy' }, { set: 'ninho_ok' }, { quest: 'ninho', op: 'done' }],
          else: [
            { say: 'bri', text: 'Sou a Bri, piloto de biruta! O vento levou minha bandeirola pro *Varal de Bandeirolas*. Ela é azul com uma estrela.', expr: 'neutral' }, { quest: 'bandeirola', op: 'start' },
            { if: '!tesourona_vencida', then: [{ say: 'bri', text: 'E cuidado nos *Telhados*, à esquerda do Varal: tem um *ninho* de tesouras lá em cima. A rainha delas é ENORME.', expr: 'worried' }, { quest: 'ninho', op: 'start' }] },
          ],
        }],
      }],
    },
  ],

  telhados_chegada: [
    { set: 'telhados_chegou' },
    { say: 'rosinha', text: 'Os telhados da cidade! Um vão de céu, e depois telhado em cima de telhado… lá no alto deve ser o ninho.', expr: 'neutral' },
    { say: 'andorinha', text: 'Eu levo vocês pelo vão. Na subida, é com as suas pernas!', expr: 'happy' },
  ],

  tesourona_chefe: [
    { music: null },
    { sfx: 'corte' }, { shake: 0.2 },
    { say: 'rosinha', text: 'Olha o tamanho dessa tesoura! É a rainha do ninho, a mãe de todas as tesourinhas!', expr: 'worried' },
    { say: 'andorinha', text: 'Ela corta a linha das minhas irmãs pipas! Hoje não, rainha!', expr: 'worried' },
    { battle: ['tesourona'], boss: true, music: 'minichefe' },
    { set: 'tesourona_vencida' },
    { music: 'torre' },
    { say: 'rosinha', text: 'Caiu! O ninho ficou quietinho. A Bri vai querer saber disso. E olha lá um baú no fundo!', expr: 'happy' },
  ],

  ilhas_dica: [
    { set: 'ilhas_dica' },
    { say: 'andorinha', text: 'Um vão de céu! Fica na beirada, olhando pro outro lado, e me chama. Eu seguro o cachecol.', expr: 'happy' },
  ],

  gaivota_chefe: [
    { music: null },
    { sfx: 'asas' }, { sfx: 'corte' },
    { set: 'gaivota_cortou' },
    { prop: 'mir_k1', part: 'main', show: false },
    { spawn: 'gaivota', rig: 'gaivota', at: [8, 0], clip: 'idle', face: -1 },
    { say: 'gaivota', text: '^Linha, linha, linha! Corte, corte, corte! O homem da régua paga por cada linha!^', expr: 'neutral' },
    { say: 'andorinha', text: 'É ela que corta as pipas!', expr: 'worried' },
    { remove: 'gaivota' },
    { battle: ['gaivota'], boss: true, music: 'minichefe' },
    { set: 'gaivota_vencida' },
    { say: 'rosinha', text: 'Ela voou pro mar. Nada de linha cortada hoje!', expr: 'happy' },
    { music: 'cidade' },
  ],

  bau_retalho_varal: [{ say: 'andorinha', text: 'Um *Retalho Raro*! Leva pra Oficina!', expr: 'happy' }],

  torre_entrada: [
    { set: 'torre_entrou' },
    { say: 'andorinha', text: 'A Torre dos Ventos. Lá em cima o Maestro rege o tempo da cidade. Ouve? Tempestade em três por quatro.', expr: 'worried' },
  ],

  guilhotina3: [
    { music: null },
    { sfx: 'corte' },
    { spawn: 'guilhotina', rig: 'guilhotina', at: [5, 1.4], clip: 'idle', face: -1 },
    { say: 'guilhotina', text: 'Terceira vez. Terceira medida. O Encadernador me deu *uma última régua*. Depois dela, ou corto vocês… ou sou cortado.', expr: 'angry' },
    { say: 'rosinha', text: 'Você não precisa trabalhar pra ele!', expr: 'worried' },
    { say: 'guilhotina', text: 'Precisa sim. Sem margem, eu não sou nada. ^Vamos medir.^', expr: 'angry' },
    { remove: 'guilhotina' },
    { battle: ['guilhotina3'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'guilhotina3_vencido' },
    { spawn: 'guilhotina_fim', rig: 'guilhotina', at: [5, 1.4], clip: 'idle', face: -1 },
    { expr: 'guilhotina_fim', e: 'hurt' },
    { say: 'guilhotina_fim', text: 'A régua… quebrou. Sabe o que é engraçado, cartógrafo? Sem ela, eu consigo ver as curvas.', expr: 'hurt' },
    { say: 'guilhotina_fim', text: 'O Encadernador está no *Arquivo do Mundo*. Ele chama de "edição final". Cuidado com a agulha dele.', expr: 'neutral' },
    { remove: 'guilhotina_fim' },
    { say: 'rosinha', text: 'Ele… foi embora sem cortar nada. Acho que essa foi a última medida dele mesmo.', expr: 'neutral' },
    { music: 'torre' },
  ],

  chefe_cidade: [
    { music: null },
    { cam: [0, 0], time: 1.2 },
    { sfx: 'flash' }, { shake: 0.3 },
    { spawn: 'maestro', rig: 'maestro', at: [0, -1.6], clip: 'idle', face: -1 },
    { say: 'maestro', text: '^Silêncio na plateia! A sinfonia da tempestade vai começar. Em três por quatro. Para sempre.^', expr: 'angry' },
    { say: 'andorinha', text: 'Maestro! Era você que fazia a brisa da tarde!', expr: 'worried' },
    { say: 'maestro', text: 'A brisa era imperfeita. O Selo me mostrou a partitura *correta*: tudo reto, tudo forte, tudo igual.', expr: 'neutral' },
    { say: 'rosinha', text: 'O palco dele *sobe e desce* no compasso. Quando estiver alto, Pena, Rumo e Rajada!', expr: 'worried' },
    { remove: 'maestro' },
    { battle: ['maestro'], boss: true, music: 'chefe_cidade', noFlee: true },
    { set: 'maestro_vencido' },
    { spawn: 'maestro_livre', rig: 'maestro', at: [0, -1.6], clip: 'idle', face: -1 },
    { sfx: 'grampeia' },
    { vfx: 'brilho', at: [0.6, 2.2, -1], scale: 2 },
    { music: 'fim_prologo' },
    { say: 'maestro_livre', text: '…que barulheira eu fiz. Desculpem. Uma brisa precisa de pausas. Eu tinha esquecido.', expr: 'neutral' },
    { say: 'maestro_livre', text: 'Esta página estava presa na minha lapela. Levem. Prefiro a partitura torta da cidade.', expr: 'neutral' },
    { give: 'pagina_cidade', quiet: true },
    { selo: 3, atlas: 'atlas_ventania' },
    { set: 'cap3_fim' },
    { fade: 'out', time: 0.6 },
    { goto: 'praca', spawn: [0, 1.2], face: 1 },
    { fade: 'in', time: 0.6 },
    { cam: [0, -0.5], time: 1 },
    { anim: 'tomo', clip: 'throw', once: true },
    { sfx: 'pagina' },
    { prop: 'monumento', part: 'page_cidade', show: true },
    { vfx: 'dourados', at: [1.6, 2.6, -2.4], scale: 1.4 },
    { sfx: 'restaura' },
    { say: 'andorinha', text: 'A cidade no livro! Com pipinhas e tudo. Piu!', expr: 'happy' },
    { say: 'rosinha', text: 'Três Selos. E o Mestre Guilhotina disse onde o Encadernador está: o *Arquivo do Mundo*.', expr: 'worried' },
    { say: 'rosinha', text: 'Mas ainda faltam o Teatro dos Ecos, o Arquipélago de Tinta, a Ferrovia de Cristal e a Montanha dos Espelhos… Uma página de cada vez.', expr: 'neutral' },
    { chapterEnd: 3 },
    { cam: null },
  ],

  brochura: [{
    if: 'item:carta_fole>=1 && !correio_ok',
    then: [
      { say: 'brochura', text: 'Uma carta da Cidade Suspensa? Do Prefeito Fole! Ele quer emprestar nossos livros de música. Que cavalheiro de fole.', expr: 'happy' },
      { take: 'carta_fole' }, { set: 'correio_ok' }, { quest: 'correio', op: 'done' },
    ],
    else: CAP1.brochura,
  }],
};
