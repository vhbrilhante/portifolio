/*
 * Baixa o calendário público de contribuições do GitHub e grava em
 * src/town/contribuicoes.json, que a seção de perfil desenha. O navegador não
 * pode ler essa página (CORS), por isso o número é gravado na hora do build.
 *
 *   node scripts/github/contribuicoes.mjs            # baixa do GitHub
 *   node scripts/github/contribuicoes.mjs pagina.html # lê um arquivo salvo
 */
import { readFile, writeFile } from "node:fs/promises"

const USER = "vhbrilhante"
const SAIDA = new URL("../../src/town/contribuicoes.json", import.meta.url)

const arquivo = process.argv[2]
let html
if (arquivo) html = await readFile(arquivo, "utf8")
else {
  const r = await fetch(`https://github.com/users/${USER}/contributions`)
  if (!r.ok) throw new Error(`GitHub respondeu ${r.status}`)
  html = await r.text()
}

// cada dia é um <td id data-date data-level>; a contagem vem no <tool-tip for="id">
const contagem = new Map()
for (const [, id, texto] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)</g))
  contagem.set(id, Number(/^\s*([\d,]+) contribution/.exec(texto)?.[1].replace(/,/g, "") ?? 0))
const dias = []
for (const [td] of html.matchAll(/<td[^>]*data-date="[^"]+"[^>]*>/g)) {
  const at = (n) => new RegExp(`\\b${n}="([^"]+)"`).exec(td)?.[1]
  dias.push({ dia: at("data-date"), n: contagem.get(at("id")) ?? 0 })
}
dias.sort((a, b) => a.dia.localeCompare(b.dia))
if (dias.length < 300) throw new Error("o calendário do GitHub mudou de formato")

const ano = dias.at(-1).dia.slice(0, 4)
const total = dias.filter((d) => d.dia.startsWith(ano)).reduce((s, d) => s + d.n, 0)
// 30 semanas, de domingo a sábado como no GitHub; a última é a semana corrente
const semanas = []
for (const { dia, n } of dias) {
  if (!semanas.length || new Date(dia).getUTCDay() === 0) semanas.push({ inicio: dia, n: 0 })
  semanas.at(-1).n += n
}
await writeFile(SAIDA, JSON.stringify({ ano, total, semanas: semanas.slice(-30) }) + "\n")
console.log(`${dias.at(-1).dia}: ${total} em ${ano}`)
