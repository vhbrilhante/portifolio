/*
 * Chat com respostas prontas. As respostas estão em respostas.ts e a escolha
 * em motor.ts; aqui fica só a conversa: balões, links e sugestões.
 */
import { useEffect, useRef, useState, type ReactNode } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { PaperPlaneRightIcon } from "@phosphor-icons/react"
import { CURRICULO, EMAIL, GITHUB, INSTAGRAM, LINKEDIN } from "@/content"
import { Seta } from "@/components/ui/seta"
import { sfx } from "@/lib/sfx"
import { cn } from "@/lib/utils"
import { COPY, useLang, type Lang } from "../i18n"
import { logEvent } from "../log-bus"
import { Panel } from "../Panel"
import { assunto, lingua, sugestoes } from "./motor"
import { ASSUNTOS, INICIO, type Acao } from "./respostas"
import { keyClick } from "./tecla"

type Fala =
  | { de: "visita"; texto: string }
  | { de: "victor"; texto: string; lang: Lang; acoes: Acao[]; /** perguntas que vão no corpo do e-mail */ recado: string[] }

type Conversa = { falas: Fala[]; vistos: string[]; ultimo: string | null; lang: Lang | null; semResposta: string[] }
const VAZIA: Conversa = { falas: [], vistos: [], ultimo: null, lang: null, semResposta: [] }
/** Sobrevive a fechar e abrir o painel; some ao sair da página. */
let guardada = VAZIA

function responder(c: Conversa, pergunta: string, padrao: Lang, escolhido?: string): Conversa {
  const lang = escolhido ? padrao : lingua(pergunta, padrao)
  const t = COPY[lang].chat
  const achado = escolhido ?? assunto(pergunta)
  const mais = achado === "mais"
  const id = mais ? c.ultimo : achado
  let texto: string, acoes: Acao[], semResposta = c.semResposta
  if (id === null) {
    // ao log vai só o fato, nunca o que a pessoa escreveu
    logEvent("chat", "no ready answer", "WARN")
    semResposta = mais ? semResposta : [...semResposta, pergunta]
    texto = t.semResposta
    acoes = ["email"]
  } else if (mais) {
    logEvent("chat", `more on ${id}`, "INFO")
    texto = t.soIsso(ASSUNTOS[id].botao[lang].replace(/\?$/, ""))
    acoes = [...new Set<Acao>([...(ASSUNTOS[id].acoes ?? []), "email"])]
  } else {
    logEvent("chat", `answered ${id}`, "INFO")
    texto = ASSUNTOS[id].texto[lang]
    acoes = ASSUNTOS[id].acoes ?? []
  }
  return {
    falas: [...c.falas, { de: "victor", texto, lang, acoes, recado: semResposta }],
    vistos: id ? [...c.vistos, id] : c.vistos, ultimo: id ?? c.ultimo, lang, semResposta,
  }
}

const CHIP = "rounded-[4px] border border-edge px-2.5 py-1 text-[12px] text-ink-2 outline-none hover:bg-bubble focus-visible:ring-2 focus-visible:ring-accent"

function Link({ acao, lang, recado, onTrabalhos }: { acao: Acao; lang: Lang; recado: string[]; onTrabalhos: () => void }) {
  const t = COPY[lang].chat.acoes
  if (acao === "trabalhos") return <button type="button" onClick={onTrabalhos} className={cn(CHIP, "seta-gatilho cursor-pointer")}><Seta>{t.trabalhos}</Seta></button>
  const [href, nome] = ((): [string, string] => {
    if (typeof acao === "object") {
      const card = COPY[lang].cards.find((c) => c.id === acao.projeto)!
      return [card.href!, card.title]
    }
    switch (acao) {
      case "email": return [`mailto:${EMAIL}?subject=${encodeURIComponent("hi from the portfolio")}${recado.length ? `&body=${encodeURIComponent(recado.join("\n"))}` : ""}`, t.recado]
      case "linkedin": return [LINKEDIN, "linkedin"]
      case "github": return [GITHUB, "github"]
      case "instagram": return [INSTAGRAM, "instagram"]
      case "curriculo": return [CURRICULO[lang], t.curriculo]
      case "trips": return ["#trips", COPY[lang].trips]
    }
  })()
  const fora = href.startsWith("http") || acao === "curriculo"
  return <a href={href} {...(fora && { target: "_blank", rel: "noreferrer" })} className={cn(CHIP, "seta-gatilho")}><Seta>{nome}</Seta></a>
}

function Balao({ meu, children }: { meu?: boolean; children: ReactNode }) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
      className={cn(
        "max-w-[85%] rounded-[12px] px-3 py-2 [overflow-wrap:anywhere]",
        meu ? "self-end rounded-br-[4px] bg-brand text-white" : "self-start rounded-bl-[4px] bg-bubble text-ink-2",
      )}
    >{children}</motion.p>
  )
}

export function ChatPanel({ onClose, onTrabalhos }: { onClose: () => void; onTrabalhos: () => void }) {
  const doSite = useLang()
  const parado = useReducedMotion()
  const [conversa, setConversa] = useState(guardada)
  const [text, setText] = useState("")
  const [pensando, setPensando] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const rolo = useRef<HTMLDivElement>(null)
  const espera = useRef<number>(undefined)
  const c = COPY[doSite].chat
  const lang = conversa.lang ?? doSite

  useEffect(() => { input.current?.focus() }, [])
  useEffect(() => () => window.clearTimeout(espera.current), [])
  useEffect(() => {
    const el = rolo.current
    el?.scrollTo({ top: el.scrollHeight, behavior: parado ? "auto" : "smooth" })
  }, [conversa, pensando, parado])

  const perguntar = (texto: string, escolhido?: string) => {
    const pergunta = texto.trim()
    if (!pergunta || pensando) return
    // a resposta já fica guardada: fechar o painel no meio não perde nada
    const comPergunta: Conversa = { ...conversa, falas: [...conversa.falas, { de: "visita", texto: pergunta }] }
    guardada = responder(comPergunta, pergunta, lang, escolhido)
    setConversa(comPergunta)
    setText("")
    setPensando(true)
    sfx.pop()
    espera.current = window.setTimeout(() => { setConversa(guardada); setPensando(false); sfx.tick() }, parado ? 0 : 550)
    input.current?.focus({ preventScroll: true })
  }

  const proximos = conversa.falas.length === 0 ? INICIO : sugestoes(conversa.ultimo, new Set(conversa.vistos))
  return (
    <Panel title={c.title} onClose={onClose} closeLabel={c.close}>
      <div ref={rolo} className="flex max-h-[min(420px,55vh)] min-h-[160px] flex-col gap-2 overflow-y-auto overscroll-contain p-4 font-label text-[13px] leading-[19px]">
        <div role="log" aria-live="polite" className="flex flex-col gap-2">
          <Balao>{c.hello}</Balao>
          {conversa.falas.map((f, i) => f.de === "visita" ? <Balao key={i} meu>{f.texto}</Balao> : (
            <div key={i} lang={f.lang === "pt" ? "pt-BR" : "en"} className="flex flex-col gap-2">
              <Balao>{f.texto}</Balao>
              {f.acoes.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {f.acoes.map((a) => <Link key={typeof a === "object" ? a.projeto : a} acao={a} lang={f.lang} recado={f.recado} onTrabalhos={onTrabalhos} />)}
                </div>
              )}
            </div>
          ))}
        </div>
        {pensando
          ? <p className="flex gap-1 self-start rounded-[12px] rounded-bl-[4px] bg-bubble px-3 py-3" role="status" aria-label={c.typing}>
              {[0, 1, 2].map((i) => <span key={i} className="size-1.5 rounded-full bg-faint motion-safe:animate-pulse" style={{ animationDelay: `${i * 160}ms` }} />)}
            </p>
          : proximos.length > 0 && (
            <div className="mt-1 flex flex-col items-end gap-1.5" lang={lang === "pt" ? "pt-BR" : "en"}>
              {proximos.map((id) => (
                <button key={id} type="button" onClick={() => perguntar(ASSUNTOS[id].botao[lang], id)}
                  className="cursor-pointer rounded-[12px] border border-accent/40 px-3 py-1 text-right text-[12px] text-accent outline-none transition-colors hover:bg-accent/10 focus-visible:ring-2 focus-visible:ring-accent"
                >{ASSUNTOS[id].botao[lang]}</button>
              ))}
            </div>
          )}
      </div>
      <form className="flex items-center gap-2 border-t border-line-soft p-2.5" onSubmit={(e) => { e.preventDefault(); perguntar(text) }}>
        <input
          ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder={c.placeholder} aria-label={c.placeholder} maxLength={300}
          onKeyDown={(e) => { if (e.key.length === 1 || e.key === "Backspace" || e.key === "Enter") keyClick() }}
          className="min-w-0 grow rounded-[6px] bg-bubble px-3 py-2 font-label text-[13px] text-ink-2 outline-none placeholder:text-faint"
        />
        <button type="submit" aria-label={c.send} className="cursor-pointer rounded-[6px] p-2 text-accent hover:bg-accent/10"><PaperPlaneRightIcon className="size-4" /></button>
      </form>
    </Panel>
  )
}
