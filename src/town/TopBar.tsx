import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { SpeakerHighIcon, SpeakerSlashIcon } from "@phosphor-icons/react"
import { sfx } from "@/lib/sfx"
import { cn } from "@/lib/utils"
import { logEvent } from "./log-bus"
import { VhLogo } from "./logo"
import { COPY, setLang, useLang } from "./i18n"

function useSfxOn() {
  const [on, setOn] = useState(sfx.enabled)
  useEffect(() => sfx.subscribe(setOn), [])
  return on
}

/** Barra do topo, igual em todas as abas. O ▶ marca a aba atual. */
export function TopBar({ current = "work" }: { current?: "work" | "trips" }) {
  const lang = useLang()
  const c = COPY[lang]
  const on = useSfxOn()
  const tab = (id: "work" | "trips", href: string, label: string, className?: string) => {
    const here = id === current
    return (
      <span className={className}>
        {here && <><span className="text-[10px] text-ink-2">▶</span>{" "}</>}
        <a
          href={href} aria-current={here ? "page" : undefined}
          className={cn("-m-2 p-2 underline underline-offset-2", here ? "text-ink-2" : "text-muted hover:text-ink-2")}
        >{label}</a>
      </span>
    )
  }
  const chip = "bg-chip text-ink-2 hover:bg-chip-2"
  return (
    <header className="relative z-10 flex h-[84px] items-center justify-between px-5 md:h-[108px] md:px-[120px]">
      <a href="#" aria-label="vh" className="block w-[30px] transition-transform hover:rotate-[20deg]">
        <VhLogo className="h-[26px] w-[30px] text-accent" />
      </a>
      <p className="font-label text-[14px] text-muted">
        <span className="hidden sm:inline">{c.openTo} </span>
        {/* na home, "work" abre a folha de trabalhos; na aba trips, os dois links e a logo voltam para a home */}
        {tab("work", current === "work" ? "#work" : "#", c.work, "hidden sm:inline")}
        <span className="hidden sm:inline"> {c.and} </span>
        {tab("trips", current === "trips" ? "#" : "#trips", c.trips)}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button" data-sfx="1"
          onClick={() => sfx.setEnabled(!on)}
          className={cn("flex cursor-pointer items-center gap-2 rounded-[2px] px-3 py-2 font-label text-[11px] transition-colors", chip)}
        >
          {on ? <SpeakerHighIcon className="size-3.5" /> : <SpeakerSlashIcon className="size-3.5 opacity-60" />}
          {c.sound(on)}
        </button>
        <button
          type="button"
          onClick={() => { setLang(lang === "en" ? "pt" : "en"); logEvent("town", `language → ${lang === "en" ? "pt" : "en"}`, "INFO") }}
          aria-label={lang === "en" ? "Mudar para português" : "Switch to English"}
          className={cn("w-[38px] cursor-pointer rounded-[2px] py-2 text-center font-label text-[11px] transition-colors", chip)}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={lang} className="block" initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -6, opacity: 0 }} transition={{ duration: 0.16 }}>
              {lang === "en" ? "EN" : "PT"}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </header>
  )
}
