# Portfólio de Leonardo Marques

No ar em [leonardomdev.netlify.app](https://leonardomdev.netlify.app/).

Uma página em português, com a minha linha do tempo e três janelas interativas com os projetos. No celular, o mesmo conteúdo usa vídeos no lugar das janelas e um menu próprio (`src/mobile.css`).

## Como rodar

Precisa do Node 22.22 ou mais novo.

```bash
npm install
npm run dev        # desenvolvimento
npm run build      # gera o site estático em build/client
npm run preview    # abre o que foi gerado
```

## Verificações

```bash
npm run lint
npm run typecheck
npm test                 # regras e componentes
npm run build && npm run test:e2e   # navegador, computador e celular
```

Na primeira vez, instale o navegador dos testes com `npx playwright install chromium`, ou use o seu Chrome com `PLAYWRIGHT_CHROME=/caminho/do/chrome`.

## Organização

| Pasta | O que tem |
| --- | --- |
| `src/content` | Textos, links e datas. Para mudar o que o site diz, mexa só aqui |
| `src/components` | Partes da página |
| `src/scroll` | Movimento ligado à rolagem, com respeito a "reduzir movimento" |
| `src/stories` | As três cenas da LBN, que tocam sozinhas. Cada uma é desenhada a partir de um tempo em segundos, e tudo nela é inventado |
| `src/demos` | As janelas dos projetos, baixadas só quando a pessoa chega perto |
| `src/images` | Fotos |

## Sobre as janelas

- **Meteora:** o código da tela do próprio site, com os dados de 27/12/2026. `vendor/` é a cópia desse código.
- **NormaFlow:** a página da pesquisa, com as 130 respostas recebidas até 27/12/2026.
- **DormeAqui:** a tela de busca do projeto, com os anúncios de exemplo do repositório.

No celular, cada janela e cada cena da LBN vira um vídeo (`src/videos`), para o toque sempre rolar o portfólio. Se uma demonstração ou uma cena mudar, grave de novo com `scripts/record-demos.mjs`; as instruções estão no começo do arquivo.

## Tecnologias

React, TypeScript, React Router (página gerada no build), Tailwind CSS, Vite, Vitest e Playwright. Publicação na Netlify.
