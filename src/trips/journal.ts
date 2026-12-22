/*
 * Conteúdo do journal de viagens. É só aqui que se mexe para trocar as páginas.
 *
 * Cada página é um .webp em public/journal/paginas/, exportado com o template
 * de scripts/journal/ (2000 × 2070 px). A ordem da lista é a ordem de leitura:
 * a primeira cai na direita, a segunda no verso dela (esquerda), e assim vai.
 * Página ímpar usa o template "direita"; página par, o "esquerda".
 */
import type { Lang } from "@/town/i18n"

export type JournalPage = { src: string; alt: Record<Lang, string> }

const file = (name: string) => `${import.meta.env.BASE_URL}journal/${name}`
export const MODEL_BASE = file("")

/** Arte da capa (83,3 × 98 mm, ex.: 1666 × 1960 px). null = capa em branco. */
export const COVER: string | null = null

const example = (n: number): JournalPage => ({
  src: file(`paginas/${String(n).padStart(2, "0")}.webp`),
  alt: { en: `example page ${n}`, pt: `página de exemplo ${n}` },
})

// TODO(Victor): trocar os exemplos pelas páginas de verdade
export const PAGES: JournalPage[] = [1, 2, 3, 4, 5, 6, 7, 8].map(example)
