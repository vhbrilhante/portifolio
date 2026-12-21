/*
 * Textos da home "town" (base isablyns) em inglês e português.
 * Regra do Victor: rótulos, menus, botões e selos sempre em minúsculas;
 * maiúscula só em texto corrido. A exceção são os códigos EN/PT do botão.
 */
import { useEffect, useState } from "react"

export type Lang = "en" | "pt"

const KEY = "town-lang"
const listeners = new Set<(l: Lang) => void>()
let current: Lang = "en"
try { if (localStorage.getItem(KEY) === "pt") current = "pt" } catch { /* sem storage */ }

export function setLang(l: Lang) {
  current = l
  try { localStorage.setItem(KEY, l) } catch { /* sem storage */ }
  document.documentElement.lang = l === "pt" ? "pt-BR" : "en"
  listeners.forEach((fn) => fn(l))
}

export function useLang() {
  const [lang, set] = useState<Lang>(current)
  useEffect(() => {
    listeners.add(set)
    return () => { listeners.delete(set) }
  }, [])
  return lang
}

export type WorkCard = { id: string; title: string; tag: string; desc: string; /** site ou repositório público */ href?: string }

type Copy = {
  openTo: string; work: string; and: string; trips: string; sound: (on: boolean) => string
  hero: {
    l1a: string; l1b: string
    l2a: string; l2hidden: string; l2b: string
    sticky: [string, string]
    l3a: string; l4a: string; l3b: string; l4b: string
    envelopeKicker: string
  }
  receipt: { title: string; hint: string; close: string; footer: string }
  card: { author: string; title: string; titleLabel: string; date: string; name: string; signHere: string; total: string; back: string; undo: string; done: string; close: string; hint: string; hintSigned: string }
  theme: { label: string; day: string; night: string; auto: string }
  bio: { label: string; text: [string, string, string]; work: string }
  rows: { what: string; when: string }[]
  info: { label: string; github: string; instagram: string; linkedin: string; linkedinValue: string; resume: string; resumeValue: string }
  cards: WorkCard[]
  town: { towers: string; noc: string; tower: string; birds: string }
  dock: { home: string; night: string; day: string; email: string; log: string; chat: string }
  chat: { title: string; hello: string; placeholder: string; reply: string; send: string; close: string }
  log: { title: string; close: string; empty: string }
  journal: {
    title: string; loading: string; error: string; hintClosed: string; hintOpen: string; canvas: string
    open: string; flip: string; next: string; prev: string; shut: string; pages: (a: number[], n: number) => string; blank: string
  }
}

export const COPY: Record<Lang, Copy> = {
  en: {
    openTo: "open to", work: "work", and: "and", trips: "trips",
    sound: (on) => `sound [${on ? "on" : "off"}]`,
    hero: {
      l1a: "Hey, I’m Victor Brilhante.", l1b: "Halfway through CS,",
      l2a: "I’m a Porto Velho-", l2hidden: "based", l2b: "infra nerd",
      sticky: ["open to", "cloud roles"],
      l3a: "and network", l4a: "intern", l3b: "watching systems that", l4b: "can’t afford to go down.",
      envelopeKicker: "from the portfolio of",
    },
    receipt: {
      title: "victor.log", hint: "click to open the log", close: "close",
      footer: "you read this far. that counts as a visit :)",
    },
    card: {
      author: "author", title: "portfolio, 2026", titleLabel: "title", date: "date", name: "borrower’s name",
      signHere: "sign here", total: "total borrowers:", back: "caught you snooping.",
      undo: "undo", done: "sign the card", close: "close",
      hint: "Sign the empty line, then press the check. Drag the card sideways to turn it over.",
      hintSigned: "Your line is on the card. Drag it sideways to turn it over.",
    },
    theme: { label: "theme", day: "day", night: "night", auto: "auto" },
    bio: {
      label: "bio",
      text: [
        "An infra nerd who got curious about what runs behind the screen. I study ",
        "Computer Science @ Afya São Lucas",
        ", intern on the network team at SEDUC-RO and I’m working my way into cloud. Logs nobody reads and alerts nobody trusts are the problems I like to fix.",
      ],
      work: "work",
    },
    rows: [
      { what: "SEDUC-RO, network intern", when: "now" },
      { what: "Afya São Lucas, computer science (2025–2028)", when: "now" },
      { what: "Cambridge Linguaskill, B2 · 173", when: "2026" },
    ],
    info: {
      label: "info", github: "github", instagram: "instagram", linkedin: "linkedin", linkedinValue: "say hi",
      resume: "resume", resumeValue: "on request",
    },
    cards: [
      { id: "radar", title: "radar enchant", tag: "team project", desc: "A live 3D globe of the traffic hitting our server: HTTP requests in blue, SSH break-in attempts in red. Apache and SSH logs go through Loki, and no IP is ever published.", href: "https://radarenchant.infinitymais.com.br" },
      { id: "qiq", title: "qiq-wire", tag: "build", desc: "A packet sniffer written from scratch in Python. Raw sockets and hand-made parsers for Ethernet, IPv4, TCP, UDP and DNS, to see how each layer really works.", href: "https://github.com/vhbrilhante/QIQ-WIRE" },
      { id: "redes", title: "redes lab", tag: "project", desc: "A study site for 49 network protocols: where each one came from, the problem it solved, and a topology editor where you can ping between VLANs." },
      { id: "cicle", title: "cicle", tag: "team project", desc: "Waste sorting with a human in the loop: the camera guesses the material, the worker confirms or corrects it. A high-fidelity prototype, with accessibility settings saved on each badge.", href: "https://vhbrilhante.github.io/cicle/" },
      { id: "pangiz", title: "pangiz", tag: "build", desc: "A personal finance app that answers one question: how much can I invest, and in which month? Next.js, with a tested projection engine. Bank data is still sample data.", href: "https://vhbrilhante.github.io/pangiz/" },
      { id: "observability", title: "observability", tag: "experience", desc: "A log stack with Grafana, Elasticsearch and Azure, so the team stops reading raw logs and starts seeing patterns." },
      { id: "experiments", title: "experiments", tag: "for fun", desc: "A catfish, a manta ray and a chibi network mascot I design and build with Claude, mostly for fun." },
      { id: "firewall", title: "firewall & vpn", tag: "experience", desc: "Firewall policy and VPN setup: who can reach what, and through which tunnel." },
    ],
    town: {
      towers: "três caixas d’água, porto velho",
      noc: "noc: click to open victor.log",
      tower: "signal: 5 bars, as always",
      birds: "shh, they’re on the wire",
    },
    dock: { home: "back to top", night: "night mode", day: "day mode", email: "email", log: "victor.log", chat: "chat" },
    chat: {
      title: "chat", hello: "Hi! Leave a note and I’ll read it in my inbox.", placeholder: "type something…",
      reply: "Got it. Hit the button below and it goes straight to my email.", send: "send by email", close: "close",
    },
    log: { title: "victor.log · this page", close: "close", empty: "waiting for events…" },
    journal: {
      title: "travel journal", loading: "fetching the journal…", error: "The 3D journal needs WebGL, and this browser didn’t give me one.",
      hintClosed: "drag to spin it, click to open", hintOpen: "drag or click a page to turn it",
      canvas: "3D ring-bound travel journal with a jade pendant",
      open: "open", flip: "flip", next: "next page", prev: "previous page", shut: "close",
      pages: (a, n) => `${a.map((i) => i + 1).join("–")} / ${n}`, blank: "blank page",
    },
  },
  pt: {
    openTo: "aberto a", work: "trabalho", and: "e", trips: "trip",
    sound: (on) => `som [${on ? "on" : "off"}]`,
    hero: {
      l1a: "Oi, sou Victor Brilhante.", l1b: "Na metade de CC,",
      l2a: "sou infra nerd de Porto", l2hidden: "Velho", l2b: "e",
      sticky: ["aberto a", "vagas de cloud"],
      l3a: "estagiário", l4a: "de redes", l3b: "de olho em sistemas que", l4b: "não podem cair.",
      envelopeKicker: "do portfólio de",
    },
    receipt: {
      title: "victor.log", hint: "clique para abrir o log", close: "fechar",
      footer: "você leu até aqui. isso conta como visita :)",
    },
    card: {
      author: "autor", title: "portfólio, 2026", titleLabel: "título", date: "data", name: "assinatura do leitor",
      signHere: "assine aqui", total: "total de leitores:", back: "te peguei bisbilhotando.",
      undo: "desfazer", done: "assinar a ficha", close: "fechar",
      hint: "Assine a linha vazia e aperte o check. Arraste a ficha para o lado para virar.",
      hintSigned: "Sua linha está na ficha. Arraste para o lado para virar.",
    },
    theme: { label: "tema", day: "dia", night: "noite", auto: "auto" },
    bio: {
      label: "bio",
      text: [
        "Um infra nerd que ficou curioso com o que roda atrás da tela. Faço ",
        "Ciência da Computação @ Afya São Lucas",
        ", estágio no time de redes da SEDUC-RO e estou entrando em cloud. Log que ninguém lê e alerta em que ninguém confia são os problemas que eu gosto de resolver.",
      ],
      work: "trabalho",
    },
    rows: [
      { what: "SEDUC-RO, estagiário de redes", when: "agora" },
      { what: "Afya São Lucas, ciência da computação (2025–2028)", when: "agora" },
      { what: "Cambridge Linguaskill, B2 · 173", when: "2026" },
    ],
    info: {
      label: "info", github: "github", instagram: "instagram", linkedin: "linkedin", linkedinValue: "diga oi",
      resume: "currículo", resumeValue: "sob pedido",
    },
    cards: [
      { id: "radar", title: "radar enchant", tag: "projeto em equipe", desc: "Um globo 3D com o tráfego chegando ao nosso servidor ao vivo: acessos HTTP em azul, tentativas de invasão por SSH em vermelho. Os logs do Apache e do SSH passam pelo Loki, e nenhum IP é publicado.", href: "https://radarenchant.infinitymais.com.br" },
      { id: "qiq", title: "qiq-wire", tag: "projeto pessoal", desc: "Um sniffer de pacotes feito do zero em Python. Raw sockets e parsers escritos à mão para Ethernet, IPv4, TCP, UDP e DNS, pra ver como cada camada funciona de verdade.", href: "https://github.com/vhbrilhante/QIQ-WIRE" },
      { id: "redes", title: "redes lab", tag: "projeto", desc: "Um site de estudo com 49 protocolos de rede: de onde cada um veio, o problema que resolveu e um editor de topologia onde dá pra pingar entre VLANs." },
      { id: "cicle", title: "cicle", tag: "projeto em equipe", desc: "Triagem de resíduos com confirmação humana: a câmera sugere o material e o triador confirma ou corrige. Protótipo de alta fidelidade, com a acessibilidade de cada pessoa salva no crachá.", href: "https://vhbrilhante.github.io/cicle/" },
      { id: "pangiz", title: "pangiz", tag: "projeto pessoal", desc: "Um app de finanças que responde uma pergunta: quanto posso investir, e em que mês? Next.js, com um motor de projeção testado. Os dados de banco ainda são de exemplo.", href: "https://vhbrilhante.github.io/pangiz/" },
      { id: "observability", title: "observabilidade", tag: "experiência", desc: "Uma stack de logs com Grafana, Elasticsearch e Azure, pra equipe parar de ler log cru e começar a ver padrões." },
      { id: "experiments", title: "experimentos", tag: "por diversão", desc: "Uma pirarara, uma arraia e um mascote chibi de redes que eu desenho e construo com o Claude, mais por diversão." },
      { id: "firewall", title: "firewall e vpn", tag: "experiência", desc: "Política de firewall e VPN: quem acessa o quê, e por qual túnel." },
    ],
    town: {
      towers: "três caixas d’água, porto velho",
      noc: "noc: clique para abrir o victor.log",
      tower: "sinal: 5 barras, como sempre",
      birds: "psiu, eles estão no fio",
    },
    dock: { home: "voltar ao topo", night: "modo noite", day: "modo dia", email: "email", log: "victor.log", chat: "chat" },
    chat: {
      title: "chat", hello: "Oi! Deixa um recado que eu leio no meu email.", placeholder: "escreve aqui…",
      reply: "Anotado. Clica no botão abaixo que vai direto pro meu email.", send: "enviar por email", close: "fechar",
    },
    log: { title: "victor.log · esta página", close: "fechar", empty: "esperando eventos…" },
    journal: {
      title: "journal de viagens", loading: "buscando o journal…", error: "O journal em 3D precisa de WebGL, e este navegador não tem.",
      hintClosed: "arraste para girar, clique para abrir", hintOpen: "arraste ou clique na página para virar",
      canvas: "journal de viagens em 3D, de argolas, com um pingente de jade",
      open: "abrir", flip: "virar", next: "próxima página", prev: "página anterior", shut: "fechar",
      pages: (a, n) => `${a.map((i) => i + 1).join("–")} / ${n}`, blank: "página em branco",
    },
  },
}
