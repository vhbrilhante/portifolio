import { cn } from "@/lib/utils"

/* As 6 pétalas da logo vh, na ordem do SVG original. */
const PETAL_PATHS = [
  "M192.84,586.619C197.947,624.681 192.263,649.267 156.193,664.516C120.077,679.784 82.314,644.941 121.923,609.486C141.572,591.897 172.66,604.451 192.84,586.619Z",
  "M186.394,582.667C142.069,602.612 108.311,593.924 79.752,569.357C41.534,536.482 69.285,491.737 114.455,512.885C137.252,523.558 156.685,570.26 186.394,582.667Z",
  "M193.538,578.381C172.435,568.924 146.394,541.859 140.818,518.393C128.834,467.952 173.491,462.796 187.473,505.014C195.26,528.525 188.563,552.351 193.538,578.381Z",
  "M193.904,532.96C194.438,505.252 201.544,488.566 214.373,478.108C242.31,455.335 262.027,480.265 244.425,497.548C233.769,508.01 214.565,504.497 193.904,532.96Z",
  "M200.434,584.636C221.638,601.215 249.202,605.055 261.632,600.875C295.339,589.54 286.45,561.105 258.521,568.463C244.081,572.267 233.694,582.653 200.434,584.636Z",
  "M198.69,589.284C200.636,627.753 232.029,652.533 248.408,656.578C296.807,668.53 301.457,632.095 267.353,622.263C248.894,616.942 212.622,605.102 198.69,589.284Z",
]

/**
 * Logo vh em SVG inline, na cor do texto (`text-accent`, `text-brand`), para as pétalas poderem girar e acender uma por vez.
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
              fill="currentColor"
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
