/*
 * Rodapé da town em pixel art: a v2 do Gemini numa grade real de 960x260.
 *
 * O fundo vem de fundo.png (gerado por scripts/town/gera_cenario.py), onde cada
 * pixel é um índice de cor. Por isso dia e noite são só duas paletas do mesmo
 * desenho. Fios, pássaros, pacotes, LEDs e estrelas são desenhados por cima, na
 * mesma grade, e o resultado é ampliado sem suavizar.
 */
import { useEffect, useRef, useState } from "react"
import { sfx } from "@/lib/sfx"
import { logEvent } from "../log-bus"
import fundoUrl from "./fundo.png?inline"
import { alturaDoFio, FIOS, fio, simular } from "./fisica"
import { Bando } from "./passaros"
import { SPRITES } from "./sprites"

const W = 960
const H = 260
/** Céu a mais acima do desenho, para os pássaros voarem sem serem cortados. */
const TOPO = 54
const HT = H + TOPO

type Cor = [number, number, number]
type Paleta = { papel: Cor; leve: Cor; tinta: Cor; azul: Cor; luz: Cor; rack: Cor }
/** Mesmas cores de .town-day e .town-night no index.css. */
const DIA: Paleta = { papel: [247, 247, 247], leve: [160, 167, 182], tinta: [29, 36, 51], azul: [15, 67, 255], luz: [247, 247, 247], rack: [29, 36, 51] }
const NOITE: Paleta = { papel: [14, 18, 27], leve: [74, 85, 114], tinta: [201, 209, 226], azul: [125, 151, 255], luz: [255, 217, 120], rack: [24, 31, 50] }
const css = (c: Cor) => `rgb(${c.map(Math.round).join(" ")})`
const mistura = (a: Cor, b: Cor, t: number): Cor => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

/** Janelas que acendem à noite: x, y, largura, altura e se o vidro é escuro no desenho. */
const JANELAS: [number, number, number, number, boolean][] = [
  [689, 180, 21, 13, false], [689, 214, 21, 20, false],
  [542, 186, 6, 7, false], [560, 186, 6, 7, false],
  [448, 209, 11, 5, true], [473, 209, 12, 5, true],
  [573, 213, 12, 10, true], [595, 213, 12, 10, true], [623, 212, 5, 4, true],
]
const RACKS: [number, number][] = [[724, 180], [724, 213]]
const LUMINARIAS = [118, 617, 846]
/** Trechos em que o fio passa por trás de outra coisa. */
const ATRAS: Record<string, [number, number]> = { a1: [339, 394], b1: [339, 394], c3: [684, 718] }
const PACOTES = [["c1", 7], ["a2", 9], ["c3", 8], ["a3", 11], ["c0", 6], ["c4", 6.5]] as const
const sorte = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) }
const ESTRELAS = Array.from({ length: 70 }, (_, i) => ({ x: Math.floor(sorte(i + 1) * W), y: 4 - TOPO + Math.floor(sorte(i + 200) * 165), f: sorte(i + 400) * 6 }))
const TORRE = { x: 807, y: 33 }

function pintar(indices: Uint8Array, p: Paleta, noite: boolean) {
  const c = document.createElement("canvas")
  c.width = W; c.height = H
  const g = c.getContext("2d")!
  const img = g.createImageData(W, H)
  const cores = [null, p.papel, p.leve, p.tinta, p.azul]
  const por = (i: number, cor: Cor) => { img.data.set(cor, i * 4); img.data[i * 4 + 3] = 255 }
  for (let i = 0; i < indices.length; i++) { const cor = cores[indices[i]]; if (cor) por(i, cor) }
  if (noite) {
    for (const [x, y, w, h, escuro] of JANELAS)
      for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) {
        const i = yy * W + xx, traco = indices[i] === 3
        por(i, traco === escuro ? p.luz : [58, 48, 40])
      }
  }
  g.putImageData(img, 0, 0)
  for (const [x, y] of RACKS) {
    g.fillStyle = css(p.rack)
    g.fillRect(x, y, 31, 14)
    g.fillStyle = css(p.leve)
    g.fillRect(x + 10, y, 1, 14); g.fillRect(x + 20, y, 1, 14)
  }
  if (noite) {
    // cone de luz pontilhado embaixo de cada luminária
    g.fillStyle = css(p.luz)
    for (const lx of LUMINARIAS) {
      g.fillRect(lx - 2, 162, 5, 1)
      for (let d = 1; d < 74; d++) {
        const meia = 3 + d * 0.3, falha = d < 20 ? 2 : d < 46 ? 4 : 8
        for (let x = Math.ceil(-meia); x <= meia; x++)
          if ((x + 80 + d * (falha === 2 ? 1 : 2)) % falha === 0 && d % (falha === 8 ? 2 : 1) === 0) g.fillRect(lx + x, 163 + d, 1, 1)
      }
    }
  }
  return c
}

function desenharSprite(g: CanvasRenderingContext2D, nome: keyof typeof SPRITES, x: number, y: number, olha: number, cor: Record<string, string>) {
  const { rows, ax, ay } = SPRITES[nome]
  const px = Math.round(x), py = Math.round(y)
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length;) {
      let k = i + 1
      while (k < r.length && r[k] === r[i]) k++
      if (r[i] !== ".") {
        g.fillStyle = cor[r[i]]
        g.fillRect(olha > 0 ? px + i - ax : px + ax - k + 1, py + j - ay, k - i, 1)
      }
      i = k
    }
  })
}

/** Pixels de tela por pixel de arte. No desktop é inteiro (2x), como na v2. */
const escalaPara = (largura: number) => (largura < 640 ? 4 / 3 : largura < 1024 ? 1.5 : Math.max(2, largura / W))

export function PixelTown({ night, onOpenNoc, labels }: {
  night: boolean; onOpenNoc: () => void
  labels: { towers: string; noc: string; tower: string; birds: string }
}) {
  const caixa = useRef<HTMLDivElement>(null)
  const tela = useRef<HTMLCanvasElement>(null)
  const noite = useRef(night)
  const acordar = useRef<() => void>(() => {})
  const torrePerto = useRef(false)
  const [largura, setLargura] = useState(() => window.innerWidth)
  const s = escalaPara(largura)

  useEffect(() => { noite.current = night; acordar.current() }, [night])

  useEffect(() => {
    const el = caixa.current!, cv = tela.current!
    const g = cv.getContext("2d")!
    const baixa = document.createElement("canvas")
    baixa.width = W; baixa.height = HT
    const b = baixa.getContext("2d")!
    const bando = new Bando()
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)")
    let fundos: [HTMLCanvasElement, HTMLCanvasElement] | null = null
    let ceu: Uint8Array | null = null
    let raf = 0, antes = 0, relogio = 0, mix = noite.current ? 1 : 0, naTela = true, morto = false
    let vista = { x: 0, w: W, k: 2 }

    const medir = () => {
      const w = el.clientWidth
      if (!w) return
      setLargura(w)
      const e = escalaPara(w), dpr = window.devicePixelRatio || 1
      const esq = w / 2 - (W / 2) * e
      const x = Math.max(0, Math.floor(-esq / e))
      const vw = Math.min(W - x, Math.ceil(w / e) + 1)
      const k = Math.ceil(e * dpr - 0.01)
      vista = { x, w: vw, k }
      cv.width = vw * k; cv.height = HT * k
      cv.style.width = `${vw * e}px`; cv.style.height = `${HT * e}px`; cv.style.top = `${-TOPO * e}px`
      cv.style.left = `${Math.round((esq + x * e) * dpr) / dpr}px`
      bando.visivel = [x, x + vw]
      desenhar()
    }

    const desenhar = () => {
      if (!fundos || !ceu) return
      const c = (nome: keyof Paleta) => css(mistura(DIA[nome], NOITE[nome], mix))
      b.setTransform(1, 0, 0, 1, 0, 0)
      b.clearRect(0, 0, W, HT)
      b.translate(0, TOPO)

      if (mix > 0) {
        b.globalAlpha = mix
        for (const e of ESTRELAS) {
          if (e.y >= 0 && ceu[e.y * W + e.x] !== 0) continue
          b.fillStyle = Math.sin(relogio * 1.7 + e.f * 2) > -0.5 ? css(NOITE.tinta) : css(NOITE.leve)
          b.fillRect(e.x, e.y, 1, 1)
        }
        b.fillStyle = css(NOITE.luz)
        for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++)
          if (x * x + y * y <= 85 && (x - 4) ** 2 + (y + 3) ** 2 > 66) b.fillRect(700 + x, 34 + y, 1, 1)
        b.globalAlpha = 1
      }

      // o fundo do dia fica por baixo durante a troca, para nada piscar
      if (mix < 1) b.drawImage(fundos[0], 0, 0)
      if (mix > 0) { b.globalAlpha = mix; b.drawImage(fundos[1], 0, 0); b.globalAlpha = 1 }

      // LEDs do noc
      const tic = Math.floor(relogio * 5)
      RACKS.forEach(([rx, ry], r) => {
        for (let col = 0; col < 3; col++) for (let l = 0; l < 4; l++) {
          const x = rx + 2 + col * 10, y = ry + 2 + l * 3, h = (r * 31 + col * 17 + l * 7) % 11
          b.fillStyle = c("azul")
          b.fillRect(x, y, 3 + ((h + (tic >> 2)) % 3), 1)
          if ((tic + h * 3) % 7 > 2) { b.fillStyle = h % 4 === 0 ? "rgb(255 190 70)" : "rgb(125 240 160)"; b.fillRect(x + 6, y, 1, 1) }
        }
      })

      // sinal da torre: arcos que se abrem
      const ritmo = torrePerto.current ? 2.6 : 1
      b.fillStyle = c("azul")
      if (Math.floor(relogio * 1.4 * ritmo) % 2 === 0) b.fillRect(TORRE.x - 1, TORRE.y - 1, 2, 2)
      const onda = (relogio * ritmo * 1.6) % 5
      for (let a = 0; a < 3; a++) {
        if (onda < a || onda > a + 2) continue
        const raio = 6 + a * 5
        for (let gr = -42; gr <= 42; gr += 60 / raio) {
          const dx = Math.round(Math.cos((gr * Math.PI) / 180) * raio), dy = Math.round(Math.sin((gr * Math.PI) / 180) * raio)
          b.fillRect(TORRE.x + dx, TORRE.y + dy, 1, 1); b.fillRect(TORRE.x - dx - 1, TORRE.y + dy, 1, 1)
        }
      }

      // fios: uma coluna por vez, com degraus de 1 px como na v2
      b.fillStyle = c("tinta")
      for (const f of FIOS) {
        const pula = ATRAS[f.id]
        let ini = Math.ceil(f.x0), ya = Math.round(alturaDoFio(f, ini))
        const fim = Math.floor(f.x1)
        for (let x = ini + 1; x <= fim + 1; x++) {
          const escondido = pula && x >= pula[0] && x <= pula[1]
          const y = x > fim || escondido ? NaN : Math.round(alturaDoFio(f, x))
          if (y === ya) continue
          if (!Number.isNaN(ya)) b.fillRect(ini, ya, x - ini, 1)
          ini = x; ya = y
        }
      }

      if (!parado.matches) {
        PACOTES.forEach(([id, dur], i) => {
          const f = fio(id), pula = ATRAS[id]
          for (let q = 0; q < 3; q++) {
            const x = f.x0 + (((relogio + i * 2.3) / dur) % 1) * (f.x1 - f.x0) - q * 3
            if (x < f.x0 + 4 || x > f.x1 - 4 || (pula && x > pula[0] && x < pula[1])) continue
            const y = Math.round(alturaDoFio(f, x))
            b.fillStyle = c("azul")
            if (q === 0) b.fillRect(Math.round(x) - 1, y - 1, 3, 3)
            else b.fillRect(Math.round(x), y, 2 - (q - 1), 1)
          }
        })
      }

      const cores = { "#": c("tinta"), o: c("papel"), "+": c("leve") }
      for (const p of bando.passaros) if (p.poleiro || p.voo) desenharSprite(b, p.sprite, p.x, p.y, p.olha, cores)

      g.imageSmoothingEnabled = false
      g.clearRect(0, 0, cv.width, cv.height)
      g.drawImage(baixa, vista.x, 0, vista.w, HT, 0, 0, cv.width, cv.height)
    }

    const quadro = (agora: number) => {
      raf = 0
      const dt = Math.min(0.05, (agora - antes) / 1000)
      if (dt < 0.014) { agendar(); return } // no máximo ~60 quadros por segundo
      antes = agora
      relogio += dt
      const alvo = noite.current ? 1 : 0
      mix = alvo > mix ? Math.min(alvo, mix + dt / 0.7) : Math.max(alvo, mix - dt / 0.7)
      bando.atualizar(dt)
      simular(dt)
      desenhar()
      agendar()
    }
    const agendar = () => { if (!raf && naTela && !morto && !parado.matches) raf = requestAnimationFrame(quadro) }
    acordar.current = () => {
      if (parado.matches) { mix = noite.current ? 1 : 0; desenhar() } else agendar()
    }

    const mexeu = (e: PointerEvent) => {
      if (parado.matches) return
      const r = cv.getBoundingClientRect(), esc = r.height / HT
      const n = bando.espantar((e.clientX - r.left) / esc + vista.x, (e.clientY - r.top) / esc - TOPO)
      if (n) { sfx.whoosh(); logEvent("town", n > 1 ? `${n} birds flew off the wire` : "a bird flew off the wire", "INFO") }
    }
    el.addEventListener("pointermove", mexeu)
    el.addEventListener("pointerdown", mexeu)

    const img = new Image()
    img.onload = () => {
      if (morto) return
      b.drawImage(img, 0, 0)
      const d = b.getImageData(0, 0, W, H).data
      ceu = Uint8Array.from({ length: W * H }, (_, i) => d[i * 4])
      fundos = [pintar(ceu, DIA, false), pintar(ceu, NOITE, true)]
      // começa com os fios já cedidos pelo peso de quem está pousado
      bando.atualizar(0)
      for (let i = 0; i < 60; i++) simular(0.1)
      bando.acompanhar()
      medir()
      antes = performance.now()
      agendar()
    }
    img.src = fundoUrl

    const ro = new ResizeObserver(medir)
    ro.observe(el)
    const io = new IntersectionObserver(([e]) => {
      const entrou = e.isIntersecting && !naTela
      naTela = e.isIntersecting
      if (entrou) { antes = performance.now(); bando.passear() }
      agendar()
    })
    io.observe(el)
    const mudouMov = () => { antes = performance.now(); acordar.current() }
    parado.addEventListener("change", mudouMov)
    return () => {
      morto = true
      cancelAnimationFrame(raf)
      ro.disconnect(); io.disconnect()
      parado.removeEventListener("change", mudouMov)
      el.removeEventListener("pointermove", mexeu)
      el.removeEventListener("pointerdown", mexeu)
    }
  }, [])

  /** Área em pixels de arte, posicionada por cima do canvas. */
  const area = (x: number, y: number, w: number, h: number) => ({
    left: `calc(50% + ${(x - W / 2) * s}px)`, top: y * s, width: w * s, height: h * s,
  })
  return (
    <div ref={caixa} className="relative w-full overflow-x-clip" style={{ height: H * s }}>
      <canvas ref={tela} role="img" aria-label="Porto Velho skyline" className="pointer-events-none absolute max-w-none" />
      <div className="absolute" style={area(176, 2, 218, 234)} title={labels.towers} />
      <div className="absolute" style={area(786, 30, 38, 184)} title={labels.tower}
        onPointerEnter={() => { torrePerto.current = true }} onPointerLeave={() => { torrePerto.current = false }} />
      <button type="button" className="absolute cursor-pointer rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--t-blue)]"
        style={area(676, 150, 91, 86)} title={labels.noc} aria-label={labels.noc} onClick={onOpenNoc} />
    </div>
  )
}

/* ───────── nuvens ───────── */
const BOLHAS = [[7, 9, 4], [13, 6, 5], [20, 7, 5], [26, 9, 4]]
const NUVEM = (() => {
  const dentro = (x: number, y: number) => y <= 12 && (BOLHAS.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r + 1) || (y >= 9 && x >= 5 && x <= 28))
  let cheio = "", borda = ""
  for (let y = 0; y < 14; y++) for (let x = 0; x < 34; x++) {
    if (!dentro(x, y)) continue
    const naBorda = !dentro(x - 1, y) || !dentro(x + 1, y) || !dentro(x, y - 1) || !dentro(x, y + 1)
    if (naBorda) borda += `M${x} ${y}h1v1h-1z`
    else cheio += `M${x} ${y}h1v1h-1z`
  }
  return { cheio, borda: `${borda}M10 9h3v1h-3zM18 5h2v1h-2z` }
})()

/** Nuvem na mesma grade do rodapé: `px` é o tamanho de cada pixel de arte. */
export function PixelCloud({ px = 2, className }: { px?: number; className?: string }) {
  return (
    <svg viewBox="0 0 34 14" width={34 * px} height={14 * px} shapeRendering="crispEdges" className={className} aria-hidden="true">
      <path d={NUVEM.cheio} fill="var(--t-fill)" />
      <path d={NUVEM.borda} fill="var(--t-cloud)" />
    </svg>
  )
}
