/*
 * Perfil: a seção logo abaixo do título, no espírito do ch.sh. Duas colunas de
 * texto pequeno, com três vistas no mesmo lugar: o perfil, as skills e a stack.
 * As três ocupam a mesma célula da grade, então trocar de vista não empurra a
 * página no desktop. Os textos ficam em profile-copy.ts.
 */
import { useEffect, useState, type ReactNode } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import {
  ArrowUpIcon, ArrowLeftIcon, ArrowUUpLeftIcon, CertificateIcon, FileTextIcon, FilesIcon, GithubLogoIcon, GraduationCapIcon, InstagramLogoIcon, LinkedinLogoIcon,
  ListIcon, NetworkIcon, ReadCvLogoIcon, SquaresFourIcon, StarIcon, type Icon,
} from "@phosphor-icons/react"
import { asset, CURRICULO, EMAIL, GITHUB, INSTAGRAM, LINKEDIN } from "@/content"
import { Seta } from "@/components/ui/seta"
import { cn } from "@/lib/utils"
import { logEvent } from "./log-bus"
import { useLang } from "./i18n"
import { MarcaIcon } from "./Marca"
import { PERFIL, type Trecho } from "./profile-copy"
import contribuicoes from "./contribuicoes.json"

type Vista = "perfil" | "skills" | "stack"

/* ───────── peças ───────── */
/** Rótulo fraco com a linha pontilhada até o fim da coluna. */
function Titulo({ children, fim }: { children: ReactNode; fim?: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <h3 className="font-label text-[13px] leading-5 font-medium text-faint">{children}</h3>
      <span className="grow border-t border-dotted border-edge" />
      {fim}
    </div>
  )
}

function Dica({ texto, children }: { texto: string; children: ReactNode }) {
  return (
    <span className="group/dica relative inline-grid">
      {children}
      <span aria-hidden="true" className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 -translate-x-1/2 translate-y-1 rounded-[5px] bg-chip px-2 py-1 font-label text-[11px] leading-[14px] whitespace-nowrap text-ink-2 opacity-0 transition duration-150 group-hover/dica:translate-y-0 group-hover/dica:opacity-100 group-has-[:focus-visible]/dica:translate-y-0 group-has-[:focus-visible]/dica:opacity-100">{texto}</span>
    </span>
  )
}

const foco = "outline-none focus-visible:ring-2 focus-visible:ring-accent"

/** Linha com ícone num quadradinho, nome e apoio. */
function Linha({ icone: Icone, nome, sub, fim, href }: { icone: Icon; nome: string; sub: string; fim?: string; href?: string }) {
  const dentro = (
    <>
      <span className="grid size-9 shrink-0 place-items-center rounded-[8px] bg-chip text-ink-2 transition-colors group-hover/linha:bg-chip-2"><Icone className="size-[18px]" /></span>
      <span className="min-w-0 grow font-label text-[14px] leading-5">
        <span className="block truncate font-semibold text-ink-2">{href ? <Seta>{nome}</Seta> : nome}</span>
        <span className="block truncate font-medium text-muted">{sub}</span>
      </span>
      {fim && <span className="shrink-0 self-start font-label text-[13px] leading-5 font-medium text-faint">{fim}</span>}
    </>
  )
  const cls = "group/linha flex items-center gap-3"
  return href
    ? <a href={href} target="_blank" rel="noreferrer" className={cn(cls, foco, "seta-gatilho rounded-[8px]")}>{dentro}</a>
    : <div className={cls}>{dentro}</div>
}

/** Relógio de Porto Velho; só o dígito que muda rola. */
function Relogio({ rotulo }: { rotulo: string }) {
  const lang = useLang()
  const [agora, setAgora] = useState(() => new Date())
  useEffect(() => {
    let id = 0
    const bater = () => { setAgora(new Date()); id = window.setTimeout(bater, 1000 - (Date.now() % 1000)) }
    id = window.setTimeout(bater, 1000 - (Date.now() % 1000))
    return () => window.clearTimeout(id)
  }, [])
  const hora = agora.toLocaleTimeString(lang === "pt" ? "pt-BR" : "en-US", { timeZone: "America/Porto_Velho", hour: "2-digit", minute: "2-digit", second: "2-digit" })
  return (
    <span role="img" aria-label={rotulo} title={rotulo} className="flex h-5 overflow-hidden font-label text-[13px] leading-5 font-medium text-faint">
      {[...hora].map((c, i) => /\d/.test(c) ? (
        <span key={i} className="relative w-[0.68em] text-center">
          <AnimatePresence initial={false}>
            <motion.span key={c} className="absolute inset-0" initial={{ y: 10, opacity: 0, filter: "blur(2px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }} exit={{ y: -10, opacity: 0, filter: "blur(2px)" }} transition={{ duration: 0.22 }}>{c}</motion.span>
          </AnimatePresence>
        </span>
      ) : <span key={i} className="whitespace-pre">{c}</span>)}
    </span>
  )
}

/* ───────── vista: perfil ───────── */
const VITRINE: { id: string; el: ReactNode }[] = [
  { id: "radar", el: <img src={asset("work/radar.webp")} alt="" className="size-full object-cover" /> },
  { id: "pangiz", el: (
    <span className="flex size-full items-start justify-center gap-5 bg-[#d9dce2] pt-7 dark:bg-stage">
      {["projecao", "cartoes"].map((n) => <img key={n} src={asset(`work/pangiz-${n}.webp`)} alt="" className="w-[27%] rounded-[12px]" />)}
    </span>
  ) },
  { id: "redes", el: <img src={asset("work/redes.webp")} alt="" className="size-full object-cover" /> },
  { id: "cicle", el: <span className="grid size-full place-items-center bg-[#ececee] dark:bg-stage"><img src={asset("work/cicle.webp")} alt="" className="w-[74%]" /></span> },
]

/** Telas dos projetos passando sozinhas; cada uma sobe por cima da anterior. */
function Vitrine({ ativa, rotulo, onAbrir }: { ativa: boolean; rotulo: string; onAbrir: () => void }) {
  const [i, setI] = useState(0)
  const [pausa, setPausa] = useState(false)
  const parado = useReducedMotion()
  useEffect(() => {
    if (!ativa || pausa || parado) return
    const id = window.setInterval(() => setI((n) => (n + 1) % VITRINE.length), 2600)
    return () => window.clearInterval(id)
  }, [ativa, pausa, parado])
  return (
    <button
      type="button" aria-label={rotulo}
      onClick={onAbrir}
      onPointerEnter={() => setPausa(true)} onPointerLeave={() => setPausa(false)} onFocus={() => setPausa(true)} onBlur={() => setPausa(false)}
      className={cn("seta-gatilho group/vitrine relative block aspect-[16/9] w-full cursor-pointer overflow-hidden rounded-[10px] bg-stage ring-1 ring-line dark:brightness-[.88]", foco)}
    >
      <AnimatePresence initial={false}>
        <motion.span
          key={VITRINE[i].id} className="absolute inset-0 block"
          initial={{ clipPath: "inset(100% 0 0 0)", zIndex: 1 }} animate={{ clipPath: "inset(0% 0 0 0)", zIndex: 1 }} exit={{ zIndex: 0, opacity: 0.999 }}
          transition={{ duration: 0.7, ease: [0.7, 0, 0.2, 1] }}
        >
          {VITRINE[i].el}
        </motion.span>
      </AnimatePresence>
      <span className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/45 px-4 py-2 font-label text-[14px] leading-5 font-semibold text-white backdrop-blur-[6px] transition-transform duration-200 group-hover/vitrine:scale-105 group-active/vitrine:scale-95"><Seta de={ArrowUpIcon} para={ArrowUpIcon}>{rotulo}</Seta></span>
    </button>
  )
}

/** Contribuições do GitHub por semana; os números vêm de scripts/github/contribuicoes.mjs. */
function Contribuicoes() {
  const lang = useLang()
  const t = PERFIL[lang]
  const { semanas, total } = contribuicoes
  const soma = semanas.reduce((s, w) => s + w.n, 0)
  const cor = (n: number) => n === 0 ? "bg-chip-2" : n < 3 ? "bg-accent/35" : n < 7 ? "bg-accent/55" : n < 12 ? "bg-accent/75" : "bg-accent"
  const data = (d: string) => new Date(d + "T00:00Z").toLocaleDateString(lang === "pt" ? "pt-BR" : "en-US", { timeZone: "UTC", month: "short", day: "numeric" })
  const linha = "flex justify-between font-label text-[13px] leading-5 font-medium text-faint"
  return (
    <a href={GITHUB} target="_blank" rel="noreferrer" aria-label={`github: ${t.semanas}, ${t.contribuicoes(soma)}`} className={cn("mt-5 block rounded-[6px] lg:mt-7", foco)}>
      <span className="flex gap-[3px] sm:gap-1" aria-hidden="true">
        {semanas.map((w) => (
          <span key={w.inicio} className="group/barra relative grow">
            <span className={cn("block h-6 rounded-[3px] transition-transform duration-150 group-hover/barra:-translate-y-0.5", cor(w.n))} />
            <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 hidden -translate-x-1/2 rounded-[5px] bg-chip px-2 py-1 font-label text-[11px] leading-[15px] whitespace-nowrap text-ink-2 group-hover/barra:block">{t.semanaDe} {data(w.inicio)}<br />{t.contribuicoes(w.n)}</span>
          </span>
        ))}
      </span>
      <span className={cn(linha, "mt-4")}><span>{t.semanas}</span><span>{t.contribuicoes(soma)}</span></span>
      <span className="my-3 block border-t border-dotted border-edge" />
      <span className={linha}><span>{t.ano}</span><span>{t.contribuicoes(total)}</span></span>
    </a>
  )
}

const LINKS = { seduc: "https://rondonia.ro.gov.br/seduc/", afya: "https://www.saolucas.edu.br", email: `mailto:${EMAIL}`, instagram: INSTAGRAM }

function Frase({ partes, abrir }: { partes: Trecho[]; abrir: (v: Vista) => void }) {
  const cls = cn("cursor-pointer whitespace-nowrap rounded-[2px] font-semibold text-ink-2 underline decoration-edge decoration-dotted underline-offset-[5px] transition-colors hover:decoration-ink-2", foco)
  return (
    <p>
      {partes.map((p, i) => {
        if (typeof p === "string") return p
        const [texto, para] = p
        return para === "skills" || para === "stack"
          ? <button key={i} type="button" className={cls} onClick={() => abrir(para)}>{texto}</button>
          : <a key={i} className={cls} href={LINKS[para]} target={para === "email" ? undefined : "_blank"} rel="noreferrer">{texto}</a>
      })}
    </p>
  )
}

const ICONES_EXP = [NetworkIcon, GraduationCapIcon, CertificateIcon]

function Perfil({ ativa, abrir, onTrabalhos }: { ativa: boolean; abrir: (v: Vista) => void; onTrabalhos: () => void }) {
  const lang = useLang()
  const t = PERFIL[lang]
  return (
    // no celular as colunas se desfazem e a ordem é a do ch.sh: telas, bio, experiência, contato
    <div className="flex flex-col gap-y-9 lg:grid lg:grid-cols-2 lg:gap-x-20">
      <div className="contents lg:block lg:space-y-12">
        <div className="space-y-3 font-label text-[15px] leading-6 font-medium text-soft max-lg:order-2 max-lg:-mt-2 lg:space-y-3.5 lg:leading-[26px]">
          {t.bio.map((partes, i) => <Frase key={i} partes={partes} abrir={abrir} />)}
        </div>
        <div className="max-lg:order-3">
          <Titulo>{t.experiencia.titulo}</Titulo>
          <div className="mt-5 space-y-4">
            {t.experiencia.itens.map((e, i) => <Linha key={e.nome} icone={ICONES_EXP[i]} nome={e.nome} sub={e.sub} fim={e.quando} />)}
          </div>
        </div>
      </div>
      <div className="contents lg:block lg:space-y-12">
        <div className="max-lg:order-1"><Vitrine ativa={ativa} rotulo={t.verTrabalhos} onAbrir={onTrabalhos} /><Contribuicoes /></div>
        <div className="max-lg:order-4">
          <Titulo>{t.contato.titulo}</Titulo>
          <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4">
            <Linha icone={GithubLogoIcon} nome="github" sub="vhbrilhante" href={GITHUB} />
            <Linha icone={InstagramLogoIcon} nome="instagram" sub="@brilhantevh" href={INSTAGRAM} />
            <Linha icone={LinkedinLogoIcon} nome="linkedin" sub={t.contato.linkedin} href={LINKEDIN} />
            <Linha icone={ReadCvLogoIcon} nome={t.contato.curriculo} sub="pdf" href={CURRICULO[lang]} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ───────── vista: skills ───────── */
function Skills() {
  const t = PERFIL[useLang()]
  const lista = ({ titulo, itens }: typeof t.pratica) => (
    <div>
      <Titulo>{titulo}</Titulo>
      <ul className="mt-5 space-y-[18px]">
        {itens.map((s) => (
          <li key={s.nome} className="flex gap-3 font-label text-[14px] leading-[22px] font-medium">
            <FileTextIcon className="mt-[3px] size-4 shrink-0 text-muted" aria-hidden="true" />
            <span><span className="block font-semibold text-ink-2">{s.nome}</span><span className="block text-muted">{s.sub}</span></span>
          </li>
        ))}
      </ul>
    </div>
  )
  return (
    <div className="grid gap-x-20 gap-y-12 lg:grid-cols-2">
      {lista(t.pratica)}
      <div className="space-y-10">{lista(t.estudando)}{lista(t.idiomas)}</div>
    </div>
  )
}

/* ───────── vista: stack ───────── */
function Stack() {
  const t = PERFIL[useLang()]
  const [id, setId] = useState(t.stackListas[0].id)
  const [modo, setModo] = useState<"grade" | "linhas">("grade")
  const atual = t.stackListas.find((l) => l.id === id)!
  const botaoModo = (m: typeof modo, I: Icon, rotulo: string) => (
    <button type="button" aria-label={rotulo} title={rotulo} aria-pressed={modo === m} onClick={() => setModo(m)} className={cn("cursor-pointer rounded-[4px] p-0.5 transition-colors hover:text-ink-2", foco, modo === m ? "text-ink-2" : "text-faint")}><I className="size-4" weight={modo === m ? "fill" : "regular"} /></button>
  )
  return (
    <div className="grid gap-x-10 gap-y-10 lg:grid-cols-[230px_1fr]">
      <div>
        <Titulo>{t.listas}</Titulo>
        <div className="mt-4 grid grid-cols-2 gap-0.5 lg:-ml-3 lg:grid-cols-1">
          {t.stackListas.map((l) => (
            <button key={l.id} type="button" aria-pressed={l.id === id} onClick={() => { setId(l.id); logEvent("stack", l.nome, "DEBUG") }}
              className={cn("flex h-9 cursor-pointer items-center justify-between rounded-[7px] px-3 font-label text-[14px] font-medium transition-colors", foco, l.id === id ? "bg-chip font-semibold text-ink-2" : "text-muted hover:text-ink-2")}>
              {l.nome}<span className="text-[13px] font-medium text-faint">{l.itens.length}</span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <Titulo fim={<span className="flex gap-1.5">{botaoModo("grade", SquaresFourIcon, t.grade)}{botaoModo("linhas", ListIcon, t.linhas)}</span>}>{t.ferramentas}</Titulo>
        <motion.ul key={id + modo} className={cn("mt-5", modo === "grade" ? "grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3" : "divide-y divide-dotted divide-edge")}
          initial="fora" animate="dentro" variants={{ dentro: { transition: { staggerChildren: 0.035 } } }}>
          {atual.itens.map((f) => (
            <motion.li key={f.nome} variants={{ fora: { opacity: 0, y: 6 }, dentro: { opacity: 1, y: 0 } }} transition={{ duration: 0.25 }}
              className={cn("group/item font-label text-[14px] leading-5 font-medium", modo === "linhas" && "flex items-center gap-3 py-2.5")}>
              {modo === "grade"
                ? <span className="grid h-[84px] place-items-center rounded-[10px] bg-chip text-ink-2 transition-colors group-hover/item:bg-chip-2"><MarcaIcon marca={f.marca} className="size-7 transition-transform duration-200 group-hover/item:scale-110" /></span>
                : <MarcaIcon marca={f.marca} className="size-4 shrink-0 text-ink-2" />}
              <span className={cn("block font-semibold text-ink-2", modo === "grade" && "mt-2.5")}>{f.nome}</span>
              <span className={cn("block text-[13px] text-muted", modo === "linhas" && "ml-auto")}>{f.sub}</span>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </div>
  )
}

/* ───────── seção ───────── */
export function Profile({ onTrabalhos }: { onTrabalhos: () => void }) {
  const t = PERFIL[useLang()]
  const [vista, setVista] = useState<Vista>("perfil")
  const abrir = (v: Vista) => { setVista(v); logEvent("profile", `${v === "perfil" ? "profile" : v} opened`, "INFO") }
  const vistas: { v: Vista; el: ReactNode }[] = [
    { v: "perfil", el: <Perfil ativa={vista === "perfil"} abrir={abrir} onTrabalhos={onTrabalhos} /> }, { v: "skills", el: <Skills /> }, { v: "stack", el: <Stack /> },
  ]
  const aba = (v: "skills" | "stack", I: Icon) => (
    <Dica texto={t[v]}>
      <button type="button" aria-label={t[v]} aria-pressed={vista === v} onClick={() => abrir(vista === v ? "perfil" : v)} className={cn("grid size-8 cursor-pointer place-items-center rounded-[7px] transition-colors hover:text-ink-2", foco, vista === v ? "text-ink-2" : "text-faint")}>
        <I className="size-[18px]" weight={vista === v ? "fill" : "regular"} />
      </button>
    </Dica>
  )
  return (
    <section id="profile" className="mx-auto mt-16 max-w-[1000px] px-5 md:mt-[190px]">
      <header className="grid items-end gap-x-20 gap-y-3 lg:grid-cols-2">
        <button type="button" onClick={() => abrir("perfil")} disabled={vista === "perfil"} className={cn("seta-gatilho justify-self-start rounded-[4px] text-left font-label text-[15px] leading-6 enabled:cursor-pointer", foco)}>
          <span className="block font-semibold text-ink-2">victor brilhante</span>
          <span className="block font-medium text-faint">{vista === "perfil" ? t.papel : <Seta de={ArrowUUpLeftIcon} para={ArrowLeftIcon}>{t.voltar}</Seta>}</span>
        </button>
        <div className="flex items-center justify-between">
          <div className="-ml-[7px] flex gap-1">{aba("skills", FilesIcon)}{aba("stack", StarIcon)}</div>
          <Relogio rotulo={t.hora} />
        </div>
      </header>
      <div className="mt-5 grid lg:mt-9">
        {vistas.map(({ v, el }) => (
          <div key={v} inert={vista !== v} className={cn("col-start-1 row-start-1 min-w-0 transition-[opacity,filter,visibility] duration-300 motion-reduce:transition-none", vista === v ? "opacity-100 delay-100" : "invisible opacity-0 blur-[3px] max-lg:hidden")}>{el}</div>
        ))}
      </div>
    </section>
  )
}
