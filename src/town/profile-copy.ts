/*
 * Textos da seção de perfil (Profile.tsx): bio, skills e stack em EN e PT.
 * Rótulos sempre em minúsculas; maiúscula só em frase corrida e nome próprio.
 */
import type { Lang } from "./i18n"
import type { Marca } from "./Marca"

/** Trecho de frase: texto solto ou [texto, destino]. */
export type Trecho = string | [string, "seduc" | "afya" | "skills" | "stack" | "email" | "instagram"]
type Item = { nome: string; sub: string }
export type Lista = { id: string; nome: string; itens: { marca: Marca; nome: string; sub: string }[] }

type Copy = {
  papel: string; skills: string; stack: string; voltar: string; hora: string
  bio: Trecho[][]
  experiencia: { titulo: string; itens: (Item & { quando: string })[] }
  contato: { titulo: string; linkedin: string; curriculo: string; sobPedido: string }
  verTrabalhos: string; semanas: string; ano: string; contribuicoes: (n: number) => string; semanaDe: string
  pratica: { titulo: string; itens: Item[] }
  estudando: { titulo: string; itens: Item[] }
  idiomas: { titulo: string; itens: Item[] }
  listas: string; ferramentas: string; grade: string; linhas: string
  stackListas: Lista[]
}

/** As ferramentas são as mesmas nas duas línguas; muda só o "onde usei". */
const listas = (t: Record<string, string>): Lista[] => [
  { id: "logs", nome: t.logs, itens: [
    { marca: "grafana", nome: "grafana", sub: t.painel }, { marca: "elasticsearch", nome: "elasticsearch", sub: t.busca },
    { marca: "loki", nome: "loki", sub: "radar enchant" }, { marca: "azure", nome: "azure", sub: "cloud" },
  ] },
  { id: "servidores", nome: t.servidores, itens: [
    { marca: "linux", nome: "linux", sub: t.servidor }, { marca: "docker", nome: "docker", sub: "radar enchant" },
    { marca: "nginx", nome: "nginx", sub: "radar enchant" }, { marca: "apache", nome: "apache", sub: "radar enchant" },
    { marca: "traefikproxy", nome: "traefik", sub: t.faculdade },
  ] },
  { id: "codigo", nome: t.codigo, itens: [
    { marca: "python", nome: "python", sub: "qiq-wire" }, { marca: "typescript", nome: "typescript", sub: "pangiz" },
    { marca: "react", nome: "react", sub: t.site }, { marca: "nextdotjs", nome: "next.js", sub: "pangiz" },
    { marca: "tailwindcss", nome: "tailwind", sub: t.site }, { marca: "vite", nome: "vite", sub: t.site },
    { marca: "threedotjs", nome: "three.js", sub: "experiments" }, { marca: "postgresql", nome: "postgresql", sub: t.banco },
  ] },
  { id: "diaadia", nome: t.diaadia, itens: [
    { marca: "git", nome: "git", sub: t.tudo }, { marca: "claude", nome: "claude code", sub: t.par }, { marca: "obsidian", nome: "obsidian", sub: t.notas },
  ] },
]

export const PERFIL: Record<Lang, Copy> = {
  en: {
    papel: "network & infra", skills: "skills", stack: "stack", voltar: "back to profile", hora: "time in Porto Velho",
    bio: [
      ["Currently a network intern at ", ["SEDUC-RO", "seduc"], ", studying Computer Science at ", ["Afya São Lucas", "afya"], "."],
      ["An infra nerd who got curious about what runs behind the screen. Logs nobody reads and alerts nobody trusts are the problems I like to fix."],
      ["Working my way into cloud. Here are my ", ["skills", "skills"], " and the ", ["stack", "stack"], " behind them."],
      ["Reach me by ", ["email", "email"], " or dm on ", ["instagram", "instagram"], "."],
    ],
    experiencia: { titulo: "experience", itens: [
      { nome: "SEDUC-RO", sub: "network intern", quando: "now" },
      { nome: "Afya São Lucas", sub: "computer science", quando: "2025–2028" },
      { nome: "Cambridge Linguaskill", sub: "english B2 · 173", quando: "2026" },
    ] },
    contato: { titulo: "connect", linkedin: "say hi", curriculo: "resume", sobPedido: "on request" },
    verTrabalhos: "view work", semanas: "last 30 weeks", ano: "year to date",
    contribuicoes: (n) => `${n || "no"} contribution${n === 1 ? "" : "s"}`, semanaDe: "week of",
    pratica: { titulo: "hands-on", itens: [
      { nome: "/observability", sub: "Log stacks with Grafana, Elasticsearch and Azure" },
      { nome: "/firewall-policy", sub: "Who can reach what, and on which port" },
      { nome: "/vpn", sub: "Tunnels between sites and remote users" },
      { nome: "/packet-parsing", sub: "From Ethernet to DNS, by hand, in Python" },
      { nome: "/live-logs", sub: "Apache and SSH logs, through Loki, on a map" },
      { nome: "/containers", sub: "Docker behind Apache and nginx" },
    ] },
    estudando: { titulo: "learning", itens: [
      { nome: "/cloud", sub: "Where I’m heading, starting with Azure" },
      { nome: "/hyperconvergence", sub: "HCI, the basics so far" },
      { nome: "/orchestration", sub: "Running many servers as one" },
      { nome: "/cybersecurity", sub: "The other side of the firewall" },
    ] },
    idiomas: { titulo: "languages", itens: [
      { nome: "/portuguese", sub: "Native" },
      { nome: "/english", sub: "B2, certificate available on request" },
    ] },
    listas: "lists", ferramentas: "tools", grade: "grid", linhas: "list",
    stackListas: listas({ logs: "logs & cloud", servidores: "servers", codigo: "code", diaadia: "everyday", painel: "dashboards", busca: "log search", servidor: "server side", faculdade: "college project", site: "this site", banco: "database", tudo: "everything", par: "pair building", notas: "second brain" }),
  },
  pt: {
    papel: "redes e infra", skills: "skills", stack: "stack", voltar: "voltar ao perfil", hora: "hora em Porto Velho",
    bio: [
      ["Hoje sou estagiário de redes na ", ["SEDUC-RO", "seduc"], " e faço Ciência da Computação na ", ["Afya São Lucas", "afya"], "."],
      ["Um infra nerd que ficou curioso com o que roda atrás da tela. Log que ninguém lê e alerta em que ninguém confia são os problemas que eu gosto de resolver."],
      ["Estou entrando em cloud. Aqui estão minhas ", ["skills", "skills"], " e a ", ["stack", "stack"], " por trás delas."],
      ["Fala comigo por ", ["e-mail", "email"], " ou manda dm no ", ["instagram", "instagram"], "."],
    ],
    experiencia: { titulo: "experiência", itens: [
      { nome: "SEDUC-RO", sub: "estagiário de redes", quando: "agora" },
      { nome: "Afya São Lucas", sub: "ciência da computação", quando: "2025–2028" },
      { nome: "Cambridge Linguaskill", sub: "inglês B2 · 173", quando: "2026" },
    ] },
    contato: { titulo: "contato", linkedin: "diga oi", curriculo: "currículo", sobPedido: "sob pedido" },
    verTrabalhos: "ver trabalhos", semanas: "últimas 30 semanas", ano: "este ano",
    contribuicoes: (n) => n === 0 ? "nenhuma contribuição" : n === 1 ? "1 contribuição" : `${n} contribuições`, semanaDe: "semana de",
    pratica: { titulo: "na prática", itens: [
      { nome: "/observabilidade", sub: "Stack de logs com Grafana, Elasticsearch e Azure" },
      { nome: "/política-de-firewall", sub: "Quem alcança o quê, e por qual porta" },
      { nome: "/vpn", sub: "Túneis entre unidades e acesso remoto" },
      { nome: "/leitura-de-pacotes", sub: "De Ethernet a DNS, à mão, em Python" },
      { nome: "/logs-ao-vivo", sub: "Logs de Apache e SSH, pelo Loki, num mapa" },
      { nome: "/containers", sub: "Docker atrás de Apache e nginx" },
    ] },
    estudando: { titulo: "estudando", itens: [
      { nome: "/cloud", sub: "Para onde estou indo, começando pela Azure" },
      { nome: "/hiperconvergência", sub: "HCI, o básico por enquanto" },
      { nome: "/orquestração", sub: "Vários servidores como se fossem um" },
      { nome: "/cibersegurança", sub: "O outro lado do firewall" },
    ] },
    idiomas: { titulo: "idiomas", itens: [
      { nome: "/português", sub: "Nativo" },
      { nome: "/inglês", sub: "B2, certificado sob pedido" },
    ] },
    listas: "listas", ferramentas: "ferramentas", grade: "grade", linhas: "lista",
    stackListas: listas({ logs: "logs e cloud", servidores: "servidores", codigo: "código", diaadia: "dia a dia", painel: "painéis", busca: "busca de logs", servidor: "nos servidores", faculdade: "projeto da faculdade", site: "este site", banco: "banco de dados", tudo: "em tudo", par: "programo junto", notas: "segundo cérebro" }),
  },
}
