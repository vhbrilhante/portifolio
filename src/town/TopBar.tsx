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
export function TopBar({ current = "work", dark = false }: { current?: "work" | "trips"; dark?: boolean }) {
  const lang = useLang()
  const c = COPY[lang]
  const on = useSfxOn()
  const tab = (id: "work" | "trips", href: string, label: string, className?: string) => {
    const here = id === current
    return (
      <span className={className}>
        {here && <><span className={cn("text-[10px]", dark ? "text-white" : "text-ink-2")}>▶</span>{" "}</>}
        <a
          href={href} aria-current={here ? "page" : undefined}
          className={cn("underline underline-offset-2", here ? (dark ? "text-white" : "text-ink-2") : dark ? "text-[#a3a3a3] hover:text-white" : "text-[#757575] hover:text-ink-2")}
        >{label}</a>
      </span>
    )
  }
  const chip = dark ? "bg-[#1f1f1f] text-[#ececec] hover:bg-[#2c2c2c]" : "bg-[#ececec] text-ink-2 hover:bg-[#e2e2e2]"
  return (
    <header className="relative z-10 flex h-[84px] items-center justify-between px-5 md:h-[108px] md:px-[120px]">
      <a href="#" aria-label="vh" className="block w-[30px] transition-transform hover:rotate-[20deg]">
        <VhLogo className="h-[26px] w-[30px]" />
      </a>
      <p className={cn("font-label text-[14px]", dark ? "text-[#a3a3a3]" : "text-[#6a6a6a]")}>
        <span className="hidden sm:inline">{c.openTo} </span>
        {tab("work", "#work", c.work, "hidden sm:inline")}
        <span className="hidden sm:inline"> {c.and} </span>
        {tab("trips", "#/trips", c.trips)}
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
