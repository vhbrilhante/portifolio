/*
 * Nuvem em pixel art: a mesma do céu do topo e do rodapé. Três tamanhos no
 * mesmo traço, todos na grade do rodapé (cada pixel de arte ocupa 2x2 px).
 */
import type { CSSProperties } from "react"
import { cn } from "@/lib/utils"

export type CloudSize = "p" | "m" | "g"
type Desenho = { w: number; h: number; /** x, y e raio de cada bolha */ bolhas: [number, number, number][]; /** x inicial e final da base reta */ base: [number, number]; /** traços soltos dentro da nuvem: x, y, largura */ riscos: [number, number, number][] }

const PX = 2
const DESENHOS: Record<CloudSize, Desenho> = {
  p: { w: 25, h: 11, bolhas: [[6, 7, 3], [12, 5, 4], [18, 7, 3]], base: [4, 20], riscos: [[9, 7, 3]] },
  m: { w: 34, h: 14, bolhas: [[7, 9, 4], [13, 6, 5], [20, 7, 5], [26, 9, 4]], base: [5, 28], riscos: [[10, 9, 3], [18, 5, 2]] },
  g: { w: 46, h: 17, bolhas: [[7, 12, 4], [14, 9, 5], [23, 7, 6], [32, 9, 5], [39, 12, 4]], base: [5, 41], riscos: [[11, 12, 3], [21, 6, 3], [30, 10, 2]] },
}

const CAMINHOS = Object.fromEntries(Object.entries(DESENHOS).map(([nome, { w, h, bolhas, base, riscos }]) => {
  const chao = h - 2
  const dentro = (x: number, y: number) =>
    y <= chao && (bolhas.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r + 1) || (y >= chao - 3 && x >= base[0] && x <= base[1]))
  let cheio = "", borda = ""
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!dentro(x, y)) continue
    const naBorda = !dentro(x - 1, y) || !dentro(x + 1, y) || !dentro(x, y - 1) || !dentro(x, y + 1)
    if (naBorda) borda += `M${x} ${y}h1v1h-1z`
    else cheio += `M${x} ${y}h1v1h-1z`
  }
  for (const [x, y, l] of riscos) borda += `M${x} ${y}h${l}v1h-${l}z`
  return [nome, { cheio, borda }]
})) as Record<CloudSize, { cheio: string; borda: string }>

/** Nuvem solta no céu: flutua devagar e sobe um pouco com o cursor. `i` desencontra o movimento. */
export function Cloud({ size = "m", i = 0, className, style }: { size?: CloudSize; i?: number; className?: string; style?: CSSProperties }) {
  const { w, h } = DESENHOS[size]
  return (
    <div
      className={cn("t-cloud absolute", className)}
      style={{ ...style, animationDuration: `${70 + (i % 4) * 12}s`, animationDelay: `${-i * 9}s` }}
      aria-hidden="true"
    >
      <svg viewBox={`0 0 ${w} ${h}`} width={w * PX} height={h * PX} shapeRendering="crispEdges" className="block transition-transform duration-300 hover:-translate-y-1.5">
        <path d={CAMINHOS[size].cheio} fill="var(--t-fill)" />
        <path d={CAMINHOS[size].borda} fill="var(--t-cloud)" />
      </svg>
    </div>
  )
}
