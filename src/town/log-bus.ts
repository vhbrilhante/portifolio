/*
 * victor.log escuta a própria página: cada clique ou troca de aba vira uma
 * linha nova no painel de log. É a observabilidade do site, no próprio site.
 */
export type Level = "INFO" | "DEBUG" | "WARN"
export interface LogLine { when: string; level: Level; scope: string; msg: string }

type Listener = (line: LogLine) => void
const listeners = new Set<Listener>()

function stamp() {
  return new Date().toLocaleTimeString("en-GB", { hour12: false, timeZone: "America/Porto_Velho" })
}

export function logEvent(scope: string, msg: string, level: Level = "DEBUG") {
  const line = { when: stamp(), level, scope, msg }
  listeners.forEach((l) => l(line))
}

export function onLog(l: Listener) {
  listeners.add(l)
  return () => { listeners.delete(l) }
}
