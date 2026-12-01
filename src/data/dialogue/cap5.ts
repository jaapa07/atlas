/** Capítulo 5 — Arquipélago de Tinta: um mar de nanquim engole as ilhas. */
import type { Step } from '../script';
import { CAP2 } from './cap2';
import { CAP4 } from './cap4';

export const CAP5: Record<string, Step[]> = {
  barco_cais: [{
    if: 'cap4_fim',
    then: [
      { say: 'rosinha', text: 'O barquinho de jornal! Ele agora conhece dois caminhos: o Deserto dos Relógios e o *Arquipélago de Tinta*.', expr: 'happy' },
      {
        choice: ['“Para o Arquipélago de Tinta.”', '“Para o Deserto dos Relógios.”', '“Agora não.”'],
        branches: [
          [{ sfx: 'dobra' }, { fade: 'out', time: 0.6 }, { goto: 'porto', spawn: [-10.6, 2], face: 1 }, { fade: 'in', time: 0.6 }],
          [{ sfx: 'dobra' }, { fade: 'out', time: 0.6 }, { goto: 'dunas', spawn: [-8.5, 1.6], face: 1 }, { fade: 'in', time: 0.6 }],
          [],
        ],
      },
    ],
    else: CAP2.deserto_fechado,
  }],

  monumento: [{
    if: 'cap4_fim',
    then: [{ say: 'rosinha', text: 'Quatro páginas e um teatrinho no canto. O *Arquipélago de Tinta* se chega de barco: o do Cais, na ponta do píer.', expr: 'happy' }, ...CAP4.monumento],
    else: CAP4.monumento,
  }],

  porto_chegada: [
    { set: 'porto_chegou' },
    { music: 'arquipelago' },
    { card: 'Capítulo 5 — Arquipélago de Tinta', sub: 'Ilhas de papel aquarela num mar que era azul. Desde que o tinteiro da gruta rachou, o nanquim sobe um pouco a cada maré.' },
    { say: 'coral', text: 'Ahoy, gente seca! Desceram bem na hora: amanhã este cais já vai estar meio palmo debaixo de nanquim.', expr: 'neutral' },
    { say: 'coral', text: 'Capitã Coral, balsa do arquipélago. Ou era, até a tinta grudar no meu casco. Agora só ando.', expr: 'neutral' },
    { say: 'rosinha', text: 'O mar está todo preto… é tinta de verdade?', expr: 'worried' },
    { say: 'coral', text: 'Nanquim puro. Vem da *Gruta do Tinteiro*, depois do recife. Dizem que tem uma serpente lá dentro bebendo e cuspindo tinta.', expr: 'neutral' },
    { say: 'coral', text: 'E na *Praia*, ali à direita, uma caranguejinha ficou presa debaixo de uma pedra de borrão. Se alguém atravessa esses canais, é ela.', expr: 'neutral' },
    { quest: 'pirata', op: 'start' },
  ],

  coral: [{
    if: 'leviata_vencido',
    then: [{ say: 'coral', text: 'Olha o mar! Azul de novo, com um restinho de nanquim nas ondas. Fica bonito, não fica? Igual desenho antigo.', expr: 'happy' }],
    else: [{
      if: 'mata_borrao_vencido && !pirata_ok',
      then: [
        { say: 'coral', text: 'O Mata-Borrão de molho? Então era ele que chupava a tinta dos meus mapas! Tome, eu ia dar isto ao primeiro marinheiro valente.', expr: 'happy' },
        { set: 'pirata_ok' }, { quest: 'pirata', op: 'done' },
      ],
      else: [{
        if: 'item:concha_mapa>=1 && !concha_ok',
        then: [{ say: 'coral', text: 'Minha concha-mapa! Foi meu avô quem pintou o arquipélago aí dentro. Obrigada, grumete.', expr: 'happy' }, { take: 'concha_mapa' }, { set: 'concha_ok' }, { quest: 'concha', op: 'done' }],
        else: [
          { say: 'coral', text: 'Um pirata de mata-borrão anda roubando tinta dos barcos no *Naufrágio*, atrás do recife. E a serpente na gruta… uma coisa de cada vez.', expr: 'neutral' },
          { if: '!concha_pedido', then: [{ say: 'coral', text: 'Ah, e se vir uma *concha com um mapinha pintado*, é minha. Caiu no recife na última maré.', expr: 'neutral' }, { quest: 'concha', op: 'start' }, { set: 'concha_pedido' }] },
        ],
      }],
    }],
  }],

  saveiro: [
    { say: 'saveiro', text: 'Mercado Flutuante! Tudo guardado no papo, tudo seco. Bom, quase seco.', expr: 'happy' },
    { shop: 'saveiro' },
  ],

  concha_porto: [{ say: 'narrador', text: 'Uma concha de papelão do tamanho de um chapéu. Lá dentro, alguém escreveu: *"maré alta, tinta alta"*.' }],

  pinca_encontro: [
    { music: null },
    { cam: [-5, 0], time: 0.8 },
    { spawn: 'pinca', rig: 'pinca', at: [-6.2, -0.4], clip: 'sleep', face: 1 },
    { say: 'narrador', text: '~Ô de cima! Ô de fora! Alguém tira essa pedra das minhas pernas? Eu sei nadar, mas não sei levantar pedra!~' },
    { say: 'rosinha', text: 'Uma caranguejinha presa debaixo da pedra manchada!', expr: 'worried' },
    { spawn: 'gota_a', rig: 'gota', at: [-3.6, 1.2], clip: 'idle', face: -1 },
    { spawn: 'gota_b', rig: 'gota', at: [-2.8, 2.4], clip: 'idle', face: -1 },
    { say: 'rosinha', text: 'E essas gotas estão de guarda! Derruba elas!', expr: 'worried' },
    { remove: 'gota_a' }, { remove: 'gota_b' },
    { battle: ['gota', 'gota'], noFlee: true },
    { anim: 'tomo', clip: 'stamp_air', once: true },
    { sfx: 'carimbo' }, { shake: 0.2 },
    { prop: 'rocha_pinca', part: 'main', show: false },
    { vfx: 'poeira', at: [-6.4, 0.4, -1.6], scale: 2 },
    { set: 'pinca' },
    { anim: 'pinca', clip: 'victory' },
    { say: 'pinca', text: 'Livre! Livrinha! Valeu, chefe! *Pinça Maré*, marinheira de primeira, caranguejo de segunda: ando de lado.', expr: 'happy' },
    { say: 'pinca', text: 'Era eu que levava o pessoal de ilha em ilha nas costas. Mas aí a tinta subiu, o Leviatã acordou e um pirata me prendeu aqui pra ninguém mais atravessar.', expr: 'worried' },
    { say: 'pinca', text: 'Querem ir até a Gruta? Então sobe! Num poste de atracação, eu viro jangada e levo vocês por cima do nanquim.', expr: 'happy' },
    { partner: 'pinca' },
    { tutorial: 'navegar' },
    { music: 'arquipelago' },
    { cam: null },
  ],

  faroleiro: [{
    if: 'item:rede_farol>=1 && !farol_aceso',
    then: [
      { say: 'faroleiro', text: 'A lente! Presa na rede! Então foi o pirata… Deixa eu encaixar. Segura aqui, menino.', expr: 'happy' },
      { take: 'rede_farol' },
      { sfx: 'restaura' }, { set: 'farol_aceso' },
      { prop: 'farol', part: 'luz', show: true },
      { vfx: 'brilho', at: [8.6, 5, -2.8], scale: 2.4 },
      { say: 'faroleiro', text: 'Aceso! Agora os barcos acham o caminho de volta, mesmo com o mar preto. Tome, é um emblema do tempo em que eu navegava.', expr: 'happy' },
      { quest: 'farol', op: 'done' },
    ],
    else: [{
      if: 'farol_aceso',
      then: [{ say: 'faroleiro', text: 'Toda noite eu subo e conto os barcos. Ontem foram três. Hoje, quatro. Amanhã, quem sabe, o seu.', expr: 'happy' }],
      else: [
        { say: 'faroleiro', text: 'Vovó Luzia, faroleira. O farol apagou quando um pirata levou a *lente* enroscada numa rede de pesca.', expr: 'neutral' },
        { say: 'faroleiro', text: 'Deve estar no navio dele, no *Naufrágio*. Atrás do recife, subindo pelo fundo da ilhota do meio.', expr: 'neutral' },
        { quest: 'farol', op: 'start' },
      ],
    }],
  }],

  bau_retalho_nau: [{ say: 'pinca', text: 'Um *Retalho Raro*! Com isso a Oficina reforça minha casca. Pinça nível dois, aí vou eu!', expr: 'happy' }],

  mata_borrao: [
    { music: null },
    { sfx: 'respingo' },
    { spawn: 'capitao', rig: 'mata_borrao', at: [5, 1.2], clip: 'idle', face: -1 },
    { say: 'mata_borrao', text: 'Arrr! Visitas! E que tinteiro cheio vocês carregam… *slurp*. Capitão Mata-Borrão, colecionador de manchas.', expr: 'neutral' },
    { say: 'pinca', text: 'Foi ele que me prendeu na pedra! E roubou a lente do farol!', expr: 'worried' },
    { say: 'mata_borrao', text: 'Roubei nada. *Absorvi.* Tudo que molha em mim fica em mim. Inclusive essa sua Pena, menino.', expr: 'angry' },
    { say: 'rosinha', text: 'Ele *bebe tinta*: Pena e técnicas de tinta vão curar ele! Carimbo, itens e a Pinça!', expr: 'worried' },
    { remove: 'capitao' },
    { battle: ['mata_borrao'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'mata_borrao_vencido' },
    { spawn: 'capitao_fim', rig: 'mata_borrao', at: [5, 1.2], clip: 'idle', face: -1 },
    { expr: 'capitao_fim', e: 'hurt' },
    { say: 'capitao_fim', text: 'Encharcado… pesado demais pra navegar. Tá bom, tá bom. Pega o que é teu. O resto da tinta eu devolvo pro mar.', expr: 'hurt' },
    { remove: 'capitao_fim' },
    { music: 'arquipelago' },
  ],

  gruta_entrada: [
    { set: 'gruta_entrou' },
    { say: 'pinca', text: 'A Gruta do Tinteiro. Lá no fundo tem um poço… e um tinteiro do tamanho de uma casa, rachado. Daí vem todo o nanquim.', expr: 'worried' },
    { say: 'pinca', text: 'Os canais aqui são fundos. Poste em poste, chefe. Sem pressa.', expr: 'neutral' },
  ],

  polvo: [
    { music: null },
    { sfx: 'carimbo' }, { sfx: 'carimbo' }, { shake: 0.2 },
    { spawn: 'polvo', rig: 'polvo', at: [6.4, 1.2], clip: 'idle', face: -1 },
    { say: 'polvo', text: '*Tum-tum-tum-TUM.* PROPRIEDADE DO ENCADERNADOR. *Tum.* Vocês também. *Tum-tum.*', expr: 'angry' },
    { say: 'pinca', text: 'O Seu Octávio, guardião da gruta! Ele carimba em ritmo: *quatro carimbos, sugar tinta, Carimbão*. Conta comigo!', expr: 'worried' },
    { remove: 'polvo' },
    { battle: ['polvo'], boss: true, music: 'minichefe', noFlee: true },
    { set: 'polvo_vencido' },
    { spawn: 'polvo_fim', rig: 'polvo', at: [6.4, 1.2], clip: 'idle', face: -1 },
    { expr: 'polvo_fim', e: 'hurt' },
    { say: 'polvo_fim', text: 'Oito braços e nenhum juízo… Desculpem. O carimbo dele grudou em todos. Lá dentro, o Leviatã engoliu o Selo. Cuidado com a maré.', expr: 'neutral' },
    { remove: 'polvo_fim' },
    { say: 'rosinha', text: 'Salve no Marcador antes de entrar no poço!', expr: 'neutral' },
    { music: 'gruta' },
  ],

  chefe_arquipelago: [
    { music: null },
    { cam: [0, 0], time: 1.2 },
    { sfx: 'respingo' }, { sfx: 'chuva' }, { shake: 0.35 },
    { spawn: 'leviata', rig: 'leviata', at: [0, -1.4], clip: 'idle', face: -1 },
    { say: 'leviata', text: '^Mais… tinta… Tudo de uma cor só. Ilha nenhuma. Mapa nenhum. Só o mar.^', expr: 'angry' },
    { say: 'pinca', text: 'Era um peixinho de nanquim do tinteiro! Engoliu o Selo e cresceu, cresceu…', expr: 'worried' },
    { say: 'rosinha', text: 'A *maré troca de lado a cada duas rodadas*. Do nosso lado: nada de Carimbo, e o nanquim fere. Do lado dele: *submerso, sem defesa*!', expr: 'worried' },
    { say: 'pinca', text: 'E a minha *Bolha* segura a maré do nosso lado. Bora!', expr: 'happy' },
    { remove: 'leviata' },
    { battle: ['leviata'], boss: true, music: 'chefe_arquipelago', noFlee: true },
    { set: 'leviata_vencido' },
    { prop: 'tinteiro', part: 'cheio', show: false },
    { prop: 'tinteiro', part: 'tampa', show: false },
    { spawn: 'peixinho', rig: 'peixe_voador', at: [0, 0], clip: 'idle', face: -1 },
    { sfx: 'grampeia' },
    { vfx: 'brilho', at: [0, 1.6, 0], scale: 2 },
    { music: 'fim_prologo' },
    { say: 'peixinho', text: '^…blub? Eu era deste tamanho? Que alívio. Tava ficando sem lugar pra nadar.^', expr: 'neutral' },
    { say: 'pinca', text: 'O tinteiro esvaziou! O mar vai clarear de pouquinho em pouquinho.', expr: 'happy' },
    { give: 'pagina_arquipelago', quiet: true },
    { selo: 5, atlas: 'atlas_mare' },
    { set: 'cap5_fim' },
    { fade: 'out', time: 0.6 },
    { goto: 'praca', spawn: [0, 1.2], face: 1 },
    { fade: 'in', time: 0.6 },
    { cam: [0, -0.5], time: 1 },
    { anim: 'tomo', clip: 'throw', once: true },
    { sfx: 'pagina' },
    { prop: 'monumento', part: 'page_arquipelago', show: true },
    { vfx: 'dourados', at: [1.6, 3.0, -2.4], scale: 1.4 },
    { sfx: 'restaura' },
    { say: 'pinca', text: 'Olha as ilhazinhas no canto da página! Eu tô ali, ó. Aquele pontinho coral.', expr: 'happy' },
    { say: 'rosinha', text: 'Cinco Selos! Próximo destino: a *Ferrovia de Cristal*. Dizem que um passageiro sumiu do trem noturno…', expr: 'neutral' },
    { chapterEnd: 5 },
    { cam: null },
  ],
};
