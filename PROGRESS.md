# PROGRESS — Atlas das Dobras

> Fonte de verdade do escopo: [`PROMPT_MESTRE.md`](PROMPT_MESTRE.md). Este arquivo registra o que foi entregue, o que foi verificado de fato e onde retomar.

## Milestone atual

**M1 — Fundação + Prólogo**: implementado e verificado no navegador até a batalha tutorial; porão em verificação.
**M2 — Capítulo 1 (Bosque das Lanternas) + progressão**: implementado (conteúdo e sistemas); verificação jogável em andamento.
**M3 — Capítulo 2 (Deserto dos Relógios)**: implementado (conteúdo e sistemas); verificação jogável pendente.
**M4 — Capítulo 3 (Cidade Suspensa)**: implementado (conteúdo e sistemas); verificação jogável pendente.
Próximo: **M5 — Capítulo 4 (Teatro dos Ecos)**.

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
| `npm run build` (rasteriza → valida conteúdo → `tsc` estrito → Vite) | ✅ passa; validador: 7 salas, 24 roteiros, 10 rigs, 84 SFX, 10 músicas, 61 artes, sem referências quebradas |
| `npm test` (Vitest) | ✅ 16/16 (regras de combate, condições, save/migração, integridade do conteúdo) |
| Playwright: título → novo jogo → intro inteira → Praça → Rua → Oficina (Pena) → redesenhar rasgo → batalha tutorial vencida | ✅ jogado de ponta a ponta com o bot reagindo aos comandos (sem modo assistido) |
| Capturas inspecionadas | título, cais, praça, rua, rasgo e ponte, oficina, batalha (pop-up, plateia, dicas) |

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

## Pendências e próximos passos
1. Terminar a verificação Playwright do porão (batalhas, escada, baú, enigma, portão, chefe, cena final, salvamento e recarregamento).
2. M2: Bosque das Lanternas, Besouro Ferrolho, emblemas (12), itens (+6), lojas, quadro de pedidos (4), mudança do hub.
3. M3–M10 conforme o documento.

## Cobertura das metas finais

| Meta final | Feito | Meta |
|---|---|---|
| Regiões (capítulos) | 3 + prólogo | 8 |
| Parceiros recrutáveis | 3 (Ferrolho, Fennec, Pipa) | 7 |
| Espécies de inimigos | 18 comuns | 40 |
| Minichefes | 6 | 16 |
| Chefes principais | 3 + chefe do prólogo | 8 |
| Emblemas | 20 | 40 |
| Consumíveis | 10 | 20 |
| Receitas | 0 | 15 |
| Missões | 12 | 30 |
| Técnicas de Atlas | 4 | 6 |
| Faixas musicais | 20 | ~35 |
| Torre das 50 Páginas | — | 1 |
| Galerias | — | 4 |

## Ponto de retomada
Branch `main` do `jaapa07/atlas`. Para continuar: `npm install && npm run build && npm test`, depois `npx vite preview --port 4173` e os playtests em `tests/e2e/`.
