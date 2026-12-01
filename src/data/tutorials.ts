/** Tutorial cards. {a} {b} {x} {y} {start} {run} are replaced with the current device's button labels. */
export const TUTORIALS: Record<string, { title: string; lines: string[] }> = {
  mover: { title: 'Andar pelo Atlas', lines: ['Mova-se com {dirs}. Segure {run} para correr.', '{a} pula. {x} conversa, examina e carimba.', '{y} pede uma dica para a Rosinha. {start} abre o fichário.'] },
  pena: { title: 'Pena de Cartógrafo', lines: ['Perto de um *rasgo*, *segure {b}* para redesenhar o que foi apagado.', 'Cada rasgo gasta *Nanquim*. Potes azuis pelo caminho enchem a reserva.'] },
  carimbo: { title: 'Carimbo', lines: ['Aperte {x} longe de pessoas para *carimbar* o chão.', 'Carimbe placas, caixotes e inimigos: acertar um inimigo antes da luta dá o *primeiro golpe*.'] },
  salvar: { title: 'Marcador de Página', lines: ['Toque um *Marcador* com {x} para salvar.', 'Ele também restaura todo o seu *Vigor* e *Tinta*, e reabastece 1 Nanquim.'] },
  sanfona: { title: 'Técnica: Dobra Sanfona', lines: ['Custa 3 de *Tinta*. Alterne *← →* o mais rápido que puder.', 'Atinge *todos* os inimigos no chão.'] },
  parceiro: { title: 'Parceiro: Besouro Ferrolho', lines: ['Ferrolho anda com você e luta no Atlas: depois do seu turno, *ele* age, com ataque, técnica ou suporte.', 'No mapa, aperte {y} de frente para um *bloco* ou um *ferrolho de mecanismo*: ele investe e empurra ou aciona — até do outro lado de um vão.', 'Sem nada por perto, {y} ainda pede uma dica para a Rosinha.'] },
  empurrar: { title: 'Empurrar blocos', lines: ['Fique *atrás* do bloco, virado para ele, e aperte {y}.', 'O bloco desliza até bater em algo. Placas de peso seguram portões abertos.'] },
  revelar: { title: 'Parceira: Areia Fennec', lines: ['Perto de uma *marca na areia*, aperte {y}: Fennec lê a inscrição e revela lajes, pontes e baús escondidos.', 'Na batalha, a *Leitura de Rastros* tira 1 de Defesa do inimigo até o fim da luta.', 'No fichário, na aba *Equipe*, você escolhe qual parceiro acompanha você.'] },
  planar: { title: 'Parceira: Pipa Andorinha', lines: ['Na *beirada de um vão*, de frente para o outro lado, aperte {y}: Pipa segura o cachecol e plana com você.', 'Na batalha, a *Rajada* derruba quem voa e quem está no alto do palco.'] },
  ocultar: { title: 'Parceira: Véu Mariposa', lines: ['Perto de um *holofote*, aperte {y}: a Véu cobre vocês com as asas e ninguém os vê por alguns segundos, nem holofotes, nem inimigos do mapa.', 'Na batalha, o *Pó de Sombra* faz todos errarem e o *Casulo* esconde o grupo do próximo golpe.'] },
  rumo: { title: 'Técnica: Rumo Certeiro', lines: ['Custa 2 de *Tinta*. Mova a mira e confirme com {a} quando ela cruzar o alvo.', 'Fura a *defesa* e acerta *voadores*. No centro do alvo, +1 de dano.'] },
};
