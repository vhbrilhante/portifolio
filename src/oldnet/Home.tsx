import { useEffect, useRef, useState, type ReactNode } from "react"
import { motion, MotionConfig, useInView } from "framer-motion"
import {
  ArrowRightIcon, ArrowSquareOutIcon, BrowsersIcon, SealCheckIcon, ChartLineUpIcon, CubeIcon, CursorClickIcon, EnvelopeSimpleIcon, EyeIcon,
  FileTextIcon, FolderSimpleIcon, LockSimpleIcon, ListMagnifyingGlassIcon, ShieldCheckIcon, SquaresFourIcon, TreeStructureIcon,
} from "@phosphor-icons/react"
import { PhotoMark } from "@/components/ui/inline-mark"
import { asset, DEGREE_PROGRESS, EMAIL, GITHUB, LINKEDIN } from "@/content"
import { installGlobalSfx, sfx } from "@/lib/sfx"
import { cn } from "@/lib/utils"
import { Collage } from "./Collage"
import { BADGES, LINGUASKILL, PETALS, type WorkId } from "./content"
import { LogWindow } from "./LogWindow"
import { logEvent } from "./log-bus"
import { Divider, Glossy, LevelBadge, Marker, Reveal, VhLogo } from "./parts"
import { Sidebar, type SectionId } from "./Sidebar"
import { WorkTray } from "./WorkTray"

const col = "w-full max-w-[680px] px-5 md:px-0"
const prose = "font-body text-[18px] leading-[29px] text-body sm:text-[21px] sm:leading-[33px]"

/* ─────────── seção ativa da barra lateral ─────────── */
function useScrollSpy(ids: SectionId[]) {
  const [active, setActive] = useState<SectionId>("home")
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id === "home" ? "top" : id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (hit) setActive((hit.target.id === "top" ? "home" : hit.target.id) as SectionId)
      },
      { rootMargin: "-35% 0px -55% 0px" },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ids])
  return active
}

/* ─────────── logo no meio da frase: salta com mola no hover ─────────── */
function LogoTile() {
  return (
    <motion.span
      className="relative mx-[0.12em] inline-grid size-[1.07em] place-items-center rounded-[0.3em] align-[-0.2em] bg-[linear-gradient(180deg,#FFFFFF_0%,#F6F8FF_50%,#E6ECFF_51%,#F3F6FF_100%)] border border-white"
      initial={{ rotate: -4, scale: 0.6, opacity: 0 }}
      animate={{ rotate: -4, scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.35 }}
      whileHover={{ scale: 1.18, rotate: 6, y: -4, boxShadow: "0 4px 8px rgba(15,67,255,0.25), 0 22px 36px rgba(15,67,255,0.32)" }}
      whileTap={{ scale: 0.92, rotate: -10 }}
      onHoverStart={() => sfx.pop()}
      onTap={() => logEvent("logo", "petals poked")}
      style={{ boxShadow: "0 2px 4px rgba(15,67,255,0.18), 0 12px 22px rgba(15,67,255,0.16)" }}
    >
      <VhLogo className="h-[0.61em] w-[0.69em]" />
    </motion.span>
  )
}

function Hero() {
  const words = (s: string, cls: string, d: number) =>
    s.split(" ").map((w, i) => (
      <motion.span
        key={w + i}
        className={cn("inline-block", cls)}
        initial={{ opacity: 0, y: "0.35em", filter: "blur(6px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.55, delay: d + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
      >
        {w}&nbsp;
      </motion.span>
    ))
  return (
    <section id="top" className={cn(col, "scroll-mt-24")}>
      <h1 className="font-head text-[clamp(38px,7.4vw,60px)] leading-[1.13] font-semibold tracking-[-0.02em]">
        {words("The", "text-ink-2", 0)}
        <LogoTile />
        {words("designer", "text-ink-2", 0.15)}
        {words("for", "text-ghost", 0.21)}
        <br className="hidden sm:block" />
        {words("systems that", "text-ghost", 0.27)}
        {words("can’t", "text-ink-2", 0.39)}
        <br className="hidden sm:block" />
        {words("afford to go down", "text-ink-2", 0.45)}
      </h1>
      <motion.div className="mt-6 flex flex-wrap gap-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75 }}>
        <Glossy href="#work" onClick={() => logEvent("cta", "see work")}>
          <FolderSimpleIcon size={18} weight="fill" className="text-[#3B8BF5]" /> see work
        </Glossy>
        <Glossy href="#/resume" onClick={() => logEvent("cta", "get resume", "INFO")}>
          <FileTextIcon size={18} weight="fill" className="text-[#2FAE5F]" /> get resume
        </Glossy>
      </motion.div>
    </section>
  )
}

/* ─────────── b l i n d   s p o t s ─────────── */
function BlindSpots() {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, margin: "0px 0px -20% 0px" })
  const letters = "blind spots".split("")
  return (
    <div ref={ref} className="flex flex-wrap items-center gap-1 sm:gap-1.5">
      <span className={cn(prose, "mr-1 sm:mr-1.5")}>It’s</span>
      {letters.map((l, i) =>
        l === " " ? <span key={i} className="w-1.5 sm:w-3" /> : (
          <motion.button
            key={i}
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className="pill-gloss grid h-[32px] w-[25px] place-items-center rounded-[7px] font-hand text-[20px] font-semibold text-ink sm:h-[38px] sm:w-[34px] sm:rounded-[9px] sm:text-[24px]"
            initial={{ y: -40, opacity: 0, rotate: -12 }}
            animate={seen ? { y: 0, opacity: 1, rotate: 0 } : {}}
            transition={{ type: "spring", stiffness: 420, damping: 15, delay: i * 0.06 }}
            whileHover={{ y: -7, rotate: i % 2 ? 6 : -6, transition: { type: "spring", stiffness: 600, damping: 12 } }}
            whileTap={{ scale: 0.85 }}
            onHoverStart={() => sfx.tick()}
          >
            {l}
          </motion.button>
        ),
      )}
      <span className="sr-only">blind spots</span>
    </div>
  )
}

/* ─────────── seis pétalas: passar o mouse na linha acende a pétala ─────────── */
function Petals() {
  const [on, setOn] = useState<number | null>(null)
  return (
    <section id="skills" className={cn(col, "scroll-mt-24")}>
      <Reveal className="flex items-start gap-4">
        <p className={cn(prose, "flex-1")}>There’s a reason my logo has six petals. Each one is something I do:</p>
        <motion.div animate={{ rotate: on === null ? 0 : on * 8 - 20 }} transition={{ type: "spring", stiffness: 200, damping: 14 }} className="mt-1 shrink-0">
          <VhLogo className="h-[46px] w-[52px]" active={on} />
        </motion.div>
      </Reveal>
      <ul className="mt-4" onMouseLeave={() => setOn(null)}>
        {PETALS.map((p, i) => (
          <Reveal key={p.label} as="div" delay={i * 0.05} y={10}>
            <li
              onMouseEnter={() => setOn(i)}
              onClick={() => { setOn(i); logEvent("skills", p.label.toLowerCase()) }}
              className={cn(
                "flex cursor-default items-center justify-between gap-4 border-b border-[#E3E5E8] px-1 py-3 text-[16px] text-body transition-all duration-200 sm:text-[18px]",
                on === i && "translate-x-1.5 text-ink-2",
              )}
            >
              <span className="relative">
                <span className={cn("absolute -left-3.5 top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-brand transition-all", on === i ? "scale-100 opacity-100" : "scale-0 opacity-0")} />
                {p.label}
              </span>
              <LevelBadge level={p.level} />
            </li>
          </Reveal>
        ))}
      </ul>
      <Reveal><p className={cn(prose, "mt-5")}>Different problems. Different layers. Same level of care. See it yourself :)</p></Reveal>
    </section>
  )
}

const CATEGORIES: { label: string; icon: ReactNode; to?: WorkId }[] = [
  { label: "observability", icon: <ChartLineUpIcon />, to: "observability" },
  { label: "log viewer", icon: <ListMagnifyingGlassIcon />, to: "radar" },
  { label: "firewall", icon: <ShieldCheckIcon />, to: "firewall" },
  { label: "vpn", icon: <LockSimpleIcon />, to: "firewall" },
  { label: "hci", icon: <CubeIcon /> },
  { label: "vision", icon: <EyeIcon />, to: "cycle" },
  { label: "networks", icon: <TreeStructureIcon />, to: "redes" },
  { label: "ui/ux", icon: <CursorClickIcon />, to: "design" },
  { label: "design systems", icon: <SquaresFourIcon />, to: "design" },
  { label: "see all work", icon: <FolderSimpleIcon weight="fill" className="text-[#3B8BF5]" />, to: "observability" },
]

function Categories({ open }: { open: (id: WorkId) => void }) {
  return (
    <div className="grid w-full max-w-[700px] grid-cols-3 gap-y-6 px-5 sm:grid-cols-5 md:px-0">
      {CATEGORIES.map((c, i) => (
        <motion.button
          key={c.label}
          type="button"
          disabled={!c.to}
          title={c.to ? undefined : "case coming soon"}
          onClick={() => c.to && open(c.to)}
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.04 }}
          className="group flex flex-col items-center gap-2 text-[15px] text-sub transition-colors enabled:hover:text-ink-2 disabled:cursor-help disabled:opacity-60"
        >
          <span className="text-[24px] text-ink-2 transition-transform duration-300 group-enabled:group-hover:-translate-y-1 group-enabled:group-hover:scale-110 group-enabled:group-hover:rotate-[-6deg]">{c.icon}</span>
          {c.label}
        </motion.button>
      ))}
    </div>
  )
}

function Bar({ value, delay = 0 }: { value: number; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true })
  return (
    <span ref={ref} className="relative h-2 flex-1 overflow-hidden rounded-full bg-[#ECEDEF]">
      <motion.span
        className="absolute inset-y-0 left-0 rounded-full bg-[linear-gradient(180deg,#8FDBFF_0%,#3AB0F5_50%,#1E8FE0_51%,#44B6F7_100%)]"
        initial={{ width: 0 }}
        animate={{ width: seen ? `${value * 100}%` : 0 }}
        transition={{ duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] }}
      />
    </span>
  )
}

function Credentials() {
  const card = "flex-1 rounded-[22px] border border-white bg-white p-6 shadow-[0_16px_28px_-14px_rgba(27,35,43,0.22)] transition-transform duration-300 hover:-translate-y-1"
  return (
    <div className="flex w-full max-w-[900px] flex-col gap-5 px-5 md:flex-row md:px-0">
      <Reveal className={card}>
        <div className="flex items-center justify-between">
          <span className="font-[Georgia,serif] text-[15px] tracking-[0.06em] text-ink-2">cambridge english</span>
          <span className="lime-gloss rounded-full px-3 py-[1px] font-label text-[11px] font-semibold">b2</span>
        </div>
        <div className="mt-4 font-chunky text-[30px] leading-none font-extrabold text-ink-2">linguaskill · 173</div>
        <div className="mt-2 text-[14px] text-[#7C8790]">CEFR B2 · issued December 2026</div>
        <div className="mt-4 space-y-2.5 font-term text-[12.5px] text-body">
          {LINGUASKILL.map((l, i) => (
            <div key={l.skill} className="flex items-center gap-3">
              <span className="w-[76px]">{l.skill}</span>
              <Bar value={(l.score - 100) / 130} delay={0.1 + i * 0.1} />
              <span className="w-[70px] text-right">{l.score} · {l.cefr}</span>
            </div>
          ))}
        </div>
        {/* o PDF do certificado tem CPF: não vai pro site, só sob pedido */}
        <a
          href={`mailto:${EMAIL}?subject=${encodeURIComponent("Linguaskill certificate")}`}
          onClick={() => logEvent("cambridge", "certificate requested", "INFO")}
          className="group mt-5 flex items-center gap-2 border-t border-[#EDEEF0] pt-4 text-[13px] text-sub transition-colors hover:text-ink-2"
        >
          <SealCheckIcon size={16} weight="fill" className="text-[#2FAE5F]" />
          certificate available on request
          <ArrowRightIcon size={13} className="transition-transform group-hover:translate-x-1" />
        </a>
      </Reveal>
      <Reveal className={card} delay={0.1}>
        <div className="flex items-center justify-between">
          <span className="font-chunky text-[18px] font-extrabold text-ink-2">afya</span>
          <span className="rounded-full bg-[#E2E4E7] px-3 py-[2px] font-label text-[11px] font-medium text-[#7C8790]">2025 → 2028</span>
        </div>
        <div className="mt-4 font-chunky text-[30px] leading-none font-extrabold text-ink-2">computer science</div>
        <div className="mt-2 text-[14px] text-[#7C8790]">Bachelor’s · Afya São Lucas · Porto Velho, BR</div>
        <div className="mt-8 flex"><Bar value={DEGREE_PROGRESS} delay={0.2} /></div>
        <div className="mt-2 flex justify-between font-label text-[11px] font-medium text-sub">
          <span>loading degree<span className="caret">…</span></span>
          <span>{Math.round(DEGREE_PROGRESS * 100)}%</span>
        </div>
      </Reveal>
    </div>
  )
}

/* foto nova do Victor, presa na mesa como polaroid */
function PinnedPhoto() {
  return (
    <motion.figure
      drag
      dragSnapToOrigin
      dragElastic={0.4}
      whileHover={{ rotate: 0, scale: 1.03 }}
      whileDrag={{ scale: 1.06, rotate: 4, cursor: "grabbing" }}
      initial={{ rotate: 6, opacity: 0, y: 20 }}
      whileInView={{ rotate: 5, opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 200, damping: 18 }}
      onDragStart={() => sfx.pop()}
      className="relative w-[190px] shrink-0 cursor-grab touch-none rounded-[3px] bg-white p-2.5 pb-3 shadow-[0_2px_4px_rgba(27,35,43,0.1),0_22px_34px_-14px_rgba(27,35,43,0.4)]"
    >
      <span className="absolute -top-3 left-1/2 h-5 w-20 -translate-x-1/2 rotate-[3deg] bg-[#F7E08A]/70" />
      <img src={asset("foto-victor-palmeira.jpg")} alt="Victor smiling under a palm tree, wearing a cap and glasses" className="pointer-events-none aspect-[4/5] w-full rounded-[2px] object-cover object-[50%_30%]" />
      <figcaption className="mt-2 text-center font-hand text-[18px] text-body">porto velho, dec ’26</figcaption>
    </motion.figure>
  )
}

function Who() {
  return (
    <section id="about" className={cn(col, "scroll-mt-24")}>
      <div className="flex flex-col gap-8 sm:flex-row sm:items-start">
        <Reveal className={cn(prose, "flex-1 space-y-5")}>
          <p>
            Hi! Victor here{" "}
            <PhotoMark thumb={asset("foto-victor-palmeira-thumb.jpg")} full={asset("foto-victor-palmeira.jpg")} alt="Photo of Victor" />
          </p>
          <p>Designer first. Infra nerd second.</p>
          <p>UI/UX and Marketing Lead at Atlas, my college’s junior company. Network intern at SEDUC-RO. Halfway through Computer Science at Afya São Lucas.</p>
          <p>If something doesn’t feel right on the screen, or in the logs, I don’t ship it.</p>
        </Reveal>
        <div className="flex justify-center sm:pt-2"><PinnedPhoto /></div>
      </div>
    </section>
  )
}

function Signature() {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, margin: "0px 0px -15% 0px" })
  return (
    <div ref={ref} className="relative inline-block">
      <motion.span
        className="block font-hand text-[54px] leading-none text-brand"
        initial={{ clipPath: "inset(0 100% 0 0)" }}
        animate={seen ? { clipPath: "inset(0 0% 0 0)" } : {}}
        transition={{ duration: 1.3, ease: [0.65, 0, 0.35, 1] }}
      >
        victor
      </motion.span>
    </div>
  )
}

function FinalNote() {
  return (
    <section className={col}>
      <Reveal className={cn(prose, "space-y-5")}>
        <p>Thanks for scrolling this far.</p>
        <p>You don’t need ten tools.<br />You don’t need to overthink this.<br />.<br />.<br />You just need someone who sees <Marker>both sides.</Marker></p>
      </Reveal>
      <div className="mt-10"><Signature /></div>
      <p className="mt-2 text-[15px]"><b className="text-ink-2">Victor Hugo Brilhante</b> <span className="text-ghost">Porto Velho, BR</span></p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Glossy href={`mailto:${EMAIL}`} onClick={() => logEvent("contact", "email opened", "INFO")}>
          <EnvelopeSimpleIcon size={18} weight="fill" className="text-brand" /> email me
        </Glossy>
        <Glossy href="#work"><FolderSimpleIcon size={18} weight="fill" className="text-[#3B8BF5]" /> see work</Glossy>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="flex w-full flex-col items-center gap-6 border-t border-[#E3E5E8] px-5 pt-10">
      <div className="flex flex-wrap justify-center gap-3">
        {BADGES.map((b) => (
          <span key={b.top} className={cn("badge-88", b.cls)}><span>{b.top}</span><span>{b.bottom}</span></span>
        ))}
      </div>
      <nav className="flex flex-wrap justify-center gap-7 text-[15px] text-sub">
        <a href="#work" className="hover:text-ink-2">work</a>
        <a href="#/resume" className="hover:text-ink-2">resume</a>
        <a href={GITHUB} className="inline-flex items-center gap-1 hover:text-ink-2">github <ArrowSquareOutIcon size={12} /></a>
        <a href={LINKEDIN} className="hover:text-ink-2">linkedin</a>
        <a href="#/classic" className="inline-flex items-center gap-1 hover:text-ink-2"><BrowsersIcon size={14} /> classic</a>
      </nav>
      <p className="text-[13px] text-ghost">© {new Date().getFullYear()} Victor Hugo Brilhante | All rights reserved</p>
    </footer>
  )
}

const SPY: SectionId[] = ["home", "skills", "work", "about"]

export default function OldNetHome() {
  const active = useScrollSpy(SPY)
  const [tab, setTab] = useState<WorkId>("observability")
  useEffect(() => installGlobalSfx(), [])
  useEffect(() => { document.title = "Victor Hugo Brilhante · designer for systems that can’t go down" }, [])

  const choose = (id: WorkId) => { setTab(id); logEvent("work", `opened ${id}`, "INFO") }
  const openWork = (id: WorkId) => {
    choose(id)
    document.getElementById("work")?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="oldnet min-h-dvh lg:flex lg:items-start">
        <Sidebar active={active} />
        <main className="flex flex-1 justify-center px-3 pb-14 pt-4 sm:px-6 lg:pt-7">
          <div className="flex w-full max-w-[1180px] flex-col items-center gap-12 rounded-[32px] border-2 border-white bg-card pb-16 pt-14 shadow-[0_16px_25px_-12px_rgba(27,35,43,0.2)] sm:gap-14 sm:pt-[88px]">
            <Hero />
            <LogWindow />

            <Reveal className={cn(col, prose, "space-y-[22px]")}>
              <p>I’ve always liked making things look right.<br />Newspaper collages as a kid, <span className="font-hand text-[1.3em] leading-none text-brand">Photoshop</span> on a phone at 15, then Figma in college.</p>
              <p>But then came the curious part.... <Marker>“what runs behind the screen?”</Marker></p>
              <p>Servers. Networks. Firewalls. Logs nobody reads.<br />Somewhere along the way I noticed the people who design the screen and the people who keep it running rarely talk.</p>
            </Reveal>

            <Divider label="what’s the real problem?" />
            <div className={cn(col, "space-y-[22px]")}>
              <BlindSpots />
              <Reveal className={prose}><p>- Logs nobody reads<br />- Dashboards nobody trusts<br />- Interfaces nobody finds</p></Reveal>
              <Reveal className={prose}><p>Systems aren’t meant to be watched in pieces. They’re meant to be <Marker>seen as one</Marker></p></Reveal>
            </div>

            <Divider label="so i learned both" />
            <div className="flex w-full flex-col items-center gap-8">
              <Reveal className={cn(col, prose)}>
                <p className="flex flex-wrap items-center gap-x-2">That’s why I build like
                  <span className="inline-flex items-center gap-1.5 font-chunky text-[1.05em] font-extrabold text-ink-2"><VhLogo className="h-[0.95em] w-[1.08em]" /> brilhante</span>
                </p>
              </Reveal>
              <Collage onOpen={openWork} />
              <p className="-mt-2 font-hand text-[17px] text-ghost">drag the photos around · click one to open it</p>
              <Reveal className={cn(col, prose, "space-y-5")}>
                <p className="text-ghost">Not just a designer.<br />Not just the network intern...</p>
                <p>But someone who sees <Marker>the whole picture:</Marker></p>
              </Reveal>
            </div>

            <Divider label="about the logo" />
            <Petals />

            <section id="work" className="flex w-full scroll-mt-24 flex-col items-center gap-10 px-3 sm:px-8 lg:px-12">
              <WorkTray tab={tab} setTab={choose} />
              <Categories open={openWork} />
            </section>

            <Reveal className={cn(col, prose, "space-y-5")}>
              <p>Okay, so you’ve probably seen enough by now.</p>
              <p>The work makes sense.<br />The layers connect.<br />And the logs are finally readable.</p>
              <p>
                The next step doesn’t need convincing, it just needs an{" "}
                <motion.a
                  href={`mailto:${EMAIL}`}
                  onClick={() => logEvent("contact", "email opened", "INFO")}
                  className="inline-block rounded-full border-2 border-[#8CC63F] px-3 font-hand text-[1.15em] leading-[1.3] text-leaf"
                  whileHover={{ rotate: [-3, 3, -2, 0], scale: 1.06, backgroundColor: "#EAF9D2" }}
                  transition={{ duration: 0.45 }}
                >
                  email
                </motion.a>
              </p>
            </Reveal>

            <Divider label="credentials" />
            <Credentials />

            <Divider label="who am i" />
            <Who />

            <Divider label="final note" />
            <FinalNote />

            <Footer />
          </div>
        </main>
      </div>
    </MotionConfig>
  )
}
