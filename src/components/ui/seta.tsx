/*
 * Texto de link com a seta que troca de lado: parado, "texto ↗"; com o cursor
 * ou o foco, a seta da direita some, o texto desliza e outra seta aparece à
 * esquerda, saindo de trás dele. A largura não muda, então nada em volta mexe.
 *
 * O gatilho é o elemento com a classe `seta-gatilho` (o link ou botão). O
 * movimento está em `.seta` no index.css.
 */
import type { ReactNode } from "react"
import { ArrowRightIcon, ArrowUpRightIcon, type Icon } from "@phosphor-icons/react"
import { cn } from "@/lib/utils"

export function Seta({ children, de: De = ArrowUpRightIcon, para: Para = ArrowRightIcon, className }: {
  children: ReactNode
  /** ícone parado, à direita */
  de?: Icon
  /** ícone que entra pela esquerda */
  para?: Icon
  className?: string
}) {
  return (
    <span className={cn("seta", className)}>
      <span className="seta-para" aria-hidden="true"><Para /></span>
      <span className="seta-texto">{children}</span>
      <span className="seta-de" aria-hidden="true"><De /></span>
    </span>
  )
}
