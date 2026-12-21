import { ScrollIcon } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"
import { MARCAS } from "./marcas"

export type Marca = keyof typeof MARCAS | "azure" | "loki"

/** Logo de uma ferramenta na cor do texto. */
export function MarcaIcon({ marca, className }: { marca: Marca; className?: string }) {
  if (marca === "loki") return <ScrollIcon className={className} aria-hidden="true" />
  if (marca === "azure") return (
    <svg viewBox="0 0 96 96" className={cn("fill-current", className)} aria-hidden="true">
      <path d="M33.34 6.54h26.04l-27.03 80.1a4.15 4.15 0 0 1-3.94 2.81H8.15a4.14 4.14 0 0 1-3.93-5.47L29.4 9.38a4.15 4.15 0 0 1 3.94-2.83z" />
      <path opacity=".55" d="M71.17 60.26H41.24l-5.6 16.6 18.77 11.47a4.17 4.17 0 0 0 2.85 1.13h23.38z" />
      <path opacity=".8" d="M66.6 9.36a4.14 4.14 0 0 0-3.93-2.82H59.5l25.18 77.44a4.15 4.15 0 0 1-3.93 5.48h11.03a4.15 4.15 0 0 0 0-5.48z" />
    </svg>
  )
  return <svg viewBox="0 0 24 24" className={cn("fill-current", className)} aria-hidden="true"><path d={MARCAS[marca]} /></svg>
}
