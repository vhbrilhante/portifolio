import { useCallback, useEffect, useRef, useState } from "react"

const naFolha = () => location.hash === "#work"

/**
 * Abre e fecha a folha de trabalhos, mantendo o endereço em dia: "#work" abre
 * direto, e o voltar do navegador fecha.
 */
export function useFolhaTrabalhos() {
  const [aberta, setAberta] = useState(naFolha)
  useEffect(() => {
    const ler = () => setAberta(naFolha())
    window.addEventListener("hashchange", ler)
    window.addEventListener("popstate", ler)
    return () => { window.removeEventListener("hashchange", ler); window.removeEventListener("popstate", ler) }
  }, [])
  // a página fica inert com a folha aberta e perde o foco; ele volta ao fechar
  const origem = useRef<HTMLElement | null>(null)
  useEffect(() => {
    if (aberta) return
    origem.current?.focus({ preventScroll: true })
    origem.current = null
  }, [aberta])
  const abrir = useCallback(() => {
    origem.current = document.activeElement as HTMLElement | null
    try { history.pushState(null, "", "#work") } catch { /* endereço travado */ }
    setAberta(true)
  }, [])
  const fechar = useCallback(() => {
    if (naFolha()) try { history.replaceState(null, "", location.pathname + location.search) } catch { /* endereço travado */ }
    setAberta(false)
  }, [])
  return { aberta, abrir, fechar }
}
