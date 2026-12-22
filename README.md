# portifolio

<img src="public/assets/vh-logo.svg" align="right" alt="logo vh" width="120" height="120">

Meu portfólio: redes, infraestrutura e cloud, em português e inglês. Uma página só, com os projetos, o currículo, um chat que responde dúvidas e um journal de viagens em 3D.

- **Dois idiomas e dois temas:** português e inglês, dia e noite, no site inteiro.
- **Chat sem IA:** as respostas são prontas e ficam no próprio site, sem servidor.
- **Journal em 3D:** um caderno que abre e folheia, com um pingente de jade que balança com física de verdade.
- **Sempre atualizado:** as contribuições do GitHub são buscadas todos os dias.

<p align="center">
  <a href="https://vhbrilhante.github.io/portifolio/"><img src="docs/home.webp" alt="Página inicial do portfólio" width="820"></a>
</p>

<p align="center">
  <a href="https://vhbrilhante.github.io/portifolio/"><b>ver no ar</b></a>
</p>

---

**projeto pessoal** · React, TypeScript, Tailwind CSS v4, Vite, three.js, Framer Motion

---

## Como funciona

```mermaid
flowchart LR
    P["push na main"] --> W["GitHub Actions"]
    C["todo dia, 07:00 UTC"] --> W
    W --> G["busca as contribuições do GitHub"]
    G --> B["build com o Vite"]
    B --> S["GitHub Pages"]
    S --> H["/ : home"]
    S --> T["#trips : journal em 3D"]
```

1. A home fica em `src/town/`, e o journal em `src/trips/`. Os dois seguem o mesmo tema claro ou escuro.
2. Todo push na `main` publica o site pelo workflow `.github/workflows/deploy-pages.yml`.
3. O mesmo workflow roda uma vez por dia, só para atualizar as contribuições (`scripts/github/contribuicoes.mjs`).

## Uso

<details><summary><b>Rodar na sua máquina</b></summary>

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
```

Para publicar em uma cópia do projeto, escolha **GitHub Actions** em **Settings → Pages → Build and deployment → Source**. É uma vez só.

</details>

<details><summary><b>Trocar as páginas do journal</b></summary>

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

</details>

<details><summary><b>Mudar o que o chat responde</b></summary>

As respostas são prontas, sem IA e sem servidor. Texto, palavras que levam até ele
e sugestões ficam em `src/town/chat/respostas.ts`. Depois de mexer, rode
`npm run test:chat`, que confere se cada pergunta de exemplo cai na resposta certa.

</details>

## Regras de design

- **Texto:** rótulos, menus, botões e selos em minúsculas. Maiúscula só em texto longo. A fonte de rótulo é Poppins.
- **Marcas no meio do texto:** logo ou foto à direita da palavra tem a altura da fonte (`1em`) e fica centralizada nas letras (`vertical-align: -0.15em`). Assim acompanha qualquer mudança de fonte ou tamanho.
- **Ícones:** [Phosphor Icons](https://phosphoricons.com) (`@phosphor-icons/react`).
