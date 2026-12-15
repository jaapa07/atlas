# Atlas das Dobras | Edição revisada

## Executar e editar

Use Node 22.12 ou mais recente, com npm. Abra um terminal na raiz do projeto.

```sh
npm ci
npm run dev
```

Para reproduzir a versão jogável, execute na mesma pasta

```sh
npm test
npm run portable
```

O comando portable gera a versão web em `dist` e a versão local em `Atlas-Jogavel`. Abra `Atlas-Jogavel/JOGAR.html` no Chrome ou Edge com WebGL 2. Mantenha `dados.js` e `audio.js` ao lado dele. Para redistribuir, coloque o HTML, dados e documentos na parte 01 e o áudio na parte 02, ambos com a pasta Atlas-Jogavel. As licenças e créditos acompanham o projeto em CREDITS.md e public/kaykit.

O fonte contém arte SVG editável, música, efeitos, código TypeScript, modelos, testes e ferramentas. O próprio build regenera as imagens WebP, ícones e manifestos. O navegador guarda o progresso no perfil local. Para uma origem estável entre atualizações, sirva `dist` no mesmo endereço e porta.

## O que mudou

- Tomo ganha bolsa no nível 2, manto no 3, rosa dos ventos no 4 e diadema no 5. Os acessórios são cumulativos e cosméticos. A lógica está em src/core/costume.ts.
- As camadas de rosto usam os pivôs originais e respondem a ações e vigor. Os parceiros mantêm os três níveis da mecânica original. O retrato da equipe mostra os acessórios disponíveis.
- A arte recebeu materiais, vincos e acabamentos. Os chefes e minichefes ganham um halo ao cruzar metade do vigor com dano direto. O novo sinal de ataque funciona como aviso visual. Os tempos de defesa não mudam.
- A Praça tem bandeirolas, colinas e flores. O Cais recebeu mar, ondas e faróis. As camadas de primeiro plano usam a paleta da região. A qualidade leve reduz resolução e partículas. Os novos elementos são decorativos e preservam colisões e mapas.
- O menu apresenta Tomo e o fichário exibe retratos, progresso visual e itens com quantidades, ordenados primeiro pelos que podem ser usados em campo.
- O início prioriza texturas da abertura, do jogador e da Vila. Outros recursos são carregados sob demanda. O modo web usa versão de cache calculada pelo conteúdo e avisa sobre download incompleto.
- Os arquivos recebidos continuam sendo a base da campanha, dos diálogos, modelos e músicas. A revisão não adiciona novos capítulos.

## Testes no navegador

Para o teste de percurso, instale o navegador com `npx playwright install chromium` após `npm ci`. Use `npm run build` e `npm run e2e`. A variável ATLAS_HTML aceita a URL file:/// completa do JOGAR.html para testar o modo portátil. O teste cria um perfil descartável, desativa encontros aleatórios, joga o tutorial e verifica a retomada do caderno no Largo. O restante da campanha requer testes de jogo separados.
