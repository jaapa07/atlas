# PROGRESS — Atlas das Dobras

> Fonte de verdade do escopo: [`PROMPT_MESTRE.md`](PROMPT_MESTRE.md). Este arquivo registra o que foi entregue, o que foi verificado de fato e onde retomar.

## Milestone atual

**M1 — Fundação + Prólogo completo**: implementado; verificação em andamento (ver abaixo).
Próximo: **M2 — Capítulo 1 (Bosque das Lanternas) + sistemas de progressão**.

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

## Pendências e próximos passos
1. Terminar a verificação Playwright do porão (batalhas, escada, baú, enigma, portão, chefe, cena final, salvamento e recarregamento).
2. M2: Bosque das Lanternas, Besouro Ferrolho, emblemas (12), itens (+6), lojas, quadro de pedidos (4), mudança do hub.
3. M3–M10 conforme o documento.

## Cobertura das metas finais

| Meta final | Feito | Meta |
|---|---|---|
| Regiões (capítulos) | 0 + prólogo | 8 |
| Parceiros recrutáveis | 0 | 7 |
| Espécies de inimigos | 3 (+ chefe) | 40 |
| Minichefes | 0 | 16 |
| Chefes principais | 1 (prólogo) | 8 |
| Emblemas | 0 | 40 |
| Consumíveis | 4 | 20 |
| Receitas | 0 | 15 |
| Missões | 0 | 30 |
| Técnicas de Atlas | 1 | 6 |
| Faixas musicais | 10 | ~35 |
| Torre das 50 Páginas | — | 1 |
| Galerias | — | 4 |

## Ponto de retomada
Branch `main` do `jaapa07/atlas`. Para continuar: `npm install && npm run build && npm test`, depois `npx vite preview --port 4173` e os playtests em `tests/e2e/`.
