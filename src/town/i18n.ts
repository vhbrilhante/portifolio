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
    /** a foto entra entre as duas partes; o envelope vem no fim da linha */
    l1: [string, string]
    l2: [string, string]; pais: string
    /** o sticker vem no fim da linha */
    l3: string
    /** a segunda parte fica em cinza */
    l4: [string, string]
    envelopeKicker: string
  }
  receipt: { title: string; hint: string; close: string; footer: string }
  card: { author: string; title: string; titleLabel: string; date: string; name: string; signHere: string; total: string; back: string; undo: string; done: string; close: string; hint: string; hintSigned: string; hintToque: string; hintSignedToque: string }
  theme: { label: string; day: string; night: string; auto: string }
  indice: { titulo: string; fechar: string }
  cards: WorkCard[]
  town: { towers: string; noc: string; tower: string; birds: string }
  dock: { home: string; night: string; day: string; email: string; log: string; chat: string }
  chat: {
    title: string; hello: string; placeholder: string; send: string; close: string; typing: string
    /** sem resposta pronta; e "mais" sobre o assunto anterior */
    semResposta: string; soIsso: (assunto: string) => string
    acoes: { recado: string; curriculo: string; trabalhos: string }
  }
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
      l1: ["Hey,", "I’m Victor Brilhante."],
      l2: ["Halfway through CS, based", "in"],
      pais: "Brazil",
      l3: "I’m an infra nerd and network intern",
      l4: ["watching systems that", "can’t afford to go\u00a0down."],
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
      hintToque: "Sign the empty line with your finger, then press the check.",
      hintSignedToque: "Your line is on the card. Thanks for signing!",
    },
    theme: { label: "theme", day: "day", night: "night", auto: "auto" },
    indice: { titulo: "index", fechar: "close" },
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
      title: "chat", hello: "Hi! Ask me about my work, my skills or how to reach me. The answers are ready-made, and whatever I don’t cover can go to my inbox.",
      placeholder: "ask something…", send: "send", close: "close", typing: "typing",
      semResposta: "I don’t have a ready answer for that one. Send it to my email and I’ll reply myself.",
      soIsso: (a) => `That’s all I have here on “${a}”. For more, send me an email.`,
      acoes: { recado: "send by email", curriculo: "resume", trabalhos: "view work" },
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
      l1: ["Oi,", "sou Victor Brilhante."],
      l2: ["Na metade de CC, direto", "do"],
      pais: "Brasil",
      l3: "sou infra nerd e estagiário de redes",
      l4: ["de olho em sistemas que", "não podem\u00a0cair."],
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
      hintToque: "Assine a linha vazia com o dedo e aperte o check.",
      hintSignedToque: "Sua linha está na ficha. Valeu por assinar!",
    },
    theme: { label: "tema", day: "dia", night: "noite", auto: "auto" },
    indice: { titulo: "índice", fechar: "fechar" },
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
      title: "chat", hello: "Oi! Pergunta sobre meu trabalho, minhas skills ou como falar comigo. As respostas são prontas, e o que eu não cobrir aqui pode ir pro meu e-mail.",
      placeholder: "pergunta alguma coisa…", send: "enviar", close: "fechar", typing: "digitando",
      semResposta: "Para essa eu não tenho resposta pronta. Manda pro meu e-mail que eu mesmo respondo.",
      soIsso: (a) => `É tudo que tenho aqui sobre “${a}”. Para saber mais, me manda um e-mail.`,
      acoes: { recado: "enviar por e-mail", curriculo: "currículo", trabalhos: "ver trabalhos" },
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
