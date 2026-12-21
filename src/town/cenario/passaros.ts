/*
 * Comportamento dos pássaros: pousam nos fios e nos telhados, olham em volta,
 * bicam, dão pulinhos, trocam de fio e fogem do cursor (e depois voltam).
 */
import { alturaDoFio, fio, pesar, tranco, velocidadeDoFio, type Fio } from "./fisica"
import { BATIDA, type NomeSprite } from "./sprites"

type Poleiro = { fio?: Fio; x: number; y: number }
type Voo = { de: { x: number; y: number }; para: Poleiro | null; fim: { x: number; y: number }; c: { x: number; y: number }; t: number; dur: number }
export type Passaro = {
  x: number; y: number; olha: 1 | -1; sprite: NomeSprite
  poleiro: Poleiro | null; voo: Voo | null
  /** tempo até a próxima decisão; fora da tela, tempo até voltar */
  espera: number; gesto: number; pulo: number; puloDe: number; puloPara: number; bate: number; desde: number
}

/** Fios altos, onde eles pousam. Entre [x0, x1] para não ficar em cima de poste ou do tanque. */
const VAOS: [string, number, number][] = [
  ["a0", 20, 80], ["a1", 124, 172], ["b1", 262, 268], ["a2", 478, 616], ["b2", 484, 600], ["a3", 660, 780], ["b3", 664, 780], ["a4", 930, 950],
]
/** Pontas onde também dá pra pousar. */
const PONTAS: [number, number][] = [[216, 2], [303, 41], [366, 70], [420, 126], [636, 126], [702, 152], [594, 190], [865, 126]]

const acaso = (a: number, b: number) => a + Math.random() * (b - a)
const suave = (t: number) => t * t * (3 - 2 * t)
const INICIO: [string, number, 1 | -1][] = [
  ["a1", 148, 1], ["a2", 562, 1], ["a2", 577, -1], ["b2", 505, 1], ["a3", 700, -1], ["a3", 716, 1], ["a0", 48, 1],
]

export class Bando {
  passaros: Passaro[]
  /** faixa visível, em pixels de arte: eles preferem pousar onde dá pra ver */
  visivel: [number, number] = [0, 960]

  constructor() {
    this.passaros = INICIO.map(([id, x, olha]) => ({
      x, y: 0, olha, sprite: "parado", poleiro: { fio: fio(id), x, y: 0 }, voo: null,
      espera: acaso(2, 10), gesto: 0, pulo: 0, puloDe: x, puloPara: x, bate: 0, desde: 9,
    }))
    this.passaros.push({ ...this.passaros[0], x: 366, poleiro: { x: 366, y: 70 }, espera: acaso(4, 9) })
    this.acompanhar()
  }

  acompanhar() {
    for (const p of this.passaros) if (p.poleiro) p.y = p.poleiro.fio ? alturaDoFio(p.poleiro.fio, p.x) : p.poleiro.y
  }

  private livre(x: number, f: Fio | undefined, quem: Passaro) {
    return this.passaros.every((o) => {
      if (o === quem) return true
      const alvo = o.voo?.para ?? o.poleiro
      return !alvo || alvo.fio?.id !== f?.id || Math.abs((o.pulo > 0 ? o.puloPara : alvo.x) - x) > 13
    })
  }

  private escolher(quem: Passaro, longeDe?: { x: number; y: number }): Poleiro | null {
    const [v0, v1] = this.visivel
    for (let i = 0; i < 40; i++) {
      let alvo: Poleiro
      if (Math.random() < 0.78) {
        const [id, a, b] = VAOS[Math.floor(Math.random() * VAOS.length)]
        const x = Math.round(acaso(a, b)), f = fio(id)
        alvo = { fio: f, x, y: alturaDoFio(f, x) }
      } else {
        const [x, y] = PONTAS[Math.floor(Math.random() * PONTAS.length)]
        alvo = { x, y }
      }
      if (i < 30 && (alvo.x < v0 + 10 || alvo.x > v1 - 10)) continue
      if (Math.abs(alvo.x - quem.x) < 24) continue
      if (longeDe && Math.hypot(alvo.x - longeDe.x, alvo.y - longeDe.y) < 90) continue
      if (this.livre(alvo.x, alvo.fio, quem)) return alvo
    }
    return null
  }

  private decolar(p: Passaro, para: Poleiro | null, pressa: boolean, fuga?: 1 | -1) {
    // empurra o fio pra baixo na saída; sem o peso, ele sobe e fica vibrando
    if (p.poleiro?.fio) tranco(p.poleiro.fio, p.x, pressa ? 95 : 70)
    const lado = fuga ?? (para && para.x < p.x ? -1 : 1)
    const fim = para ?? { x: p.x + lado * acaso(180, 300), y: -72 }
    const dist = Math.hypot(fim.x - p.x, fim.y - p.y)
    p.voo = {
      de: { x: p.x, y: p.y }, para, fim, t: 0, dur: Math.max(0.75, dist / (pressa ? 190 : 135)),
      c: { x: (p.x + fim.x) / 2 - (para ? 0 : lado * 40), y: Math.max(-30, Math.min(p.y, fim.y) - Math.min(46, 14 + dist * 0.16)) },
    }
    p.olha = fim.x < p.x ? -1 : 1
    p.poleiro = null
    p.gesto = p.pulo = 0
    p.bate = Math.random()
  }

  /** Espanta quem estiver perto do ponto. Devolve quantos fugiram. */
  espantar(x: number, y: number, raio = 24) {
    let n = 0
    for (const p of this.passaros) {
      if (!p.poleiro || p.desde < 0.6 || Math.hypot(p.x - x, p.y - 6 - y) > raio) continue
      const alvo = Math.random() < 0.5 ? this.escolher(p, { x, y }) : null
      this.decolar(p, alvo, true, alvo ? undefined : p.x < x ? -1 : 1)
      n++
    }
    return n
  }

  /** Um pássaro qualquer troca de fio agora. */
  passear() {
    const p = this.passaros.find((q) => q.poleiro && q.desde > 2)
    const alvo = p && this.escolher(p)
    if (p && alvo) this.decolar(p, alvo, false)
  }

  atualizar(dt: number) {
    for (const p of this.passaros) {
      p.desde += dt
      if (p.voo) this.voar(p, p.voo, dt)
      else if (p.poleiro) this.pousado(p, p.poleiro, dt)
      else if ((p.espera -= dt) <= 0) {
        // estava fora da tela: volta por um dos lados
        const lado = Math.random() < 0.5 ? -1 : 1
        const [v0, v1] = this.visivel
        p.x = lado < 0 ? v0 - 30 : v1 + 30
        p.y = acaso(0, 60)
        const alvo = this.escolher(p)
        if (alvo) this.decolar(p, alvo, false)
        else p.espera = 2
      }
    }
    pesar(this.passaros.flatMap((p) => (p.poleiro?.fio ? [{ fio: p.poleiro.fio, x: p.x }] : [])))
  }

  private voar(p: Passaro, v: Voo, dt: number) {
    v.t = Math.min(1, v.t + dt / v.dur)
    // o fio pode estar balançando: mira onde ele está agora
    if (v.para?.fio) v.fim.y = alturaDoFio(v.para.fio, v.para.x)
    const t = v.para ? suave(v.t) * 0.55 + v.t * 0.45 : v.t, r = 1 - t
    const y0 = p.y
    p.x = r * r * v.de.x + 2 * r * t * v.c.x + t * t * v.fim.x
    p.y = r * r * v.de.y + 2 * r * t * v.c.y + t * t * v.fim.y
    const caindo = (p.y - y0) / Math.max(dt, 0.001)
    // plana na descida, bate rápido ao subir e ao frear
    const freando = v.para !== null && v.t > 0.8
    if (caindo > 26 && !freando) p.sprite = "meio"
    else {
      p.bate = (p.bate + dt * (freando ? 6.5 : caindo < -20 ? 5.5 : 4.2)) % 1
      p.sprite = BATIDA[Math.floor(p.bate * BATIDA.length)]
    }
    if (v.t < 1) return
    p.voo = null
    p.desde = 0
    if (v.para) {
      p.poleiro = v.para
      p.x = v.para.x
      p.gesto = 0.28
      p.sprite = "agacha"
      p.espera = acaso(3, 11)
      if (v.para.fio) tranco(v.para.fio, p.x, 125)
    } else p.espera = acaso(2.5, 6)
  }

  private pousado(p: Passaro, pol: Poleiro, dt: number) {
    const chao = () => (pol.fio ? alturaDoFio(pol.fio, p.x) : pol.y)
    if (p.pulo > 0) {
      p.pulo = Math.max(0, p.pulo - dt / 0.24)
      const t = 1 - p.pulo
      p.x = p.puloDe + (p.puloPara - p.puloDe) * t
      p.y = chao() - Math.sin(t * Math.PI) * 5
      p.sprite = t < 0.75 ? "parado" : "agacha"
      if (p.pulo === 0) {
        pol.x = p.x = p.puloPara
        p.gesto = 0.14
        if (pol.fio) tranco(pol.fio, p.x, 45)
      }
      return
    }
    p.y = chao()
    const balanco = pol.fio ? Math.abs(velocidadeDoFio(pol.fio, p.x)) : 0
    if (p.gesto > 0) p.gesto -= dt
    else if (balanco > 32) { p.sprite = "equilibra"; p.gesto = 0.16 }
    else if (balanco > 16) { p.sprite = "agacha"; p.gesto = 0.12 }
    else if (p.sprite !== "parado") { p.sprite = "parado"; p.gesto = acaso(0.5, 2.2) }
    else {
      const g = Math.random()
      p.sprite = g < 0.4 ? "tras" : g < 0.7 ? "rabo" : "bica"
      p.gesto = p.sprite === "tras" ? acaso(0.4, 1.1) : 0.18
      if (g > 0.93) p.olha = p.olha === 1 ? -1 : 1
    }
    if ((p.espera -= dt) > 0) return
    p.espera = acaso(3, 11)
    if (pol.fio && Math.random() < 0.55) {
      const alvo = Math.round(p.x + p.olha * acaso(5, 9))
      const vao = VAOS.find(([id, a, b]) => id === pol.fio!.id && alvo >= a && alvo <= b)
      if (vao && this.livre(alvo, pol.fio, p)) {
        p.pulo = 1; p.puloDe = p.x; p.puloPara = alvo
        return
      }
      p.olha = p.olha === 1 ? -1 : 1
      return
    }
    const alvo = this.escolher(p)
    if (alvo) this.decolar(p, alvo, false)
  }
}
