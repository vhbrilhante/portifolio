/*
 * Trabalhos: folha que sobe por cima da página ao clicar em "ver trabalhos",
 * no estilo do índice do ch.sh. Sobra uma faixa no topo com a página
 * desfocada; embaixo, um painel grande por projeto, com o nome e o tipo.
 * Quem abre e fecha é o useFolhaTrabalhos, em folha-trabalhos.ts.
 */
import { useEffect, useRef } from "react"
import { motion, useReducedMotion } from "framer-motion"
import { ShieldCheckIcon, XIcon } from "@phosphor-icons/react"
import { asset } from "@/content"
import { Seta } from "@/components/ui/seta"
import { sfx } from "@/lib/sfx"
import { cn } from "@/lib/utils"
import { COPY, useLang, type WorkCard } from "./i18n"
import { logEvent } from "./log-bus"

/* ───────── telas ───────── */
const TELA = "w-auto max-w-[88%] rounded-[10px] object-contain ring-1 ring-edge dark:brightness-[.88]"

const QIQ: [string, string?][] = [
  ["[ETHERNET FRAME]"], ["Proto  :", "8"],
  ["[IPv4 PACKET]"], ["TTL:", "63"], ["Protocol:", "17"], ["Source:", "192.0.2.53"], ["Target:", "192.0.2.10"],
  ["[UDP SEGMENT]"], ["Source Port:", "53"],
  ["[DNS RESPONSE]"], ["Domain:", "example.com"], ["Type:", "A"], ["Resolved IP:", "203.0.113.7"],
]

function Shot({ id }: { id: string }) {
  switch (id) {
    case "observability":
      return (
        <div className="flex w-full max-w-[470px] flex-col gap-3.5 rounded-md border border-line bg-panel p-[18px] shadow-[0_14px_30px_-18px_rgba(20,20,60,.35)]">
          <div className="flex items-center justify-between"><span className="font-label text-[13px] font-semibold text-ink-2">logs · production</span><span className="font-term text-[10px] text-faint">last 24h ▾</span></div>
          <div className="flex gap-2.5">
            {[["ingest", "var(--c-accent)", "0,15 14,12 28,13 42,8 56,10 70,6 84,7 98,3 110,5"], ["errors", "#E5484D", "0,16 14,16 28,15 42,16 56,6 70,15 84,16 98,15 110,16"], ["latency", "#19A35B", "0,10 14,11 28,9 42,12 56,10 70,11 84,8 98,10 110,9"]].map(([n, col, pts]) => (
              <div key={n} className="flex h-[58px] min-w-0 grow basis-0 flex-col justify-between rounded border border-line-soft p-2">
                <span className="font-term text-[9px] text-faint">{n}</span>
                <svg className="w-full" height="20" viewBox="0 0 110 20" preserveAspectRatio="none"><polyline points={pts} fill="none" stroke={col} strokeWidth="1.5" /></svg>
              </div>
            ))}
          </div>
          <svg width="432" height="150" viewBox="0 0 432 150" className="max-w-full">
            {[30, 75, 120].map((y) => <line key={y} x1="0" y1={y} x2="432" y2={y} stroke="var(--c-line-soft)" />)}
            <polyline className="t-draw" points="0,110 36,100 72,104 108,84 144,90 180,70 216,78 252,56 288,64 324,40 360,52 396,30 432,38" fill="none" stroke="var(--c-accent)" strokeWidth="2" />
            <polyline points="0,130 36,126 72,128 108,118 144,122 180,112 216,116 252,104 288,110 324,98 360,104 396,92 432,96" fill="none" className="stroke-[#9DB2FF] dark:stroke-[#46588f]" strokeWidth="2" />
            <rect x="250" y="0" width="22" height="150" fill="#E5484D" opacity="0.08" />
          </svg>
          <div className="flex flex-col border-t border-line-soft pt-2 font-term text-[10px] leading-5 text-soft">
            <span>12:04:31 <span className="text-[#19a35b] dark:text-[#4fcf88]">INFO </span> api  200 /health</span>
            <span>12:04:33 <span className="text-[#c77700] dark:text-[#f0a53a]">WARN </span> vpn  tunnel retry</span>
            <span>12:04:35 <span className="text-[#19a35b] dark:text-[#4fcf88]">INFO </span> dns  resolved</span>
            <span>12:04:36 <span className="text-[#e5484d] dark:text-[#ff7377]">ERROR</span> auth timeout</span>
          </div>
          <div className="flex gap-1.5">{["grafana", "elasticsearch", "azure"].map((t) => <span key={t} className="tag text-[10px]">{t}</span>)}</div>
        </div>
      )
    case "radar":
      return <img src={asset("work/radar.webp")} alt="" width={932} height={658} className={cn(TELA, "h-[82%]")} />
    case "redes":
      return <img src={asset("work/redes.webp")} alt="" loading="lazy" width={1080} height={917} className={cn(TELA, "h-[86%]")} />
    case "cicle":
      return <img src={asset("work/cicle.webp")} alt="" loading="lazy" width={1100} height={705} className="h-[80%] w-auto rounded-[4%/6.2%] dark:brightness-[.88]" />
    case "pangiz":
      return (
        <div className="flex h-full items-center justify-center gap-[5%]">
          {["work/pangiz-projecao.webp", "work/pangiz-cartoes.webp"].map((src) => (
            <img key={src} src={asset(src)} alt="" loading="lazy" width={393} height={852} className="h-[86%] w-auto rounded-[14px] ring-1 ring-edge sm:rounded-[22px] dark:brightness-[.9]" />
          ))}
        </div>
      )
    case "qiq":
      // formato real da saída do qiq-wire; endereços de exemplo
      return (
        <div className="w-full max-w-[470px] overflow-hidden rounded-md bg-[#101214] dark:ring-1 dark:ring-edge shadow-[0_14px_30px_-18px_rgba(0,0,0,.6)]">
          <div className="flex items-center gap-1.5 border-b border-[#22262b] px-3 py-2.5">
            <span className="size-2 rounded-full bg-[#ff5f57]" /><span className="size-2 rounded-full bg-[#febc2e]" /><span className="size-2 rounded-full bg-[#28c840]" />
            <span className="ml-2 font-term text-[10px] text-[#8b949e]">sudo python3 main.py --dns</span>
          </div>
          <div className="px-3.5 py-3 font-term text-[10.5px] leading-[17px] whitespace-pre text-[#c9ced4]">
            {QIQ.map(([k, v], i) => v === undefined
              ? <p key={i} className={cn("text-[#7ea0ff]", i > 0 && "mt-1.5")}>{k}</p>
              : <p key={i}><span className="text-[#8b949e]">{k}</span> {v}</p>)}
            <span className="t-caret text-[#7ea0ff]">▍</span>
          </div>
        </div>
      )
    case "experiments":
      return (
        <div className="group/exp relative h-[400px] w-full">
          {[
            { k: "no. 00", n: "rack y2k", g: "linear-gradient(135deg,#E5484D,#F59E6B)", cls: "left-[calc(50%-300px)] top-[96px] w-[170px] h-[228px] blur-[3px] group-hover/exp:translate-x-6" },
            { k: "no. 01", n: "pirarara", g: "linear-gradient(135deg,#9C4A1A,#E8A04B 60%,#F3D9A4)", cls: "left-[calc(50%-95px)] top-[80px] w-[190px] h-[250px] group-hover/exp:-translate-y-2", main: true },
            { k: "no. 02", n: "arraia", g: "linear-gradient(135deg,#2F5BD3,#8CC0F2 60%,#F0D98A)", cls: "left-[calc(50%+120px)] top-[96px] w-[180px] h-[232px] blur-[2.5px] group-hover/exp:-translate-x-6" },
          ].map((e) => (
            <div key={e.k} className={cn("absolute flex flex-col overflow-hidden rounded bg-[#faf8f3] dark:bg-panel shadow-[0_10px_24px_-14px_rgba(0,0,0,.45)] transition-transform duration-500", e.cls)}>
              <div className="h-[120px]" style={{ backgroundImage: e.g }} />
              <div className="flex flex-col gap-1 p-3"><span className="font-term text-[9px] text-faint">{e.k}</span><span className="font-label text-[13px] text-ink-2">{e.n}</span></div>
            </div>
          ))}
        </div>
      )
    default:
      return (
        <div className="flex w-full max-w-[460px] flex-col gap-2.5 rounded-md border border-line bg-panel p-4 shadow-[0_14px_30px_-18px_rgba(0,40,30,.35)]">
          <div className="flex items-center gap-2"><ShieldCheckIcon className="size-4 text-ink-2" /><span className="font-label text-[13px] font-semibold text-ink-2">policy · edge-fw</span></div>
          <div className="font-term text-[10.5px] text-soft">
            <div className="flex border-b border-line-soft leading-[26px] text-faint"><span className="w-7">#</span><span className="w-[27%]">src</span><span className="w-[27%]">dst</span><span className="w-[17%]">port</span><span>action</span></div>
            {[["1", "lan", "dmz", "443", "allow"], ["2", "vpn-users", "srv-logs", "5601", "allow"], ["3", "any", "lan", "*", "deny"]].map((r) => (
              <div key={r[0]} className="flex items-center border-b border-line-soft leading-[30px] last:border-0">
                <span className="w-7">{r[0]}</span><span className="w-[27%]">{r[1]}</span><span className="w-[27%]">{r[2]}</span><span className="w-[17%]">{r[3]}</span>
                <span className={cn("rounded-[3px] px-[7px] leading-[18px]", r[4] === "allow" ? "bg-[#e3f6ea] text-[#137a43] dark:bg-[#123420] dark:text-[#74dc9c]" : "bg-[#fde8e8] text-[#b42318] dark:bg-[#3f1a1c] dark:text-[#ff9d97]")}>{r[4]}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-2.5 font-term text-[10px] text-ink-2">
            <span>sede</span><span className="t-tunnel h-0 grow border-t-[1.5px] border-dashed border-accent" />
            <span className="rounded-[3px] border border-accent px-1.5 text-[9px] text-accent">ipsec</span>
            <span className="t-tunnel h-0 grow border-t-[1.5px] border-dashed border-accent" /><span>escola</span>
          </div>
        </div>
      )
  }
}

/* ───────── folha ───────── */
function Projeto({ card }: { card: WorkCard }) {
  return (
    <motion.article initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.45 }}>
      <div className="aspect-[4/3] overflow-hidden rounded-[10px] bg-stage sm:aspect-[16/9]">
        <div className="flex size-full items-center justify-center max-lg:[zoom:0.75] max-sm:[zoom:0.56]"><Shot id={card.id} /></div>
      </div>
      <h3 className="mt-4 font-label text-[15px] leading-6 font-medium text-faint">
        {card.href
          ? <a href={card.href} target="_blank" rel="noreferrer" onClick={() => logEvent("work", `opened ${card.id}`, "INFO")} className="seta-gatilho inline-block rounded-[3px] font-semibold text-ink-2 outline-none focus-visible:ring-2 focus-visible:ring-accent"><Seta>{card.title}</Seta></a>
          : <span className="font-semibold text-ink-2">{card.title}</span>}
        <span> · {card.tag}</span>
      </h3>
      <p className="mt-1 max-w-[640px] font-label text-[14px] leading-[22px] font-medium text-muted">{card.desc}</p>
    </motion.article>
  )
}

export function Trabalhos({ onFechar }: { onFechar: () => void }) {
  const c = COPY[useLang()]
  const parado = useReducedMotion()
  const folha = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const raiz = document.documentElement
    // trava a rolagem da página sem deixar o conteúdo pular a largura da barra
    const barra = window.innerWidth - raiz.clientWidth
    raiz.style.setProperty("--barra", `${barra}px`)
    raiz.style.overflow = "hidden"
    raiz.style.paddingRight = `${barra}px`
    folha.current?.focus({ preventScroll: true })
    sfx.whoosh()
    logEvent("work", "index opened", "INFO")
    return () => {
      raiz.style.removeProperty("--barra")
      raiz.style.overflow = ""
      raiz.style.paddingRight = ""
    }
  }, [])
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented) onFechar() }
    window.addEventListener("keydown", esc)
    return () => window.removeEventListener("keydown", esc)
  }, [onFechar])

  const tempo = parado ? { duration: 0 } : { duration: 0.5, ease: [0.32, 0.72, 0, 1] as const }
  return (
    <>
      <motion.div
        aria-hidden="true" onClick={onFechar} className="fixed inset-0 z-[28] bg-paper/65 backdrop-blur-[5px]"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={tempo}
      />
      <motion.div
        ref={folha} role="dialog" aria-label={c.indice.titulo} tabIndex={-1}
        className="fixed inset-x-0 bottom-0 top-[72px] z-[29] overflow-y-auto overscroll-contain bg-paper outline-none md:top-[110px]"
        initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={tempo}
      >
        <div className="sticky top-0 z-10 border-b border-line bg-paper">
          <div className="mx-auto flex h-14 max-w-[1000px] items-center justify-between px-5">
            <h2 className="flex items-center gap-2 font-label text-[15px] font-semibold text-ink-2">
              {c.indice.titulo}<span className="rounded-full bg-chip px-2 text-[12px] leading-5 font-medium text-muted">{c.cards.length}</span>
            </h2>
            <button type="button" onClick={onFechar} aria-label={c.indice.fechar} title={c.indice.fechar} className="-mr-2 grid size-8 cursor-pointer place-items-center rounded-[7px] text-muted transition-colors outline-none hover:bg-chip hover:text-ink-2 focus-visible:ring-2 focus-visible:ring-accent"><XIcon className="size-4" /></button>
          </div>
        </div>
        <div className="mx-auto max-w-[1000px] space-y-14 px-5 pt-8 pb-40">
          {c.cards.map((card) => <Projeto key={card.id} card={card} />)}
        </div>
      </motion.div>
    </>
  )
}
