/* Nuvem de traço do hero. O rodapé em pixel art fica em cenario/PixelTown.tsx. */
import type { CSSProperties, ReactNode } from "react"

export function Cloud({ className, style, w = 60 }: { className?: string; style?: CSSProperties; w?: number }): ReactNode {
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
