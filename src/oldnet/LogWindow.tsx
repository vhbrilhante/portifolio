import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useInView } from "framer-motion"
import { ArrowsInSimpleIcon, ArrowsOutSimpleIcon, FunnelSimpleIcon, PauseIcon, PlayIcon } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"
import { LOG_SEED, type Level, type LogLine } from "./content"
import { onLog } from "./log-bus"

const LEVEL_COLOR: Record<Level, string> = { INFO: "#5CC8FF", DEBUG: "#7C8B98", WARN: "#F5C04A" }
const FILTERS = ["all levels", "info", "debug", "warn"] as const

type Row = LogLine & { id: number }

/**
 * victor.log: entra linha por linha (tail -f) quando aparece na tela e depois
 * continua registrando o que o visitante faz na página.
 */
export function LogWindow() {
  const ref = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, margin: "0px 0px -15% 0px" })
  const [rows, setRows] = useState<Row[]>([])
  const [paused, setPaused] = useState(false)
  const [queued, setQueued] = useState<Row[]>([])
  const [filter, setFilter] = useState(0)
  const [full, setFull] = useState(false)
  const nextId = useRef(0)
  const pausedRef = useRef(paused)
  useEffect(() => { pausedRef.current = paused }, [paused])

  const togglePause = () => {
    if (paused && queued.length) { setRows((r) => [...r, ...queued].slice(-60)); setQueued([]) }
    setPaused(!paused)
  }

  // linhas iniciais, uma por vez
  useEffect(() => {
    if (!seen) return
    let i = 0
    const id = setInterval(() => {
      const line = LOG_SEED[i++]
      if (!line) { clearInterval(id); return }
      setRows((r) => [...r, { ...line, id: nextId.current++ }])
    }, 260)
    return () => clearInterval(id)
  }, [seen])

  // eventos da página
  useEffect(() => onLog((line) => {
    const row = { ...line, id: nextId.current++ }
    if (pausedRef.current) setQueued((q) => [...q, row])
    else setRows((r) => [...r, row].slice(-60))
  }), [])

  // rola sozinho para a última linha
  useEffect(() => {
    const el = body.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" })
  }, [rows, filter])

  useEffect(() => {
    if (!full) return
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setFull(false) }
    document.addEventListener("keydown", esc)
    document.body.style.overflow = "hidden"
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = "" }
  }, [full])

  const want = FILTERS[filter]
  const visible = want === "all levels" ? rows : rows.filter((r) => r.level.toLowerCase() === want)

  const win = (
    <motion.div
      layoutId="log-window"
      transition={{ type: "spring", stiffness: 260, damping: 32 }}
      className={cn(
        "flex w-full flex-col rounded-[26px] border border-[#EDEEF0] bg-white p-1.5 shadow-[0_2px_4px_rgba(27,35,43,0.08),0_24px_40px_-16px_rgba(27,35,43,0.28)]",
        full ? "h-full max-w-[1200px]" : "max-w-[900px]",
      )}
    >
      {/* barra de título */}
      <div className="relative flex h-9 shrink-0 items-center rounded-t-[20px] border-b border-[#C9CED4] bg-[linear-gradient(180deg,#FDFDFD_0%,#F1F2F4_50%,#E2E5E9_51%,#ECEEF1_100%)] px-3.5">
        <div className="group flex gap-[7px]">
          {["#FF9A8F,#E5483B", "#FFE08A,#E9A913", "#A6F08A,#3FAE2F"].map((c, i) => {
            const [a, b] = c.split(",")
            return (
              <button
                key={i}
                type="button"
                aria-label={["close full screen", "pause", "full screen"][i]}
                onClick={() => (i === 0 ? setFull(false) : i === 1 ? togglePause() : setFull(true))}
                className="size-[13px] rounded-full transition-transform hover:scale-110"
                style={{ backgroundImage: `radial-gradient(circle at 35% 30%, #fff 0%, ${a} 25%, ${b} 70%)` }}
              />
            )
          })}
        </div>
        <span className="pointer-events-none absolute inset-x-0 text-center text-[12px] font-semibold text-sub">victor.log — radar</span>
      </div>

      {/* corpo */}
      <div
        ref={body}
        className={cn("overflow-auto bg-[#0F1418] px-4 py-5 font-term text-[12.5px] leading-6 sm:px-[26px] sm:text-[14px] [scrollbar-color:#2a343c_transparent]", full ? "flex-1" : "h-[300px] sm:h-[360px]")}
        aria-live="polite"
      >
        <AnimatePresence initial={false}>
          {visible.map((r) => (
            <motion.div
              key={r.id}
              layout="position"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex gap-3 whitespace-nowrap sm:gap-3.5"
            >
              <span className="w-[76px] shrink-0 text-[#5C6B78] sm:w-[92px]">{r.when}</span>
              <span className="w-[46px] shrink-0 font-bold sm:w-[52px]" style={{ color: LEVEL_COLOR[r.level] }}>{r.level}</span>
              <span className="w-[78px] shrink-0 truncate text-[#E6EDF3] sm:w-[92px]">{r.scope}</span>
              <span className="text-[#AFC0CE]">{r.msg}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        <span className="caret text-[#9BF36B]">▍</span>
      </div>

      {/* controles */}
      <div className="flex shrink-0 items-center justify-between gap-2 px-1.5 pb-1 pt-2.5">
        <div className="flex gap-2">
          <button type="button" aria-label={paused ? "resume" : "pause"} onClick={() => togglePause()} className="glossy grid size-[38px] place-items-center rounded-full">
            {paused ? <PlayIcon size={14} weight="fill" /> : <PauseIcon size={14} weight="fill" />}
          </button>
          <span className="glossy flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-semibold" style={{ cursor: "default" }}>
            <span className={cn("size-2 rounded-full", paused ? "bg-[#F5C04A]" : "live-dot bg-[#2FAE2F]")} />
            {paused ? (queued.length ? `paused · ${queued.length} new` : "paused") : "live"}
          </span>
          <button type="button" onClick={() => setFilter((f) => (f + 1) % FILTERS.length)} className="glossy hidden items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-semibold sm:flex">
            <FunnelSimpleIcon size={14} /> {want}
          </button>
        </div>
        <button type="button" onClick={() => setFull((f) => !f)} className="glossy flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-semibold">
          {full ? <ArrowsInSimpleIcon size={14} /> : <ArrowsOutSimpleIcon size={14} />}
          <span className="hidden sm:inline">{full ? "exit full screen" : "full screen"}</span>
        </button>
      </div>
    </motion.div>
  )

  return (
    <div ref={ref} className="flex w-full justify-center px-4 md:px-10">
      {full ? (
        <>
          <div className="h-[420px] w-full max-w-[900px] rounded-[26px] border-2 border-dashed border-[#DCDDE0]" />
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-[#1B232B]/30 p-4 backdrop-blur-md sm:p-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={(e) => { if (e.target === e.currentTarget) setFull(false) }}
          >
            {win}
          </motion.div>
        </>
      ) : win}
    </div>
  )
}
