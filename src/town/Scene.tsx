/*
 * Cenário do rodapé: Porto Velho em traço, desenhado à mão em SVG a partir
 * da pixel art v2 do Gemini. Cada peça é um componente com x/y próprios, então
 * mover uma palmeira ou trocar a altura de uma caixa d'água é mudar um número.
 *
 * Cores vêm de variáveis CSS (--t-ink, --t-fill, --t-soft, --t-blue, --t-lit),
 * definidas em .town-day / .town-night no index.css: o modo noite só troca as
 * variáveis, nada é redesenhado.
 *
 * Interações: pássaros voam no hover e voltam; pacotes azuis andam nos fios;
 * LEDs do noc piscam e o noc abre o victor.log; a torre pulsa o sinal.
 */
import { useState, type ReactNode } from "react"
import { sfx } from "@/lib/sfx"
import { logEvent } from "@/oldnet/log-bus"

export const W = 1920
export const H = 520
export const GROUND = 470

const ink = "var(--t-ink)"
const fill = "var(--t-fill)"
const soft = "var(--t-soft)"
const blue = "var(--t-blue)"

type Pt = { x: number; y: number }
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/* ───────── fios ───────── */
type Wire = { id: string; a: Pt; b: Pt; sag: number }
const quad = (w: Wire, t: number): Pt => {
  const c = { x: (w.a.x + w.b.x) / 2, y: (w.a.y + w.b.y) / 2 + w.sag * 2 }
  const u = 1 - t
  return { x: u * u * w.a.x + 2 * u * t * c.x + t * t * w.b.x, y: u * u * w.a.y + 2 * u * t * c.y + t * t * w.b.y }
}
const wirePath = (w: Wire) =>
  `M${w.a.x} ${w.a.y} Q${(w.a.x + w.b.x) / 2} ${(w.a.y + w.b.y) / 2 + w.sag * 2} ${w.b.x} ${w.b.y}`

export const POLES = [-40, 210, 840, 1275, 1730, 1990]
const ARM_HI = 242
const ARM_LO = 292

function buildWires(): Wire[] {
  const out: Wire[] = []
  for (let i = 0; i < POLES.length - 1; i++) {
    const a = POLES[i], b = POLES[i + 1]
    const span = b - a
    out.push({ id: `w${i}a`, a: { x: a - 30, y: ARM_HI }, b: { x: b - 30, y: ARM_HI }, sag: span * 0.045 })
    out.push({ id: `w${i}b`, a: { x: a + 30, y: ARM_HI }, b: { x: b + 30, y: ARM_HI }, sag: span * 0.05 })
    out.push({ id: `w${i}c`, a: { x: a, y: ARM_LO }, b: { x: b, y: ARM_LO }, sag: span * 0.06 })
  }
  return out
}
export const WIRES = buildWires()
const wire = (id: string) => WIRES.find((w) => w.id === id)!

function Pole({ x }: { x: number }) {
  return (
    <g stroke={ink} strokeWidth={2} fill="none" strokeLinecap="round">
      <line x1={x} y1={226} x2={x} y2={GROUND} strokeWidth={3} />
      <line x1={x - 38} y1={ARM_HI} x2={x + 38} y2={ARM_HI} />
      <line x1={x - 28} y1={ARM_LO} x2={x + 28} y2={ARM_LO} />
      <line x1={x - 18} y1={ARM_HI} x2={x} y2={ARM_HI + 18} />
      <line x1={x + 18} y1={ARM_HI} x2={x} y2={ARM_HI + 18} />
      {[-30, 30].map((d) => <rect key={d} x={x + d - 3} y={ARM_HI - 9} width={6} height={9} fill={fill} />)}
      {[0].map((d) => <rect key={d} x={x + d - 3} y={ARM_LO - 9} width={6} height={9} fill={fill} />)}
      {/* caixa de emenda de rede: onde o fio vira cabo */}
      <rect x={x + 6} y={320} width={14} height={20} rx={2} fill={fill} />
      <line x1={x + 9} y1={326} x2={x + 17} y2={326} stroke={blue} />
      {[360, 390, 420].map((y) => <line key={y} x1={x - 5} y1={y} x2={x + 5} y2={y} strokeWidth={1.5} />)}
    </g>
  )
}

/* ───────── caixas d'água ───────── */
function WaterTower({ cx, top, w }: { cx: number; top: number; w: number }) {
  const x0 = cx - w / 2, x1 = cx + w / 2
  const roofH = w * 0.22
  const yc = top + roofH
  const ch = w * 0.72
  const yb = yc + ch
  const bowl = w * 0.42
  const legTop = yb + 10 + w * 0.08
  const outerL = (y: number) => lerp(x0 + 8, x0 - 20, (y - legTop) / (GROUND - legTop))
  const outerR = (y: number) => lerp(x1 - 8, x1 + 20, (y - legTop) / (GROUND - legTop))
  const levels = [0, 0.25, 0.5, 0.75, 1].map((t) => lerp(legTop, GROUND, t))
  return (
    <g strokeLinejoin="round">
      {/* pernas e travamento (atrás do tanque) */}
      <g stroke={soft} strokeWidth={1.4}>
        {levels.slice(0, -1).map((y, i) => {
          const y2 = levels[i + 1]
          return (
            <g key={i}>
              <line x1={outerL(y)} y1={y} x2={outerR(y2)} y2={y2} />
              <line x1={outerR(y)} y1={y} x2={outerL(y2)} y2={y2} />
            </g>
          )
        })}
      </g>
      <g stroke={ink} strokeWidth={2.2} fill="none" strokeLinecap="round">
        <line x1={x0 + 8} y1={legTop} x2={x0 - 20} y2={GROUND} />
        <line x1={x1 - 8} y1={legTop} x2={x1 + 20} y2={GROUND} />
        <line x1={cx - w * 0.2} y1={yb + bowl * 0.6} x2={cx - w * 0.24} y2={GROUND} />
        <line x1={cx + w * 0.2} y1={yb + bowl * 0.6} x2={cx + w * 0.24} y2={GROUND} />
        {levels.slice(1, -1).map((y) => <line key={y} x1={outerL(y)} y1={y} x2={outerR(y)} y2={y} />)}
      </g>
      {/* cano central */}
      <rect x={cx - 4} y={yb + bowl * 0.8} width={8} height={GROUND - yb - bowl * 0.8} fill={fill} stroke={ink} strokeWidth={1.6} />
      {/* tanque */}
      <path d={`M${x0} ${yb + 10} Q${cx} ${yb + 10 + bowl * 2} ${x1} ${yb + 10} Z`} fill={fill} stroke={ink} strokeWidth={2.2} />
      <rect x={x0} y={yc} width={w} height={ch} fill={fill} stroke={ink} strokeWidth={2.2} />
      <g stroke={soft} strokeWidth={1.2}>
        {[1, 2].map((k) => <line key={`v${k}`} x1={x0 + (w * k) / 3} y1={yc} x2={x0 + (w * k) / 3} y2={yb} />)}
        {[1, 2, 3].map((k) => <line key={`h${k}`} x1={x0} y1={yc + (ch * k) / 4} x2={x1} y2={yc + (ch * k) / 4} />)}
      </g>
      {/* telhado cônico e escada */}
      <path d={`M${x0 - 5} ${yc} L${cx} ${top} L${x1 + 5} ${yc} Z`} fill={fill} stroke={ink} strokeWidth={2.2} />
      <line x1={cx} y1={top} x2={cx} y2={top - 8} stroke={ink} strokeWidth={2} />
      <g stroke={ink} strokeWidth={1.4}>
        <line x1={x0 + 6} y1={yc + 4} x2={x0 + 6} y2={yb} />
        <line x1={x0 + 14} y1={yc + 4} x2={x0 + 14} y2={yb} />
        {Array.from({ length: Math.floor(ch / 10) }, (_, i) => (
          <line key={i} x1={x0 + 6} y1={yc + 8 + i * 10} x2={x0 + 14} y2={yc + 8 + i * 10} />
        ))}
      </g>
      {/* varanda com guarda-corpo */}
      <rect x={x0 - 8} y={yb} width={w + 16} height={10} fill={fill} stroke={ink} strokeWidth={2} />
      <line x1={x0 - 8} y1={yb - 12} x2={x1 + 8} y2={yb - 12} stroke={ink} strokeWidth={1.6} />
      {Array.from({ length: Math.floor((w + 16) / 12) + 1 }, (_, i) => (
        <line key={i} x1={x0 - 8 + i * 12} y1={yb - 12} x2={x0 - 8 + i * 12} y2={yb} stroke={ink} strokeWidth={1.2} />
      ))}
    </g>
  )
}

/* ───────── palmeira ───────── */
function Palm({ x, h, lean = 0, s = 1 }: { x: number; h: number; lean?: number; s?: number }) {
  const top = { x: x + lean, y: GROUND - h }
  const fronds = [
    { dx: -80, dy: 10 }, { dx: -62, dy: -34 }, { dx: -20, dy: -52 }, { dx: 24, dy: -50 },
    { dx: 64, dy: -30 }, { dx: 82, dy: 14 }, { dx: -40, dy: 44 }, { dx: 44, dy: 44 },
  ].map((f) => ({ dx: f.dx * s, dy: f.dy * s }))
  return (
    <g stroke={ink} fill="none" strokeLinecap="round">
      <path d={`M${x} ${GROUND} Q${x + lean * 0.2 + 10} ${GROUND - h * 0.5} ${top.x} ${top.y}`} strokeWidth={3} />
      {Array.from({ length: Math.floor(h / 22) }, (_, i) => {
        const t = (i + 1) / (Math.floor(h / 22) + 1)
        const yy = lerp(GROUND, top.y, t)
        const xx = lerp(x, top.x, t) + Math.sin(t * Math.PI) * 6
        return <line key={i} x1={xx - 4} y1={yy} x2={xx + 4} y2={yy - 2} stroke={soft} strokeWidth={1.4} />
      })}
      {fronds.map((f, i) => {
        const end = { x: top.x + f.dx, y: top.y + f.dy }
        const ctrl = { x: top.x + f.dx * 0.55, y: top.y + Math.min(f.dy, 0) * 1.1 - 24 * s }
        const leaflets = Array.from({ length: 7 }, (_, k) => {
          const t = 0.25 + k * 0.1
          const u = 1 - t
          const p = { x: u * u * top.x + 2 * u * t * ctrl.x + t * t * end.x, y: u * u * top.y + 2 * u * t * ctrl.y + t * t * end.y }
          const len = (1 - t) * 18 * s + 4
          return <line key={k} x1={p.x} y1={p.y} x2={p.x + (f.dx > 0 ? -3 : 3)} y2={p.y + len} strokeWidth={1.2} />
        })
        return (
          <g key={i}>
            <path d={`M${top.x} ${top.y} Q${ctrl.x} ${ctrl.y} ${end.x} ${end.y}`} strokeWidth={2} />
            {leaflets}
          </g>
        )
      })}
      <circle cx={top.x - 4} cy={top.y + 6} r={3.5} fill={fill} strokeWidth={1.4} />
      <circle cx={top.x + 4} cy={top.y + 7} r={3.5} fill={fill} strokeWidth={1.4} />
    </g>
  )
}

/* ───────── casas, muros, árvores de fundo ───────── */
function House({ x, w, h, roof = 34 }: { x: number; w: number; h: number; roof?: number }) {
  const y = GROUND - h
  return (
    <g stroke={ink} strokeWidth={2} fill={fill} strokeLinejoin="round">
      <rect x={x} y={y} width={w} height={h} />
      <path d={`M${x - 10} ${y} L${x + w / 2} ${y - roof} L${x + w + 10} ${y} Z`} />
      {Array.from({ length: 5 }, (_, i) => (
        <line key={i} x1={x - 6 + i * 4} y1={y - 2 - i * 6} x2={x + w + 6 - i * 4} y2={y - 2 - i * 6} stroke={soft} strokeWidth={1} />
      ))}
      <rect x={x + w * 0.12} y={y + h * 0.28} width={w * 0.22} height={h * 0.3} className="t-window" />
      <line x1={x + w * 0.23} y1={y + h * 0.28} x2={x + w * 0.23} y2={y + h * 0.58} strokeWidth={1.2} />
      <rect x={x + w * 0.62} y={y + h * 0.28} width={w * 0.24} height={h * 0.3} className="t-window" />
      <rect x={x + w * 0.42} y={y + h * 0.42} width={w * 0.14} height={h * 0.58} />
    </g>
  )
}

function TwoStory({ x, w }: { x: number; w: number }) {
  const h = 108, y = GROUND - h
  return (
    <g stroke={ink} strokeWidth={2} fill={fill}>
      <rect x={x} y={y} width={w} height={h} />
      <rect x={x - 6} y={y - 8} width={w + 12} height={8} />
      <rect x={x + 14} y={y + 16} width={w - 28} height={22} className="t-window" />
      {Array.from({ length: Math.floor((w - 28) / 10) }, (_, i) => (
        <line key={i} x1={x + 18 + i * 10} y1={y + 46} x2={x + 18 + i * 10} y2={y + 56} strokeWidth={1.2} />
      ))}
      <line x1={x + 10} y1={y + 46} x2={x + w - 10} y2={y + 46} strokeWidth={1.4} />
      <line x1={x + 10} y1={y + 56} x2={x + w - 10} y2={y + 56} strokeWidth={1.4} />
      <rect x={x + 16} y={y + 70} width={26} height={24} className="t-window" />
      <rect x={x + w - 42} y={y + 70} width={26} height={24} className="t-window" />
      <line x1={x + w - 20} y1={y - 8} x2={x + w - 20} y2={y - 26} />
      <line x1={x + w - 28} y1={y - 22} x2={x + w - 12} y2={y - 22} />
    </g>
  )
}

function Wall({ x, w, h = 46, gate = false }: { x: number; w: number; h?: number; gate?: boolean }) {
  const y = GROUND - h
  return (
    <g stroke={ink} strokeWidth={1.8} fill={fill}>
      <rect x={x} y={y} width={w} height={h} />
      <line x1={x} y1={y + 6} x2={x + w} y2={y + 6} stroke={soft} />
      {gate && (
        <g>
          <rect x={x + w * 0.35} y={y - 6} width={w * 0.3} height={h + 6} />
          {Array.from({ length: Math.floor((w * 0.3) / 7) }, (_, i) => (
            <line key={i} x1={x + w * 0.35 + 4 + i * 7} y1={y - 2} x2={x + w * 0.35 + 4 + i * 7} y2={GROUND} strokeWidth={1.1} />
          ))}
        </g>
      )}
    </g>
  )
}

function Bush({ x, y = GROUND, r = 28 }: { x: number; y?: number; r?: number }) {
  return (
    <path
      d={`M${x - r * 1.6} ${y} Q${x - r * 1.7} ${y - r} ${x - r * 0.7} ${y - r * 1.1} Q${x - r * 0.4} ${y - r * 2} ${x + r * 0.4} ${y - r * 1.6}
         Q${x + r * 1.4} ${y - r * 1.8} ${x + r * 1.4} ${y - r * 0.9} Q${x + r * 1.9} ${y - r * 0.4} ${x + r * 1.6} ${y}`}
      fill={fill} stroke={soft} strokeWidth={1.6}
    />
  )
}

/* ───────── noc ───────── */
function Noc({ x, onOpen, label }: { x: number; onOpen: () => void; label: string }) {
  const w = 180, h = 150, y = GROUND - h
  const rack = (rx: number, ry: number, seed: number) => (
    <g>
      <rect x={rx} y={ry} width={48} height={40} fill={fill} stroke={ink} strokeWidth={1.8} />
      {Array.from({ length: 5 }, (_, i) => (
        <g key={i}>
          <rect x={rx + 4} y={ry + 4 + i * 7} width={40} height={5} fill={blue} opacity={0.85} />
          <circle cx={rx + 38} cy={ry + 6.5 + i * 7} r={1.4} className="t-led" style={{ animationDelay: `${((seed + i) * 0.37) % 1.6}s` }} />
        </g>
      ))}
    </g>
  )
  return (
    <g className="t-hit" role="button" tabIndex={0} aria-label={label} onClick={onOpen}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") onOpen() }}>
      <title>{label}</title>
      <g stroke={ink} strokeWidth={2.2} fill={fill}>
        <rect x={x} y={y} width={w} height={h} />
        <rect x={x - 8} y={y - 10} width={w + 16} height={10} />
        <rect x={x + w / 2 - 34} y={y - 44} width={68} height={30} rx={3} />
        <line x1={x + w / 2 - 20} y1={y - 14} x2={x + w / 2 - 20} y2={y - 10} />
        <line x1={x + w / 2 + 20} y1={y - 14} x2={x + w / 2 + 20} y2={y - 10} />
      </g>
      <text x={x + w / 2} y={y - 22} textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight={600} fontSize={19} fill={ink}>noc</text>
      <g stroke={ink} strokeWidth={1.8} fill={fill}>
        <rect x={x + 16} y={y + 22} width={44} height={40} className="t-window" />
        <line x1={x + 38} y1={y + 22} x2={x + 38} y2={y + 62} />
        <line x1={x + 16} y1={y + 42} x2={x + 60} y2={y + 42} />
      </g>
      {rack(x + 76, y + 22, 1)}
      {rack(x + 76, y + 84, 4)}
      <g stroke={ink} strokeWidth={1.8} fill={fill}>
        <rect x={x + 18} y={y + 84} width={40} height={66} />
        <line x1={x + 38} y1={y + 84} x2={x + 38} y2={y + 150} />
        <rect x={x + 134} y={y + 22} width={30} height={40} className="t-window" />
        <rect x={x + 134} y={y + 84} width={30} height={40} className="t-window" />
      </g>
      <rect x={x} y={y} width={w} height={h} fill="transparent" />
    </g>
  )
}

/* ───────── torre de celular ───────── */
function CellTower({ x, label }: { x: number; label: string }) {
  const top = 70, base = GROUND - 30
  const lx = (y: number) => lerp(x - 9, x - 30, (y - top) / (base - top))
  const rx = (y: number) => lerp(x + 9, x + 30, (y - top) / (base - top))
  const lv = Array.from({ length: 10 }, (_, i) => lerp(top + 40, base, i / 9))
  return (
    <g className="t-hit t-tower">
      <title>{label}</title>
      <g stroke={soft} strokeWidth={1.2}>
        {lv.slice(0, -1).map((y, i) => (
          <g key={i}>
            <line x1={lx(y)} y1={y} x2={rx(lv[i + 1])} y2={lv[i + 1]} />
            <line x1={rx(y)} y1={y} x2={lx(lv[i + 1])} y2={lv[i + 1]} />
          </g>
        ))}
      </g>
      <g stroke={ink} strokeWidth={2.2} fill="none" strokeLinecap="round">
        <line x1={lx(top + 40)} y1={top + 40} x2={lx(base)} y2={base} />
        <line x1={rx(top + 40)} y1={top + 40} x2={rx(base)} y2={base} />
        {lv.map((y) => <line key={y} x1={lx(y)} y1={y} x2={rx(y)} y2={y} strokeWidth={1.4} />)}
        <line x1={x} y1={top + 40} x2={x} y2={top - 22} />
        <rect x={x - 36} y={base} width={72} height={30} fill={fill} strokeWidth={2} />
      </g>
      <g stroke={ink} strokeWidth={1.8} fill={fill}>
        {[-1, 1].map((d) => (
          <g key={d}>
            <rect x={x + d * 18 - 4} y={top + 4} width={8} height={30} />
            <rect x={x + d * 30 - 4} y={top + 10} width={8} height={26} />
            <line x1={x} y1={top + 18} x2={x + d * 30} y2={top + 18} strokeWidth={1.4} />
          </g>
        ))}
        <circle cx={x + 22} cy={top + 70} r={8} />
      </g>
      <circle cx={x} cy={top - 24} r={3} fill={blue} className="t-beacon" />
      <g stroke={blue} strokeWidth={2} fill="none" strokeLinecap="round" className="t-signal">
        {[16, 28, 40].map((r, i) => (
          <g key={r} style={{ animationDelay: `${i * 0.25}s` }}>
            <path d={`M${x + r * 0.7} ${top - 24 - r * 0.7} A${r} ${r} 0 0 1 ${x + r * 0.7} ${top - 24 + r * 0.7}`} />
            <path d={`M${x - r * 0.7} ${top - 24 - r * 0.7} A${r} ${r} 0 0 0 ${x - r * 0.7} ${top - 24 + r * 0.7}`} />
          </g>
        ))}
      </g>
    </g>
  )
}

/* ───────── pássaros ───────── */
function Bird({ at, flip = false }: { at: Pt; flip?: boolean }) {
  return (
    <g transform={`translate(${at.x} ${at.y}) scale(${flip ? -1 : 1} 1)`}>
      <g className="t-bird-body">
        <ellipse cx={0} cy={-6} rx={7.5} ry={5} fill={ink} />
        <circle cx={6} cy={-11} r={3.6} fill={ink} />
        <path d="M9.5 -11.5 L13.5 -10.5 L9.5 -9.5 Z" fill={ink} />
        <path d="M-6 -6 L-13 -3 L-6 -2.5 Z" fill={ink} />
        <path className="t-wing" d="M-3 -8 Q2 -18 6 -8 Z" fill={fill} stroke={ink} strokeWidth={1} />
        <line x1={-1} y1={-1.5} x2={-1} y2={0} stroke={ink} strokeWidth={1.2} />
        <line x1={2} y1={-1.5} x2={2} y2={0} stroke={ink} strokeWidth={1.2} />
      </g>
    </g>
  )
}

function Flock({ id, ts, label }: { id: string; ts: number[]; label: string }) {
  const [gone, setGone] = useState(false)
  const scare = () => {
    if (gone) return
    setGone(true)
    sfx.whoosh()
    logEvent("town", "birds flew off the wire", "INFO")
    window.setTimeout(() => setGone(false), 5200)
  }
  const w = wire(id)
  const pts = ts.map((t) => quad(w, t))
  const minX = Math.min(...pts.map((p) => p.x)) - 26
  const maxX = Math.max(...pts.map((p) => p.x)) + 26
  const midY = pts[0].y
  return (
    <g className={gone ? "t-flock t-flown" : "t-flock"} onPointerEnter={scare} onClick={scare}>
      <title>{label}</title>
      <rect x={minX} y={midY - 40} width={maxX - minX} height={60} fill="transparent" />
      {pts.map((p, i) => (
        <g key={i} className="t-flyer" style={{ animationDelay: `${i * 70}ms` }}>
          <Bird at={p} flip={i % 2 === 1} />
        </g>
      ))}
    </g>
  )
}

/* ───────── céu de noite ───────── */
const STARS = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 397) % W,
  y: 12 + ((i * 131) % 180),
  r: i % 7 === 0 ? 1.8 : 1.1,
  d: (i % 5) * 0.6,
}))

function NightSky() {
  return (
    <g className="t-night-only">
      {STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="var(--t-ink)" className="t-star" style={{ animationDelay: `${s.d}s` }} />)}
      <circle cx={1500} cy={60} r={16} fill="var(--t-lit)" />
      <circle cx={1508} cy={54} r={14} fill="var(--t-fill)" />
    </g>
  )
}

/* ───────── poste de luz ───────── */
function Lamp({ x }: { x: number }) {
  return (
    <g>
      <circle cx={x} cy={GROUND - 112} r={26} className="t-night-only t-glow" fill="var(--t-lit)" />
      <g stroke={ink} strokeWidth={2} fill={fill}>
        <line x1={x} y1={GROUND} x2={x} y2={GROUND - 104} />
        <path d={`M${x - 10} ${GROUND - 104} L${x + 10} ${GROUND - 104} L${x + 6} ${GROUND - 120} L${x - 6} ${GROUND - 120} Z`} className="t-window" />
      </g>
    </g>
  )
}

/* ───────── pacotes de dados nos fios ───────── */
const PACKET_WIRES = ["w1c", "w2a", "w3c", "w4b", "w0c"]

/* ───────── cena ───────── */
export function TownScene({ onOpenNoc, labels }: { onOpenNoc: () => void; labels: { towers: string; noc: string; tower: string; birds: string } }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className="block h-full w-full" role="img" aria-label="Porto Velho skyline">
      <NightSky />

      {/* fundo: morros e árvores */}
      <path d={`M0 ${GROUND - 70} C300 ${GROUND - 100} 520 ${GROUND - 86} 760 ${GROUND - 108} S1300 ${GROUND - 92} 1500 ${GROUND - 116} S1800 ${GROUND - 96} ${W} ${GROUND - 104}`} fill="none" stroke={soft} strokeWidth={1.5} />
      {[[300, 22], [880, 34], [1000, 40], [1180, 30], [1260, 26], [1580, 30], [1660, 24]].map(([x, r]) => <Bush key={x} x={x} r={r} y={GROUND - 30} />)}

      {/* caixas d'água */}
      <g className="t-hit">
        <title>{labels.towers}</title>
        <WaterTower cx={430} top={22} w={150} />
        <WaterTower cx={610} top={86} w={114} />
        <WaterTower cx={738} top={142} w={98} />
      </g>

      {/* palmeiras do fundo */}
      <Palm x={930} h={200} lean={-8} s={0.8} />
      <Palm x={1325} h={170} lean={6} s={0.7} />
      <Palm x={1690} h={180} lean={-6} s={0.75} />

      {/* rua */}
      <Wall x={800} w={110} gate />
      <House x={880} w={150} h={70} roof={30} />
      <TwoStory x={1050} w={110} />
      <House x={1150} w={130} h={64} roof={26} />
      <Wall x={1280} w={70} />
      <Noc x={1360} onOpen={onOpenNoc} label={labels.noc} />
      <Wall x={1546} w={60} />
      <CellTower x={1612} label={labels.tower} />
      <House x={1770} w={110} h={56} roof={22} />

      {/* postes e fios */}
      {POLES.map((x) => <Pole key={x} x={x} />)}
      <g fill="none" stroke={ink} strokeWidth={1.6}>
        {WIRES.map((w) => <path key={w.id} id={w.id} d={wirePath(w)} />)}
      </g>
      {/* conectores RJ45 nos fios */}
      {[0.5, 0.48].map((t, i) => {
        const p = quad(wire(i ? "w3c" : "w1c"), t)
        return <rect key={i} x={p.x - 6} y={p.y - 4} width={12} height={8} rx={1.5} fill={fill} stroke={blue} strokeWidth={1.6} />
      })}
      <g className="t-packets">
        {PACKET_WIRES.map((id, i) => (
          <rect key={id} x={-4} y={-4} width={8} height={8} rx={1.5} fill={blue}>
            <animateMotion dur={`${5 + i * 1.3}s`} begin={`${i * 0.9}s`} repeatCount="indefinite" rotate="0">
              <mpath href={`#${id}`} />
            </animateMotion>
          </rect>
        ))}
      </g>

      {/* frente */}
      <Lamp x={1100} />
      <Lamp x={1720} />
      <Palm x={60} h={260} lean={-14} />
      <Palm x={140} h={200} lean={10} s={0.85} />
      <Palm x={1850} h={250} lean={-10} />
      <Bush x={260} r={20} />
      <Bush x={1900} r={18} />

      {/* hidrante e caixa */}
      <g stroke={ink} strokeWidth={1.8} fill={fill}>
        <rect x={1133} y={GROUND - 24} width={14} height={24} rx={4} />
        <rect x={1128} y={GROUND - 18} width={24} height={5} />
        <rect x={1700} y={GROUND - 34} width={22} height={34} />
      </g>

      {/* pássaros */}
      <Flock id="w0b" ts={[0.62, 0.68]} label={labels.birds} />
      <Flock id="w1a" ts={[0.42, 0.47, 0.53]} label={labels.birds} />
      <Flock id="w3b" ts={[0.36, 0.41]} label={labels.birds} />

      {/* calçada */}
      <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="var(--t-walk)" />
      <line x1={0} y1={GROUND} x2={W} y2={GROUND} stroke={ink} strokeWidth={2.2} />
      <line x1={0} y1={GROUND + 26} x2={W} y2={GROUND + 26} stroke={ink} strokeWidth={1.6} />
      {Array.from({ length: 24 }, (_, i) => (
        <line key={i} x1={40 + i * 80} y1={GROUND} x2={30 + i * 80} y2={GROUND + 26} stroke={soft} strokeWidth={1.2} />
      ))}
    </svg>
  )
}

/* ───────── nuvens (HTML por cima do SVG, para poderem flutuar) ───────── */
export function Cloud({ className, style, w = 60 }: { className?: string; style?: React.CSSProperties; w?: number }): ReactNode {
  return (
    <svg viewBox="0 0 64 30" width={w} height={(w * 30) / 64} className={className} style={style} aria-hidden="true">
      <path
        d="M10 26 H54 Q61 26 61 20 Q61 14 54 14 Q53 7 45 7 Q41 1 33 3 Q26 -1 21 6 Q14 5 12 12 Q4 12 4 19 Q4 26 10 26 Z"
        fill="var(--t-fill)" stroke="var(--t-cloud)" strokeWidth={1.6} strokeLinejoin="round"
      />
      <path d="M21 6 Q24 9 23 13 M45 7 Q44 11 41 13" fill="none" stroke="var(--t-cloud)" strokeWidth={1.2} strokeLinecap="round" />
    </svg>
  )
}
