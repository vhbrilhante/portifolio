import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { AnimatePresence, MotionConfig, motion } from "framer-motion"
import { XIcon } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"

/*
 * Fold toolbar (21st.dev), adaptado: framer-motion no lugar de motion/react,
 * Phosphor no lugar de Tabler, um useMeasure próprio no lugar de
 * react-use-measure e as cores do site no lugar dos tokens do shadcn.
 *
 * Em repouso é um botão com a ferramenta atual e um entalhe no canto dizendo
 * que tem mais dentro. Ao apertar, abre uma bandeja de ferramentas para um
 * lado; escolher uma dobra a bandeja de volta no botão, com o ícone escolhido
 * viajando entre o botão e o seu lugar. Esc ou clique fora fecha; setas
 * andam entre as ferramentas.
 */

export type FoldTool = { value: string; label: string; icon: ReactNode; disabled?: boolean }

export type FoldToolbarProps = {
  tools: readonly FoldTool[]
  /** Ferramenta escolhida (controlada). Use com `onChange`. */
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  /** Dispara em toda escolha, inclusive da que já estava escolhida. */
  onPick?: (value: string) => void
  /** Fechado, o botão mantém o preenchimento da ferramenta escolhida. */
  active?: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Lado para onde a bandeja abre. */
  direction?: "right" | "left" | "down" | "up"
  /** Tamanho do botão em px; toda ferramenta é um quadrado desse tamanho. */
  size?: number
  radius?: number
  /** Segundos que a bandeja leva para abrir. */
  duration?: number
  closeOnSelect?: boolean
  /** Fundo da ferramenta escolhida, com o ícone em branco. */
  accent?: string
  /** Nome da barra para leitores de tela. */
  label: string
  className?: string
}

/** Mede o tamanho de um elemento (substitui react-use-measure). */
function useMeasure() {
  const [box, setBox] = useState({ width: 0, height: 0 })
  const ro = useRef<ResizeObserver | null>(null)
  const ref = useCallback((el: HTMLElement | null) => {
    ro.current?.disconnect()
    if (!el) return
    ro.current = new ResizeObserver(() => {
      const r = el.getBoundingClientRect()
      setBox({ width: r.width, height: r.height })
    })
    ro.current.observe(el)
  }, [])
  return [ref, box] as const
}

const PAD = 2

export function FoldToolbar({
  tools,
  value,
  defaultValue,
  onChange,
  onPick,
  active,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  direction = "right",
  size = 40,
  radius = 12,
  duration = 0.35,
  closeOnSelect = true,
  accent,
  label,
  className,
}: FoldToolbarProps) {
  const [innerValue, setInnerValue] = useState(defaultValue ?? tools[0]?.value)
  const selected = value ?? innerValue
  const currentIndex = Math.max(0, tools.findIndex((t) => t.value === selected))
  const current = tools[currentIndex]
  const [innerOpen, setInnerOpen] = useState(defaultOpen)
  const open = openProp ?? innerOpen
  // Se a ferramenta escolhida está "em casa" no botão: sai quando a bandeja
  // abre ou fecha e só volta quando a viagem termina.
  const [landed, setLanded] = useState(!open)
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    setLanded(false)
  }
  const [hover, setHover] = useState<{ i: number | null; glide: boolean }>({ i: null, glide: false })
  const hovered = hover.i
  const setHovered = (i: number | null) => setHover((h) => ({ i, glide: h.i !== null && i !== null }))

  const vertical = direction === "up" || direction === "down"
  const reverse = direction === "left" || direction === "up"
  const sign = reverse ? -1 : 1
  const axis = vertical ? "y" : "x"
  const cross = vertical ? "x" : "y"
  const step = size + PAD

  const [rowRef, row] = useMeasure()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const toolRefs = useRef<(HTMLButtonElement | null)[]>([])
  const id = useId()

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInnerOpen(next)
    if (next !== open) onOpenChange?.(next)
    if (!next) setHovered(null)
  }

  const pick = (t: FoldTool) => {
    if (t.disabled) return
    if (value === undefined) setInnerValue(t.value)
    if (t.value !== selected) onChange?.(t.value)
    onPick?.(t.value)
    if (closeOnSelect) {
      setOpen(false)
      trigger.current?.focus()
    }
  }

  // Clique em qualquer outro lugar fecha a bandeja.
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", away)
    return () => document.removeEventListener("pointerdown", away)
  })

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open) {
      e.preventDefault()
      setOpen(false)
      trigger.current?.focus()
      return
    }
    const back = vertical ? "ArrowUp" : "ArrowLeft"
    const fwd = vertical ? "ArrowDown" : "ArrowRight"
    if (e.key !== back && e.key !== fwd) return
    const order = [trigger.current, ...toolRefs.current.slice(0, tools.length).filter((b, i) => b && !tools[i].disabled)]
    if (reverse) order.reverse()
    if (!open || order.length < 2) return
    const at = order.indexOf(document.activeElement as HTMLButtonElement)
    e.preventDefault()
    order[(at + (e.key === fwd ? 1 : -1) + order.length) % order.length]?.focus()
  }

  const closedExtent = size + PAD * 2
  const openExtent = (vertical ? row.height : row.width) || closedExtent
  const spring = { type: "spring", visualDuration: duration, bounce: 0 } as const
  const quick = { type: "spring", visualDuration: 0.2, bounce: 0 } as const
  const EASE: [number, number, number, number] = [0.23, 1, 0.32, 1]
  // Do lugar da ferramenta i de volta ao botão: as ferramentas antes dela, o botão e o divisor.
  const home = (i: number) => -sign * ((i + 1) * step + 1 + PAD)
  const reveal = (i: number) => Math.min(0.04 + i * 0.03, 0.2)
  const lineup = vertical ? (reverse ? "flex-col-reverse" : "flex-col") : reverse ? "flex-row-reverse" : "flex-row"
  const anchor = { [vertical ? (reverse ? "bottom" : "top") : reverse ? "right" : "left"]: 0, width: size, height: size, borderRadius: radius }
  const slot = (i: number) => sign * i * step

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        ref={root}
        onKeyDown={onKeyDown}
        className={cn(
          "relative isolate flex shrink-0 overflow-hidden transition-colors",
          vertical ? "flex-col" : "flex-row",
          reverse ? "justify-end" : "justify-start",
          open ? "bg-black/[0.045]" : "bg-transparent",
          className,
        )}
        style={{ borderRadius: radius + PAD, [vertical ? "width" : "height"]: closedExtent, transitionDuration: open ? "150ms" : `${duration * 900}ms` }}
        initial={false}
        animate={{ [vertical ? "height" : "width"]: open ? openExtent : closedExtent }}
        transition={spring}
      >
        <div ref={rowRef} className={cn("flex shrink-0 items-center", lineup)} style={{ padding: PAD, gap: PAD }}>
          <button
            ref={trigger}
            type="button"
            aria-label={open ? `close ${label}` : `${label}: ${current?.label}`}
            title={open ? undefined : `${label}: ${current?.label}`}
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen(!open)}
            className={cn(
              "relative z-10 grid shrink-0 cursor-pointer place-items-center overflow-hidden outline-none transition-[background-color] duration-150",
              "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-400 [&_svg]:size-5",
              active && accent && !open ? "text-white" : active === false && !open ? "text-[#8c8c8c] hover:text-ink-2" : "text-ink-2",
              open ? "hover:bg-black/[0.05]" : "hover:bg-black/[0.045]",
            )}
            style={{ width: size, height: size, borderRadius: radius }}
          >
            <span className="col-start-1 row-start-1 grid place-items-center" style={{ opacity: landed ? 1 : 0 }}>
              {current?.icon}
            </span>
            <AnimatePresence initial={false}>
              {open && (
                <motion.span
                  key="close"
                  className="col-start-1 row-start-1 grid place-items-center"
                  initial={{ opacity: 0, rotate: -45, scale: 0.8 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 45, scale: 0.8, transition: { duration: 0.1, ease: EASE } }}
                  transition={{ ...quick, opacity: { duration: 0.15, ease: EASE, delay: 0.08 } }}
                >
                  <XIcon />
                </motion.span>
              )}
            </AnimatePresence>
            {/* entalhe: diz que o botão guarda mais ferramentas */}
            <motion.svg
              aria-hidden
              viewBox="0 0 5 5"
              className="pointer-events-none absolute right-[5px] bottom-[5px] !size-[5px] fill-current"
              initial={false}
              animate={{ opacity: open ? 0 : 0.6, scale: open ? 0.4 : 1 }}
              transition={quick}
            >
              <path d="M5 0V4a1 1 0 0 1-1 1H0Z" />
            </motion.svg>
          </button>

          <motion.span
            aria-hidden
            className={cn("shrink-0 rounded-full bg-[#e2e2e2]", vertical ? "h-px" : "w-px")}
            style={vertical ? { width: size * 0.5 } : { height: size * 0.5 }}
            initial={false}
            animate={{ opacity: open ? 1 : 0 }}
            transition={{ duration: open ? 0.2 : 0.1, ease: EASE }}
          />

          <div
            id={id}
            role="toolbar"
            aria-label={label}
            aria-orientation={vertical ? "vertical" : "horizontal"}
            inert={!open}
            onPointerLeave={() => setHovered(null)}
            className={cn("relative isolate flex shrink-0", lineup)}
            style={{ gap: PAD }}
          >
            <motion.span
              aria-hidden
              className="absolute -z-10 bg-black/[0.05]"
              style={anchor}
              initial={false}
              animate={{ [axis]: slot(hovered ?? currentIndex), [cross]: 0, opacity: hovered !== null && hovered !== currentIndex ? 1 : 0 }}
              transition={{ [axis]: hover.glide ? quick : { duration: 0 }, opacity: { duration: 0.15, ease: EASE } }}
            />
            <motion.span
              aria-hidden
              className={cn("absolute -z-10", !accent && "bg-black/[0.09]")}
              style={{ ...anchor, background: accent || undefined }}
              initial={false}
              animate={{
                [axis]: open ? slot(currentIndex) : [slot(currentIndex), slot(currentIndex) + home(currentIndex)],
                [cross]: 0,
                opacity: open || active ? 1 : 0,
              }}
              transition={{
                [axis]: spring,
                opacity: active
                  ? { duration: open ? 0 : 0.15, ease: EASE }
                  : { duration: duration * 0.6, ease: open ? EASE : [0.4, 0, 1, 1] },
              }}
            />
            {tools.map((t, i) => {
              const on = i === currentIndex
              return (
                <motion.button
                  key={t.value}
                  ref={(el) => {
                    toolRefs.current[i] = el
                  }}
                  type="button"
                  aria-label={t.label}
                  aria-pressed={on}
                  title={t.label}
                  disabled={t.disabled}
                  tabIndex={open ? 0 : -1}
                  onClick={() => pick(t)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && !t.disabled && setHovered(i)}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && setHovered(i)}
                  onBlur={() => setHovered(null)}
                  className={cn(
                    "grid shrink-0 cursor-pointer place-items-center outline-none transition-colors duration-150",
                    "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-neutral-400 disabled:cursor-default disabled:opacity-40 [&_svg]:size-5",
                    on && accent && (open || active) ? "text-white" : on || hovered === i ? "text-ink-2" : "text-[#8c8c8c]",
                  )}
                  style={{ width: size, height: size, borderRadius: radius }}
                  initial={false}
                  onAnimationComplete={() => on && !open && setLanded(true)}
                  animate={
                    on
                      ? { opacity: open || !landed ? 1 : 0, [axis]: open ? 0 : home(i), [cross]: 0, scale: 1 }
                      : { opacity: open ? 1 : 0, [axis]: 0, [cross]: 0, scale: open ? 1 : 0.9 }
                  }
                  transition={
                    on
                      ? { [axis]: spring, opacity: { duration: 0 } }
                      : {
                          [axis]: { duration: 0 },
                          opacity: open ? { duration: 0.22, ease: EASE, delay: reveal(i) } : { duration: 0.1, ease: EASE },
                          scale: open ? { ...spring, delay: reveal(i) } : { duration: 0.1 },
                        }
                  }
                >
                  {t.icon}
                </motion.button>
              )
            })}
          </div>
        </div>
      </motion.div>
    </MotionConfig>
  )
}
