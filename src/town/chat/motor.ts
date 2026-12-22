/*
 * Escolhe a resposta do chat sem IA e sem rede: compara as palavras da pergunta
 * com as de cada assunto em respostas.ts. Aceita acento, plural e erro leve de
 * digitação. Quando nada combina, diz que não sabe em vez de chutar.
 */
import type { Lang } from "../i18n"
import { ASSUNTOS, MAIS, PISTAS, RESERVA } from "./respostas"

const PESO = { nome: 5, forte: 3, fraco: 1 } as const
const MINIMO = PESO.forte

export const limpar = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim()

const lista = (s = "") => s.split(",").map((x) => x.trim()).filter(Boolean)

/** Uma letra trocada, sobrando, faltando ou invertida com a vizinha. */
export function quaseIgual(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  if (a.length === b.length) {
    return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  }
  const [maior, menor] = a.length > b.length ? [a, b] : [b, a]
  return maior.slice(i + 1) === menor.slice(i)
}

type Chave = { partes: { raiz: string; aberta: boolean }[]; peso: number }
const chave = (texto: string, peso: number): Chave => ({
  peso, partes: texto.split(" ").map((p) => ({ raiz: p.replace("*", ""), aberta: p.endsWith("*") })),
})

/** 1 = igual, 0.6 = com erro de digitação, 0 = não aparece. */
function acha({ partes }: Chave, palavras: string[]) {
  let melhor = 0
  for (let i = 0; i + partes.length <= palavras.length; i++) {
    const certo = partes.every(({ raiz, aberta }, j) => (aberta ? palavras[i + j].startsWith(raiz) : palavras[i + j] === raiz))
    if (certo) return 1
    const p = partes[0]
    if (partes.length === 1 && p.raiz.length >= 6 && palavras[i].length >= 6 && quaseIgual(p.aberta ? palavras[i].slice(0, p.raiz.length) : palavras[i], p.raiz)) melhor = 0.6
  }
  return melhor
}

const CHAVES = Object.entries(ASSUNTOS).map(([id, a]) => ({
  id, chaves: (["nome", "forte", "fraco"] as const).flatMap((k) => lista(a[k]).map((t) => chave(t, PESO[k]))),
}))
const CHAVES_MAIS = lista(MAIS)
const CONVERSA = new Set(["oi", "obrigado"])
const GERAIS = new Set(["projetos", "trabalho", "skills"])
/** No empate, ganha o assunto mais específico; depois, o que vem antes na lista. */
const precisao = (id: string) => (CONVERSA.has(id) ? 0 : GERAIS.has(id) ? 1 : 2)

export function lingua(pergunta: string, padrao: Lang): Lang {
  const palavras = limpar(pergunta).split(" ")
  const conta = (l: Lang) => { const p = new Set(lista(PISTAS[l])); return palavras.filter((w) => p.has(w)).length }
  const en = conta("en"), pt = conta("pt") + (/[ãõáéíóúâêôç]/i.test(pergunta) ? 2 : 0)
  return en === pt ? padrao : en > pt ? "en" : "pt"
}

/** O assunto da pergunta, "mais" para continuar o anterior, ou null. */
export function assunto(pergunta: string): string | null {
  const limpa = limpar(pergunta)
  const palavras = limpa.split(" ")
  let melhor: string | null = null, nota = 0
  for (const { id, chaves } of CHAVES) {
    let n = 0, torto = 0
    for (const c of chaves) {
      const a = acha(c, palavras)
      if (a === 1) n += c.peso * (c.partes.length > 1 ? 1.3 : 1)
      else if (c.peso >= PESO.forte) torto = Math.max(torto, a * c.peso)
    }
    // erro de digitação só conta quando nada bateu certo: "project" não soma como "projeto" torto
    if (n < MINIMO) n = torto
    // "oi, você tem currículo?" é sobre o currículo
    if (CONVERSA.has(id)) n = Math.min(n, PESO.forte)
    const vence = n > nota || (n === nota && melhor !== null && precisao(id) > precisao(melhor))
    if (n > 0 && vence) { melhor = id; nota = n }
  }
  if (melhor) return melhor
  return palavras.length <= 5 && CHAVES_MAIS.some((m) => ` ${limpa} `.includes(` ${m} `)) ? "mais" : null
}

/** Até três assuntos para sugerir, sem repetir o que a pessoa já viu. */
export function sugestoes(atual: string | null, vistos: ReadonlySet<string>, n = 3): string[] {
  const fila = [...(atual ? ASSUNTOS[atual].segue : []), ...RESERVA]
  return [...new Set(fila)].filter((id) => id !== atual && !vistos.has(id)).slice(0, n)
}
