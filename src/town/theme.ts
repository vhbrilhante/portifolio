import { useEffect, useLayoutEffect, useState } from "react"

export type ThemeMode = "day" | "night" | "auto"

/**
 * Tema do site: dia, noite ou auto (segue o tema do sistema). A classe `dark`
 * no <html> troca a paleta do index.css; o script do index.html já a põe antes
 * da primeira pintura, lendo o mesmo localStorage.
 */
export function useTheme() {
  const [mode, setMode] = useState<ThemeMode>(() => {
    try {
      const m = localStorage.getItem("town-theme")
      if (m === "day" || m === "night" || m === "auto") return m
      return localStorage.getItem("town-night") === "1" ? "night" : "day"
    } catch { return "day" }
  })
  const [sysDark, setSysDark] = useState(() => window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false)
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)")
    if (!mq) return
    const on = () => setSysDark(mq.matches)
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  useEffect(() => {
    try { localStorage.setItem("town-theme", mode) } catch { /* sem storage */ }
  }, [mode])
  const night = mode === "night" || (mode === "auto" && sysDark)
  useLayoutEffect(() => { document.documentElement.classList.toggle("dark", night) }, [night])
  return { mode, setMode, night }
}
