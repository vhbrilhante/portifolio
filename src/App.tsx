import { lazy, Suspense, useSyncExternalStore } from "react"
import TownPage from "@/town/Page"

// o three.js só é baixado quando alguém abre a aba de viagens
const TripsPage = lazy(() => import("@/trips/Page"))

const subscribe = (f: () => void) => {
  window.addEventListener("hashchange", f)
  return () => window.removeEventListener("hashchange", f)
}

/** Duas abas: a home "town" em "/" e o journal de viagens em "#/trips". */
export default function App() {
  const trips = useSyncExternalStore(subscribe, () => location.hash.startsWith("#/trips"))
  if (!trips) return <TownPage />
  return <Suspense fallback={<div className="min-h-dvh bg-[#0b0b0b]" />}><TripsPage /></Suspense>
}
