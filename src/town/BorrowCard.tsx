/*
 * Ficha de empréstimo de biblioteca (o "papel de assinaturas" do envelope).
 * Sai do envelope, gira em 3D quando arrastada para o lado e tem uma linha
 * para o visitante assinar com o mouse ou o dedo. A assinatura fica salva
 * neste navegador (localStorage); para todo mundo ver as assinaturas de
 * todo mundo seria preciso um backend.
 */
import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react"
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "framer-motion"
import { ArrowCounterClockwiseIcon, CheckIcon, XIcon } from "@phosphor-icons/react"
import { sfx } from "@/lib/sfx"
import { logEvent } from "@/oldnet/log-bus"
import { cn } from "@/lib/utils"
import { COPY, useLang } from "./i18n"

type Sig = { date: string; d: string }
const KEY = "town-card"
const LINES = 9
// área de assinatura de cada linha, em unidades do viewBox
const SW = 200, SH = 30

function loadSigs(): Sig[] {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Sig[] } catch { return [] }
}
function saveSigs(s: Sig[]) {
  try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* sem storage */ }
}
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
      <rect width={SW} height={SH} fill="transparent" />
      <path d={toPath(strokes)} fill="none" stroke="#1f2a5c" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const cell = "border-b border-[#cfcfcf]"

function Front({ sigs, strokes, setStrokes, signed }: {
  sigs: Sig[]; strokes: [number, number][][]; setStrokes: (s: [number, number][][]) => void; signed: boolean
}) {
  const c = COPY[useLang()].card
  const filled = 1 + sigs.length
  return (
    <div className="flex h-full flex-col px-[18px] pt-4 pb-3 font-term text-[12px] text-[#2a2a2a]">
      <div className="flex justify-between leading-[15px]"><span>004.6<br />b</span><span>c.1</span></div>
      <div className="mt-2 ml-5 border-b border-[#bdbdbd] pb-0.5 text-[12.5px]">b., victor</div>
      <div className="text-[8.5px] tracking-[0.04em] text-[#666]">{c.author}</div>
      <div className="mt-1 ml-5 border-b border-[#bdbdbd] pb-0.5 text-[12.5px]">{c.title}</div>
      <div className="text-[8.5px] tracking-[0.04em] text-[#666]">{c.titleLabel}</div>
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
              {i === 0 && <span className="absolute left-2 top-0 font-hand text-[22px] leading-[30px] text-[#1f2a5c]">victor b.</span>}
              {sig && <Ink d={sig.d} />}
              {padRow && <SignPad strokes={strokes} setStrokes={setStrokes} />}
              {padRow && !strokes.length && <span className="pointer-events-none absolute left-2 top-[9px] text-[9.5px] text-[#0F43FF]/70">{c.signHere}</span>}
            </span>,
          ]
        })}
      </div>
      <div className="mt-auto pt-2 text-[8.5px] tracking-[0.04em] text-[#666]">{c.total} {filled}</div>
    </div>
  )
}

function Back() {
  const c = COPY[useLang()].card
  return (
    <div className="flex h-full flex-col items-end justify-end px-7 pb-9 font-hand text-[#6b6b6b]">
      <span className="-rotate-6 text-[20px] leading-[22px]">{c.back}</span>
      <span className="-rotate-6 text-[18px]">x, v.</span>
    </div>
  )
}

export function BorrowCardModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const c = COPY[useLang()].card
  const [sigs, setSigs] = useState<Sig[]>(loadSigs)
  const [strokes, setStrokes] = useState<[number, number][][]>([])
  const [signed, setSigned] = useState(() => loadSigs().length > 0)
  const rot = useMotionValue(0)
  const shade = useTransform(rot, (r) => 0.10 * Math.abs(Math.sin((r * Math.PI) / 180)))
  const drag = useRef<{ x: number; r: number } | null>(null)

  useEffect(() => {
    if (!open) return
    rot.set(0)
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    document.addEventListener("keydown", esc)
    return () => document.removeEventListener("keydown", esc)
  }, [open, onClose, rot])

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

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#f7f7f7]/85 backdrop-blur-[6px]"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
        >
          <button type="button" onClick={onClose} aria-label={c.close} className="absolute right-5 top-5 grid size-9 cursor-pointer place-items-center rounded-[8px] text-[#8c8c8c] hover:bg-black/5 hover:text-ink-2">
            <XIcon className="size-5" />
          </button>
          <div className="relative h-[min(520px,82dvh)] w-[300px] [perspective:1400px] max-sm:[zoom:0.85]" onClick={(e) => e.stopPropagation()}>
            {/* bolso do envelope, atrás da ficha */}
            <motion.div
              className="absolute inset-x-[-28px] bottom-[18px] h-[52%] rounded-[6px] bg-[#e7e3d8] shadow-[inset_0_10px_14px_-10px_rgba(0,0,0,.25)]"
              initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.05 }}
            />
            <motion.div
              className="absolute left-0 top-0 h-[460px] w-[300px] cursor-grab touch-pan-y select-none active:cursor-grabbing"
              style={{ rotateY: rot, transformStyle: "preserve-3d" }}
              initial={{ y: 240, rotate: -2 }} animate={{ y: 0, rotate: -1.2 }} exit={{ y: 260, opacity: 0 }}
              transition={{ type: "spring", stiffness: 170, damping: 20, delay: 0.12 }}
              onPointerDown={(e) => {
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
            >
              <div className="absolute inset-0 rounded-[3px] bg-[#f4f3ef] shadow-[0_24px_50px_-24px_rgba(0,0,0,.5),0_0_0_1px_rgba(0,0,0,.06)] [backface-visibility:hidden]">
                <Front sigs={sigs} strokes={strokes} setStrokes={setStrokes} signed={signed} />
              </div>
              <div className="absolute inset-0 rounded-[3px] bg-[#f4f3ef] shadow-[0_24px_50px_-24px_rgba(0,0,0,.5),0_0_0_1px_rgba(0,0,0,.06)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <Back />
              </div>
              <motion.div className="pointer-events-none absolute inset-0 rounded-[3px] bg-black" style={{ opacity: shade }} />
            </motion.div>
          </div>
          <div className="mt-3 flex gap-2" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={undo} aria-label={c.undo} title={c.undo} className="grid size-8 cursor-pointer place-items-center rounded-[6px] bg-[#e6e6e6] text-[#555] hover:bg-[#dcdcdc]">
              <ArrowCounterClockwiseIcon className="size-4" />
            </button>
            <button type="button" onClick={confirm} disabled={!strokes.length || signed} aria-label={c.done} title={c.done} className="grid size-8 cursor-pointer place-items-center rounded-[6px] bg-[#e6e6e6] text-[#555] hover:bg-[#dcdcdc] disabled:cursor-default disabled:opacity-50">
              <CheckIcon className="size-4" />
            </button>
          </div>
          <p className="mt-2 px-6 text-center font-label text-[12px] text-[#6b6b6b]" onClick={(e) => e.stopPropagation()}>{signed ? c.hintSigned : c.hint}</p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
