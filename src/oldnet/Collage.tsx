import { useRef, useState, type CSSProperties, type ReactNode } from "react"
import { motion } from "framer-motion"
import { ChartLineUpIcon, CrosshairIcon, EyeIcon, PenNibIcon, ShieldCheckIcon, TreeStructureIcon } from "@phosphor-icons/react"
import { sfx } from "@/lib/sfx"
import type { WorkId } from "./content"
import { logEvent } from "./log-bus"

interface Polaroid {
  id: WorkId
  caption: string
  icon: ReactNode
  photo: string
  /** posição e giro na mesa (desktop), em % da área */
  x: number
  y: number
  r: number
  deco?: "pin-red" | "pin-green" | "tape" | "tape-left"
}

const CARDS: Polaroid[] = [
  { id: "observability", caption: "logs, finally searchable", icon: <ChartLineUpIcon size={34} weight="bold" className="text-[#F5A524]" />, photo: "bg-[linear-gradient(160deg,#252B33,#11161A)]", x: 2, y: 4, r: -5, deco: "pin-red" },
  { id: "radar", caption: "radar, my log viewer", icon: <CrosshairIcon size={38} weight="bold" className="text-[#1B3A0A]" />, photo: "bg-[linear-gradient(160deg,#B9EE6E,#6FCC3A)]", x: 28, y: 0, r: 3, deco: "tape" },
  { id: "cycle", caption: "cycle sees things", icon: <EyeIcon size={38} weight="bold" className="text-[#1238E8]" />, photo: "bg-[linear-gradient(160deg,#D9E3FF,#93AEFF)]", x: 54, y: 3, r: -2, deco: "pin-green" },
  { id: "redes", caption: "redes lab", icon: <TreeStructureIcon size={36} weight="bold" className="text-[#1B232B]" />, photo: "bg-[linear-gradient(160deg,#E9EBEE,#C9CED4)]", x: 13, y: 48, r: 1, deco: "tape-left" },
  { id: "design", caption: "design systems (atlas, foccodoggo)", icon: <PenNibIcon size={36} weight="bold" className="text-[#0F43FF]" />, photo: "bg-[linear-gradient(160deg,#EEF2FF,#DDE5FF)]", x: 42, y: 52, r: -4 },
  { id: "firewall", caption: "deny by default", icon: <ShieldCheckIcon size={36} weight="bold" className="text-[#B5121B]" />, photo: "bg-[linear-gradient(160deg,#FFD9D3,#FF8C7A)]", x: 74, y: 40, r: 6 },
]

function Deco({ kind }: { kind?: Polaroid["deco"] }) {
  if (kind === "pin-red" || kind === "pin-green") {
    const c = kind === "pin-red" ? "#FF9A8F,#E5483B" : "#A6F08A,#3FAE2F"
    const [a, b] = c.split(",")
    return <span className="absolute -top-2 left-1/2 z-10 size-4 -translate-x-1/2 rounded-full shadow-[0_3px_4px_rgba(0,0,0,0.25)]" style={{ backgroundImage: `radial-gradient(circle at 35% 30%, #fff 0%, ${a} 25%, ${b} 75%)` }} />
  }
  if (kind === "tape") return <span className="absolute -top-3 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rotate-[-6deg] bg-[#F7E08A]/70" />
  if (kind === "tape-left") return <span className="absolute -left-4 -top-2 z-10 h-5 w-20 rotate-[-28deg] bg-[#F7E08A]/70" />
  return null
}

/** Polaroids dos projetos: dá para arrastar pela mesa; o clique abre o projeto na bandeja. */
export function Collage({ onOpen }: { onOpen: (id: WorkId) => void }) {
  const desk = useRef<HTMLDivElement>(null)
  const [z, setZ] = useState<Record<string, number>>({})
  const top = useRef(10)
  const dragged = useRef(false)

  return (
    <div ref={desk} className="relative mx-auto grid w-full max-w-[740px] grid-cols-2 gap-5 px-5 sm:block sm:aspect-[740/470] sm:px-0">
      {CARDS.map((c, i) => (
        <motion.button
          key={c.id}
          type="button"
          drag
          dragConstraints={desk}
          dragElastic={0.12}
          dragMomentum={false}
          onDragStart={() => { dragged.current = true; setZ((s) => ({ ...s, [c.id]: ++top.current })); sfx.pop() }}
          onDragEnd={() => { logEvent("collage", `moved ${c.caption}`); setTimeout(() => { dragged.current = false }, 0) }}
          onClick={() => { if (!dragged.current) onOpen(c.id) }}
          initial={{ opacity: 0, y: 40, rotate: c.r * 2.5, scale: 0.9 }}
          whileInView={{ opacity: 1, y: 0, rotate: c.r, scale: 1 }}
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          transition={{ type: "spring", stiffness: 160, damping: 16, delay: i * 0.08 }}
          whileHover={{ rotate: 0, scale: 1.04, y: -4, transition: { type: "spring", stiffness: 400, damping: 20 } }}
          whileTap={{ scale: 1.07, cursor: "grabbing" }}
          style={{ "--x": `${c.x}%`, "--y": `${c.y}%`, zIndex: z[c.id] ?? 1 } as CSSProperties}
          className="relative w-full cursor-grab touch-none rounded-[3px] bg-white p-[7%] pb-2 text-left shadow-[0_2px_4px_rgba(27,35,43,0.1),0_18px_30px_-12px_rgba(27,35,43,0.35)] sm:absolute sm:left-[var(--x)] sm:top-[var(--y)] sm:w-[24.5%] sm:p-2.5 sm:pb-2"
          aria-label={`open ${c.caption}`}
        >
          <Deco kind={c.deco} />
          <span className={`grid aspect-[1/0.92] w-full place-items-center rounded-[2px] ${c.photo}`}>{c.icon}</span>
          <span className="mt-2 block text-center font-hand text-[17px] leading-tight text-body">{c.caption}</span>
        </motion.button>
      ))}
    </div>
  )
}
