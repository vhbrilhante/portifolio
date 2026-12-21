import { useRef, type ComponentPropsWithoutRef, type ReactNode } from "react"
import { motion, useInView } from "framer-motion"
import { cn } from "@/lib/utils"

/* As 6 pétalas da logo vh, na ordem do SVG original. */
export const PETAL_PATHS = [
  "M192.84,586.619C197.947,624.681 192.263,649.267 156.193,664.516C120.077,679.784 82.314,644.941 121.923,609.486C141.572,591.897 172.66,604.451 192.84,586.619Z",
  "M186.394,582.667C142.069,602.612 108.311,593.924 79.752,569.357C41.534,536.482 69.285,491.737 114.455,512.885C137.252,523.558 156.685,570.26 186.394,582.667Z",
  "M193.538,578.381C172.435,568.924 146.394,541.859 140.818,518.393C128.834,467.952 173.491,462.796 187.473,505.014C195.26,528.525 188.563,552.351 193.538,578.381Z",
  "M193.904,532.96C194.438,505.252 201.544,488.566 214.373,478.108C242.31,455.335 262.027,480.265 244.425,497.548C233.769,508.01 214.565,504.497 193.904,532.96Z",
  "M200.434,584.636C221.638,601.215 249.202,605.055 261.632,600.875C295.339,589.54 286.45,561.105 258.521,568.463C244.081,572.267 233.694,582.653 200.434,584.636Z",
  "M198.69,589.284C200.636,627.753 232.029,652.533 248.408,656.578C296.807,668.53 301.457,632.095 267.353,622.263C248.894,616.942 212.622,605.102 198.69,589.284Z",
]

/**
 * Logo vh em SVG inline, para as pétalas poderem girar e acender uma por vez.
 * `spin` gira o conjunto (hover da logo); `active` destaca uma pétala.
 */
export function VhLogo({ className, spin = false, active = null }: { className?: string; spin?: boolean; active?: number | null }) {
  return (
    <svg viewBox="0 0 250 219" className={cn("block", className)} aria-hidden="true">
      <g className="vh-petals" style={{ rotate: spin ? "20deg" : "0deg" }}>
      <g transform="matrix(1,0,0,1,-61.723435,-449.49728)">
        <g transform="matrix(1.09779,0,0,1.09779,-6.035968,-65.343931)">
          {PETAL_PATHS.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="#0F43FF"
              style={{
                opacity: active === null || active === i ? 1 : 0.18,
                transition: "opacity 220ms ease",
              }}
            />
          ))}
        </g>
      </g>
      </g>
    </svg>
  )
}

/** Botão no brilho "old net": divisão do gradiente no meio, sobe 2px no hover, afunda no clique. */
export function Glossy({ as = "a", className, children, ...rest }: { as?: "a" | "button"; className?: string; children: ReactNode } & ComponentPropsWithoutRef<"a"> & ComponentPropsWithoutRef<"button">) {
  const Comp = as as "a"
  return (
    <Comp className={cn("glossy inline-flex items-center gap-2 rounded-full px-5 py-3 text-[15px] font-semibold text-ink-2 whitespace-nowrap", className)} {...rest}>
      {children}
    </Comp>
  )
}

/** Divisor com o rótulo alinhado à coluna do texto. */
export function Divider({ label }: { label: string }) {
  return (
    <div className="relative h-[22px] self-stretch" role="separator">
      <div className="absolute inset-x-0 top-[11px] h-px bg-[#E3E5E8]" />
      <div className="relative mx-auto max-w-[680px] px-5 md:px-0">
        <Reveal as="span" y={0} className="relative -left-[10px] top-[3px] inline-block bg-card px-[10px] font-label text-[11px] leading-4 tracking-[0.04em] text-[#A3ACB4]">
          {label}
        </Reveal>
      </div>
    </div>
  )
}

/** Entra de baixo quando aparece na tela. */
export function Reveal({ children, className, delay = 0, y = 18, as = "div" }: { children: ReactNode; className?: string; delay?: number; y?: number; as?: "div" | "span" | "section" }) {
  const M = motion[as]
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </M>
  )
}

/** Marca-texto verde-limão que se desenha quando a frase entra na tela. */
export function Marker({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, margin: "0px 0px -20% 0px" })
  return (
    <span ref={ref} className={cn("marker", seen && "marker-on")}>
      {children}
    </span>
  )
}

/** Selo de nível (solid / working / basics), sempre em minúsculas. */
export function LevelBadge({ level }: { level: "solid" | "working" | "basics" | "learning" }) {
  const tone = {
    solid: "bg-[#E4F6CF] text-[#3F7A12]",
    working: "bg-[#E3E9FF] text-[#2347D6]",
    basics: "bg-[#FFF0C7] text-[#8A5A00]",
    learning: "bg-[#E0F4FF] text-[#0B6FA8]",
  }[level]
  return <span className={cn("rounded-full px-3 py-[2px] font-label text-[11px] font-medium leading-4", tone)}>{level}</span>
}
