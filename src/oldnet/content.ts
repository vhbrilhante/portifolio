/*
 * Textos da home "old net" (base kree8). Edite aqui.
 *
 * Regra de escrita: rótulos, menus, botões, selos e palavras soltas ficam em
 * minúsculas. Maiúscula só nos textos longos (frases e parágrafos).
 */

export type Level = "INFO" | "DEBUG" | "WARN"

export interface LogLine {
  when: string
  level: Level
  scope: string
  msg: string
}

/** Linhas iniciais do victor.log (aparecem uma a uma quando a janela entra na tela). */
export const LOG_SEED: LogLine[] = [
  { when: "2026-12-15", level: "INFO", scope: "cambridge", msg: "linguaskill issued · cefr b2 · listening c1" },
  { when: "now", level: "INFO", scope: "seduc-ro", msg: "network intern · infrastructure and networking" },
  { when: "now", level: "INFO", scope: "afya", msg: "computer science · 50% done · graduating 2028" },
  { when: "now", level: "DEBUG", scope: "radar", msg: "building my own log viewer" },
  { when: "now", level: "DEBUG", scope: "cycle", msg: "computer vision side project" },
  { when: "now", level: "INFO", scope: "elastic", msg: "grafana + elasticsearch on azure" },
  { when: "now", level: "INFO", scope: "edge-fw", msg: "firewall policy and vpn" },
  { when: "next", level: "DEBUG", scope: "cloud", msg: "heading there, one subnet at a time" },
  { when: "always", level: "WARN", scope: "coffee", msg: "usage above threshold (p99)" },
]

export interface Company {
  id: string
  name: string
  role: string
  note: string
  logo: "atlas" | "seduc" | "afya" | "cambridge"
}

/** "worked with" da barra lateral: o card de vidro que abre no hover. */
export const COMPANIES: Company[] = [
  { id: "seduc", name: "seduc-ro", role: "network intern · now", note: "Infrastructure and networking for Rondônia’s education department.", logo: "seduc" },
  { id: "afya", name: "afya", role: "computer science · 2025 → 2028", note: "Halfway through the degree at Afya São Lucas, in Porto Velho.", logo: "afya" },
  { id: "cambridge", name: "cambridge", role: "linguaskill · b2", note: "Listening at C1, reading and speaking at B2.", logo: "cambridge" },
]

/** As seis pétalas da logo = seis coisas que eu faço. */
export const PETALS = [
  { label: "Observability · Grafana, Elasticsearch, Azure", level: "solid" },
  { label: "Firewall policy & VPN", level: "solid" },
  { label: "Network fundamentals", level: "working" },
  { label: "Hyperconvergence (HCI)", level: "basics" },
  { label: "Computer vision", level: "basics" },
  { label: "Cloud · Azure", level: "learning" },
] as const

export type WorkId = "observability" | "radar" | "cycle" | "firewall" | "redes" | "cloud"

export const WORK_TABS: { id: WorkId; label: string }[] = [
  { id: "observability", label: "observability" },
  { id: "radar", label: "radar" },
  { id: "cycle", label: "cycle" },
  { id: "firewall", label: "firewall & vpn" },
  { id: "redes", label: "redes lab" },
  { id: "cloud", label: "cloud" },
]

export const LINGUASKILL = [
  { skill: "listening", score: 180, cefr: "c1" },
  { skill: "reading", score: 177, cefr: "b2" },
  { skill: "speaking", score: 176, cefr: "b2" },
  { skill: "writing", score: 158, cefr: "b1" },
]

/** Selos 88x31 do rodapé. */
export const BADGES = [
  { top: "best viewed", bottom: "at 1920px", cls: "badge-paper" },
  { top: "logs by", bottom: "elastic", cls: "badge-term" },
  { top: "grafana", bottom: "powered", cls: "badge-orange" },
  { top: "ping me", bottom: "0% loss", cls: "badge-blue" },
  { top: "no cookies", bottom: "just coffee", cls: "badge-lime" },
]
