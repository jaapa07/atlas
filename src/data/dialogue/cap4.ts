/** Capítulo 4 — Teatro dos Ecos: alguém está usando o nome do Tomo. */
import type { Step } from '../script';
import { CAP3 } from './cap3';

export const CAP4: Record<string, Step[]> = {
  monumento: [{
    if: 'cap3_fim',
    then: [
      { say: 'rosinha', text: 'A página do *Teatro dos Ecos* está batendo como um coração. Daqui dá pra ir pra Cidade Suspensa também.', expr: 'happy' },
      {
        choice: ['“Vamos ao Teatro dos Ecos.”', '“Vamos à Cidade Suspensa.”', '“Agora não.”'],
        branches: [
          [{ sfx: 'livro_abre' }, { fade: 'out', time: 0.6 }, { goto: 'bilheteria', spawn: [-10.6, 2], face: 1 }, { fade: 'in', time: 0.6 }],
          [{ sfx: 'livro_abre' }, { fade: 'out', time: 0.6 }, { goto: 'ancoradouro', spawn: [-10.6, 2], face: 1 }, { fade: 'in', time: 0.6 }],
          [{ say: 'rosinha', text: 'Quando quiser, é só voltar aqui.', expr: 'neutral' }],
        ],
      },
    ],
    else: CAP3.monumento,
  }],

  teatro_chegada: [
    { set: 'teatro_chegou' },
    { music: 'teatro' },
    { card: 'Capítulo 4 — Teatro dos Ecos', sub: 'Um teatro de papel-camurça onde toda fala é repetida. Esta noite, alguém subiu ao palco com o nome do Tomo.' },
    { say: 'cortina', text: 'Bilhete! Bilhete, por… ah. Você não tem bilhete. Você não tem nem… nome?', expr: 'neutral' },
    { say: 'rosinha', text: 'Como assim, sem nome? Ele é o T… o… o…', expr: 'worried' },
    { say: 'rosinha', text: 'Eu sei que sei! Está na ponta da agulha!', expr: 'worried' },
    { say: 'cortina', text: 'Acontece com todo mundo desde que a *Máscara Dupla* pegou o Selo. Nomes saem flutuando, e o *Eco* recolhe. Hoje mesmo ele subiu ao palco com um crachá novinho.', expr: 'neutral' },
    { say: 'cortina', text: 'Dona Cortina, diretora desta casa. Ou o que sobrou dela. Se quiser o seu nome de volta, ele está ensaiando no *Palco Principal*.', expr: 'happy' },
    { quest: 'ensaio', op: 'start' },
  ],

  cartaz_teatro: [
    { say: 'narrador', text: 'Um cartaz de estreia: *"MÁSCARA DUPLA em: O RISO E O PRANTO. Elenco: todos vocês."* Alguém riscou o nome do autor.' },
  ],

  cortina: [
    {
      if: 'mascara_vencida',
      then: [{ say: 'cortina', text: 'Casa cheia de novo! E todo mundo com o próprio nome. Que luxo, que luxo.', expr: 'happy' }],
      else: [{
        if: 'eco_vencido && !ensaio_eco',
        then: [
          { set: 'ensaio_eco' },
          { say: 'cortina', text: 'Recuperou o nome? Bravo! Agora a peça de verdade: a Máscara está no *urdimento*, lá em cima das *Coxias Infinitas*.', expr: 'happy' },
          { say: 'cortina', text: 'As coxias repetem quem é visto chegando ao fim. Entre como bom contrarregra: *sem ser notado*.', expr: 'neutral' },
        ],
        else: [{ say: 'cortina', text: 'A peça não pode parar. Mesmo sem plateia, mesmo sem nomes. Vá, o palco é à direita, passando pela Plateia.', expr: 'neutral' }],
      }],
    },
  ],

  lantejoula: [
    {
      if: 'item:lantejoula>=3 && !lantejoulas_ok',
      then: [
        { say: 'lantejoula', text: 'Minhas lantejoulas! As três! Agora a casaca brilha de novo. Tome, um emblema que eu bordei nas horas vagas.', expr: 'happy' },
        { take: 'lantejoula', n: 3 }, { set: 'lantejoulas_ok' }, { quest: 'lantejoulas', op: 'done' },
      ],
      else: [
        { say: 'lantejoula', text: 'Bilheteria e figurino, um balcão só! O que vai levar?', expr: 'happy' },
        { if: '!lantejoulas_pedido', then: [{ say: 'lantejoula', text: 'E se achar *lantejoulas douradas* por aí… eram da minha casaca. Três fugiram quando a Máscara passou correndo.', expr: 'neutral' }, { quest: 'lantejoulas', op: 'start' }, { set: 'lantejoulas_pedido' }] },
        { shop: 'lantejoula' },
      ],
    },
  ],

  veu_encontro: [
    { music: null },
    { cam: [0, 0], time: 0.8 },
    { spawn: 'veu', rig: 'veu', at: [0, 1.8], clip: 'sleep', face: -1 },
    { sfx: 'flash' },
    { say: 'veu', text: '~…não olhem pra mim, não olhem pra mim, não olhem…~', expr: 'worried' },
    { say: 'rosinha', text: 'Uma mariposa presa no meio do foco de luz!', expr: 'worried' },
    { say: 'veu', text: 'Os holofotes acordaram e não me deixam sair. Mariposa e luz… você sabe como é. A gente não consegue parar de olhar.', expr: 'worried' },
    { spawn: 'holo_a', rig: 'holofote', at: [3.6, 1.2], clip: 'idle', face: -1 },
    { say: 'rosinha', text: 'É um Holofote Vivo que segura ela ali! Derruba ele!', expr: 'worried' },
    { remove: 'holo_a' },
    { battle: ['holofote'], noFlee: true },
    { anim: 'veu', clip: 'idle' },
    { say: 'veu', text: 'Escuro… que escuro bom. Obrigada. Sou a *Véu Mariposa*. Eu era a contrarregra-sombra deste teatro: troco o cenário sem ninguém ver.', expr: 'happy' },
    { say: 'veu', text: 'Espera. Você é aquele de quem o Eco roubou o nome? Ele passou por aqui repetindo "Tomo, Tomo, Tomo" pra não esquecer.', expr: 'neutral' },
    { say: 'rosinha', text: '*Tomo!* Isso! TOMO! Ufa. Mas que vergonha, eu sou a bússola e esqueci o norte.', expr: 'happy' },
    { say: 'veu', text: 'Deixa eu ir junto. Eu cubro vocês com as asas e nenhum holofote vê. Nem eco.', expr: 'happy' },
    { partner: 'veu' },
    { set: 'veu' },
    { tutorial: 'ocultar' },
    { music: 'teatro' },
    { cam: null },
  ],

  ponto: [
    {
      if: 'item:roteiro_ponto>=1 && !roteiro_ok',
      then: [
        { say: 'ponto', text: 'Meu roteiro! Com todas as falas que os atores esquecem! Sem ele eu sou só um rato numa caixa.', expr: 'happy' },
        { say: 'ponto', text: 'Olha, aqui na margem: uma fala que ninguém nunca disse. "Toda máscara tem um avesso." Leve isto, achei no fosso há anos.', expr: 'happy' },
        { take: 'roteiro_ponto' }, { set: 'roteiro_ok' }, { quest: 'roteiro', op: 'done' },
      ],
      else: [{
        if: 'mascara_vencida',
        then: [{ say: 'ponto', text: 'Psst! Sua próxima fala é: "obrigado, Seu Ponto". Não? Tudo bem. Eu sopro de novo amanhã.', expr: 'happy' }],
        else: [
          { say: 'ponto', text: 'Psst! Ei! Aqui embaixo. Seu Ponto, o que sopra as falas. Mas eu perdi o *roteiro* quando fugi pelo alçapão.', expr: 'neutral' },
          { say: 'ponto', text: 'Ficou no *Fosso da Orquestra*, debaixo do palco. Tem um alçapão no fundo do palco que desce até lá.', expr: 'neutral' },
          { quest: 'roteiro', op: 'start' },
        ],
      }],
    },
  ],

  bau_retalho_fosso: [{ say: 'veu', text: 'Um *Retalho Raro*! Leve pra Oficina, quero umas asas mais firmes.', expr: 'happy' }],

  alcapao: [
    { say: 'rosinha', text: 'Um alçapão! Desce para o Fosso da Orquestra.', expr: 'neutral' },
    {
      choice: ['“Descer.”', '“Ficar no palco.”'],
      branches: [
        [{ sfx: 'porta' }, { fade: 'out', time: 0.4 }, { goto: 'fosso', spawn: [-11, 2], face: 1 }, { fade: 'in', time: 0.4 }],
        [],
      ],
    },
  ],

  eco_palco: [
    { music: null },
    { cam: [0, 0], time: 0.8 },
    { spawn: 'eco', rig: 'eco', at: [2.6, 1.2], clip: 'idle', face: -1 },
    { say: 'eco', text: '^Tomo. Tomo. Tomo. Eu sou o Tomo. Eu desenho mapas. Eu tenho uma bússola. Tomo, Tomo.^', expr: 'neutral' },
    { say: 'rosinha', text: 'Ei! Esse crachá é dele! E essa bússola sou EU!', expr: 'worried' },
    { say: 'eco', text: '^Ele é o Tomo. Eu sou o Tomo. Ele golpeia, eu golpeio.^', expr: 'angry' },
    { say: 'veu', text: 'Ele *copia o seu último golpe*, Tomo. Se você repetir o mesmo, ele já sabe a resposta. Alterne!', expr: 'worried' },
    { remove: 'eco' },
    { battle: ['eco'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'eco_vencido' },
    { spawn: 'eco_fim', rig: 'eco', at: [2.6, 1.2], clip: 'idle', face: -1 },
    { expr: 'eco_fim', e: 'hurt' },
    { say: 'eco_fim', text: '^…me desculpa. Eu nunca tive um nome. Ecos só têm o fim das palavras dos outros.^', expr: 'hurt' },
    { sfx: 'restaura' },
    { vfx: 'brilho', at: [2.6, 2, 1.4], scale: 1.6 },
    { say: 'eco_fim', text: '^Toma. Tomo. Fica com o seu. Eu… vou ficar com o "-mo". É bonitinho.^', expr: 'neutral' },
    { remove: 'eco_fim' },
    { say: 'rosinha', text: 'Ele devolveu! Tomo, cartógrafo, aprendiz da Mestra Odila. Ninguém mais esquece.', expr: 'happy' },
    { say: 'veu', text: 'Os painéis das coxias se recolheram. A Máscara está lá em cima, no *urdimento*.', expr: 'neutral' },
    { music: 'teatro' },
    { cam: null },
  ],

  coxias_entrada: [
    { set: 'coxias_entrou' },
    { say: 'veu', text: 'As Coxias Infinitas. Se o eco daqui *vê* alguém chegando no fim do corredor, ele repete a coxia inteira, e você volta pro começo.', expr: 'worried' },
    { say: 'veu', text: 'Mas o eco não repete o que não vê. Me chama *perto do fim* e a gente passa escondido.', expr: 'happy' },
  ],

  coxias_eco: [
    { sfx: 'holofote_pega' },
    { say: 'narrador', text: '~…coxia… coxia… coxia…~' },
    { say: 'rosinha', text: 'O eco viu a gente! O corredor… começou de novo?!', expr: 'worried' },
    { fade: 'out', time: 0.4 },
    { goto: 'coxias_1', spawn: [-11.3, 2], face: 1 },
    { fade: 'in', time: 0.4 },
  ],

  coxias_passou: [
    { set: 'coxias_ok' },
    { sfx: 'veu' },
    { say: 'veu', text: 'Shhh… passamos. O eco nem percebeu.', expr: 'happy' },
  ],

  contrarregra: [
    { music: null },
    { sfx: 'baque' }, { shake: 0.3 },
    { spawn: 'contrarregra', rig: 'contrarregra', at: [6, 1.4], clip: 'idle', face: -1 },
    { say: 'contrarregra', text: '*Nhéc, nhéc.* Mudança de cenário! Mudança de cenário! Vocês estão no cenário errado!', expr: 'angry' },
    { say: 'veu', text: 'Seu Bento, o maquinista! Puseram fios nele… ele virou marionete!', expr: 'worried' },
    { say: 'contrarregra', text: 'Quem puxa os fios manda trocar *tudo*: nomes, rostos, finais. Figurantes, em cena!', expr: 'angry' },
    { remove: 'contrarregra' },
    { battle: ['contrarregra'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'contrarregra_vencido' },
    { spawn: 'contrarregra_fim', rig: 'contrarregra', at: [6, 1.4], clip: 'idle', face: -1 },
    { expr: 'contrarregra_fim', e: 'hurt' },
    { say: 'contrarregra_fim', text: 'Os fios… arrebentaram. Ai, minhas juntas de papelão. Obrigado, garoto. Os fios vinham do urdimento, de onde *ela* está.', expr: 'neutral' },
    { remove: 'contrarregra_fim' },
    { say: 'rosinha', text: 'Os holofotes apagaram e os painéis subiram. Salve no Marcador antes!', expr: 'neutral' },
    { music: 'coxias' },
  ],

  chefe_teatro: [
    { music: null },
    { cam: [0, 0], time: 1.2 },
    { sfx: 'plateia' }, { shake: 0.2 },
    { spawn: 'mascara', rig: 'mascara_dupla', at: [0, -1.4], clip: 'idle', face: -1 },
    { expr: 'mascara', e: 'riso' },
    { say: 'mascara', text: '^Plateia! Finalmente! Riam! RIAM!^', expr: 'riso' },
    { expr: 'mascara', e: 'pranto' },
    { say: 'mascara', text: '^…ninguém ri. Ninguém chora. Ninguém sabe quem eu sou. Então eu serei *todos* vocês.^', expr: 'pranto' },
    { say: 'veu', text: 'Era a primeira atriz da casa! O Selo no broche fez ela trocar tanto de rosto que esqueceu o dela.', expr: 'worried' },
    { say: 'rosinha', text: 'A máscara *gira a cada rodada*. *Riso* tem espinhos, nada de Carimbo. *Pranto* chora em cima da Pena. E ela rouba o rosto do parceiro: defesa perfeita!', expr: 'worried' },
    { remove: 'mascara' },
    { battle: ['mascara_dupla'], boss: true, music: 'chefe_teatro', noFlee: true },
    { set: 'mascara_vencida' },
    { spawn: 'mascara_livre', rig: 'mascara_dupla', at: [0, -1.4], clip: 'idle', face: -1 },
    { expr: 'mascara_livre', e: 'neutral' },
    { sfx: 'grampeia' },
    { vfx: 'brilho', at: [0, 2.6, -1], scale: 2 },
    { music: 'fim_prologo' },
    { say: 'mascara_livre', text: 'Riso de um lado, pranto do outro… e no meio, uma rachadura. Acho que é aí que eu moro.', expr: 'neutral' },
    { say: 'mascara_livre', text: 'Esta página estava presa no meu broche. Levem. E voltem para a estreia: vou fazer uma peça sobre um garoto que quase perdeu o nome.', expr: 'neutral' },
    { give: 'pagina_teatro', quiet: true },
    { selo: 4, atlas: 'atlas_cortina' },
    { set: 'cap4_fim' },
    { quest: 'ensaio', op: 'done' },
    { fade: 'out', time: 0.6 },
    { goto: 'praca', spawn: [0, 1.2], face: 1 },
    { fade: 'in', time: 0.6 },
    { cam: [0, -0.5], time: 1 },
    { anim: 'tomo', clip: 'throw', once: true },
    { sfx: 'pagina' },
    { prop: 'monumento', part: 'page_teatro', show: true },
    { vfx: 'dourados', at: [-1.6, 3.0, -2.4], scale: 1.4 },
    { sfx: 'restaura' },
    { say: 'veu', text: 'O teatro desenhado no canto do livro, com cortina e lua… bonito. Bem baixinho, pra ninguém ver.', expr: 'happy' },
    { say: 'rosinha', text: 'Quatro Selos! Metade do Atlas. Próxima página: o *Arquipélago de Tinta*. Dizem que lá o mar é de nanquim.', expr: 'happy' },
    { chapterEnd: 4 },
    { cam: null },
  ],
};
