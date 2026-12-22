/*
 * Bandeira do Brasil que olha para o mouse, no meio do texto do hero. O
 * quadrado inclina em 3D, e o losango e o círculo andam um pouco mais que ele,
 * cada um na sua camada. No celular ela olha para onde o dedo tocou.
 */
import { useEffect, useRef } from "react"
import { motion, useInView, useReducedMotion, useSpring, useTransform } from "framer-motion"

/** Distância do ponteiro, em px, em que a inclinação chega ao máximo. */
const ALCANCE = 320
const GRAUS = 24
const MOLA = { stiffness: 170, damping: 18, mass: 0.6 }
const camada = "absolute inset-0 size-full overflow-visible"

export function Bandeira({ nome }: { nome: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const visivel = useInView(ref)
  const parado = useReducedMotion()
  const x = useSpring(0, MOLA)
  const y = useSpring(0, MOLA)

  useEffect(() => {
    if (!visivel || parado) return
    const olhar = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect()
      if (!r) return
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      const d = Math.hypot(dx, dy) || 1
      const forca = Math.min(d / ALCANCE, 1)
      x.set((dx / d) * forca)
      y.set((dy / d) * forca)
    }
    const centro = () => { x.set(0); y.set(0) }
    // no toque, levantar o dedo também conta como sair: aí ela continua olhando
    const sair = (e: PointerEvent) => { if (e.pointerType === "mouse") centro() }
    window.addEventListener("pointermove", olhar, { passive: true })
    window.addEventListener("pointerdown", olhar, { passive: true })
    document.documentElement.addEventListener("pointerleave", sair)
    return () => {
      window.removeEventListener("pointermove", olhar)
      window.removeEventListener("pointerdown", olhar)
      document.documentElement.removeEventListener("pointerleave", sair)
      centro()
    }
  }, [visivel, parado, x, y])

  const rotateY = useTransform(x, (v) => v * GRAUS)
  const rotateX = useTransform(y, (v) => -v * GRAUS)
  const losangoX = useTransform(x, (v) => `${v * 3}%`)
  const losangoY = useTransform(y, (v) => `${v * 3}%`)
  const circuloX = useTransform(x, (v) => `${v * 8}%`)
  const circuloY = useTransform(y, (v) => `${v * 8}%`)

  return (
    <span ref={ref} role="img" aria-label={nome} title={nome} className="relative mx-[0.08em] inline-block size-[0.74em] align-[-0.03em] [perspective:3.2em]">
      {/* inclinado, o svg respondia ao mouse longe daqui e tapava a foto: só o span de fora recebe o ponteiro */}
      <motion.span className="pointer-events-none absolute inset-0 block" style={{ rotateX, rotateY }}>
        <svg viewBox="0 0 100 100" className={camada} aria-hidden="true"><rect width="100" height="100" rx="9" fill="#05a54b" /></svg>
        <motion.svg viewBox="0 0 100 100" className={camada} style={{ x: losangoX, y: losangoY }} aria-hidden="true">
          <path d="M50 11 106 50 50 89-6 50Z" fill="#ffb937" stroke="#ffb937" strokeWidth="5" strokeLinejoin="round" />
        </motion.svg>
        <motion.svg viewBox="0 0 100 100" className={camada} style={{ x: circuloX, y: circuloY }} aria-hidden="true">
          <circle cx="50" cy="50" r="24" fill="#2f55ea" />
          <path d="M27.5 46.5Q51 41 73 54" fill="none" stroke="#fff" strokeWidth="5" />
        </motion.svg>
      </motion.span>
    </span>
  )
}
