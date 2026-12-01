# Créditos e licenças

## Conteúdo autoral do projeto
- **Arte**: todos os personagens, inimigos, cenários, objetos, efeitos, telas e ícones são SVGs escritos à mão neste repositório (`assets/art`, `src/ui/icons.ts`). A rasterização acontece no build (`tools/rasterize.ts`).
- **Modelos 3D** (castelo, arco, salão, torre, trono e árvores): montados com primitivas do three.js em `src/render/models.ts`, com texturas repetíveis desenhadas em SVG (`assets/art/textures`: pedra, pedra clara, telhado, madeira, casca).
- **Animação**: clipes por keyframes em `src/data/anims.ts`.
- **Roteiro e textos**: `src/data/dialogue`, `src/data/tutorials.ts`.
- **Música**: composta nota a nota em `assets/music/src/*.ts`.
- **Efeitos sonoros**: receitas de síntese em `tools/make-sfx.ts`, renderizadas uma vez no build para `assets/sfx/*.ogg`. Não há gravações de terceiros.

## Recursos de terceiros
| Recurso | Uso | Autor | Licença |
|---|---|---|---|
| FluidR3_GM.sf2 (pacote Debian `fluid-soundfont-gm`) | Timbres usados só na renderização da música para OGG. O SoundFont não é distribuído. | Frank Wen | MIT |
| Kalam | Fonte de títulos e manuscrita | Indian Type Foundry | SIL Open Font License 1.1 |
| Nunito | Fonte de texto | Vernon Adams, Cyreal, Jacques Le Bailly | SIL Open Font License 1.1 |

## Bibliotecas
| Biblioteca | Licença |
|---|---|
| three.js 0.187.0 | MIT |
| howler.js 2.2.4 | MIT |
| @fontsource/kalam, @fontsource/nunito | OFL-1.1 (fontes) / MIT (pacote) |
| Vite 7.3.1, Vitest 3.2.4, TypeScript 5.9.3, tsx | MIT / Apache-2.0 |
| @resvg/resvg-js 2.6.2 | MPL-2.0 |
| sharp 0.34.5 | Apache-2.0 |
| midi-file 1.2.4 | MIT |
| Playwright (testes) | Apache-2.0 |

Nenhum asset, nome, personagem, música ou layout de franquias existentes é usado.
