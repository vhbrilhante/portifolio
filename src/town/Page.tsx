/*
 * Home "town": versão do portfólio inspirada em isablyns.vercel.app.
 * Hero grande com objetos no meio do texto (foto, post-it, recibo do
 * victor.log num envelope), perfil com os
 * trabalhos numa folha que sobe por cima, e Porto Velho em
 * pixel art no rodapé, com dia/noite, chat com som de teclado e EN/PT.
 */
import { useCallback, useEffect, useRef, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  ChatCircleIcon, CircleHalfIcon, EnvelopeSimpleIcon, HouseIcon, MoonIcon, SunIcon,
} from "@phosphor-icons/react"
import { asset, EMAIL } from "@/content"
import { installGlobalSfx, sfx } from "@/lib/sfx"
import { logEvent, onLog } from "./log-bus"
import { COPY, useLang } from "./i18n"
import { Cloud, type CloudSize } from "./Cloud"
import { PixelTown } from "./cenario/PixelTown"
import { TopBar } from "./TopBar"
import { useTheme, type ThemeMode } from "./theme"
import { BorrowCardModal } from "./BorrowCard"
import { Bandeira } from "./Bandeira"
import { HeroEnvelope } from "./Envelope"
import { Profile } from "./Profile"
import { Sticky } from "./Sticky"
import { useFolhaTrabalhos } from "./folha-trabalhos"
import { Trabalhos } from "./Trabalhos"
import { Panel } from "./Panel"
import { ChatPanel } from "./chat/ChatPanel"
import { FoldToolbar } from "@/components/ui/fold-toolbar"


/* ───────── objetos do hero ───────── */
function PhotoTile() {
  return (
    <motion.span
      className="relative mx-[0.25em] inline-block size-[0.95em] shrink-0 align-middle"
      whileHover={{ scale: 2.2, rotate: 0, zIndex: 20 }}
      initial={{ rotate: -4 }}
      transition={{ type: "spring", stiffness: 380, damping: 22 }}
      onHoverStart={() => sfx.pop()}
    >
      <img
        src={asset("foto-victor-palmeira-thumb.jpg")} alt="Victor"
        className="size-full rounded-[0.22em] border-[3px] border-white object-cover shadow-[0_8px_16px_-8px_rgba(0,0,0,.45),0_0_0_1px_rgba(0,0,0,.06)]"
      />
    </motion.span>
  )
}

/**
 * Uma frase por linha, no centro. Os objetos ficam dentro ou na ponta de uma
 * linha e nunca atravessam duas: assim a leitura vai direto da esquerda para a
 * direita. No celular o texto corre solto.
 */
function Hero({ away, onReceipt }: { away: boolean; onReceipt: (el: HTMLElement) => void }) {
  const lang = useLang()
  const h = COPY[lang].hero
  const linha = "lg:block lg:whitespace-nowrap"
  return (
    <section id="top" className="px-5 pt-8 md:pt-[150px]">
      <h1 className="text-center font-narrow text-[42px] leading-[50px] max-lg:text-balance font-normal tracking-[-0.02em] text-ink-2 sm:text-[60px] sm:leading-[68px] lg:text-[min(84px,calc((100vw-240px)/16.8))] lg:leading-[1.14]">
        <span className={linha}>{h.l1[0]}<PhotoTile />{h.l1[1]} <HeroEnvelope kicker={h.envelopeKicker} away={away} onOpen={onReceipt} /></span>{" "}
        <span className={linha}>{h.l2[0]} <span className="whitespace-nowrap">{h.l2[1]} <Bandeira nome={h.pais} />,</span></span>{" "}
        <span className={linha}>{h.l3}<Sticky lang={lang} /></span>{" "}
        <span className={linha}>{h.l4[0]} <span className="text-faint">{h.l4[1]}</span></span>
      </h1>
    </section>
  )
}

/* ───────── victor.log ───────── */
type Line = { when: string; level: string; scope: string; msg: string; id: number }
function LogPanel({ onClose }: { onClose: () => void }) {
  const c = COPY[useLang()].log
  const [rows, setRows] = useState<Line[]>([])
  const n = useRef(0)
  useEffect(() => onLog((l) => setRows((r) => [...r, { ...l, id: n.current++ }].slice(-40))), [])
  useEffect(() => { logEvent("noc", "victor.log opened", "INFO") }, [])
  return (
    <Panel title={c.title} onClose={onClose} closeLabel={c.close}>
      <div className="h-[220px] overflow-y-auto bg-[#101214] p-3 font-term text-[11px] leading-[19px] text-[#c9ced4]">
        {rows.length === 0 && <p className="text-[#5b6670]">{c.empty}</p>}
        {rows.map((r) => (
          <p key={r.id}>
            <span className="text-[#5b6670]">{r.when}</span>{" "}
            <span className={r.level === "WARN" ? "text-[#ffb224]" : r.level === "INFO" ? "text-[#3ddc84]" : "text-[#7c8b98]"}>{r.level}</span>{" "}
            <span className="text-[#7ea0ff]">{r.scope}</span> {r.msg}
          </p>
        ))}
        <span className="t-caret text-[#7ea0ff]">▍</span>
      </div>
    </Panel>
  )
}

function Dock({ mode, onMode, onChat, onHome }: { onHome: () => void; mode: ThemeMode; onMode: (m: ThemeMode) => void; onChat: () => void }) {
  const lang = useLang()
  const d = COPY[lang].dock
  const t = COPY[lang].theme
  const btn = "grid size-9 cursor-pointer place-items-center rounded-[8px] text-ink-2 transition-colors hover:bg-bubble"
  const tools = [
    { value: "day", label: t.day, icon: <SunIcon /> },
    { value: "night", label: t.night, icon: <MoonIcon /> },
    { value: "auto", label: t.auto, icon: <CircleHalfIcon /> },
  ]
  return (
    <nav aria-label="dock" className="fixed bottom-5 left-1/2 z-40 ml-[calc(var(--barra,0px)/-2)] flex -translate-x-1/2 items-center gap-1 rounded-[12px] bg-panel px-2 py-1.5 shadow-[0_10px_24px_-12px_rgba(0,0,0,.35),0_0_0_1px_var(--c-ring)]">
      <button type="button" className={btn} aria-label={d.home} title={d.home} onClick={onHome}><HouseIcon className="size-5" /></button>
      <span className="mx-1 h-[18px] w-px bg-line" />
      {/* só o tema usa o fold toolbar (21st.dev) */}
      <FoldToolbar
        label={t.label} tools={tools} value={mode} onChange={(v) => onMode(v as ThemeMode)}
        size={36} radius={8} duration={0.35} accent="#0F43FF" direction="right"
      />
      <a className={btn} href={`mailto:${EMAIL}`} aria-label={d.email} title={d.email}><EnvelopeSimpleIcon className="size-5" /></a>
      <button type="button" className={btn} aria-label={d.chat} title={d.chat} onClick={onChat}><ChatCircleIcon className="size-5" /></button>
    </nav>
  )
}

/* ───────── rodapé: nuvens + cidade ───────── */
type Sky = { left: string; top: number; size: CloudSize }
const HERO_SKY: Sky[] = [
  { left: "13%", top: 92, size: "p" }, { left: "31%", top: 50, size: "m" }, { left: "90%", top: 112, size: "g" }, { left: "79%", top: 720, size: "m" }, { left: "6%", top: 640, size: "p" },
]
const TOWN_SKY: Sky[] = [
  { left: "11%", top: 40, size: "m" }, { left: "40%", top: 70, size: "g" }, { left: "29%", top: 110, size: "p" },
  { left: "72%", top: 124, size: "p" }, { left: "76%", top: 56, size: "g" }, { left: "54%", top: 10, size: "m" },
]

/** Blur preso no pé da tela, atrás do dock: forte embaixo e sumindo para cima. */
const BLUR = [[1, 100], [2, 76], [5, 54], [10, 34]] as const
function BottomBlur() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-[132px]" aria-hidden="true">
      {BLUR.map(([px, ate]) => {
        const mask = `linear-gradient(to top, #000 ${ate - 34}%, transparent ${ate}%)`
        return <div key={px} className="absolute inset-0" style={{ backdropFilter: `blur(${px}px)`, WebkitBackdropFilter: `blur(${px}px)`, maskImage: mask, WebkitMaskImage: mask }} />
      })}
    </div>
  )
}

function Town({ night, onNoc }: { night: boolean; onNoc: () => void }) {
  const t = COPY[useLang()].town
  return (
    <footer className="relative mt-16 overflow-hidden" style={{ background: "var(--t-fill)" }}>
      <div className="pointer-events-none relative z-[1] h-[220px]">
        {TOWN_SKY.map((c, i) => <Cloud key={i} size={c.size} i={i} className="pointer-events-auto" style={{ left: c.left, top: c.top }} />)}
      </div>
      <div className="relative -mt-[110px]">
        <PixelTown night={night} onOpenNoc={onNoc} labels={t} />
      </div>
      <div className="h-[132px]" aria-hidden="true" />
    </footer>
  )
}

/* ───────── página ───────── */
export default function TownPage() {
  const [receipt, setReceipt] = useState<HTMLElement | null>(null)
  const kicker = COPY[useLang()].hero.envelopeKicker
  const [panel, setPanel] = useState<null | "chat" | "log">(null)
  const { mode, setMode, night } = useTheme()
  useEffect(() => installGlobalSfx(), [])
  const { aberta, abrir, fechar } = useFolhaTrabalhos()
  const closeReceipt = useCallback(() => setReceipt(null), [])

  return (
    <div className="min-h-dvh overflow-x-hidden bg-paper">
      <div className="relative" inert={aberta}>
        <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
          {HERO_SKY.map((c, i) => <Cloud key={i} size={c.size} i={i} className="pointer-events-auto" style={{ left: c.left, top: c.top }} />)}
        </div>
        <TopBar />
        <Hero away={receipt !== null} onReceipt={(el) => { setReceipt(el); sfx.whoosh(); logEvent("hero", "borrow card opened", "INFO") }} />
        <Profile onTrabalhos={abrir} />
      </div>
      <div inert={aberta}><Town night={night} onNoc={() => setPanel("log")} /></div>
      <AnimatePresence>{aberta && <Trabalhos key="trabalhos" onFechar={fechar} />}</AnimatePresence>
      <Dock
        mode={mode}
        onMode={(m) => { setMode(m); sfx.click(); logEvent("town", `theme ${m}`, "INFO") }}
        onHome={() => { fechar(); window.scrollTo({ top: 0, behavior: "smooth" }) }}
        onChat={() => setPanel(panel === "chat" ? null : "chat")}
      />
      <BottomBlur />
      {receipt && <BorrowCardModal origin={receipt} kicker={kicker} onClosed={closeReceipt} />}
      <AnimatePresence>
        {panel === "chat" && <ChatPanel key="chat" onClose={() => setPanel(null)} onTrabalhos={() => { setPanel(null); if (!aberta) abrir() }} />}
        {panel === "log" && <LogPanel key="log" onClose={() => setPanel(null)} />}
      </AnimatePresence>
    </div>
  )
}
