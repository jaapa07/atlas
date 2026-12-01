# PROGRESS — Atlas das Dobras

> Fonte de verdade do escopo: [`PROMPT_MESTRE.md`](PROMPT_MESTRE.md). Este arquivo registra o que foi entregue, o que foi verificado de fato e onde retomar.

## Milestone atual

**M1 — Fundação + Prólogo**: implementado; verificado no navegador até a batalha tutorial (porão: verificação parcial).
**M2 — Capítulo 1 (Bosque das Lanternas)**: implementado; verificado no navegador da Trilha até a Raiz Oca (detalhes abaixo). Minichefe e chefe ainda em verificação.
**M3 — Capítulo 2 (Deserto dos Relógios)**, **M4 — Capítulo 3 (Cidade Suspensa)**: implementados; verificação jogável pendente.
**M5 — Capítulo 4 (Teatro dos Ecos)**, **M6 — Capítulo 5 (Arquipélago de Tinta)**, **M7 — Capítulo 6 (Ferrovia de Cristal)**: implementados (conteúdo, sistemas, arte, música); `build`, validador e testes unitários passam; **verificação jogável no navegador ainda não executada**.
Próximo: **M8 — Capítulo 7 (Montanha dos Espelhos)**, depois M9 (Arquivo do Mundo) e M10.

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
| Capturas inspecionadas | título, cais, praça, rua, oficina, batalha tutorial, aldeia, loja, musgo (bloco e placa), Raiz Oca (portão aberto, escada), batalhas no bosque; folhas de contato da arte dos capítulos 4, 5 e 6 |

### Bugs encontrados pelos playtests e corrigidos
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

## Pendências e próximos passos
1. Verificação jogável no navegador: fim do Bosque (Guilhotina, Guardião, cena final), capítulos 2–6 inteiros, porão completo, salvar/recarregar no meio de um capítulo.
2. M8 — Montanha dos Espelhos (Prisma Camaleão), M9 — Arquivo do Mundo (reencontro dos parceiros, Encadernador em 3 fases), M10 — Torre das 50 Páginas, galerias, Ateliê (15 receitas), balanceamento, acessibilidade.
3. Teste e2e versionado no repositório (`tests/e2e/`), hoje os roteiros Playwright vivem fora do repositório.

## Cobertura das metas finais

| Meta final | Feito | Meta |
|---|---|---|
| Regiões (capítulos) | 6 + prólogo | 8 |
| Parceiros recrutáveis | 6 (Ferrolho, Fennec, Pipa, Véu, Pinça, Turfa) | 7 |
| Espécies de inimigos | 33 comuns | 40 |
| Minichefes | 12 | 16 |
| Chefes principais | 6 + chefe do prólogo | 8 |
| Emblemas | 32 | 40 |
| Consumíveis | 16 | 20 |
| Receitas | 0 | 15 |
| Missões | 21 | 30 |
| Técnicas de Atlas | 7 | 6+ |
| Faixas musicais | 29 | ~35 |
| Torre das 50 Páginas | — | 1 |
| Galerias | — | 4 |

## Ponto de retomada
Branch `main` do `jaapa07/atlas`. Para continuar: `npm install && npm run build && npm test`, depois `npx vite preview --port 4173`.
Parâmetros de teste: `?ts=3` (três subpassos de lógica por quadro, para máquinas sem GPU) e `?noenc` (sem encontros no mapa, para testar travessias e quebra-cabeças separados das lutas).
Próxima tarefa: M8 (Capítulo 7). Estrutura de cada capítulo: `src/data/rooms_<região>.ts`, `src/data/dialogue/capN.ts`, entradas em `enemies.ts`, `partners.ts`, `rigs.ts`, `anims.ts`, `badges.ts`, `items.ts`, `quests.ts`, `shops.ts`, `techniques.ts`, arte em `assets/art/**`, música em `assets/music/src/*.ts`.
