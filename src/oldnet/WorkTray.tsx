import { useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { CaretRightIcon, MagnifyingGlassIcon } from "@phosphor-icons/react"
import { asset } from "@/content"
import { cn } from "@/lib/utils"
import { WORK_TABS, type WorkId } from "./content"

function Window({ title, right, children, note }: { title: string; right?: ReactNode; children: ReactNode; note: string }) {
  return (
    <div className="flex h-full flex-col rounded-[14px] bg-[#121519] p-3.5 text-[#E6EDF3] shadow-[0_24px_40px_-18px_rgba(0,0,0,0.55)] sm:p-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[13px] font-semibold">{title}</span>
        <span className="font-term text-[11px] text-[#7C8B98]">{right}</span>
      </div>
      <div className="min-h-0 flex-1">{children}</div>
      <p className="mt-3 text-center font-term text-[10.5px] text-[#5C6B78]">{note}</p>
    </div>
  )
}

/* gráfico que se desenha + mira que segue o mouse */
function Observability() {
  const [mx, setMx] = useState<number | null>(null)
  const a = "M0,130 L60,112 L110,120 L170,84 L220,98 L280,58 L330,74 L390,40 L440,58 L500,24 L550,44 L620,6 L670,32 L720,18"
  const b = "M0,150 L60,146 L110,148 L170,136 L220,142 L280,128 L330,138 L390,118 L440,130 L500,112 L550,126 L620,104 L670,120 L720,114"
  return (
    <Window title="logs · production" right="last 24h ▾" note="[ real grafana screenshot goes here, sensitive data blurred ]">
      <div className="grid grid-cols-3 gap-2.5">
        {[["events / min", "[ n ]", "#7BD66B"], ["errors", "[ n ]", "#FF5B6B"], ["p95 latency", "[ ms ]", "#F5D33A"]].map(([k, v, c]) => (
          <div key={k} className="rounded-lg bg-[#1B2026] px-3 py-2.5">
            <div className="text-[10.5px] text-[#7C8B98]">{k}</div>
            <div className="mt-0.5 font-term text-[15px] font-bold whitespace-nowrap sm:text-[22px]" style={{ color: c }}>{v}</div>
          </div>
        ))}
      </div>
      <div
        className="relative mt-2.5 h-[150px] rounded-lg bg-[#1B2026] sm:h-[190px]"
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setMx((e.clientX - r.left) / r.width) }}
        onMouseLeave={() => setMx(null)}
      >
        <svg viewBox="0 0 720 160" preserveAspectRatio="none" className="absolute inset-3 h-[calc(100%-24px)] w-[calc(100%-24px)] overflow-visible">
          <motion.path d={a} fill="none" stroke="#7BD66B" strokeWidth="2.5" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease: "easeInOut" }} />
          <motion.path d={b} fill="none" stroke="#5A8CFF" strokeWidth="2" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, delay: 0.15, ease: "easeInOut" }} />
        </svg>
        {mx !== null && (
          <div className="pointer-events-none absolute inset-y-3 w-px bg-white/25" style={{ left: `calc(12px + ${mx} * (100% - 24px))` }}>
            <span className="absolute -top-1 left-1.5 rounded bg-white/10 px-1.5 py-0.5 font-term text-[10px] whitespace-nowrap text-white/80">
              {String(Math.floor(mx * 24)).padStart(2, "0")}:00
            </span>
          </div>
        )}
      </div>
    </Window>
  )
}

function Radar() {
  const rows = [
    ["12:04:11", "WARN", "edge-fw", "vpn tunnel re-keyed after timeout"],
    ["12:04:13", "INFO", "web-01", "GET /status 200 · 12ms"],
    ["12:04:15", "WARN", "dhcp", "pool at 91% · vlan 30"],
    ["12:04:19", "INFO", "web-02", "GET /status 200 · 9ms"],
    ["12:04:22", "WARN", "switch-3", "port 14 flapping"],
  ]
  return (
    <Window title="radar" right="tail -f · 3 sources" note="[ radar is a side project: a log viewer that reads like a timeline ]">
      <div className="flex items-center gap-2 rounded-lg bg-[#1B2026] px-3 py-2 font-term text-[12px]">
        <MagnifyingGlassIcon size={14} className="text-[#7C8B98]" />
        <span className="overflow-hidden whitespace-nowrap">
          <motion.span className="inline-block overflow-hidden align-bottom" initial={{ width: 0 }} animate={{ width: "auto" }} transition={{ duration: 0.9, ease: "linear" }}>
            level:warn
          </motion.span>
          <span className="caret text-[#9BF36B]">▍</span>
        </span>
      </div>
      <div className="mt-2.5 space-y-1 font-term text-[11px] sm:text-[12.5px]">
        {rows.map(([t, l, s, m], i) => {
          const hit = l === "WARN"
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: hit ? 1 : 0.35, x: 0 }}
              transition={{ delay: 0.9 + i * 0.08 }}
              className={cn("flex gap-3 rounded-md px-2 py-1 whitespace-nowrap", hit && "bg-[#F5C04A]/10")}
            >
              <span className="text-[#5C6B78]">{t}</span>
              <span className={hit ? "font-bold text-[#F5C04A]" : "font-bold text-[#5CC8FF]"}>{l}</span>
              <span className="w-[64px] shrink-0 text-[#E6EDF3]">{s}</span>
              <span className="truncate text-[#AFC0CE]">{m}</span>
            </motion.div>
          )
        })}
      </div>
    </Window>
  )
}

/* visão computacional brincando com a foto do Victor */
function Cycle() {
  const boxes = [
    { l: "person", c: 0.97, x: 20, y: 28, w: 79, h: 71, color: "#7BD66B", at: "bottom" },
    { l: "cap", c: 0.91, x: 23, y: 28.5, w: 56, h: 13, color: "#5A8CFF", at: "top" },
    { l: "glasses", c: 0.88, x: 34, y: 39.5, w: 30, h: 6, color: "#F5D33A", at: "below" },
    { l: "palm tree", c: 0.74, x: 1, y: 1, w: 60, h: 24, color: "#FF8C7A", at: "inside" },
  ]
  return (
    <Window title="cycle · detect" right="yolo · 640px" note="[ cycle is a computer vision side project, this is a mock of its output ]">
      <div className="flex h-full gap-3">
        <div className="relative aspect-[9/16] h-[250px] shrink-0 overflow-hidden rounded-lg sm:h-[340px]">
          <img src={asset("foto-victor-palmeira.jpg")} alt="Victor under a palm tree, with detection boxes" className="size-full object-cover" />
          {boxes.map((b, i) => (
            <motion.div
              key={b.l}
              className="absolute border-2"
              style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%`, borderColor: b.color }}
              initial={{ opacity: 0, scale: 1.15 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + i * 0.22, type: "spring", stiffness: 300, damping: 22 }}
            >
              <span
                className={cn(
                  "absolute left-[-2px] px-1 font-term text-[9.5px] font-bold whitespace-nowrap text-[#0F1418]",
                  b.at === "top" && "-top-[17px]",
                  b.at === "below" && "-bottom-[17px]",
                  b.at === "bottom" && "bottom-[-2px]",
                  b.at === "inside" && "top-[-2px]",
                )}
                style={{ background: b.color }}
              >
                {b.l} {b.c.toFixed(2)}
              </span>
            </motion.div>
          ))}
        </div>
        <div className="flex-1 space-y-1.5 font-term text-[11px] sm:text-[12.5px]">
          {boxes.map((b, i) => (
            <motion.div key={b.l} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + i * 0.22 }} className="flex items-center gap-2 rounded-md bg-[#1B2026] px-2.5 py-1.5">
              <span className="size-2 rounded-sm" style={{ background: b.color }} />
              <span className="flex-1">{b.l}</span>
              <span className="text-[#7C8B98]">{b.c.toFixed(2)}</span>
            </motion.div>
          ))}
          <div className="pt-1 text-[#5C6B78]">4 objects · 38 ms</div>
        </div>
      </div>
    </Window>
  )
}

function Firewall() {
  const rules = [
    ["10", "allow", "lan", "dns", "53"],
    ["20", "allow", "lan", "web", "443"],
    ["30", "allow", "vpn", "lan", "any"],
    ["40", "deny", "guest", "lan", "any"],
    ["99", "deny", "any", "any", "any"],
  ]
  return (
    <Window title="policy · edge firewall" right="deny by default" note="[ rules simplified, no real addresses on a public page ]">
      <div className="overflow-hidden rounded-lg bg-[#1B2026] font-term text-[11px] sm:text-[12.5px]">
        <div className="grid grid-cols-[40px_60px_1fr_1fr_50px] gap-2 border-b border-white/5 px-3 py-2 text-[#7C8B98]">
          <span>#</span><span>action</span><span>from</span><span>to</span><span>port</span>
        </div>
        {rules.map((r, i) => (
          <motion.div
            key={r[0]}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.07 }}
            className={cn("grid grid-cols-[40px_60px_1fr_1fr_50px] gap-2 px-3 py-1.5", r[0] === "99" && "bg-[#FF5B6B]/10")}
          >
            <span className="text-[#5C6B78]">{r[0]}</span>
            <span className={r[1] === "allow" ? "font-bold text-[#7BD66B]" : "font-bold text-[#FF5B6B]"}>{r[1]}</span>
            <span>{r[2]}</span><span>{r[3]}</span><span className="text-[#AFC0CE]">{r[4]}</span>
          </motion.div>
        ))}
      </div>
      {/* pacotes passando (ou não) pelo escudo */}
      <div className="relative mt-3 flex h-10 items-center justify-between rounded-lg bg-[#1B2026] px-3 font-term text-[10.5px] text-[#7C8B98]">
        <span>internet</span>
        <span className="relative z-10 rounded-md bg-[#2A1418] px-2 py-1 text-[#FF8C7A]">shield</span>
        <span>lan</span>
        {[0, 1, 2, 3].map((i) => {
          const blocked = i % 2 === 1
          return (
            <motion.span
              key={i}
              className="absolute top-1/2 size-2 -translate-y-1/2 rounded-full"
              style={{ background: blocked ? "#FF5B6B" : "#7BD66B" }}
              initial={{ left: "12%", opacity: 0 }}
              animate={{ left: blocked ? ["12%", "46%", "46%"] : ["12%", "50%", "86%"], opacity: blocked ? [0, 1, 0] : [0, 1, 1, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.55, ease: "linear" }}
            />
          )
        })}
      </div>
    </Window>
  )
}

function Redes() {
  const nodes = [
    { id: "r", x: 360, y: 26, l: "router" },
    { id: "s", x: 360, y: 92, l: "switch" },
    { id: "a", x: 150, y: 160, l: "pc-01" },
    { id: "b", x: 290, y: 160, l: "pc-02" },
    { id: "c", x: 430, y: 160, l: "ap" },
    { id: "d", x: 570, y: 160, l: "server" },
  ]
  const links = [["r", "s"], ["s", "a"], ["s", "b"], ["s", "c"], ["s", "d"]]
  const at = (id: string) => nodes.find((n) => n.id === id)!
  return (
    <Window title="redes lab · topology" right="desktop only" note="[ redes lab: my study site with protocols and a topology editor ]">
      <svg viewBox="0 0 720 190" className="h-[190px] w-full sm:h-[240px]">
        {links.map(([p, q], i) => {
          const A = at(p), B = at(q)
          const d = `M${A.x},${A.y} L${B.x},${B.y}`
          return (
            <g key={i}>
              <motion.path d={d} stroke="#3A4752" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: i * 0.1, duration: 0.5 }} />
              <circle r="4" fill={i % 2 ? "#5CC8FF" : "#9BF36B"}>
                <animateMotion dur={`${1.6 + i * 0.3}s`} repeatCount="indefinite" path={i % 2 ? `M${B.x},${B.y} L${A.x},${A.y}` : d} />
              </circle>
            </g>
          )
        })}
        {nodes.map((n, i) => (
          <motion.g key={n.id} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 + i * 0.07, type: "spring" }} style={{ transformOrigin: `${n.x}px ${n.y}px` }}>
            <rect x={n.x - 34} y={n.y - 13} width="68" height="26" rx="7" fill="#1B2026" stroke="#3A4752" />
            <text x={n.x} y={n.y + 4} textAnchor="middle" fill="#E6EDF3" fontSize="11" fontFamily="JetBrains Mono, monospace">{n.l}</text>
          </motion.g>
        ))}
      </svg>
    </Window>
  )
}

/* para onde estou indo: rascunho de estudo de uma rede hub-and-spoke na Azure */
function Cloud() {
  const boxes = [
    { id: "onprem", x: 70, y: 100, w: 112, l: "on-prem", sub: "local network", c: "#3A4752" },
    { id: "hub", x: 330, y: 100, w: 150, l: "hub vnet", sub: "firewall · vpn gw", c: "#0F43FF" },
    { id: "app", x: 590, y: 34, w: 120, l: "app subnet", sub: "nsg", c: "#2F8FD8" },
    { id: "data", x: 590, y: 100, w: 120, l: "data subnet", sub: "private", c: "#2F8FD8" },
    { id: "mon", x: 590, y: 166, w: 120, l: "monitoring", sub: "grafana · elastic", c: "#2FAE5F" },
  ]
  const at = (id: string) => boxes.find((b) => b.id === id)!
  const links: [string, string, string][] = [["onprem", "hub", "#9BF36B"], ["hub", "app", "#5CC8FF"], ["hub", "data", "#5CC8FF"], ["hub", "mon", "#F5C04A"]]
  return (
    <Window title="cloud · hub and spoke" right="azure · study sketch" note="[ cloud is where I’m heading: a study sketch, not a production network ]">
      <svg viewBox="0 0 720 200" className="h-[190px] w-full sm:h-[260px]">
        <motion.rect x="240" y="8" width="470" height="186" rx="16" fill="none" stroke="#2F8FD8" strokeDasharray="6 6" initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} />
        <text x="256" y="28" fill="#5CC8FF" fontSize="11" fontFamily="JetBrains Mono, monospace">azure region</text>
        {links.map(([p, q, c], i) => {
          const A = at(p), B = at(q)
          const d = `M${A.x + A.w / 2},${A.y} L${B.x - B.w / 2},${B.y}`
          return (
            <g key={i}>
              <motion.path d={d} stroke="#3A4752" strokeWidth="2" strokeDasharray={i === 0 ? "5 5" : undefined} fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.2 + i * 0.12, duration: 0.5 }} />
              <circle r="4" fill={c}>
                <animateMotion dur={`${1.4 + i * 0.25}s`} repeatCount="indefinite" path={d} />
              </circle>
            </g>
          )
        })}
        {renderBoxes(boxes)}
      </svg>
    </Window>
  )
}

function renderBoxes(boxes: { id: string; x: number; y: number; w: number; l: string; sub: string; c: string }[]) {
  return boxes.map((b, i) => (
    <motion.g key={b.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.08, type: "spring" }}>
      <rect x={b.x - b.w / 2} y={b.y - 22} width={b.w} height="44" rx="9" fill="#1B2026" stroke={b.c} />
      <text x={b.x} y={b.y - 2} textAnchor="middle" fill="#E6EDF3" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">{b.l}</text>
      <text x={b.x} y={b.y + 13} textAnchor="middle" fill="#7C8B98" fontSize="10" fontFamily="JetBrains Mono, monospace">{b.sub}</text>
    </motion.g>
  ))
}

const PANELS: Record<WorkId, () => ReactNode> = {
  observability: Observability, radar: Radar, cycle: Cycle, firewall: Firewall, redes: Redes, cloud: Cloud,
}

export function WorkTray({ tab, setTab }: { tab: WorkId; setTab: (id: WorkId) => void }) {
  const idx = WORK_TABS.findIndex((t) => t.id === tab)
  const Panel = PANELS[tab]
  return (
    <div className="w-full rounded-[28px] bg-[#E4E5E7] p-3 shadow-[inset_0_2px_6px_rgba(27,35,43,0.08)] sm:p-5">
      <div className="-mx-1 flex justify-start gap-1 overflow-x-auto px-1 pb-1 sm:justify-center [scrollbar-width:none]" role="tablist">
        {WORK_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={t.id === tab}
            onClick={() => setTab(t.id)}
            className={cn("relative shrink-0 rounded-full px-4 py-2 text-[14px] transition-colors", t.id === tab ? "font-semibold text-ink-2" : "text-sub hover:text-ink-2")}
          >
            {t.id === tab && <motion.span layoutId="work-pill" className="pill-gloss absolute inset-0 rounded-full" transition={{ type: "spring", stiffness: 480, damping: 36 }} />}
            <span className="relative">{t.label}</span>
          </button>
        ))}
      </div>
      <div className="relative mt-3 flex items-center gap-3 sm:mt-4">
        <div className="relative mx-auto w-full max-w-[720px] sm:h-[450px] [&>div]:h-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
              transition={{ duration: 0.28 }}
            >
              <Panel />
            </motion.div>
          </AnimatePresence>
        </div>
        <button
          type="button"
          aria-label="next project"
          onClick={() => setTab(WORK_TABS[(idx + 1) % WORK_TABS.length].id)}
          className="glossy absolute right-0 top-1/2 hidden size-10 -translate-y-1/2 place-items-center rounded-full md:grid"
        >
          <CaretRightIcon size={16} weight="bold" />
        </button>
      </div>
    </div>
  )
}
