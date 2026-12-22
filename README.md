# portifolio

Meu portfólio: redes, infraestrutura e cloud, em português e inglês.

**projeto pessoal** · React, TypeScript, Tailwind CSS v4, Vite · [ver no ar](https://vhbrilhante.github.io/portifolio/)

## Rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
```

## Publicação (GitHub Pages)

Todo push na `main` publica o site em https://vhbrilhante.github.io/portifolio/
pelo workflow `.github/workflows/deploy-pages.yml`. Uma vez só: em
**Settings → Pages → Build and deployment → Source**, escolha **GitHub Actions**.

## Abas

- `/`: a home "town" (`src/town/`)
- `#trips`: o journal de viagens em 3D (`src/trips/`), que segue o tema claro/escuro do site

### Trocar as páginas do journal

1. Abra `scripts/journal/template-direita.svg` (páginas ímpares) ou
   `template-esquerda.svg` (pares) no Affinity ou no Figma e monte a página.
2. Apague a camada de guia e exporte em `.webp`, 2000 × 2070 px. O recorte e os
   cantos são feitos pelo 3D, então a imagem pode ser um retângulo cheio.
3. Salve em `public/journal/paginas/` e liste em `src/trips/journal.ts`, na ordem
   de leitura. Cabem até 40 páginas; o que faltar fica em branco.

A arte da capa (83,3 × 98 mm, ex.: 1666 × 1960 px) entra em `COVER`, no mesmo arquivo.

```
src/trips/journal.ts   # as páginas e a capa: edite aqui
src/trips/Page.tsx     # a aba: controles, teclado, textos
src/trips/book.ts      # o caderno: abrir, folhear, girar, câmera, luz
src/trips/leaf.ts      # a folha que entorta
src/trips/pendant.ts   # a física do pingente
```

### Mudar o que o chat responde

As respostas são prontas, sem IA e sem servidor. Texto, palavras que levam até ele
e sugestões ficam em `src/town/chat/respostas.ts`. Depois de mexer, rode
`npm run test:chat`, que confere se cada pergunta de exemplo cai na resposta certa.

Regras de escrita: rótulos, menus, botões e selos em minúsculas; maiúscula só em
texto longo. Fonte de rótulo é Poppins.

## Ícones
Phosphor Icons (`@phosphor-icons/react`), lista em https://phosphoricons.com

## Regra das marcas inline
Logo ou foto à direita da palavra tem a altura da fonte (`1em`) e fica centralizada
nas letras da linha (`vertical-align: -0.15em`). Assim nunca passa da altura do texto
e acompanha qualquer mudança de fonte ou tamanho.
