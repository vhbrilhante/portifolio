/* Sticker de vinil "open to cloud roles" que fica na ponta da linha do hero. */
import { useMemo } from "react"
import { StickerPeel } from "@/components/ui/sticker-peel"
import { sfx } from "@/lib/sfx"
import { logEvent } from "./log-bus"
import { VhLogo } from "./logo"
import { STICKER_ART } from "./sticker-art"

export function Sticky({ lang }: { lang: "en" | "pt" }) {
  const a = STICKER_ART[lang]
  const art = useMemo(() => [
    { d: a.rect, fill: "#0F43FF" },
    { d: a.cloud, fill: "#ffffff", atop: true },
    { d: a.text, fill: "#ffffff", atop: true },
  ], [a])
  return (
    <span className="relative mx-[0.12em] inline-block h-[0.95em] w-[1.5em] align-middle lg:mx-[0.2em] lg:w-[1.9em]">
      {/* marca que aparece quando o sticker sai */}
      <VhLogo className="absolute left-1/2 top-1/2 w-[0.75em] -translate-x-1/2 -translate-y-1/2 text-hollow" />
      {/* sticker de vinil (21st.dev): puxa pela borda para descolar; volta sozinho */}
      <span className="absolute left-1/2 top-1/2 z-10 h-[2.1em] w-[2.5em] -translate-x-1/2 -translate-y-1/2 -rotate-6">
        <StickerPeel
          key={lang} bleed={420} tilt={-6}
          art={art} artViewBox={a.viewBox} border={0.07}
          finishes={["sparkle"]} defaultFinish="sparkle"
          backing="#e9e9ee" backingInk="#cfcfd8" backingText="vh"
          controls={false} background="transparent" grid="transparent"
          ariaLabel={lang === "pt" ? "sticker: aberto a vagas de cloud" : "sticker: open to cloud roles"}
          onPeelEnd={(removed) => { if (removed) { sfx.pop(); logEvent("hero", "sticker peeled off", "DEBUG") } }}
          style={{ minHeight: 0, overflow: "visible" }}
        />
      </span>
    </span>
  )
}
