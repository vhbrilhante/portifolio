import { useEffect, useRef, useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import {
  ArrowRightIcon, DotsThreeVerticalIcon, EnvelopeSimpleIcon, FileTextIcon, FolderSimpleIcon, HouseIcon,
  LinkedinLogoIcon, ListIcon, NotePencilIcon, SpeakerHighIcon, SpeakerSlashIcon, UserCircleIcon,
  WrenchIcon, XIcon, ArrowCounterClockwiseIcon, LinkSimpleIcon,
} from "@phosphor-icons/react"
import { asset, EMAIL, LINKEDIN } from "@/content"
import { useSfxEnabled } from "@/hooks/use-sfx"
import { cn } from "@/lib/utils"
import { COMPANIES, type Company } from "./content"
import { logEvent } from "./log-bus"
import { VhLogo } from "./parts"

export type SectionId = "home" | "work" | "skills" | "about"

const NAV: { id: SectionId | "notes" | "resume"; label: string; icon: ReactNode; href: string; tag?: "soon" | "new!" }[] = [
  { id: "home", label: "home", icon: <HouseIcon />, href: "#top" },
  { id: "work", label: "work", icon: <FolderSimpleIcon />, href: "#work" },
  { id: "skills", label: "skills", icon: <WrenchIcon />, href: "#skills" },
  { id: "about", label: "about", icon: <UserCircleIcon />, href: "#about" },
  { id: "notes", label: "notes", icon: <NotePencilIcon />, href: "#notes", tag: "soon" },
  { id: "resume", label: "resume", icon: <FileTextIcon />, href: "#/resume", tag: "new!" },
]

/* ─────────── logo + wordmark (hover: pétalas giram, nome acende) ─────────── */
function Brand() {
  const [hover, setHover] = useState(false)
  return (
    <a
      href="#top"
      className="flex items-center gap-2"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      aria-label="brilhante, back to top"
    >
      <VhLogo className="h-[30px] w-[34px]" spin={hover} />
      <span className="relative font-label text-[24px] font-semibold tracking-[0.01em] text-ink-2">
        brilhante
        <span
          aria-hidden="true"
          className="wordmark-fx absolute inset-0 transition-opacity duration-300"
          style={{ opacity: hover ? 1 : 0 }}
        >
          brilhante
        </span>
      </span>
    </a>
  )
}

/* ─────────── menu dos três pontinhos ─────────── */
function MoreMenu() {
  const [open, setOpen] = useState(false)
  const [sound, setSound] = useSfxEnabled()
  const [copied, setCopied] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false) }
    document.addEventListener("pointerdown", close)
    document.addEventListener("keydown", esc)
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", esc) }
  }, [open])
  const item = "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[14px] text-body hover:bg-[#EEF0F2]"
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="more options"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="grid size-8 place-items-center rounded-full text-[#7C8790] transition-colors hover:bg-white hover:text-ink-2"
      >
        <DotsThreeVerticalIcon size={20} weight="bold" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -6 }}
            transition={{ type: "spring", stiffness: 520, damping: 32 }}
            className="absolute right-0 top-10 z-50 w-[210px] origin-top-right rounded-2xl border border-white bg-white/80 p-1.5 shadow-[0_18px_40px_-12px_rgba(27,35,43,0.35)] backdrop-blur-xl"
          >
            <button type="button" className={item} onClick={() => { setSound(!sound); logEvent("sfx", sound ? "muted" : "unmuted") }}>
              {sound ? <SpeakerHighIcon size={16} /> : <SpeakerSlashIcon size={16} />} {sound ? "sound on" : "sound off"}
            </button>
            <button
              type="button"
              className={item}
              onClick={async () => {
                try { await navigator.clipboard.writeText(window.location.href.split("#")[0]) } catch { /* sem permissão */ }
                setCopied(true); setTimeout(() => setCopied(false), 1400)
                logEvent("share", "link copied", "INFO")
              }}
            >
              <LinkSimpleIcon size={16} /> {copied ? "copied!" : "copy link"}
            </button>
            <a href="#/classic" className={item}>
              <ArrowCounterClockwiseIcon size={16} /> classic version
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ─────────── navegação com a pílula que desliza ─────────── */
function Nav({ active, onNavigate }: { active: SectionId; onNavigate?: () => void }) {
  const [hover, setHover] = useState<string | null>(null)
  const pillAt = hover ?? active
  return (
    <nav className="flex flex-col gap-1" onMouseLeave={() => setHover(null)}>
      {NAV.map((n) => {
        const isActive = n.id === active
        const disabled = n.tag === "soon"
        return (
          <a
            key={n.id}
            href={disabled ? undefined : n.href}
            aria-disabled={disabled || undefined}
            aria-current={isActive ? "page" : undefined}
            onMouseEnter={() => setHover(n.id)}
            onFocus={() => setHover(n.id)}
            onClick={(e) => {
              if (disabled) { e.preventDefault(); logEvent("notes", "not shipped yet", "WARN"); return }
              logEvent("nav", `go to ${n.label}`)
              onNavigate?.()
            }}
            className={cn(
              "relative flex items-center gap-3 rounded-full px-4 py-[11px] text-[15px] leading-5 whitespace-nowrap transition-colors",
              isActive ? "font-semibold text-ink-2" : "text-sub",
              disabled ? "cursor-not-allowed" : "cursor-pointer",
            )}
          >
            {pillAt === n.id && (
              <motion.span
                layoutId="nav-pill"
                className="pill-gloss absolute inset-0 rounded-full"
                transition={{ type: "spring", stiffness: 520, damping: 38 }}
              />
            )}
            <span className="relative z-10 text-[18px]">{n.icon}</span>
            <span className="relative z-10 flex-1">{n.label}</span>
            {n.tag === "soon" && <span className="relative z-10 rounded-full bg-[#E2E4E7] px-2 py-[2px] font-label text-[10px] font-medium leading-[14px] text-[#7C8790]">soon</span>}
            {n.tag === "new!" && <span className="lime-gloss relative z-10 rounded-full px-2 py-[1px] font-label text-[10px] font-semibold leading-[14px]">new!</span>}
            {isActive && (
              <motion.span initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} className="relative z-10 text-[#9AA3AB]">
                <ArrowRightIcon size={16} />
              </motion.span>
            )}
          </a>
        )
      })}
    </nav>
  )
}

/* ─────────── "worked with": cor no hover + card de vidro ─────────── */
function CompanyLogo({ c, color }: { c: Company; color: boolean }) {
  const tone = { filter: color ? "none" : "grayscale(1)", opacity: color ? 1 : 0.75, transition: "filter 200ms, opacity 200ms" }
  if (c.logo === "atlas") return <img src={asset("atlas.svg")} alt="" className="size-5 rounded-[4px]" style={tone} />
  if (c.logo === "seduc") return <img src={asset("seduc.png")} alt="" className="size-5 object-contain" style={tone} />
  return null
}

function WorkedWith() {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <div className="flex flex-wrap gap-x-1.5 gap-y-0.5 pl-1.5">
      {COMPANIES.map((c) => {
        const on = open === c.id
        const wordStyle =
          c.logo === "afya" ? "font-chunky text-[18px] font-extrabold" :
          c.logo === "cambridge" ? "font-[Georgia,serif] text-[14px] font-bold tracking-[0.08em]" :
          "text-[15px] font-bold"
        const brandColor = { atlas: "#0B0B45", seduc: "#1E6B3A", afya: "#D1006F", cambridge: "#B5121B" }[c.logo]
        return (
          <div key={c.id} className="relative" onMouseEnter={() => setOpen(c.id)} onMouseLeave={() => setOpen(null)}>
            <button
              type="button"
              onFocus={() => setOpen(c.id)}
              onBlur={() => setOpen(null)}
              onClick={() => logEvent(c.name, c.role, "INFO")}
              className={cn("flex items-center gap-2 rounded-xl px-2.5 py-2 transition-colors", wordStyle)}
              style={{ color: on ? brandColor : "#6B7580" }}
            >
              <CompanyLogo c={c} color={on} />
              {c.name}
            </button>
            <AnimatePresence>
              {on && (
                <motion.div
                  role="tooltip"
                  initial={{ opacity: 0, y: 8, scale: 0.96, filter: "blur(4px)" }}
                  animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: 6, scale: 0.97, filter: "blur(3px)" }}
                  transition={{ type: "spring", stiffness: 420, damping: 30 }}
                  className="pointer-events-none absolute bottom-[calc(100%+8px)] left-0 z-40 w-[240px] rounded-2xl border border-white/90 bg-white/75 p-3.5 shadow-[0_20px_40px_-14px_rgba(27,35,43,0.35)] backdrop-blur-xl"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-8 place-items-center rounded-lg" style={{ background: brandColor }}>
                      <span className="size-2.5 rounded-full bg-white" />
                    </span>
                    <div className="leading-tight">
                      <div className="text-[14px] font-bold text-ink-2">{c.name}</div>
                      <div className="text-[11px] text-sub">{c.role}</div>
                    </div>
                  </div>
                  <p className="mt-2 text-[13px] leading-[18px] text-body">“{c.note}”</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}

/* ─────────── status MSN: relógio de Porto Velho + contador de visitas ─────────── */
function useClock() {
  const fmt = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "America/Porto_Velho" })
  const [t, setT] = useState(fmt)
  useEffect(() => { const id = setInterval(() => setT(fmt()), 10_000); return () => clearInterval(id) }, [])
  return t
}

/** Contador no estilo old net. Conta as visitas deste navegador em cima de uma base fixa. */
let visitCount: number | null = null
function countVisit() {
  if (visitCount !== null) return visitCount
  visitCount = 127
  try {
    visitCount = Number(localStorage.getItem("visits") ?? "126") + 1
    localStorage.setItem("visits", String(visitCount))
  } catch { /* sem storage */ }
  return visitCount
}
function useVisitors() {
  const [n] = useState(countVisit)
  return n
}

function Odometer({ value }: { value: number }) {
  const digits = String(value).padStart(5, "0").slice(-5).split("")
  return (
    <span className="flex gap-0.5" aria-label={`${value} visitors`}>
      {digits.map((d, i) => (
        <span key={i} className="relative h-[18px] w-[14px] overflow-hidden rounded-[2px] bg-[#11161A]">
          <motion.span
            className="absolute inset-x-0 top-0 flex flex-col items-center font-term text-[11px] leading-[18px] text-[#9BF36B]"
            initial={{ y: 0 }}
            animate={{ y: -Number(d) * 18 }}
            transition={{ type: "spring", stiffness: 90, damping: 16, delay: 0.3 + i * 0.12 }}
          >
            {"0123456789".split("").map((x) => <span key={x}>{x}</span>)}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

function Status() {
  const t = useClock()
  const visits = useVisitors()
  return (
    <div className="mt-7 flex flex-col gap-2.5 rounded-2xl border border-white bg-[#F4F4F5] px-4 py-3.5 shadow-[inset_0_1px_0_#fff,0_1px_2px_rgba(27,35,43,0.08)]">
      <div className="flex items-center gap-2 text-[13px] text-body">
        <span className="live-dot size-3 rounded-full border border-[#2A8F2A] bg-[radial-gradient(circle_at_35%_30%,#fff_0%,#9BF36B_30%,#2FAE2F_75%,#1D7A1D_100%)]" />
        <b>online</b>
        <span>· porto velho · {t}</span>
      </div>
      <div className="flex items-center gap-2 font-label text-[11px] font-medium text-[#7C8790]">
        visitors <Odometer value={visits} />
      </div>
    </div>
  )
}

function Label({ children }: { children: ReactNode }) {
  return <span className="mb-1 mt-6 pl-4 font-label text-[11px] font-medium tracking-[0.04em] text-[#9AA3AB]">{children}</span>
}

function SidebarBody({ active, onNavigate }: { active: SectionId; onNavigate?: () => void }) {
  return (
    <>
      <Nav active={active} onNavigate={onNavigate} />
      <Label>say hi</Label>
      <a href={`mailto:${EMAIL}`} onClick={() => logEvent("contact", "email opened", "INFO")} className="flex items-center gap-3 rounded-full px-4 py-[11px] text-[15px] text-sub transition-colors hover:bg-white/70 hover:text-ink-2">
        <EnvelopeSimpleIcon size={18} weight="fill" className="text-brand" /> email me
      </a>
      <a href={LINKEDIN} onClick={() => logEvent("contact", "linkedin opened", "INFO")} className="flex items-center gap-3 rounded-full px-4 py-[11px] text-[15px] text-sub transition-colors hover:bg-white/70 hover:text-ink-2">
        <LinkedinLogoIcon size={18} weight="fill" className="text-[#0A66C2]" /> linkedin
      </a>
      <Label>worked with</Label>
      <WorkedWith />
      <Status />
    </>
  )
}

export function Sidebar({ active }: { active: SectionId }) {
  const [open, setOpen] = useState(false)
  useEffect(() => { document.body.style.overflow = open ? "hidden" : "" }, [open])
  return (
    <>
      {/* desktop */}
      <aside className="sticky top-0 hidden h-dvh w-[300px] shrink-0 flex-col gap-1 overflow-y-auto px-[22px] pb-10 pt-[26px] lg:flex">
        <div className="mb-3.5 flex items-center justify-between border-b border-[#DCDDE0] px-2 pb-4">
          <Brand />
          <MoreMenu />
        </div>
        <SidebarBody active={active} />
      </aside>

      {/* celular e tablet */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-[#DCDDE0] bg-desk/85 px-5 py-3 backdrop-blur-lg lg:hidden">
        <Brand />
        <button type="button" aria-label="open menu" onClick={() => setOpen(true)} className="glossy grid size-10 place-items-center rounded-full">
          <ListIcon size={18} weight="bold" />
        </button>
      </header>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-[#1B232B]/25 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              className="absolute inset-y-0 left-0 flex w-[300px] max-w-[86vw] flex-col gap-1 overflow-y-auto bg-desk px-[22px] pb-10 pt-[22px] shadow-2xl"
            >
              <div className="mb-3.5 flex items-center justify-between border-b border-[#DCDDE0] px-2 pb-4">
                <Brand />
                <button type="button" aria-label="close menu" onClick={() => setOpen(false)} className="grid size-8 place-items-center rounded-full hover:bg-white">
                  <XIcon size={18} />
                </button>
              </div>
              <SidebarBody active={active} onNavigate={() => setOpen(false)} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
