/*
 * Ficha de empréstimo de biblioteca (o "papel de assinaturas" do envelope).
 * O envelope do hero cresce até o meio da tela e a ficha sai dele; ao fechar,
 * a ficha volta para dentro, a aba fecha e o envelope volta para o texto.
 * No computador a ficha gira em 3D quando arrastada para o lado. Tem uma linha
 * para o visitante assinar com o mouse ou o dedo; no toque ela fica parada e só
 * recebe a escrita, para o dedo não girar a ficha sem querer. A assinatura fica salva
 * neste navegador (localStorage); para todo mundo ver as assinaturas de
 * todo mundo seria preciso um backend.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion"
import { ArrowCounterClockwiseIcon, CheckIcon, XIcon } from "@phosphor-icons/react"
import { sfx } from "@/lib/sfx"
import { logEvent } from "./log-bus"
import { cn } from "@/lib/utils"
import { ENV_H, ENV_W, Envelope } from "./Envelope"
import { COPY, useLang } from "./i18n"

type Sig = { date: string; d: string }
const KEY = "town-card"
const LINES = 6
// área de assinatura de cada linha, em unidades do viewBox
const SW = 200, SH = 30

function loadSigs(): Sig[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Sig[] } catch { return [] }
}
function saveSigs(s: Sig[]) {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* sem storage */ }
}
/** Tela de toque: a ficha só aceita escrita. */
const soEscrita = () => window.matchMedia("(pointer: coarse)").matches
const stamp = () => new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit" }).toLowerCase()

/** Traços -> path SVG suave (pontos médios com curvas quadráticas). */
function toPath(strokes: [number, number][][]) {
  return strokes.map((s) => {
    if (s.length === 1) return `M${s[0][0]} ${s[0][1]}h0.1`
    let d = `M${s[0][0]} ${s[0][1]}`
    for (let i = 1; i < s.length - 1; i++) {
      const [x, y] = s[i], [nx, ny] = s[i + 1]
      d += `Q${x} ${y} ${((x + nx) / 2).toFixed(1)} ${((y + ny) / 2).toFixed(1)}`
    }
    const last = s[s.length - 1]
    return d + `L${last[0]} ${last[1]}`
  }).join("")
}

function Ink({ d }: { d: string }) {
  return (
    <svg viewBox={`0 0 ${SW} ${SH}`} className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
      <path d={d} fill="none" stroke="#1f2a5c" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Linha em branco onde o visitante assina. */
function SignPad({ strokes, setStrokes }: { strokes: [number, number][][]; setStrokes: (s: [number, number][][]) => void }) {
  const ref = useRef<SVGSVGElement>(null)
  const drawing = useRef(false)
  const [toque] = useState(soEscrita)
  const pt = (e: RPointerEvent): [number, number] => {
    const r = ref.current!.getBoundingClientRect()
    return [+((e.clientX - r.left) / r.width * SW).toFixed(1), +((e.clientY - r.top) / r.height * SH).toFixed(1)]
  }
  return (
    <svg
      ref={ref} viewBox={`0 0 ${SW} ${SH}`}
      className="absolute inset-0 size-full cursor-crosshair touch-none overflow-visible"
      onPointerDown={(e) => {
        e.stopPropagation()
        e.currentTarget.setPointerCapture(e.pointerId)
        drawing.current = true
        setStrokes([...strokes, [pt(e)]])
        sfx.tick()
      }}
      onPointerMove={(e) => {
        if (!drawing.current) return
        const s = strokes.slice()
        s[s.length - 1] = [...s[s.length - 1], pt(e)]
        setStrokes(s)
      }}
      onPointerUp={() => { drawing.current = false }}
      onPointerCancel={() => { drawing.current = false }}
    >
      {/* no toque a área passa um pouco da linha, porque o dedo é maior que ela */}
      <rect y={toque ? -SH : 0} width={SW} height={toque ? SH * 3 : SH} fill="transparent" />
      <path d={toPath(strokes)} fill="none" stroke="#1f2a5c" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const cell = "border-b border-[#cfcfcf] dark:border-[#bdb9ae]"

function Front({ sigs, strokes, setStrokes, signed }: {
  sigs: Sig[]; strokes: [number, number][][]; setStrokes: (s: [number, number][][]) => void; signed: boolean
}) {
  const c = COPY[useLang()].card
  const filled = 1 + sigs.length
  return (
    <div className="flex h-full flex-col px-[18px] pt-4 pb-3 font-term text-[12px] text-[#2a2a2a]">
      <div className="flex justify-between leading-[15px]"><span>004.6<br />b</span><span>c.1</span></div>
      <div className="mt-2 ml-5 border-b border-[#bdbdbd] pb-0.5 text-[12.5px]">victor brilhante</div>
      <div className="text-[8.5px] tracking-[0.04em] text-[#5c5c5c]">{c.author}</div>
      <div className="mt-1 ml-5 border-b border-[#bdbdbd] pb-0.5 text-[12.5px]">{c.title}</div>
      <div className="text-[8.5px] tracking-[0.04em] text-[#5c5c5c]">{c.titleLabel}</div>
      <div className="mt-2.5 grid grid-cols-[64px_1fr] border-y-2 border-[#9a9a9a] text-[9px] tracking-[0.04em] text-[#555]">
        <span className="border-r border-[#9a9a9a] py-1 text-center">{c.date}</span>
        <span className="py-1 text-center">{c.name}</span>
      </div>
      <div className="grid grid-cols-[64px_1fr]">
        {Array.from({ length: LINES }, (_, i) => {
          const sig = i >= 1 ? sigs[i - 1] : undefined
          const padRow = !signed && i === filled
          return [
            <span key={`d${i}`} className={cn(cell, "flex h-[31px] items-center justify-center border-r border-r-[#9a9a9a] text-[10.5px]")}>
              {i === 0 ? "sep 30" : sig ? sig.date : padRow && strokes.length ? stamp() : ""}
            </span>,
            <span key={`n${i}`} className={cn(cell, "relative h-[31px]", padRow && "bg-[#0F43FF]/[0.06]")}>
              {i === 0 && <span className="absolute left-2 top-0 font-hand text-[22px] leading-[30px] text-[#1f2a5c]">victor brilhante</span>}
              {sig && <Ink d={sig.d} />}
              {padRow && <SignPad strokes={strokes} setStrokes={setStrokes} />}
              {padRow && !strokes.length && <span className="pointer-events-none absolute left-2 top-[9px] text-[9.5px] text-[#0F43FF]/70">{c.signHere}</span>}
            </span>,
          ]
        })}
      </div>
      <div className="pt-2 text-[8.5px] tracking-[0.04em] text-[#5c5c5c]">{c.total} {filled}</div>
    </div>
  )
}

function Back() {
  const c = COPY[useLang()].card
  return (
    <div className="flex h-full flex-col items-end justify-end px-7 pb-[130px] font-hand text-[#6b6b6b]">
      <span className="-rotate-6 text-[20px] leading-[22px]">{c.back}</span>
      <span className="-rotate-6 text-[18px]">x, v.</span>
    </div>
  )
}

/* medidas do palco, em px antes da escala */
const CARD_H = 460
const ENV_TOP = 376
const STAGE_H = ENV_TOP + ENV_H
/** Posição da ficha (y) espiando do envelope, como no hero, e toda guardada. */
const PEEK = 160, STORED = ENV_TOP + 72

/** `origin` é o envelope do hero, de onde a ficha sai e para onde ela volta. */
export function BorrowCardModal({ origin, kicker, onClosed }: { origin: HTMLElement; kicker: string; onClosed: () => void }) {
  const c = COPY[useLang()].card
  const [sigs, setSigs] = useState<Sig[]>(loadSigs)
  const [strokes, setStrokes] = useState<[number, number][][]>([])
  const [signed, setSigned] = useState(() => loadSigs().length > 0)
  const [fit, setFit] = useState(1)
  const [closing, setClosing] = useState(false)
  const parado = useReducedMotion()
  const [toque] = useState(soEscrita)
  const box = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const drag = useRef<{ x: number; r: number } | null>(null)
  const saindo = useRef(false)

  const rot = useMotionValue(0)
  const shade = useTransform(rot, (r) => 0.10 * Math.abs(Math.sin((r * Math.PI) / 180)))
  const cardY = useMotionValue(PEEK)
  const flap = useMotionValue(0)
  const x = useMotionValue(0), y = useMotionValue(0), scale = useMotionValue(1)
  const veil = useMotionValue(0)

  useLayoutEffect(() => {
    const medir = () => setFit(Math.min(1, (window.innerHeight - 170) / STAGE_H, (window.innerWidth - 28) / ENV_W))
    medir()
    window.addEventListener("resize", medir)
    return () => window.removeEventListener("resize", medir)
  }, [])

  /** Onde o palco precisa estar para o envelope grande cobrir o do hero. */
  const noHero = useCallback(() => {
    const env = [...origin.querySelectorAll<HTMLElement>("[data-envelope]")].pop()
    const h = env?.getBoundingClientRect(), b = box.current?.getBoundingClientRect()
    if (!h || !b || !h.width) return null
    const s = h.width / ENV_W
    return { s, x: h.left - b.left, y: h.top - b.top - ENV_TOP * s }
  }, [origin])

  const pronto = useRef(false)
  useLayoutEffect(() => {
    if (!pronto.current) return
    if (!saindo.current) { x.set(0); y.set(0); scale.set(fit) } // janela mudou de tamanho com a ficha aberta
  }, [fit, x, y, scale])

  useEffect(() => {
    const de = noHero()
    const fim = Math.min(1, (window.innerHeight - 170) / STAGE_H, (window.innerWidth - 28) / ENV_W)
    closeBtn.current?.focus({ preventScroll: true })
    if (parado || !de) {
      scale.set(fim); cardY.set(0); veil.set(1); pronto.current = true
      return
    }
    x.set(de.x); y.set(de.y); scale.set(de.s); cardY.set(PEEK)
    const mola = { type: "spring", stiffness: 190, damping: 25 } as const
    const as = [
      animate(veil, 1, { duration: 0.3 }),
      animate(x, 0, mola), animate(y, 0, mola), animate(scale, fim, mola),
      animate(cardY, 0, { type: "spring", stiffness: 150, damping: 19, delay: 0.22 }),
    ]
    pronto.current = true
    return () => { pronto.current = false; as.forEach((a) => a.stop()) }
    // só na abertura
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const close = useCallback(async () => {
    if (saindo.current) return
    saindo.current = true
    setClosing(true)
    drag.current = null
    if (!parado) {
      // 1. a ficha desvira, sobe um tiquinho e desliza para dentro
      sfx.whoosh()
      animate(rot, Math.round(rot.get() / 360) * 360, { duration: 0.3, ease: "easeOut" })
      await animate(cardY, [cardY.get(), -14, STORED], { duration: 0.68, times: [0, 0.24, 1], ease: ["easeOut", [0.6, 0, 0.3, 1]] })
      // 2. a aba fecha
      await animate(flap, 1, { duration: 0.34, ease: [0.5, 0, 0.3, 1] })
      sfx.click()
      // 3. o envelope volta para o lugar dele no texto
      const p = noHero()
      const volta = { duration: 0.46, ease: [0.5, 0, 0.15, 1], delay: 0.08 } as const
      animate(veil, 0, volta)
      if (p) await Promise.all([animate(x, p.x, volta), animate(y, p.y, volta), animate(scale, p.s, volta)])
    }
    logEvent("card", "card back in the envelope", "DEBUG")
    onClosed()
    origin.focus({ preventScroll: true })
  }, [cardY, flap, noHero, onClosed, origin, parado, rot, scale, veil, x, y])

  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") void close() }
    document.addEventListener("keydown", esc)
    return () => document.removeEventListener("keydown", esc)
  }, [close])

  const flipTo = (target: number) => { animate(rot, target, { type: "spring", stiffness: 160, damping: 20 }) }

  const confirm = () => {
    if (!strokes.length || signed) return
    const next = [...sigs, { date: stamp(), d: toPath(strokes) }].slice(-(LINES - 1))
    setSigs(next); saveSigs(next); setSigned(true); setStrokes([])
    sfx.pop(); logEvent("card", "new borrower signed", "INFO")
  }
  const undo = () => {
    if (strokes.length) { setStrokes(strokes.slice(0, -1)); sfx.tick(); return }
    if (signed) {
      // tira a própria assinatura (a última desta máquina) para assinar de novo
      const next = sigs.slice(0, -1)
      setSigs(next); saveSigs(next); setSigned(false); sfx.tick()
    }
  }

  const face = "absolute inset-0 rounded-[4px] bg-sheet shadow-[0_18px_34px_-22px_rgba(0,0,0,.5),0_0_0_1px_rgba(0,0,0,.07)] [backface-visibility:hidden]"
  const ui = cn("transition-opacity duration-200 starting:opacity-0", closing && "pointer-events-none opacity-0")

  return (
    <div role="dialog" aria-modal="true" aria-label={kicker + " victor brilhante"} className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden" onClick={() => void close()}>
      <motion.div className="absolute inset-0 bg-paper/85 backdrop-blur-[6px]" style={{ opacity: veil }} />
      <button ref={closeBtn} type="button" data-sfx="1" onClick={(e) => { e.stopPropagation(); void close() }} aria-label={c.close} className={cn("absolute right-5 top-5 z-10 grid size-10 cursor-pointer place-items-center rounded-[8px] text-muted hover:bg-ink-2/10 hover:text-ink-2", ui)}>
        <XIcon className="size-5" />
      </button>
      <div ref={box} className="relative shrink-0" style={{ width: ENV_W * fit, height: STAGE_H * fit }}>
        <motion.div className="absolute left-0 top-0" style={{ width: ENV_W, height: STAGE_H, x, y, scale, transformOrigin: "0 0" }}>
          <div className="absolute inset-x-0" style={{ top: ENV_TOP, height: ENV_H }} onClick={(e) => e.stopPropagation()}>
            <Envelope kicker={kicker} flap={flap}>
              <motion.div className="absolute left-[40px] w-[300px] [perspective:1400px]" style={{ top: -ENV_TOP, height: CARD_H, y: cardY, rotate: -1.2 }}>
                <motion.div
                  className={cn("size-full touch-none select-none", !toque && "cursor-grab active:cursor-grabbing")}
                  style={{ rotateY: rot, transformStyle: "preserve-3d" }}
                  onPointerDown={(e) => {
                    if (saindo.current || toque) return
                    drag.current = { x: e.clientX, r: rot.get() }
                    e.currentTarget.setPointerCapture(e.pointerId)
                  }}
                  onPointerMove={(e) => {
                    if (!drag.current) return
                    rot.set(drag.current.r + (e.clientX - drag.current.x) * 0.6)
                  }}
                  onPointerUp={() => {
                    if (!drag.current) return
                    const target = Math.round(rot.get() / 180) * 180
                    if (target !== drag.current.r) { sfx.whoosh(); logEvent("card", "card turned over", "DEBUG") }
                    drag.current = null
                    flipTo(target)
                  }}
                  onPointerCancel={() => { drag.current = null; flipTo(Math.round(rot.get() / 180) * 180) }}
                >
                  <div className={face}>
                    <Front sigs={sigs} strokes={strokes} setStrokes={setStrokes} signed={signed} />
                  </div>
                  <div className={cn(face, "[transform:rotateY(180deg)]")}>
                    <Back />
                  </div>
                  <motion.div className="pointer-events-none absolute inset-0 rounded-[4px] bg-black" style={{ opacity: shade }} />
                </motion.div>
              </motion.div>
            </Envelope>
          </div>
        </motion.div>
      </div>
      <div className={cn("relative mt-5 flex gap-2", ui)} onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={undo} aria-label={c.undo} title={c.undo} className="grid size-9 cursor-pointer place-items-center rounded-[6px] bg-chip text-soft hover:bg-chip-2">
          <ArrowCounterClockwiseIcon className="size-4" />
        </button>
        <button type="button" onClick={confirm} disabled={!strokes.length || signed} aria-label={c.done} title={c.done} className="grid size-9 cursor-pointer place-items-center rounded-[6px] bg-chip text-soft hover:bg-chip-2 disabled:cursor-default disabled:opacity-50">
          <CheckIcon className="size-4" />
        </button>
      </div>
      <p className={cn("relative mt-2 px-6 text-center font-label text-[12px] text-muted", ui)} onClick={(e) => e.stopPropagation()}>{toque ? (signed ? c.hintSignedToque : c.hintToque) : signed ? c.hintSigned : c.hint}</p>
    </div>
  )
}
