/*
 * Aba "trips / viagens": o journal em 3D. Fechado, gira com o arraste; aberto,
 * folheia. As páginas ficam em journal.ts.
 */
import { useEffect, useRef, useState, type ReactNode } from "react"
import { ArrowLeftIcon, ArrowRightIcon, ArrowsClockwiseIcon, BookOpenIcon, XIcon } from "@phosphor-icons/react"
import { installGlobalSfx, sfx } from "@/lib/sfx"
import { cn } from "@/lib/utils"
import { COPY, useLang } from "@/town/i18n"
import { logEvent } from "@/town/log-bus"
import { useTheme } from "@/town/theme"
import { TopBar } from "@/town/TopBar"
import { Book, type BookState } from "./book"
import { COVER, MODEL_BASE, PAGES } from "./journal"

function Control({ label, onClick, disabled, children, wide }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode; wide?: boolean }) {
  return (
    <button
      type="button" data-sfx="1" aria-label={label} title={label} onClick={onClick} disabled={disabled}
      className={cn(
        "flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[8px] font-label text-[13px] text-ink-2 transition-colors hover:bg-chip focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent",
        wide ? "px-4" : "w-11",
      )}
    >{children}</button>
  )
}

export default function TripsPage() {
  const lang = useLang()
  const c = COPY[lang].journal
  useTheme()
  const stage = useRef<HTMLDivElement>(null)
  const [book, setBook] = useState<Book | null>(null)
  const [state, setState] = useState<BookState | null>(null)
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading")

  useEffect(() => installGlobalSfx(), [])
  useEffect(() => {
    window.scrollTo(0, 0)
    let b: Book
    try {
      b = new Book(stage.current!, {
        pages: PAGES.map((p) => p.src), cover: COVER, base: MODEL_BASE,
        onState: setState,
        onTurn: (kind) => (kind === "cover" ? sfx.cover() : sfx.page()),
        onReady: () => setStatus("ready"),
      })
    } catch (e) {
      console.error(e)
      setStatus("error")
      return
    }
    setBook(b)
    logEvent("trips", "journal opened", "INFO")
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") b.next()
      else if (e.key === "ArrowLeft") b.prev()
      else if (e.key === "Escape") b.close()
    }
    window.addEventListener("keydown", key)
    return () => { window.removeEventListener("keydown", key); b.dispose() }
  }, [])

  const open = !!state?.turned
  const visible = state?.visible ?? []
  return (
    <main className="fixed inset-0 overflow-hidden bg-paper text-ink-2">
      <h1 className="sr-only">{c.title}</h1>
      <div
        ref={stage} role="img" aria-label={c.canvas}
        className={cn("absolute inset-0 transition-opacity duration-700 [&>canvas]:absolute [&>canvas]:inset-0 [&>canvas]:size-full [&>canvas]:touch-none", status === "ready" ? "opacity-100" : "opacity-0")}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 [&_a]:pointer-events-auto [&_button]:pointer-events-auto"><TopBar current="trips" /></div>

      {status !== "ready" && (
        <p className="absolute inset-0 grid place-items-center px-8 text-center font-label text-[14px] text-muted">{status === "error" ? c.error : c.loading}</p>
      )}

      {status === "ready" && state && book && (
        <div className="pointer-events-none absolute inset-x-0 bottom-5 flex flex-col items-center gap-2">
          <nav aria-label={c.title} className="pointer-events-auto flex items-center gap-1 rounded-[12px] bg-panel p-1 shadow-[0_10px_24px_-12px_rgba(0,0,0,.35),0_0_0_1px_var(--c-ring)]">
            {open ? (
              <>
                <Control label={c.prev} onClick={() => book.prev()}><ArrowLeftIcon className="size-5" /></Control>
                <span aria-live="polite" className="min-w-[84px] text-center font-label text-[13px] tabular-nums text-soft">
                  {visible.length ? c.pages(visible, PAGES.length) : c.blank}
                  <span className="sr-only">{visible.map((i) => PAGES[i].alt[lang]).join(", ")}</span>
                </span>
                <Control label={c.next} disabled={!state.canNext} onClick={() => book.next()}><ArrowRightIcon className="size-5" /></Control>
                <Control label={c.shut} onClick={() => book.close()}><XIcon className="size-5" /></Control>
              </>
            ) : (
              <>
                <Control wide label={c.open} onClick={() => book.next()}><BookOpenIcon className="size-5" />{c.open}</Control>
                <Control wide label={c.flip} onClick={() => book.flip()}><ArrowsClockwiseIcon className="size-5" />{c.flip}</Control>
              </>
            )}
          </nav>
          <p className="font-label text-[12px] text-muted">{open ? c.hintOpen : c.hintClosed}</p>
        </div>
      )}
    </main>
  )
}
