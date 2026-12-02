# PROGRESS — Atlas das Dobras

> Fonte de verdade do escopo: [`PROMPT_MESTRE.md`](PROMPT_MESTRE.md). Este arquivo registra o que foi entregue, o que foi verificado de fato e onde retomar.

## Milestone atual

Todo o conteúdo do documento está **implementado** (M1 a M10): prólogo, 8 capítulos, 7 parceiros, pós-jogo.
A **verificação jogável no navegador** cobre o prólogo até o primeiro salvamento (e2e do repositório), o Capítulo 1 inteiro e o Capítulo 4 inteiro; os capítulos 2, 3 e 5 a 8 foram verificados por build, validador, testes unitários e uma visita automática sala a sala, **não** jogados de ponta a ponta.

| Milestone | Conteúdo | Verificação |
|---|---|---|
| M1 Prólogo | ✅ | navegador: título → intro → Oficina → Pena → batalha tutorial; derrota/retorno |
| M2 Bosque | ✅ | navegador: trilha, aldeia, loja, bloco/placa, ferrolho, escada, Guilhotina e Guardião (precisão *Assistida*), cena final e página no monumento |
| M3 Deserto, M4 Cidade | ✅ | roteiros escritos, não executados |
| M5 Teatro | ✅ | navegador: capítulo inteiro (precisão *Assistida*), ver tabela abaixo |
| M6 Arquipélago, M7 Ferrovia, M8 Montanha, M9 Arquivo | ✅ | build + validador + visita sala a sala |
| M10 Torre, galerias, Ateliê, acessibilidade | ✅ | build + validador (torre, receitas, galeria de som) |

## M1 — requisitos e situação

| Requisito | Situação | Onde |
|---|---|---|
| Tela de título com o Atlas animado | ✅ Atlas fechado na mesa, logo de letras recortadas (HTML/CSS), abre com câmera + virada de página | `src/main.ts`, `src/style.css` |
| Vila do Compasso com 4 telas | ✅ Cais, Praça, Rua da Oficina, Largo da Biblioteca | `src/data/rooms.ts` |
| Porão da Biblioteca | ✅ 3 salas: Estantes Caídas (mezanino + escada), Corredor dos Arquivos (enigma das placas + portão), Câmara do Casulo (chefe) | `src/data/rooms.ts` |
| Tomo e Rosinha com arte, expressões e animações | ✅ SVG em partes, 3 expressões + boca de fala cada; 26 clipes humanos, 6 da Rosinha | `assets/art/characters`, `src/data/anims.ts` |
| Movimento, salto, interação, Pena, Carimbo | ✅ plataformas, rampas, colisão por retângulos; Carimbo quebra caixotes, aperta placas e dá primeiro golpe | `src/world/world.ts` |
| Restauração com Nanquim de campo | ✅ segurar Pena perto de um rasgo; ponte (rua) e escada (porão) | `world.ts: restoreTear` |
| Três inimigos com comportamentos próprios | ✅ Traça Grampeadora (voa; Pena derruba), Borrão Espinhoso (espinhos; Carimbo machuca), Clipe Saltitante (defesa 1; Carimbo vira) | `src/data/enemies.ts`, `src/battle/battle.ts` |
| Combate com os 5 comandos | ✅ momento exato (Carimbo), segurar e soltar (Pena), sequência (Rascunho Rápido), alternância (Dobra Sanfona e Fugir), mira (Rumo Certeiro e Bolinha) | `src/battle/commands.ts` |
| Defesa ativa, recompensas, transições | ✅ defesa ok/perfeita com contra-ataque; Marcos com anti-grind, Folhas e itens; virada de página exploração ↔ batalha | `battle.ts`, `rules.ts`, `view.ts` |
| Livro pop-up e Plateia de Marginália | ✅ Atlas abre (capa e páginas giram na lombada), cenário pop-up, 8 rabiscos que se levantam com o Medidor de Margem, arremessos de borracha/tachinha com comando | `battle.ts` |
| Chefe Traça-Rainha e fim do prólogo | ✅ 3 fases: voo (só Pena/Rumo alcançam), armadura de grampos (só trinca com defesa perfeita), fúria (no chão, dois ataques por turno, troca de música); invoca traças; cena final no monumento | `battle.ts: boss*`, `dialogue/prologo.ts` |
| HUD, diálogos, pausa, opções, acessibilidade | ✅ fitas de papel no topo; balões com retrato montado das partes; fichário com 5 abas; opções de áudio, texto, contraste, tremor, precisão e remapeamento | `src/ui/*` |
| Salvamento e carregamento | ✅ 3 cadernos, Marcadores de Página, versão de schema com migração, fallback em memória | `src/core/state.ts`, `ui/menus.ts` |
| Seis faixas musicais + SFX de base | ✅ 10 faixas (título, vila, porão, batalha, chefe, chefe-fúria, vitória, derrota, fim do prólogo, nível) e 84 SFX, incluindo 21 vozes de lápis | `assets/music`, `assets/sfx` |
| Teclado, toque e gamepad | ✅ teclado e toque testados no navegador; gamepad implementado pela Gamepad API, **não testado com controle físico** | `src/core/input.ts`, `ui/menus.ts` |

### Decisões tomadas no M1
- **Animação em TS tipado** (`src/data/anims.ts`), não em JSON: o documento aceita “JSON/TS tipados” e o TS valida a forma dos clipes no build.
- **Partituras em TS** (`assets/music/src/*.ts`) → MIDI → FluidSynth. A composição é nota a nota; os ajudantes `figure`/`bass`/`pads` só escrevem por extenso padrões de acompanhamento definidos à mão em cada faixa.
- **SFX sintetizados uma vez no build** (permitido pela §7), salvos como OGG. Não há síntese em tempo real.
- **Técnica de Atlas no prólogo**: o documento liga as Técnicas de Atlas aos Selos, mas o Medidor de Margem precisa funcionar já no M1. A primeira técnica, *Chuva de Recortes*, vem da Rosinha ao entrar no grupo. As outras 5 serão ligadas aos Selos dos capítulos.
- **Rosinha não luta**: ela é a guia. Examina inimigos (ação gratuita), dá dicas e participa do *Rumo Certeiro* e da *Chuva de Recortes*. Parceiros de combate começam no M2.
- **Inimigos derrotados não reaparecem**: evita grind e mantém a vila calma depois do prólogo.

## Verificações executadas (resultados reais)

| Verificação | Resultado |
|---|---|
| `npm run build` (rasteriza → valida conteúdo → `tsc` estrito → Vite) | ✅ passa; validador: 55 salas, 109 roteiros, 80 rigs, 174 SFX, 29 músicas, 213 artes, sem referências quebradas |
| `npm test` (Vitest) | ✅ 17/17 (regras de combate, condições incluindo `\|\|`, save/migração, integridade do conteúdo: toda saída leva a sala existente e todo spawn cai em área caminhável) |
| Playwright: título → novo jogo → intro inteira → Praça → Rua → Oficina (Pena) → redesenhar rasgo → batalha tutorial vencida | ✅ jogado de ponta a ponta com o bot reagindo aos comandos |
| Playwright Bosque: Trilha → Aldeia (diálogo da Faísca, loja do Castanho: compra debitou as Folhas) → Trilha do Musgo | ✅ |
| Playwright Trilha do Musgo: Ferrolho empurra o bloco duas vezes (0,2 → 2,2 → 4,2) até a placa de pressão | ✅ (posição do bloco lida do jogo) |
| Playwright Raiz Oca: Ferrolho aciona o ferrolho através das raízes e o portão abre; Pena redesenha a escada; Tomo sobe a rampa até a plataforma (y = 1,3) | ✅ depois das correções abaixo |
| Playwright: derrota na luta contra o Mestre Guilhotina → volta à sala salva com Vigor cheio | ✅ (a derrota aconteceu de verdade: o bot usava só a Pena, que não fere Defesa 1) |
| `npm run e2e` (tests/e2e/play.mjs, Playwright, 960×540, `?ts=3&noenc`) | ✅ 10/10: título → intro → Praça → Rua → Oficina (Pena) → rasgo redesenhado → batalha tutorial com comandos reais → Largo → salvar no Marcador → recarregar → continuar no Largo; sem erros de página |
| Visita automática às 41 salas dos capítulos 4–8 e da Torre (carrega um caderno em cada sala, espera, captura) | ✅ 41/41 carregaram na sala certa, sem erros de página; único aviso (clipe *walk* das criaturas voadoras do conjunto *mariposa*) corrigido; vagões com o fundo alto demais corrigidos |
| Capítulo 1 até o fim (precisão *Assistida*) | ✅ Mestre Guilhotina e Guardião de Casca vencidos (a casca abriu com defesa perfeita), cena final, página no monumento, volta à Praça |
| Capítulo 4 (Teatro) de ponta a ponta (precisão *Assistida*, `?noenc`) | ✅ viagem pelo Atlas da Praça → Bilheteria → Plateia (resgate da Véu e luta) → holofote **pega** o Tomo e devolve ao começo → com o **véu** atravessa os dois holofotes → Palco (Eco vencido) → Coxias: chegar ao fim **sem véu repete a coxia**, **com véu** passa → Contrarregra vencido → Urdimento (Máscara Dupla vencida) → `cap4_fim`, Selo 4, *Cortina Final*, capítulo 5, de volta à Praça |
| Capturas inspecionadas | título, cais, praça, rua, oficina, batalha tutorial, aldeia, loja, musgo (bloco e placa), Raiz Oca (portão aberto, escada), batalhas no bosque; folhas de contato da arte dos capítulos 4, 5 e 6 |

### Bugs encontrados pelos playtests e corrigidos
- Holofotes sem condição de desligamento nasciam apagados (o teste de condição vazia retorna verdadeiro): o verbo da Véu não era necessário. Corrigido.
- Portões abertos por história (painéis do Palco e das Coxias) só sumiam ao reentrar na sala: o passo `set` agora atualiza os cenários condicionais.
- Páginas do Atlas da Praça podiam ficar atrás da página rasgada (partes no mesmo plano).
- Lutas longas demais no fim do jogo (golpes básicos sem progressão): curva dos Selos.
- Clipes faltando em tipos de corpo (fala dos chefes, caminhada/salto dos voadores, mergulho dos gigantes): clipes novos e substituto mais próximo.
- Escadas redesenhadas pela Pena não eram alcançáveis (rampa fora da área caminhável) — afetava Porão, Raiz Oca, Pirâmide e Torre.
- Turno do parceiro podia travar (todas as fichas desativadas sem Tinta contra voadores): nova ficha *Fôlego*.
- Patrulha da Trilha do Musgo pegava o jogador no ponto do quebra-cabeça; spawn do Mirante caía no vão; Remendo usado no mapa curava o Tomo em vez do parceiro.

### Desempenho
Medido **só** no ambiente desta sessão: Chromium headless com **renderização WebGL por software (SwiftShader), sem GPU**. 1280×720: ~6–7 fps; 960×540: ~8–11 fps. Esse número reflete a CPU emulando a GPU, não um notebook comum. Com essa taxa o jogo roda a ~1/3 da velocidade real, porque o passo de tempo é limitado a 50 ms por quadro, o que é intencional. **O critério de 60 fps em notebook comum ainda não foi validado** e precisa de uma máquina com GPU.

## M2 — requisitos e situação

| Requisito | Situação | Onde |
|---|---|---|
| Bosque das Lanternas completo | ✅ 8 salas: Trilha (resgate do Ferrolho), Aldeia dos Vaga-lumes (vila segura, loja, marcador), Trilha do Musgo (enigma do bloco), 2 ramos (Clareira das Samambaias, Lagoa das Vitórias-Régias), masmorra Raiz Oca (2 salas), Coração da Raiz (chefe) | `src/data/rooms_bosque.ts` |
| Besouro Ferrolho | ✅ SVG em partes, 3 expressões, 14 clipes, 4 golpes (Chifrada, Casco Giratório, Lampião de Bolso, Tranca Total no nível 2), verbo de campo *Empurrar* (blocos e ferrolhos à distância), 3 níveis via Retalhos Raros com acessório visível | `data/partners.ts`, `world.ts: partnerAction`, `battle.ts: partnerTurn` |
| Inimigos do capítulo | ✅ 5 espécies com mecânicas próprias (Vagalume acende e dobra o dano; Galho espinhento; Lagarta ataca em dois tempos; Coruja ofusca e encurta a defesa; Tatu de defesa 2 que vira) | `data/enemies.ts` |
| Minichefes | ✅ Mestre Guilhotina (mede → Corte Reto de 4) e Mariposa-Lampião (Pena trinca o vidro e tira a defesa) | `battle.ts` |
| Chefe | ✅ Guardião de Casca: casca de defesa 3 que só abre com defesa perfeita, chama raízes, fúria com dois ataques por turno | `battle.ts` |
| Emblemas (12) | ✅ equipáveis com Selos, aba *Emblemas* no fichário, efeitos ligados ao combate e ao mapa | `data/badges.ts`, `core/party.ts` |
| Itens (10) | ✅ 4 do prólogo + 6 novos (Bolo de Fubá, Tinteiro Duplo, Chá-Mate, Remendo, Confete, Vaga-luz) | `data/items.ts` |
| Lojas | ✅ Mascate do Castanho (Bosque) e Papelaria da Tecla (Vila, reaberta) | `data/shops.ts`, `ui/menus.ts: shopMenu` |
| Subir de nível | ✅ (desde o M1) escolha de +5 Vigor / +5 Tinta / +3 Selos | `battle/rules.ts` |
| Quadro de Pedidos (4) | ✅ Envelopes da Tecla, Óculos da Bibliotecária, A Lagoa Acesa, Chapéu Novo do Gaspar | `data/quests.ts` |
| Mudança do hub | ✅ página do Bosque no monumento, Lume visita a Praça, Papelaria reabre, Quadro na Praça, lanternas do Bosque acesas | `rooms.ts`, `dialogue/cap1.ts` |
| Técnica de Atlas do Selo 1 | ✅ *Clarão das Lanternas* (alternância + mira; derruba voadores) | `battle.ts: doClarao` |
| Música | ✅ +4 faixas: Bosque, Raiz Oca, Minichefe, Chefe do Bosque (14 no total) | `assets/music` |

## M3 — Deserto dos Relógios (situação)

| Requisito | Situação |
|---|---|
| Região completa | ✅ 9 salas: Dunas do Desembarque, Oásis Parado (vila segura), Ruínas dos Ponteiros, ramos Acampamento das Tendas e Torre do Cuco, Pirâmide (Galeria e Câmara da Régua), Topo da Pirâmide. Acesso pelo barco na ponta do píer do Cais |
| Parceira Areia Fennec | ✅ verbo *Revelar*: lê inscrições na areia e revela lajes sobre areia movediça. Golpes: Mordida Ligeira, Leitura de Rastros (−1 defesa), Areia nos Olhos (inimigos erram), Faro Aguçado (nível 2). Troca de parceiro no fichário e na batalha |
| Inimigos | ✅ Ampulheta (vira e cura), Cacto (espinhos), Escaravelho-Relógio (defesa 2, vira), Cobra de Fita (dois tempos), Morcego de Calendário (rouba Tinta) |
| Minichefes / chefe | ✅ Cuco Desregulado, Mestre Guilhotina (2ª aparição), **Colosso de Areia**: defesa 4 até alinhar 3 relógios (Tática → Acertar Relógio, com mira) |
| Progressão | ✅ +4 emblemas, Caravana do Dromo, 4 pedidos, Técnica de Atlas *Ampulheta Invertida*, carta da Mestra Odila (história) |
| Música | ✅ Deserto, Pirâmide, Chefe do Deserto |

## M4 — Cidade Suspensa (situação)

| Requisito | Situação |
|---|---|
| Região completa | ✅ 8 salas: Ancoradouro das Pipas, Praça das Pipas (vila segura), Ilhas de Varal, ramos Mirante das Nuvens e Varal de Bandeirolas, Torre dos Ventos (Escadaria e Sala das Pás), Pódio do Maestro. Acesso pela página da Cidade no Atlas da Praça |
| Parceira Pipa Andorinha | ✅ verbo *Planar*: atravessa vãos de céu entre ilhas. Golpes: Bicada em Mergulho, Rajada (derruba voadores e o palco alto), Corrente de Ar (cura e margem), Voo Rasante (nível 2) |
| Inimigos | ✅ Tesourinha Voadora, Nuvem Elétrica (espinhos), Pipa Rasgada (dois tempos, voa), Cata-Vento Tonto (vira), Balão de Papel (se enche e cura) |
| Minichefes / chefe | ✅ Gaivota-Tesoura, Mestre Guilhotina (3ª e última aparição, deixa a pista do Arquivo do Mundo), **Maestro dos Ventos**: o palco sobe e desce a cada turno (alto = só mira/Pena/Rajada) |
| Progressão | ✅ +4 emblemas, Pipas da Rabiola, 4 pedidos, Técnica de Atlas *Ventania* |
| Música | ✅ Cidade Suspensa (6/8), Torre dos Ventos, Chefe da Cidade (valsa) |

## M5 — Teatro dos Ecos (situação)

| Requisito | Situação |
|---|---|
| Região completa | ✅ 8 salas: Bilheteria (ponto seguro), Plateia, ramos Camarins e Fosso da Orquestra (alçapão), Palco, Coxias Infinitas (o eco repete a coxia para quem é visto), Varanda de Manobras, Urdimento. Acesso pela página do Teatro no Atlas da Praça |
| Parceira Véu Mariposa | ✅ verbo *Ocultar*: holofotes varrem o chão e devolvem quem pegam; véu de 6 s também esconde dos inimigos do mapa. Necessário na Plateia, nas Coxias (2 holofotes + eco) e na Varanda |
| Inimigos / minichefes / chefe | ✅ 5 espécies; Eco Sem Rosto (copia o último golpe; golpe repetido rende menos), Contrarregra Marionete (chama fantoches); **Máscara Dupla**: Riso (espinhos) ↔ Pranto (Pena escorrega) a cada rodada, e rouba a identidade do parceiro (2 turnos sem agir) |
| Progressão | ✅ 3 missões, 4 emblemas, 2 consumíveis, loja da Lantejoula, Técnica de Atlas *Cortina Final* |
| Música | ✅ Valsa dos Ecos (cravo + eco), Na Ponta dos Pés (coxias), Riso e Pranto (chefe) |
| Verificação jogável | ⏳ roteiro `t13` escrito, não executado |

## M6 — Arquipélago de Tinta (situação)

| Requisito | Situação |
|---|---|
| Região completa | ✅ 8 salas: Porto da Tinta, Praia, ramos Ilha do Farol e Baía do Naufrágio, Recife de Coral, Gruta do Tinteiro (canais, câmara), Poço do Tinteiro; mar de nanquim sob as ilhas. Acesso pelo barco do Cais (escolha de destino) |
| Parceira Pinça Maré | ✅ verbo *Navegar*: postes de atracação levam o grupo sobre o nanquim. Necessário na Praia, Farol, Recife, Gruta (2 canais) e Câmara |
| Inimigos / minichefes / chefe | ✅ 5 espécies; Capitão Mata-Borrão (Pena e técnicas de tinta o curam), Polvo Carimbador (ciclo fixo); **Leviatã de Nanquim**: a maré troca de lado a cada duas rodadas (do lado do Tomo: sem Carimbo e dano no fim da rodada; do lado dele: sem defesa) |
| Progressão | ✅ 3 missões, 4 emblemas, 2 consumíveis, loja do Saveiro, Técnica de Atlas *Maré Cheia* |
| Música | ✅ Maré de Nanquim (steel drum), Pingos no Escuro, Maré Cheia |
| Verificação jogável | ⏳ pendente |

## M7 — Ferrovia de Cristal (situação)

| Requisito | Situação |
|---|---|
| Região completa | ✅ 8 salas: Estação (ponto seguro), Plataforma 6, Túnel dos Cristais, Pátio de Manobras, Vagão-Dormitório, Vagão-Restaurante, Vagão-Cofre, Cabine. Acesso pelo beco da Rua das Oficinas |
| Parceira Turfa Toupeira | ✅ verbo *Perfurar*: paredes de papelão lacram a porta do trem, o túnel e a porta da locomotiva (3 usos obrigatórios + 2 nichos opcionais) |
| Investigação | ✅ 4 pistas; cada par de pistas tira um vagão (fase) da Locomotiva Viva (3 → 2 → 1) |
| Inimigos / minichefes / chefe | ✅ 5 espécies; Fiscal de Papelão (confere e multa), Cofre-Mímico (porta = armadura 3, aberta por defesas perfeitas ou pelo Túnel da Turfa); **Locomotiva Viva** (vagões, apito longo → Expresso dobrado) |
| Progressão | ✅ 3 missões, 4 emblemas, 2 consumíveis, quiosque da Bitoca, Técnica de Atlas *Expresso Noturno*; revelação: a passageira era a Mestra Odila |
| Música | ✅ Noturno das Sete e Quinze (metais com swing), Cabine Seis, Expresso sem Paradas |
| Verificação jogável | ⏳ pendente |

## M8 — Montanha dos Espelhos (situação)

| Requisito | Situação |
|---|---|
| Região completa | ✅ 8 salas: Sopé Gelado, Aldeia dos Reflexos, Trilha das Paredes de Gelo, ramos Lago Espelhado e Caverna de Cristal, Salão de Espelhos (galeria, trono), Pico do Regente |
| Parceiro Prisma Camaleão | ✅ verbo *Inverter*: o prisma gira a sala um quarto de volta e troca as cercas de gelo (2 usos na Trilha, 3 na Galeria, 1 na Caverna) |
| Inimigos / minichefes / chefe | ✅ 5 espécies; Iéti de Papel (casaco só racha com Carimbo perfeito e se refaz), Espelho Falante (devolve a Pena); **Regente Prismático** troca de lugar com reflexos sem sombra (as cópias não projetam sombra no livro) |
| Progressão e música | ✅ 3 missões, 4 emblemas, 2 consumíveis, loja da Dona Quartzo, *Aurora de Prisma*; 3 faixas (celesta e vidro) |

## M9 — Arquivo do Mundo (situação)

| Requisito | Situação |
|---|---|
| Região completa | ✅ 8 salas: Portal, Saguão (Fólio), Estantes Vivas I–III, Sala de Costura, Cela das Margens, Trono |
| Combinação de verbos | ✅ Ferrolho + Fennec (Estantes I), Pinça + Véu (II), Pipa + Turfa (III), Prisma (Sala de Costura); troca de parceiro pela aba *Equipe* |
| Chefe final | ✅ O Encadernador em 3 fases: Capa (armadura rasgada por defesas perfeitas), Costura (costura Técnicas ou Itens a cada rodada e o parceiro), Página em Branco (técnicas apagadas, plateia enche a Margem); Técnica de Atlas final *Atlas das Dobras* (um carimbo por parceiro) |
| Final | ✅ Mestra Odila resgatada, página do Arquivo no monumento, créditos, pós-jogo |
| Equilíbrio | ✅ Selos afiam Pena (+1 com 2, 4 e 6 Selos) e Carimbo (+1 com 3 e 6); sem isso os golpes básicos não feriam Defesa 2 nos capítulos finais e lutas como a do Contrarregra se arrastavam por dezenas de turnos |

## M10 — Conteúdo opcional e polimento (situação)

| Requisito | Situação |
|---|---|
| Torre das 50 Páginas | ✅ 50 lutas escritas à mão, descanso a cada 5, chefe e prêmio a cada 10, progresso salvo a cada 10; pelo barco do Cais após o final |
| Galerias | ✅ Arte (personagens e criaturas montados a partir das peças rasterizadas), Som (37 faixas), Bestiário (68 fichas: espécies, minichefes e chefes), Créditos; desbloqueios persistem entre cadernos |
| Ateliê de Encadernação | ✅ 15 receitas na Oficina (itens e emblemas) |
| Acessibilidade | ✅ remapeamento, gamepad e toque, precisão Normal/Ampla/Assistida (também afrouxa os holofotes), tamanho e velocidade do texto, alto contraste, reduzir tremor; sem flashes de tela cheia |
| Créditos finais | ✅ após o chefe final |

## Pedido extra — visual, animação, PC e celular (situação)
- **Tomo**: cabelo dourado arrepiado, com desenho próprio. Não copiei a bandana, as marcas no rosto nem o macacão laranja de um personagem existente.
- **Moradores animais**: os 13 humanos viraram morsa, texugo, ovelha, filhote, cabra, sapo, lontra, girafa, foca, buldogue, urso-polar, lebre e loba. Roupas, pivôs e falas continuam iguais. Conferido em prancha de revisão e na praça.
- **Cenário** (`src/data/dressing.ts`):
  - toda saída ganhou placa (com fita e cadeado quando está fechada), setas no chão e o nome do destino ao se aproximar;
  - trens nas salas da ferrovia: chegam, param, apitam e partem;
  - castelo na praça, no largo, no cais, no sopé e no portal;
  - mais árvores, escadarias e o quadro-mapa da vila (pode ser examinado).
  - Conferido em screenshots de praça, rua, largo, estação, plataforma, pátio e cais.
- **Animação**:
  - transição de 0,12 s entre clipes;
  - inclinação na direção do movimento;
  - squash & stretch no pulo e na aterrissagem;
  - cabeça que balança na fala.
  - Abertura antes do título: a praça monta-se em pop-up, o trem passa, o Tomo entra e a câmera recua; dá para pular.
- **PC/celular**:
  - PWA instalável (manifesto, ícones, service worker);
  - qualidade *Automática*/*Alta*/*Leve*;
  - tela cheia com trava em paisagem;
  - aviso para girar o aparelho em retrato;
  - controles de toque com margens de notch;
  - layout para telas baixas.
- **Verificado neste pedido**:
  - e2e 10/10 (agora passando pela abertura);
  - pular a abertura leva ao título;
  - service worker ativo (813 arquivos no cache);
  - título carrega sem rede;
  - emulação de Pixel 7 em paisagem (controles visíveis, pixel ratio 1, sem sombras) e em retrato (aviso de girar);
  - praça jogável no celular emulado sem erros.
- **Não validado**:
  - instalação real em Android/iPhone/PC;
  - a trava de orientação (exige aparelho real);
  - desempenho em celular real;
  - "Baixar para jogar offline" até 100%: só o código, sem teste ponta a ponta.

## Pedido extra 2 — árvores, castelo, GitHub Pages (situação)
- **Sacudir árvores**:
  - chegue perto de uma árvore e aperte *interagir*; ela balança e as folhas caem;
  - 1ª vez de cada árvore: 2 a 4 Folhas e 45% de chance de item;
  - depois, recarrega a cada 90 s com chance menor;
  - vale para árvore, carvalho, pinheiro, árvore de musgo, palmeira e pinheiro de gelo.
  - Verificado no navegador: folhas 9 → 12 e uma Bolinha de Papel; a 2ª sacudida respeitou a espera.
- **Castelo do Compasso** (`rooms_castelo.ts`, `dialogue/castelo.ts`):
  - entra-se pelo arco no fundo do Largo da Biblioteca;
  - Pátio: fachada com portão, armaduras, árvores sacudíveis, baú, Marcador;
  - Salão do Trono: Duquesa Capivara, personagem nova, que dá 2 Bolos de Fubá; e um baú;
  - Torre: escada rasgada para redesenhar com a Pena, inimigos e o baú com o Chá da Mestra Odila.
  - Verificado no navegador: Largo → Pátio → Salão (conversa e presente) → Torre, sem erros.
  - Não verificado: o conserto da escada e o baú do alto da torre (mesmo mecanismo do Porão, já testado lá).
- **GitHub Pages**: workflow `.github/workflows/pages.yml` publica o `dist/` a cada push.
  - Precisa de *Settings → Pages → Source: GitHub Actions*.
  - Não verificado: deste ambiente não há acesso ao github.io nem à API de Pages.

## Pedido extra 3 — papel + 3D, castelo de verdade, história maior (situação)
- **Dois modos visuais**: o mundo continua de papel. Castelo, arco do Largo, Salão do Trono, Torre, trono e as árvores da vila (árvore, carvalho, pinheiro) agora são **modelos 3D** (`src/render/models.ts`). Eles usam:
  - sombreamento cartoon em 4 faixas;
  - contorno de tinta;
  - texturas autorais repetíveis (pedra, pedra clara, telhado, madeira, casca);
  - chamas e bandeiras animadas.
  - As salas continuam citando os sprites antigos; `MODEL_FOR_SPRITE` troca pelo modelo.
- **Castelo 3D**:
  - Pátio: muralha com ameias, duas torres com telhado cônico, torre de menagem, portão em arco aberto (grade levantada, portas abertas, luz do salão no fundo), janelas, flâmulas e tochas com luz.
  - Salão: colunas, vitrais, nicho com cortina e rosa-dos-ventos, lustre com luz, trono 3D em estrado.
  - Torre: janela redonda com a vila lá embaixo, vigas, tochas e mezanino de pedra.
  - Largo: arco de pedra 3D na entrada.
  - Praça, Largo, Sopé e Portal: castelo na colina em 3D ao fundo.
- **Desempenho**: cada modelo é "assado" (uma malha por material, repetição da textura nos UVs, cópias compartilhando geometria). Medido no navegador: Pátio de 570 para 144 chamadas de desenho por quadro, Largo de 799 para 186, Praça de 652 para 184 (uma sala só de papel tem ~95–110).
- **História — Crônicas do Compasso** (`dialogue/castelo.ts`):
  - oito páginas sobre a escola do castelo, onde a Odila e o Cólofon (o Encadernador) foram aprendizes;
  - a promessa de fazer o Atlas juntos, a Grande Mancha que criou o Arquipélago de Tinta, a capa de couro, os Selos costurados por ele, a carta que não chegou, a página em branco;
  - cada Selo devolvido libera uma página (com recompensa); missão *As Crônicas do Compasso*;
  - epílogo depois do capítulo 8: Cólofon e Odila voltam à escola, e Tomo recebe o título de Cartógrafo do Compasso e o emblema Ex-Líbris.
- **Verificado no navegador**:
  - screenshots de Pátio, Salão, Torre, Largo, Praça e Rua;
  - contagem de chamadas de desenho;
  - Crônicas I a III abrindo na ordem certa e com recompensas (Chá-Mate, Tinteiro);
  - epílogo com Cólofon e Odila (diálogo completo, emblema recebido);
  - 18 testes unitários e e2e 10/10 (ver o commit).
- **Não verificado**:
  - Crônicas IV a VIII uma a uma: mesmo código, só muda o texto;
  - desempenho em celular real.

## Pedido extra 4 — entrar nas casas e bater nas árvores (situação)
- **Casas com interior 3D** (`rooms_casas.ts`, `dialogue/casas.ts`, modelos `casa_biscoita` e `casa_gaspar`):
  - porta na casa azul da Praça → **Casa da Dona Biscoita**, moradora nova, mãe do Pipoca: lareira acesa com luz, fogão com panela, louceiro, mesa, estante e janelas com cortina; ela dá 3 *Biscoitos de Mel* (item novo: cura o Tomo e o parceiro) e mais 3 depois do cap. 4;
  - porta na casa estreita da Rua → **Cabana do Seu Gaspar**: tábuas, escotilhas, timão, aquário com peixes, chapéus de jornal, beliche, baú e caixote.
- **Bater nas árvores**:
  - o comando virou "Bater na árvore", com alcance maior;
  - o Carimbo (X) também bate se a árvore estiver perto;
  - a árvore treme forte, com tremor de câmera e som.
- **Verificado no navegador**:
  - Praça → Casa da Biscoita (conversa e 3 biscoitos);
  - árvore da Rua com o X: Folhas 9 → 11;
  - Rua → Cabana do Gaspar;
  - sem erros.

## Pedido extra 5 — jogo mais longo e interativo (situação)
- **Tudo revistável** (`data/search.ts`): barris, caixotes, vasos, malas, estantes, pilhas de livros, araras, armaduras, poltronas, tocos, tendas, corais, bancos de estação… (cerca de 150 objetos).
  - *Revistar* uma vez por save.
  - Resultado fixo por objeto: vazio, com frase própria do objeto (~50%); Folhas; item comum; item forte (melhor nas regiões finais); ou uma Estrela escondida.
- **Estrelas de Papel** (`data/stars.ts`): 30 no total.
  - 18 à vista, em cantos e no alto das pedras da Serra; 12 escondidas dentro de objetos.
  - São os pedaços da memória da **Rosinha**, a Rosa-dos-Ventos do primeiro Atlas.
- **Serra das Dobras** (`rooms_serra.ts`, `dialogue/serra.ts`): entrada pela Trilha das Lanternas, depois do capítulo 1. Três salas:
  - Sopé: escalada pulando em pedras 3D;
  - Paredão das Constelações: prova com 4 placas em ordem, com pista na pedra, e um vão para pular correndo;
  - Cume: Observatório 3D e o **Mago Jabuti**, astrônomo da escola do castelo.
  - A cada 5 estrelas, o Mago devolve uma memória da Rosinha (6 cenas), com melhorias permanentes: Vigor máx. +10, Tinta máx. +7, Nanquim máx. +1, itens e 200 Folhas.
- **Missões novas**:
  - A Subida da Serra;
  - As Estrelas da Rosinha;
  - Correio do Compasso: corrente Tecla → Brochura → Biscoita → Duquesa → Gaspar → Tecla;
  - A Pipa do Pipoca: buscar no alto do Paredão.
  - (Do pedido anterior: A Receita na Chaminé e O Baú do Capitão.)
- **Controle**: tolerância de pulo de 0,12 s ao sair da beirada (coyote time).
- **Correção**: áreas andáveis das pedras agora se sobrepõem ao chão; antes não dava para subir pulando.
- **Estimativa de duração**: não medida. Os acréscimos (Serra, 30 estrelas com idas e voltas, 4 missões de entrega e revistar objetos pelo mundo) somam algumas horas à estimativa anterior de 8–12 h.
- **Verificado no navegador**:
  - escalada do Sopé (0,9 → 1,8 → 2,7) com a estrela;
  - prova das constelações abrindo o portão;
  - pulo do vão com a tolerância, até a terceira pedra e a estrela;
  - revistar na Rua;
  - QA automatizado (abaixo).

## QA geral automatizado (resultados reais)
- **Varredura das 80 salas** (save de fim de jogo, precisão assistida): em cada sala, o Tomo é posicionado diante de cada baú, caixote, objeto revistável, placa, NPC, porta e árvore, aperta interagir, e o teste confere se o controle volta.
  - As 80 salas carregaram.
  - **Bug encontrado e corrigido**: toda batalha com cenário de deserto dava erro (`parte ausente: relogio_sol:main`), inclusive nos andares da Torre das 50 Páginas, e travava o jogo. Depois da correção, batalhas reais em Dunas, Ruínas, Serra e Trilha entram, terminam e devolvem o controle, sem erros nem 404.
  - **Problema de jogabilidade corrigido**: objetos e árvores dentro da área de uma saída (corais no Porto e nas Grutas, a tenda que é a porta da Torre do Cuco) deixaram de ser interativos, porque alcançá-los tirava o jogador da sala.
  - **Falsos positivos do teste** (não são bugs):
    - Monumento e alçapão levam a outra sala (é a função deles);
    - lojas ficavam abertas porque o teste só apertava Espaço;
    - a corrida da Torre das 50 Páginas é mais longa que o limite do teste;
    - teleportes do teste caindo sobre saídas.
- **Missões: 22/22**. Receita na chaminé (do pedido até o fogo 3D apagar e o baú abrir), Correio do Compasso (6 trechos), Pipa do Pipoca, Estrelas (6 memórias com 30 estrelas; só a 1ª com 7), revistar (estrela escondida, resultado sem travar, objeto já revistado sem prompt).
- **Menus: 14/14**. Título (Opções, Galerias, Créditos), todas as abas do Fichário, fechar devolve o controle, salvar no Marcador, reabrir sem travar.
- **Erros de JavaScript**: nenhum nas rodadas de missões, menus e batalhas.

## Pendências e próximos passos
1. **Jogar de ponta a ponta** os capítulos 2, 3 e 5 a 8 e a Torre no navegador (roteiros prontos para o Deserto e a Cidade; faltam os dos capítulos 5 a 8 e da Torre). As lutas foram jogadas com precisão *Assistida* porque a renderização por software (5–9 fps) não permite acertar as janelas de tempo; com comandos reais só a batalha tutorial foi vencida pelo robô.
2. **60 fps em notebook comum**: não validado; esta sessão só tem renderização por software (SwiftShader).
3. Balanceamento fino (números de dano e Vigor por capítulo) depende de jogo humano; hoje só há a regra de progressão dos Selos e o antifarm de Marcos.

## Cobertura das metas finais

| Meta final | Feito | Meta |
|---|---|---|
| Regiões (capítulos) | 8 + prólogo | 8 |
| Parceiros recrutáveis | 7 | 7 |
| Espécies de inimigos | 43 | 40 |
| Minichefes | 16 | 16 |
| Chefes principais | 8 + chefe do prólogo | 8 |
| Emblemas | 40 | 40 |
| Consumíveis | 20 | 20 |
| Receitas | 15 | 15 |
| Missões | 30 | 30 |
| Técnicas de Atlas | 9 | 6+ |
| Faixas musicais | 37 | ~35 |
| Torre das 50 Páginas | 1 | 1 |
| Galerias | 4 | 4 |

(contagens lidas dos dados do jogo por script, não estimadas)

## Ponto de retomada
Branch `main` do `jaapa07/atlas`. Para continuar: `npm install && npm run build && npm test`, depois `npx vite preview --port 4173`.
Parâmetros de teste: `?ts=3` (três subpassos de lógica por quadro, para máquinas sem GPU) e `?noenc` (sem encontros no mapa, para testar travessias e quebra-cabeças separados das lutas).
Próxima tarefa: M8 (Capítulo 7). Estrutura de cada capítulo: `src/data/rooms_<região>.ts`, `src/data/dialogue/capN.ts`, entradas em `enemies.ts`, `partners.ts`, `rigs.ts`, `anims.ts`, `badges.ts`, `items.ts`, `quests.ts`, `shops.ts`, `techniques.ts`, arte em `assets/art/**`, música em `assets/music/src/*.ts`.
