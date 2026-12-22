/*
 * O envelope da ficha de assinaturas. As mesmas peças (fundo, aba e bolso)
 * desenham o envelope pequeno do hero e o grande que abre na tela, por isso
 * um consegue virar o outro na animação de abrir e de guardar.
 *
 * Tudo é desenhado em 380 x 236; o hero só reduz a escala.
 */
import { useEffect, useId, useRef, type ReactNode } from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "framer-motion"
import { cn } from "@/lib/utils"
import { COPY, useLang } from "./i18n"
import { VhLogo } from "./logo"

export const ENV_W = 380
export const ENV_H = 236
/** Altura da aba, da dobra até a ponta. */
const ABA = 140

/** Parte de dentro do envelope, atrás da ficha. */
function EnvelopeBack() {
  return (
    <>
      <div className="absolute inset-x-2 bottom-1 top-6 rounded-[10px] shadow-[0_30px_46px_-18px_rgba(40,30,10,.5)]" />
      {/* o forro fica um pouco para dentro, para não aparecer nas bordas do papel */}
      <div className="absolute inset-x-[6px] top-[5px] h-[70px] bg-[linear-gradient(180deg,#081f7d,#0b34c9)]" />
    </>
  )
}

/** Bolso da frente, com o decote em V e o nome escrito à mão. */
function EnvelopeFront({ kicker }: { kicker: string }) {
  const id = useId()
  return (
    <div className="pointer-events-none absolute inset-0 z-30">
      <svg viewBox={`0 0 ${ENV_W} ${ENV_H}`} className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}papel`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--c-env-2)" /><stop offset="1" stopColor="var(--c-env-4)" /></linearGradient>
          <linearGradient id={`${id}base`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--c-env-1)" /><stop offset="1" stopColor="var(--c-env-3)" /></linearGradient>
        </defs>
        {/* as duas laterais, com o decote por onde a ficha entra */}
        <path d="M0 9Q0 1 7 3L180 54Q190 57 200 54L373 3Q380 1 380 9V226Q380 236 370 236H10Q0 236 0 226Z" fill={`url(#${id}papel)`} />
        <path d="M0 9Q0 1 7 3L180 54Q190 57 200 54L373 3Q380 1 380 9" fill="none" stroke="var(--c-env-edge)" strokeWidth="1.5" />
        {/* aba de baixo, dobrada por cima das laterais */}
        <path d="M3 233L174 101Q190 89 206 101L377 233Q374 236 370 236H10Q6 236 3 233Z" fill={`url(#${id}base)`} stroke="var(--c-env-line)" strokeWidth="1" />
      </svg>
      <div className="absolute inset-x-0 bottom-[18px] flex flex-col items-center text-center">
        <span className="font-label text-[13px] leading-[18px] text-[#8a7f68] dark:text-[#665c48]">{kicker}</span>
        <span className="font-hand text-[43px] leading-[46px] whitespace-nowrap text-[#3a342a]">victor brilhante</span>
      </div>
    </div>
  )
}

/** Aba triangular. `v` vai de 0 (aberta, para cima, mostrando o forro) a 1 (fechada). */
function EnvelopeFlap({ v }: { v: MotionValue<number> }) {
  const rotateX = useTransform(v, (x) => x * -180)
  // aberta fica atrás da ficha; ao passar da metade vem para a frente do bolso
  const zIndex = useTransform(v, (x) => (x > 0.5 ? 40 : 10))
  return (
    <motion.div
      className="pointer-events-none absolute inset-x-0 [transform-style:preserve-3d]"
      style={{ top: 5 - ABA, height: ABA, rotateX, zIndex, transformPerspective: 1100, transformOrigin: "50% 100%" }}
    >
      <svg viewBox={`0 0 ${ENV_W} ${ABA}`} className="absolute inset-0 size-full [backface-visibility:hidden]" aria-hidden="true">
        <path d="M2 140L174 9Q190 -3 206 9L378 140Z" fill="var(--c-env-3)" />
        <path d="M22 140L177 21Q190 11 203 21L358 140Z" fill="#0f43ff" />
      </svg>
      <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateX(180deg)]">
        <svg viewBox={`0 0 ${ENV_W} ${ABA}`} className="absolute inset-0 size-full overflow-visible drop-shadow-[0_5px_6px_rgba(70,55,20,.22)]" aria-hidden="true">
          <path d="M2 0L174 131Q190 143 206 131L378 0Z" fill="var(--c-env-2)" stroke="var(--c-env-line)" strokeWidth="1" />
        </svg>
        <span className="absolute bottom-[14px] left-1/2 grid size-[46px] -translate-x-1/2 place-items-center rounded-full bg-white shadow-[0_2px_5px_rgba(70,55,20,.3)]">
          <VhLogo className="w-[28px] text-brand" />
        </span>
      </div>
    </motion.div>
  )
}

/** Envelope montado, com a ficha (`children`) entre o forro e o bolso. */
export function Envelope({ kicker, flap, children }: { kicker: string; flap: MotionValue<number>; children: ReactNode }) {
  return (
    <>
      <EnvelopeBack />
      <EnvelopeFlap v={flap} />
      {/* a ficha é mais alta que o envelope: o corte no fundo impede que ela vaze por baixo */}
      <div className="absolute inset-0 z-20" style={{ clipPath: "inset(-700px -500px 5px -500px)" }}>{children}</div>
      <EnvelopeFront kicker={kicker} />
    </>
  )
}

const MINI = 140 / ENV_W
const MINI_TOPO = 176 - ENV_H * MINI
/** Quanto a ficha pequena desce para sumir dentro do envelope. */
const MINI_DENTRO = 106

/** Ficha pequena que aparece no envelope do hero. */
function MiniCard() {
  const c = COPY[useLang()].card
  return (
    <span className="flex h-full flex-col px-[8px] py-[7px] text-left font-term text-[#333]">
      <span className="flex justify-between text-[6px] leading-[7px]"><span>004.6</span><span>c.1</span></span>
      <span className="mt-[3px] border-b border-[#cfcfcf] pl-2 text-[6px] leading-[8px]">victor brilhante</span>
      <span className="mt-[2px] border-b border-[#cfcfcf] pl-2 text-[6px] leading-[8px]">{c.title}</span>
      <span className="mt-[4px] grid grid-cols-[24px_1fr] border-y border-[#9a9a9a]">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className="contents">
            <span className="h-[11px] border-r border-b border-[#d6d6d6] text-[5px] leading-[11px]">{i === 0 ? "sep 30" : ""}</span>
            <span className="h-[11px] border-b border-[#d6d6d6] pl-1 font-hand text-[9px] leading-[11px] whitespace-nowrap text-[#1f2a5c]">{i === 0 ? "victor brilhante" : ""}</span>
          </span>
        ))}
      </span>
    </span>
  )
}

/** Envelope do hero. Enquanto `away`, quem está na tela é o envelope grande. */
export function HeroEnvelope({ kicker, away, onOpen }: { kicker: string; away: boolean; onOpen: (el: HTMLElement) => void }) {
  const flap = useMotionValue(0)
  const y = useMotionValue(0)
  const parado = useReducedMotion()
  const saiu = useRef(false)

  // voltou para o lugar: chega fechado, a aba abre e a ficha espia de novo
  useEffect(() => {
    if (away) { saiu.current = true; return }
    if (!saiu.current) return
    saiu.current = false
    if (parado) { flap.set(0); y.set(0); return }
    flap.set(1); y.set(MINI_DENTRO)
    const a = animate(flap, 0, { duration: 0.32, delay: 0.25, ease: "easeInOut" })
    const b = animate(y, 0, { type: "spring", stiffness: 260, damping: 20, delay: 0.5 })
    return () => { a.stop(); b.stop(); flap.set(0); y.set(0) }
  }, [away, flap, y, parado])

  return (
    <motion.button
      type="button" aria-label={`${kicker} victor brilhante`} aria-haspopup="dialog"
      onClick={(e) => onOpen(e.currentTarget)}
      className={cn("relative mx-[0.12em] inline-block h-[176px] w-[140px] shrink-0 cursor-pointer rounded-[6px] align-middle tracking-normal lg:-mt-[100px] lg:-mb-[14px] lg:align-baseline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand max-lg:-mt-[52px] max-lg:-mb-[24px] max-lg:[zoom:0.34] sm:max-lg:[zoom:0.48]", away && "opacity-0")}
      initial="rest" whileHover="hover" animate="rest"
    >
      <span className="absolute left-0 block origin-top-left" style={{ top: MINI_TOPO, width: ENV_W, height: ENV_H, scale: String(MINI) }} data-envelope>
        <Envelope kicker={kicker} flap={flap}>
          <span className="absolute left-0 top-0 block origin-top-left" style={{ scale: String(1 / MINI) }}>
            <motion.span className="absolute left-[18px] block h-[128px] w-[104px]" style={{ y, top: 8 - MINI_TOPO }}>
              <motion.span
                variants={{ rest: { y: 0, rotate: -2 }, hover: { y: -16, rotate: 1.5 } }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="block size-full rounded-[2px] bg-sheet shadow-[0_0_0_1px_rgba(0,0,0,.08),0_4px_8px_-4px_rgba(0,0,0,.3)]"
              >
                <MiniCard />
              </motion.span>
            </motion.span>
          </span>
        </Envelope>
      </span>
    </motion.button>
  )
}
