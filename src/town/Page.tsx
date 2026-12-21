/*
 * Home "town": versão do portfólio inspirada em isablyns.vercel.app.
 * Hero grande com objetos no meio do texto (foto, post-it, recibo do
 * victor.log num envelope), bio + info, grade de trabalhos e Porto Velho em
 * traço no rodapé, com dia/noite, chat com som de teclado e EN/PT.
 */
import { useEffect, useRef, useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowUpRightIcon, ChatCircleIcon, EnvelopeSimpleIcon, HouseIcon, MoonIcon, PaperPlaneRightIcon,
  ShieldCheckIcon, SpeakerHighIcon, SpeakerSlashIcon, SunIcon, XIcon,
} from "@phosphor-icons/react"
import { asset, EMAIL, GITHUB, LINKEDIN } from "@/content"
import { installGlobalSfx, sfx } from "@/lib/sfx"
import { cn } from "@/lib/utils"
import { logEvent, onLog } from "@/oldnet/log-bus"
import { VhLogo } from "@/oldnet/parts"
import { COPY, setLang, useLang, type WorkCard } from "./i18n"
import { Cloud, TownScene } from "./Scene"

const INSTAGRAM = "https://www.instagram.com/brilhantevh/"

/* ───────── estado global pequeno ───────── */
function useSfxOn() {
  const [on, setOn] = useState(sfx.enabled)
  useEffect(() => sfx.subscribe(setOn), [])
  return on
}

function useNight() {
  const [night, setNight] = useState(() => {
    try { return localStorage.getItem("town-night") === "1" } catch { return false }
  })
  useEffect(() => {
    try { localStorage.setItem("town-night", night ? "1" : "0") } catch { /* sem storage */ }
  }, [night])
  return [night, setNight] as const
}

/** Som de tecla: clique curto com ruído filtrado e tom levemente aleatório. */
let keyCtx: AudioContext | null = null
function keyClick() {
  if (!sfx.enabled) return
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!AC) return
  keyCtx ??= new AC()
  const a = keyCtx
  if (a.state === "suspended") void a.resume()
  const t = a.currentTime, dur = 0.045
  const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4)
  const src = a.createBufferSource(); src.buffer = buf
  const f = a.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.4
  f.frequency.value = 1800 + Math.random() * 1400
  const g = a.createGain(); g.gain.value = 0.22
  src.connect(f).connect(g).connect(a.destination)
  src.start(t)
}

/* ───────── barra do topo ───────── */
function TopBar({ onLogs }: { onLogs: () => void }) {
  const lang = useLang()
  const c = COPY[lang]
  const on = useSfxOn()
  return (
    <header className="relative z-10 flex h-[84px] items-center justify-between px-5 md:h-[108px] md:px-[120px]">
      <a href="#/town" aria-label="vh" className="block w-[30px] transition-transform hover:rotate-[20deg]">
        <VhLogo className="h-[26px] w-[30px]" />
      </a>
      <p className="hidden font-label text-[14px] text-[#6a6a6a] sm:block">
        {c.openTo} <span className="text-[10px] text-ink-2">▶</span>{" "}
        <a href="#work" className="text-ink-2 underline underline-offset-2">{c.work}</a> {c.and}{" "}
        <button type="button" onClick={onLogs} className="cursor-pointer text-[#8c8c8c] underline underline-offset-2 hover:text-ink-2">{c.logs}</button>
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button" data-sfx="1"
          onClick={() => sfx.setEnabled(!on)}
          className="flex cursor-pointer items-center gap-2 rounded-[2px] bg-[#ececec] px-3 py-2 font-label text-[11px] text-ink-2 transition-colors hover:bg-[#e2e2e2]"
        >
          {on ? <SpeakerHighIcon className="size-3.5" /> : <SpeakerSlashIcon className="size-3.5 text-[#6a6a6a]" />}
          {c.sound(on)}
        </button>
        <button
          type="button"
          onClick={() => { setLang(lang === "en" ? "pt" : "en"); logEvent("town", `language → ${lang === "en" ? "pt" : "en"}`, "INFO") }}
          aria-label={lang === "en" ? "Mudar para português" : "Switch to English"}
          className="w-[38px] cursor-pointer rounded-[2px] bg-[#ececec] py-2 text-center font-label text-[11px] text-ink-2 transition-colors hover:bg-[#e2e2e2]"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={lang} className="block" initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -6, opacity: 0 }} transition={{ duration: 0.16 }}>
              {lang === "en" ? "EN" : "PT"}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </header>
  )
}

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

function Sticky({ hidden, note }: { hidden: string; note: [string, string] }) {
  const [peel, setPeel] = useState(false)
  return (
    <span
      className="relative inline-block cursor-default"
      onPointerEnter={() => { setPeel(true); sfx.tick() }}
      onPointerLeave={() => setPeel(false)}
      onClick={() => setPeel((p) => !p)}
    >
      <span className="text-[#d3d3d3]">{hidden}</span>
      <motion.span
        aria-hidden="true"
        className="absolute flex origin-left items-center justify-center bg-[#fbfbf8]/95 font-label leading-[1.2] tracking-normal text-[#4a4a4a] shadow-[0_6px_12px_-6px_rgba(0,0,0,.3),0_0_0_1px_rgba(0,0,0,.05)] [background-image:linear-gradient(90deg,#e4e4de_0,#fbfbf8_16px)]"
        style={{ fontSize: "0.2em", width: "8.4em", height: "4em", left: "2.4em", top: "1.2em" }}
        animate={peel ? { rotate: -16, x: 18, y: -10, skewY: -4 } : { rotate: -6, x: 0, y: 0, skewY: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 18 }}
      >
        <span className="text-center">{note[0]}<br />{note[1]}</span>
      </motion.span>
    </span>
  )
}

const RECEIPT = [
  { lvl: "INFO", msg: "cambridge b2 · 173" },
  { lvl: "INFO", msg: "seduc-ro network intern" },
  { lvl: "INFO", msg: "afya cs 50%" },
  { lvl: "INFO", msg: "grafana + elastic + azure" },
  { lvl: "INFO", msg: "firewall policy shipped" },
  { lvl: "WARN", msg: "coffee low" },
  { lvl: "INFO", msg: "looking for cloud" },
]

function Envelope({ kicker, onOpen }: { kicker: string; onOpen: () => void }) {
  return (
    <motion.button
      type="button" onClick={onOpen} aria-label="victor.log"
      className="relative mx-[0.12em] inline-block h-[176px] w-[124px] shrink-0 cursor-pointer align-middle max-lg:[zoom:0.55]"
      initial="rest" whileHover="hover" animate="rest"
    >
      <motion.span
        variants={{ rest: { y: 0, rotate: -2 }, hover: { y: -26, rotate: 2 } }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="absolute left-[14px] top-0 flex h-[124px] w-[96px] flex-col gap-[3px] rounded-[2px] border border-[#e2e2e2] bg-white px-2 py-[9px] text-left font-term"
      >
        <span className="text-[8px] font-bold leading-[10px] text-ink-2">victor.log</span>
        <span className="text-[6.5px] leading-[8px] text-[#9a9a9a]">- - - - - - - - - - -</span>
        {RECEIPT.slice(0, 5).map((r) => (
          <span key={r.msg} className={cn("truncate text-[6.5px] leading-[8px]", r.lvl === "WARN" ? "text-[#c77700]" : "text-[#555]")}>{r.lvl} {r.msg}</span>
        ))}
      </motion.span>
      <span className="absolute left-0 top-[74px] flex h-[102px] w-[124px] flex-col items-center justify-center gap-0.5 pb-2 rounded-[3px] border border-[#e3d9c2] bg-[#f1ebdc] shadow-[0_12px_20px_-12px_rgba(0,0,0,.4)]">
        <svg className="absolute left-0 top-0" width="124" height="28" viewBox="0 0 124 28" aria-hidden="true"><path d="M1 1 L62 24 L123 1" fill="none" stroke="#e0d5bc" strokeWidth="1.2" /></svg>
        <span className="font-label text-[6.5px] tracking-[1px] text-[#8a7f68]">{kicker}</span>
        <span className="font-hand text-[24px] leading-[26px] text-[#3a342a]">victor b.</span>
      </span>
    </motion.button>
  )
}

function ReceiptModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const c = COPY[useLang()].receipt
  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    document.addEventListener("keydown", esc)
    return () => document.removeEventListener("keydown", esc)
  }, [open, onClose])
  const today = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short" }).toLowerCase()
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#f7f7f7]/80 backdrop-blur-[6px]"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ y: 80, rotate: -4, scale: 0.6 }} animate={{ y: 0, rotate: -1.5, scale: 1 }} exit={{ y: 60, scale: 0.7, opacity: 0 }}
            transition={{ type: "spring", stiffness: 240, damping: 22 }}
            className="w-[min(340px,88vw)] rounded-[3px] border border-[#e2e2e2] bg-white px-6 py-6 font-term shadow-[0_30px_60px_-30px_rgba(0,0,0,.45)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-bold text-ink-2">{c.title}</span>
              <button type="button" onClick={onClose} aria-label={c.close} className="cursor-pointer text-[#8c8c8c] hover:text-ink-2"><XIcon className="size-4" /></button>
            </div>
            <p className="mt-1 text-[10px] text-[#9a9a9a]">porto velho, ro · {today}</p>
            <div className="my-3 border-t border-dashed border-[#d0d0d0]" />
            <ul className="space-y-1.5">
              {RECEIPT.map((r, i) => (
                <motion.li key={r.msg} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.07 }}
                  className="flex gap-3 text-[12px] leading-[18px]">
                  <span className={r.lvl === "WARN" ? "text-[#c77700]" : "text-[#19a35b]"}>{r.lvl}</span>
                  <span className="text-[#3a3a3a]">{r.msg}</span>
                </motion.li>
              ))}
            </ul>
            <div className="my-3 border-t border-dashed border-[#d0d0d0]" />
            <p className="font-hand text-[22px] text-ink-2">victor b.</p>
            <p className="mt-1 text-[10px] text-[#9a9a9a]">{c.footer}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Hero({ onReceipt }: { onReceipt: () => void }) {
  const h = COPY[useLang()].hero
  const big = "font-narrow text-[44px] leading-[52px] tracking-[-0.02em] text-ink-2 sm:text-[60px] sm:leading-[68px] xl:text-[80px] xl:leading-[88px]"
  return (
    <section id="top" className="px-5 pt-16 md:pt-[150px]">
      {/* desktop: 4 linhas como no Kite */}
      <div className={cn(big, "hidden flex-col items-center lg:flex")}>
        <div className="flex items-center whitespace-nowrap">{h.l1a}<PhotoTile />{h.l1b}</div>
        <div className="flex items-center whitespace-nowrap">{h.l2a}{!h.l2a.endsWith("-") && <span className="w-[0.25em]" />}<Sticky hidden={h.l2hidden} note={h.sticky} /><span className="ml-[0.28em]">{h.l2b}</span></div>
        <div className="flex items-center gap-[22px]">
          <div className="flex flex-col items-end whitespace-nowrap"><span>{h.l3a}</span><span>{h.l4a}</span></div>
          <Envelope kicker={h.envelopeKicker} onOpen={onReceipt} />
          <div className="flex flex-col items-start whitespace-nowrap"><span>{h.l3b}</span><span className="text-[#8c8c8c]">{h.l4b}</span></div>
        </div>
      </div>
      {/* celular e tablet: texto corrido */}
      <div className={cn(big, "text-center lg:hidden")}>
        {h.l1a}<PhotoTile />{h.l1b} {h.l2a}<Sticky hidden={h.l2hidden} note={h.sticky} /> {h.l2b} {h.l3a} {h.l4a}{" "}
        <Envelope kicker={h.envelopeKicker} onOpen={onReceipt} /> {h.l3b} <span className="text-[#8c8c8c]">{h.l4b}</span>
      </div>
    </section>
  )
}

/* ───────── bio + info ───────── */
function InfoRow({ thumb, name, value, href }: { thumb: ReactNode; name: string; value: string; href: string }) {
  return (
    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer"
      className="group flex h-12 items-center gap-3.5 border-b border-[#e2e2e2]">
      <span className="relative h-[30px] w-14 shrink-0 overflow-hidden rounded-[2px] border border-[#d9d9d9] transition-transform group-hover:-rotate-3 group-hover:scale-110">{thumb}</span>
      <span className="w-[120px] shrink-0 font-label text-[13px] text-ink-2">{name}</span>
      <span className="grow text-right font-label text-[13px] text-ink-2">{value}</span>
      <ArrowUpRightIcon className="size-3 shrink-0 text-[#6a6a6a] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </a>
  )
}

const GH_CELLS = ["#0E4429", "#26A641", "#161B22", "#39D353", "#006D32", "#161B22", "#26A641", "#161B22", "#006D32", "#39D353", "#0E4429", "#26A641", "#39D353", "#161B22", "#26A641", "#0E4429", "#161B22", "#006D32", "#39D353", "#26A641", "#0E4429"]

function BioInfo() {
  const c = COPY[useLang()]
  return (
    <section className="mt-24 grid gap-10 px-5 md:mt-[230px] md:grid-cols-2 md:gap-4 md:px-[120px]">
      <div>
        <p className="font-label text-[12px] font-medium text-ink-2">{c.bio.label}</p>
        <p className="mt-3.5 max-w-[820px] font-label text-[14px] leading-[22px] text-[#5a5a5a]">
          {c.bio.text[0]}<b className="font-semibold text-ink-2">{c.bio.text[1]}</b>{c.bio.text[2]}
        </p>
        <p className="mt-6 font-label text-[12px] font-medium text-ink-2">{c.bio.work}</p>
        <ul className="mt-3 space-y-0.5">
          {c.rows.map((r) => (
            <li key={r.what} className="flex justify-between font-label text-[13px] leading-[21px] text-ink-2"><span>{r.what}</span><span>{r.when}</span></li>
          ))}
        </ul>
      </div>
      <div>
        <p className="font-label text-[12px] font-medium text-ink-2">{c.info.label}</p>
        <div className="mt-2">
          <InfoRow href={GITHUB} name={c.info.github} value="vhbrilhante" thumb={
            <span className="flex size-full flex-wrap content-start gap-[2px] bg-[#0d1117] px-[5px] py-1">
              {GH_CELLS.map((col, i) => <span key={i} className="size-[5px]" style={{ background: col }} />)}
            </span>
          } />
          <InfoRow href={INSTAGRAM} name={c.info.instagram} value="@brilhantevh" thumb={
            <img src={asset("foto-victor-palmeira-thumb.jpg")} alt="" className="size-full object-cover" />
          } />
          <InfoRow href={LINKEDIN} name={c.info.linkedin} value={c.info.linkedinValue} thumb={
            <span className="flex size-full items-center gap-1 bg-[#f3f2ef] px-1.5">
              <span className="size-3.5 rounded-[2px] bg-[#0a66c2]" />
              <span className="flex flex-col gap-[3px]"><span className="h-[3px] w-[22px] bg-[#bdbdbd]" /><span className="h-[3px] w-[14px] bg-[#d6d6d6]" /></span>
            </span>
          } />
          <InfoRow href="#/resume" name={c.info.resume} value={c.info.resumeValue} thumb={
            <span className="flex size-full flex-col gap-[3px] bg-white px-2 py-[5px]">
              <span className="h-[3px] w-6 bg-[#2a2a2a]" /><span className="h-[2px] w-[38px] bg-[#d0d0d0]" /><span className="h-[2px] w-[34px] bg-[#d0d0d0]" />
            </span>
          } />
        </div>
      </div>
    </section>
  )
}

/* ───────── cards de trabalho ───────── */
function Shot({ id }: { id: string }) {
  switch (id) {
    case "observability":
      return (
        <div className="flex h-[570px] items-center justify-center bg-[#ececf8]">
          <div className="flex h-[500px] w-[470px] flex-col gap-3.5 rounded-md border border-[#dcdce6] bg-white p-[18px] shadow-[0_14px_30px_-18px_rgba(20,20,60,.35)]">
            <div className="flex items-center justify-between"><span className="font-label text-[13px] font-semibold text-ink-2">logs · production</span><span className="font-term text-[10px] text-[#8c8c8c]">last 24h ▾</span></div>
            <div className="flex gap-2.5">
              {[["ingest", "#0F43FF", "0,15 14,12 28,13 42,8 56,10 70,6 84,7 98,3 110,5"], ["errors", "#E5484D", "0,16 14,16 28,15 42,16 56,6 70,15 84,16 98,15 110,16"], ["latency", "#19A35B", "0,10 14,11 28,9 42,12 56,10 70,11 84,8 98,10 110,9"]].map(([n, col, pts]) => (
                <div key={n} className="flex h-[58px] grow flex-col justify-between rounded border border-[#ececec] p-2">
                  <span className="font-term text-[9px] text-[#8c8c8c]">{n}</span>
                  <svg width="110" height="20" viewBox="0 0 110 20"><polyline points={pts} fill="none" stroke={col} strokeWidth="1.5" /></svg>
                </div>
              ))}
            </div>
            <svg width="432" height="150" viewBox="0 0 432 150" className="max-w-full">
              {[30, 75, 120].map((y) => <line key={y} x1="0" y1={y} x2="432" y2={y} stroke="#f0f0f0" />)}
              <polyline className="t-draw" points="0,110 36,100 72,104 108,84 144,90 180,70 216,78 252,56 288,64 324,40 360,52 396,30 432,38" fill="none" stroke="#0F43FF" strokeWidth="2" />
              <polyline points="0,130 36,126 72,128 108,118 144,122 180,112 216,116 252,104 288,110 324,98 360,104 396,92 432,96" fill="none" stroke="#9DB2FF" strokeWidth="2" />
              <rect x="250" y="0" width="22" height="150" fill="#E5484D" opacity="0.08" />
            </svg>
            <div className="flex flex-col border-t border-[#efefef] pt-2 font-term text-[10px] leading-5 text-[#555]">
              <span>12:04:31 <span className="text-[#19a35b]">INFO </span> api  200 /health</span>
              <span>12:04:33 <span className="text-[#c77700]">WARN </span> vpn  tunnel retry</span>
              <span>12:04:35 <span className="text-[#19a35b]">INFO </span> dns  resolved</span>
              <span>12:04:36 <span className="text-[#e5484d]">ERROR</span> auth timeout</span>
            </div>
            <div className="flex gap-1.5">{["grafana", "elasticsearch", "azure"].map((t) => <span key={t} className="tag text-[10px]">{t}</span>)}</div>
          </div>
        </div>
      )
    case "radar":
      return (
        <div className="flex h-[290px] items-center justify-center bg-[#ededed]">
          <div className="flex h-[222px] w-[470px] flex-col rounded-md bg-[#101214] shadow-[0_14px_30px_-18px_rgba(0,0,0,.6)]">
            <div className="flex items-center gap-1.5 border-b border-[#22262b] px-3 py-2.5">
              <span className="size-2 rounded-full bg-[#ff5f57]" /><span className="size-2 rounded-full bg-[#febc2e]" /><span className="size-2 rounded-full bg-[#28c840]" />
              <span className="ml-2 font-term text-[10px] text-[#7a828c]">radar — tail -f app.log</span>
            </div>
            <div className="flex flex-col px-3.5 py-2.5 font-term text-[10.5px] leading-[19px] whitespace-pre text-[#c9ced4]">
              <span><span className="text-[#5b6670]">12:04:31</span>  <span className="text-[#3ddc84]">INFO</span>  api    GET /health 200</span>
              <span><span className="text-[#5b6670]">12:04:33</span>  <span className="text-[#ffb224]">WARN</span>  vpn    tunnel retry (2/3)</span>
              <span><span className="text-[#5b6670]">12:04:34</span>  <span className="text-[#3ddc84]">INFO</span>  dns    resolved intranet</span>
              <span><span className="text-[#5b6670]">12:04:36</span>  <span className="text-[#ff6369]">ERR </span>  auth   timeout after 30s</span>
              <span><span className="text-[#5b6670]">12:04:38</span>  <span className="text-[#3ddc84]">INFO</span>  api    POST /login 200</span>
              <span className="t-caret text-[#7ea0ff]">▍</span>
            </div>
          </div>
        </div>
      )
    case "redes":
      return (
        <div className="relative h-[480px] bg-[#e6e6e6] [background-image:radial-gradient(circle,#c4c4c4_1px,transparent_1.4px)] [background-size:14px_14px]">
          <svg className="absolute inset-0" width="538" height="480" viewBox="0 0 538 480">
            <g stroke="#2a2a2a" strokeWidth="1.5" fill="none">
              <path id="r1" d="M269 120 L269 170" /><path id="r2" d="M269 226 L269 276" />
              <path id="r3" d="M269 332 L269 352 L120 352 L120 380" /><path d="M269 332 L269 380" /><path id="r4" d="M269 352 L418 352 L418 380" />
            </g>
            {["r1", "r2", "r3", "r4"].map((id, i) => (
              <circle key={id} r="4.5" fill="#0F43FF"><animateMotion dur="1.8s" begin={`${i * 0.45}s`} repeatCount="indefinite"><mpath href={`#${id}`} /></animateMotion></circle>
            ))}
          </svg>
          {[
            { l: 236, t: 64, n: "internet", icon: "cloud" }, { l: 236, t: 170, n: "fw-edge", icon: "shield" }, { l: 236, t: 276, n: "sw-core", icon: "sw" },
            { l: 87, t: 380, n: "lab-pc", icon: "pc" }, { l: 236, t: 380, n: "srv-logs", icon: "srv" }, { l: 385, t: 380, n: "ap-01", icon: "ap" },
          ].map((n) => (
            <div key={n.n} className="absolute flex h-14 w-[66px] items-center justify-center rounded-lg border-[1.5px] border-[#2a2a2a] bg-white font-term text-[10px] text-[#4a4a4a]" style={{ left: n.l, top: n.t }}>
              {n.n}
            </div>
          ))}
        </div>
      )
    case "cycle":
      return (
        <div className="relative h-[360px] overflow-hidden bg-[#2a2a2a]">
          <img src={asset("foto-victor-palmeira.jpg")} alt="" className="size-full object-cover object-[50%_35%]" />
          <div className="t-detect absolute left-[26%] top-[27%] h-[63%] w-[54%] border-2 border-brand">
            <span className="absolute -top-[24px] left-[-2px] bg-brand px-2 font-term text-[11px] leading-[22px] whitespace-nowrap text-white">person · 0.97</span>
          </div>
          <div className="t-detect absolute left-[3%] top-[8%] h-[33%] w-[28%] border-2 border-[#3ddc84]" style={{ animationDelay: ".4s" }}>
            <span className="absolute -top-[24px] left-[-2px] bg-[#3ddc84] px-2 font-term text-[11px] leading-[22px] whitespace-nowrap text-[#0b2a17]">palm · 0.91</span>
          </div>
        </div>
      )
    case "experiments":
      return (
        <div className="group/exp relative h-[440px] overflow-hidden bg-[#e7e2d7]">
          {[
            { k: "no. 00", n: "rack y2k", g: "linear-gradient(135deg,#E5484D,#F59E6B)", cls: "left-[-40px] top-[96px] w-[170px] h-[228px] blur-[3px] group-hover/exp:translate-x-6" },
            { k: "no. 01", n: "pirarara", g: "linear-gradient(135deg,#9C4A1A,#E8A04B 60%,#F3D9A4)", cls: "left-[174px] top-[80px] w-[190px] h-[250px] group-hover/exp:-translate-y-2", main: true },
            { k: "no. 02", n: "arraia", g: "linear-gradient(135deg,#2F5BD3,#8CC0F2 60%,#F0D98A)", cls: "left-[392px] top-[96px] w-[180px] h-[232px] blur-[2.5px] group-hover/exp:-translate-x-6" },
          ].map((e) => (
            <div key={e.k} className={cn("absolute flex flex-col overflow-hidden rounded bg-[#faf8f3] shadow-[0_10px_24px_-14px_rgba(0,0,0,.45)] transition-transform duration-500", e.cls)}>
              <div className="h-[120px]" style={{ backgroundImage: e.g }} />
              <div className="flex flex-col gap-1 p-3"><span className="font-term text-[9px] text-[#8c8c8c]">{e.k}</span><span className="font-label text-[13px] text-ink-2">{e.n}</span></div>
            </div>
          ))}
        </div>
      )
    default:
      return (
        <div className="flex h-[360px] items-center justify-center bg-[#eceeee]">
          <div className="flex w-[460px] flex-col gap-2.5 rounded-md border border-[#dce0df] bg-white p-4 shadow-[0_14px_30px_-18px_rgba(0,40,30,.35)]">
            <div className="flex items-center gap-2"><ShieldCheckIcon className="size-4 text-ink-2" /><span className="font-label text-[13px] font-semibold text-ink-2">policy · edge-fw</span></div>
            <div className="font-term text-[10.5px] text-[#3a3a3a]">
              <div className="flex border-b border-[#efefef] leading-[26px] text-[#9a9a9a]"><span className="w-7">#</span><span className="w-[110px]">src</span><span className="w-[110px]">dst</span><span className="w-[70px]">port</span><span>action</span></div>
              {[["1", "lan", "dmz", "443", "allow"], ["2", "vpn-users", "srv-logs", "5601", "allow"], ["3", "any", "lan", "*", "deny"]].map((r) => (
                <div key={r[0]} className="flex items-center border-b border-[#f3f3f3] leading-[30px] last:border-0">
                  <span className="w-7">{r[0]}</span><span className="w-[110px]">{r[1]}</span><span className="w-[110px]">{r[2]}</span><span className="w-[70px]">{r[3]}</span>
                  <span className={cn("rounded-[3px] px-[7px] leading-[18px]", r[4] === "allow" ? "bg-[#e3f6ea] text-[#137a43]" : "bg-[#fde8e8] text-[#b42318]")}>{r[4]}</span>
                </div>
              ))}
            </div>
            <div className="mt-2 flex items-center gap-2.5 font-term text-[10px] text-ink-2">
              <span>sede</span><span className="t-tunnel h-0 grow border-t-[1.5px] border-dashed border-brand" />
              <span className="rounded-[3px] border border-brand px-1.5 text-[9px] text-brand">ipsec</span>
              <span className="t-tunnel h-0 grow border-t-[1.5px] border-dashed border-brand" /><span>escola</span>
            </div>
          </div>
        </div>
      )
  }
}

function Card({ card }: { card: WorkCard }) {
  return (
    <motion.article
      className="group flex flex-col gap-3.5"
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
      onClick={() => logEvent("work", `opened ${card.id}`, "INFO")}
    >
      <div className="overflow-hidden rounded-[2px] border border-[#d6d6d6] transition-shadow duration-300 group-hover:shadow-[0_18px_40px_-24px_rgba(0,0,0,.35)]">
        <div className="origin-center transition-transform duration-500 group-hover:scale-[1.02] max-sm:[zoom:0.66] [&>div]:mx-auto">
          <Shot id={card.id} />
        </div>
      </div>
      <div className="flex items-center justify-between">
        <h3 className="font-narrow text-[22px] leading-[26px] text-ink-2">
          {card.title}{card.id === "experiments" && <span className="text-brand">!!!</span>}
        </h3>
        <span className="tag">{card.tag}</span>
      </div>
      <p className="max-w-[470px] font-label text-[14px] leading-[22px] text-[#5a5a5a]">{card.desc}</p>
    </motion.article>
  )
}

function WorkGrid() {
  const cards = COPY[useLang()].cards
  const by = (id: string) => cards.find((c) => c.id === id)!
  const cols = [["observability", "cycle"], ["radar", "experiments"], ["redes", "firewall"]]
  return (
    <section id="work" className="mt-12 grid gap-11 px-5 md:px-[128px] lg:grid-cols-3 lg:gap-6">
      {cols.map((col, i) => (
        <div key={i} className="flex flex-col gap-11">{col.map((id) => <Card key={id} card={by(id)} />)}</div>
      ))}
    </section>
  )
}

/* ───────── painéis do dock: chat e victor.log ───────── */
function Panel({ title, onClose, closeLabel, children }: { title: string; onClose: () => void; closeLabel: string; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 340, damping: 28 }}
      className="fixed bottom-24 left-1/2 z-40 flex w-[min(380px,92vw)] -translate-x-1/2 flex-col overflow-hidden rounded-[10px] bg-white shadow-[0_24px_48px_-20px_rgba(0,0,0,.4),0_0_0_1px_rgba(0,0,0,.06)]"
    >
      <div className="flex items-center justify-between border-b border-[#eee] px-4 py-2.5">
        <span className="font-label text-[12px] font-medium text-ink-2">{title}</span>
        <button type="button" onClick={onClose} aria-label={closeLabel} className="cursor-pointer text-[#8c8c8c] hover:text-ink-2"><XIcon className="size-4" /></button>
      </div>
      {children}
    </motion.div>
  )
}

function ChatPanel({ onClose }: { onClose: () => void }) {
  const c = COPY[useLang()].chat
  const [text, setText] = useState("")
  const [sent, setSent] = useState<string[]>([])
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { input.current?.focus() }, [])
  const submit = () => {
    if (!text.trim()) return
    setSent((s) => [...s, text.trim()])
    setText("")
    sfx.pop()
    logEvent("chat", "a visitor left a note", "INFO")
  }
  const mail = `mailto:${EMAIL}?subject=${encodeURIComponent("hi from the portfolio")}&body=${encodeURIComponent(sent.join("\n"))}`
  return (
    <Panel title={c.title} onClose={onClose} closeLabel={c.close}>
      <div className="flex max-h-[300px] min-h-[160px] flex-col gap-2 overflow-y-auto p-4 font-label text-[13px] leading-[19px]">
        <p className="max-w-[80%] self-start rounded-[12px] rounded-bl-[4px] bg-[#f1f1f1] px-3 py-2 text-ink-2">{c.hello}</p>
        {sent.map((m, i) => (
          <motion.p key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            className="max-w-[80%] self-end rounded-[12px] rounded-br-[4px] bg-brand px-3 py-2 text-white">{m}</motion.p>
        ))}
        {sent.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="flex flex-col items-start gap-2">
            <p className="max-w-[80%] rounded-[12px] rounded-bl-[4px] bg-[#f1f1f1] px-3 py-2 text-ink-2">{c.reply}</p>
            <a href={mail} className="rounded-[4px] border border-[#cfcfcf] px-2.5 py-1 text-[12px] text-ink-2 hover:bg-[#f5f5f5]">{c.send}</a>
          </motion.div>
        )}
      </div>
      <form className="flex items-center gap-2 border-t border-[#eee] p-2.5" onSubmit={(e) => { e.preventDefault(); submit() }}>
        <input
          ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder={c.placeholder}
          onKeyDown={(e) => { if (e.key.length === 1 || e.key === "Backspace" || e.key === "Enter") keyClick() }}
          className="grow rounded-[6px] bg-[#f5f5f5] px-3 py-2 font-label text-[13px] text-ink-2 outline-none placeholder:text-[#9a9a9a]"
        />
        <button type="submit" aria-label={c.send} className="cursor-pointer rounded-[6px] p-2 text-brand hover:bg-[#f0f3ff]"><PaperPlaneRightIcon className="size-4" /></button>
      </form>
    </Panel>
  )
}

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

function Dock({ night, onNight, onChat }: { night: boolean; onNight: () => void; onChat: () => void }) {
  const d = COPY[useLang()].dock
  const btn = "grid size-9 cursor-pointer place-items-center rounded-[8px] text-ink-2 transition-colors hover:bg-[#f0f0f0]"
  return (
    <nav aria-label="dock" className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-[10px] bg-white px-2.5 py-1.5 shadow-[0_10px_24px_-12px_rgba(0,0,0,.35),0_0_0_1px_rgba(0,0,0,.05)]">
      <button type="button" className={btn} aria-label={d.home} title={d.home} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}><HouseIcon className="size-5" /></button>
      <span className="mx-1 h-[18px] w-px bg-[#e2e2e2]" />
      <button type="button" className={btn} aria-label={night ? d.day : d.night} title={night ? d.day : d.night} onClick={onNight}>
        {night ? <MoonIcon className="size-5" /> : <SunIcon className="size-5" />}
      </button>
      <a className={btn} href={`mailto:${EMAIL}`} aria-label={d.email} title={d.email}><EnvelopeSimpleIcon className="size-5" /></a>
      <button type="button" className={btn} aria-label={d.chat} title={d.chat} onClick={onChat}><ChatCircleIcon className="size-5" /></button>
    </nav>
  )
}

/* ───────── rodapé: nuvens + cidade ───────── */
const CLOUDS = [
  { left: "11%", top: 40, w: 34, d: 70 }, { left: "40%", top: 70, w: 52, d: 90 }, { left: "29%", top: 130, w: 62, d: 110 },
  { left: "72%", top: 120, w: 60, d: 80 }, { left: "76%", top: 60, w: 48, d: 100 }, { left: "54%", top: 10, w: 44, d: 75 },
]

function Town({ night, onNight, onChat, onNoc }: { night: boolean; onNight: () => void; onChat: () => void; onNoc: () => void }) {
  const t = COPY[useLang()].town
  return (
    <footer className={cn("relative mt-16 overflow-hidden transition-colors duration-700", night ? "town-night" : "town-day")} style={{ background: "var(--t-fill)" }}>
      <div className="relative h-[220px]">
        {CLOUDS.map((c, i) => (
          <div key={i} className="t-cloud absolute" style={{ left: c.left, top: c.top, animationDuration: `${c.d}s`, animationDelay: `${-i * 9}s` }}>
            <Cloud w={c.w} className="transition-transform duration-300 hover:-translate-y-1.5" />
          </div>
        ))}
      </div>
      <div className="relative -mt-[110px] h-[300px] sm:h-[400px] lg:h-[520px]">
        <TownScene onOpenNoc={onNoc} labels={t} />
      </div>
      <Dock night={night} onNight={onNight} onChat={onChat} />
    </footer>
  )
}

/* ───────── página ───────── */
export default function TownPage() {
  const [receipt, setReceipt] = useState(false)
  const [panel, setPanel] = useState<null | "chat" | "log">(null)
  const [night, setNight] = useNight()
  useEffect(() => installGlobalSfx(), [])

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#f7f7f7]">
      <div className="relative">
        {[{ l: "13%", t: 88, w: 28 }, { l: "33%", t: 60, w: 42 }, { l: "91%", t: 100, w: 40 }, { l: "80%", t: 740, w: 40 }].map((c, i) => (
          <div key={i} className="town-day t-bob pointer-events-none absolute hidden md:block" style={{ left: c.l, top: c.t, animationDelay: `${i * 1.3}s` }}>
            <Cloud w={c.w} />
          </div>
        ))}
        <TopBar onLogs={() => setPanel("log")} />
        <Hero onReceipt={() => { setReceipt(true); sfx.whoosh(); logEvent("hero", "receipt opened", "INFO") }} />
        <BioInfo />
        <WorkGrid />
      </div>
      <Town
        night={night}
        onNight={() => { setNight(!night); sfx.click(); logEvent("town", night ? "sunrise" : "sunset", "INFO") }}
        onChat={() => setPanel(panel === "chat" ? null : "chat")}
        onNoc={() => setPanel("log")}
      />
      <ReceiptModal open={receipt} onClose={() => setReceipt(false)} />
      <AnimatePresence>
        {panel === "chat" && <ChatPanel key="chat" onClose={() => setPanel(null)} />}
        {panel === "log" && <LogPanel key="log" onClose={() => setPanel(null)} />}
      </AnimatePresence>
    </div>
  )
}
