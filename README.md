# Atlas das Dobras
 
Consulte [REVISAO.md](REVISAO.md) para gerar o jogo portátil, editar esta versão e testar o caminho inicial.

RPG de aventura em **diorama de papel 3D**: personagens recortados, combate por turnos com **comandos de precisão** encenado num **Atlas pop-up**, parceiros, plateia de marginália e um hub que muda com o progresso. Arte, animação, música e efeitos autorais.

> **Documentação completa do jogo** (sistemas, parceiros, capítulos, missões, minigames, inimigos, itens): [`docs/DOCUMENTACAO.md`](docs/DOCUMENTACAO.md).
>
> Estado atual e o que falta: veja [`PROGRESS.md`](PROGRESS.md). Especificação completa: [`PROMPT_MESTRE.md`](PROMPT_MESTRE.md).

## Conteúdo

- **Prólogo + 8 capítulos**: Vila do Compasso, Bosque das Lanternas, Deserto dos Relógios, Cidade Suspensa, Teatro dos Ecos, Arquipélago de Tinta, Ferrovia de Cristal, Montanha dos Espelhos e Arquivo do Mundo.
- **7 parceiros**, cada um com um verbo de exploração (empurrar, revelar, planar, ocultar, navegar, perfurar, inverter) e golpes próprios; no último capítulo todos voltam e as salas pedem a combinação.
- **43 espécies**, **16 minichefes**, **9 chefes** com regras legíveis (fases, maré, reflexos com e sem sombra, máscara que gira, vagões que dependem das pistas).
- **40 emblemas**, **20 consumíveis**, **30 missões**, **9 Técnicas de Atlas** pagas com o Medidor de Margem da plateia.
- Pós-jogo: **Torre das 50 Páginas**, **Ateliê de Encadernação** (15 receitas) e **Galerias** (Arte, Som, Bestiário, Créditos).
- **37 faixas** compostas nota a nota em `assets/music/src` e renderizadas com SoundFont livre.

Parâmetros de URL para testes: `?ts=3` (três passos de lógica por quadro, para máquinas sem GPU) e `?noenc` (desliga encontros no mapa).

## Rodar

Requisitos: Node 20+ (testado com 22).

```bash
npm install
npm run dev       # rasteriza a arte e abre o servidor de desenvolvimento
npm run build     # rasteriza, valida o conteúdo, checa tipos e gera dist/
npm run preview   # serve o dist/ gerado
npm test          # testes de lógica (Vitest)
npm run e2e       # playtest com Playwright: sobe o preview em :4180 e joga do título ao primeiro salvamento
```

O `dist/` é estático: funciona em qualquer servidor de arquivos.

### Testar no celular pelo GitHub (GitHub Pages)

O workflow `.github/workflows/pages.yml` publica o `dist/` a cada push na `main`. Basta configurar uma vez:

1. No GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Em **Actions**, rode *Publicar no GitHub Pages* (ou faça um push). Quando ficar verde, o jogo estará em **https://jaapa07.github.io/atlas/**.
3. Abra esse endereço no celular (Chrome no Android, Safari no iPhone). Para instalar como app, veja abaixo.

### PC e celular

O mesmo `dist/` é a versão de PC e a de celular, e pode ser instalado como app (PWA):

- **PC** (Chrome/Edge): abra o endereço do jogo e use *Instalar app* na barra de endereço. Roda em janela própria, em tela cheia.
- **Android** (Chrome): menu ⋮ → *Instalar app* / *Adicionar à tela inicial*. Abre em tela cheia e na horizontal.
- **iPhone/iPad** (Safari): Compartilhar → *Adicionar à Tela de Início*. O Safari não permite travar a orientação; em retrato o jogo pede para girar o aparelho.

No celular aparecem o analógico e os botões A/B/X/Y, correr (»), pausa (☰) e tela cheia (⛶). A opção *Qualidade gráfica* fica em *Automática*: *Leve* (resolução nativa 1×, sem sombras) em telas de toque e *Alta* no PC. O service worker guarda o app e todas as texturas na primeira visita; músicas e sons ficam guardados conforme tocam, ou todos de uma vez em *Opções → Baixar para jogar offline*. É preciso servir por HTTPS (ou `localhost`) para instalar e para o modo offline.

Parâmetros de URL para testes: `?nointro` pula a abertura, `?noenc` desliga encontros no mapa, `?ts=N` roda N passos de lógica por quadro.

### Regenerar áudio (opcional)

A música e os efeitos já estão no repositório (`assets/music/out`, `assets/sfx`). Para recriá-los:

```bash
sudo apt-get install fluidsynth fluid-soundfont-gm ffmpeg
npm run music     # partituras em assets/music/src → MIDI → FluidSynth (FluidR3_GM) → OGG
npm run sfx       # receitas em tools/make-sfx.ts → WAV → OGG
```

## Controles

| Ação | Teclado | Gamepad | Toque |
|---|---|---|---|
| Andar | WASD / setas | analógico / direcional | direcional virtual |
| Correr | Shift | RB | » |
| Pular / confirmar | Espaço, J, Enter | A | A |
| Pena (segurar) / voltar | K, Backspace | B | B |
| Interagir / Carimbo | L, E | X | X |
| Dica da Rosinha | I, Q | Y | Y |
| Fichário (pausa) | Esc, P | Start | ☰ |

As teclas podem ser remapeadas em **Opções → Remapear teclado**. As opções também têm janela de precisão (Normal / Ampla / Assistida), tamanho e velocidade do texto, alto contraste, redução de tremor e volumes separados.

## Estrutura

```
assets/
  art/          SVG autorais (personagens em partes, cenários, objetos, batalha, efeitos)
  music/src/    partituras (TypeScript) · music/out/ OGG renderizados
  sfx/          efeitos OGG gerados no build a partir de tools/make-sfx.ts
src/
  core/         loop de entrada, áudio, estado/salvamento, tweens, condições
  render/       peças de papel, bonecos recortados, efeitos, renderizador e virada de página
  world/        exploração: salas, colisão, Pena, Carimbo, roteiros
  battle/       combate: palco pop-up, comandos de precisão, regras, plateia
  ui/           interface HTML/CSS: HUD, balões, menus, fichário, toque
  data/         conteúdo tipado: salas, rigs, animações, inimigos, itens, técnicas, diálogos
tools/
  rasterize.ts        SVG → WebP 2× com borda branca de recorte e grão de papel
  render-music.ts     partitura → MIDI → FluidSynth → OGG
  make-sfx.ts         receitas de efeitos → OGG
  validate-content.ts falha o build se faltar qualquer arte, som, roteiro ou referência
tests/
  unit/         Vitest
  e2e/          playtest com Playwright
```

### Pipeline de arte

Cada SVG em `assets/art` é desenhado à mão. Personagens são divididos em partes (`<g id="p:head">…</g><!--/p:head-->`) que viram peças separadas, com a posição original registrada no manifesto. Assim o boneco é remontado no jogo exatamente como foi desenhado. O `rasterize.ts` aplica a borda branca de tesoura e o grão de papel e grava `public/gen/*.webp` e `manifest.json`.

### Conteúdo como dados

Salas, diálogos, roteiros de cena, inimigos, itens, técnicas e animações ficam em `src/data`, separados dos sistemas. Roteiros são listas de passos (`say`, `move`, `battle`, `give`…) interpretadas por `world/world.ts`.
