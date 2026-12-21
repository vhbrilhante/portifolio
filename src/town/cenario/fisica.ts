/*
 * Física dos fios. Cada fio é uma corda presa nos dois postes, dividida em nós
 * de 4 px de arte. `u` é quanto cada nó desceu em relação à curva de repouso.
 *
 * Um pássaro pousado é peso constante no nó dele; pousar e decolar também dão
 * um tranco. A onda corre pelo fio, bate no poste e volta, então quem estiver
 * pousado no mesmo vão balança junto.
 */
import fios from "./fios.json"

const NO = 4
const PASSO = 1 / 240
/** Quanto maior, mais rápido o fio oscila. */
const TENSAO = 24000
/** Quanto maior, mais cedo ele para. */
const FREIO = 1.7
/** Alisa ondas curtas, que em pixel art viram serrilhado. */
const RIGIDEZ = 34
/** Peso de um pássaro no meio de um vão de 250 px: uns 4 px de arte. */
const PESO = 7800

export type Fio = {
  id: string; x0: number; x1: number; n: number
  repouso: Float32Array; u: Float32Array; v: Float32Array; carga: Float32Array
}

export const FIOS: Fio[] = Object.entries(fios as unknown as Record<string, [number, number][]>).map(([id, pts]) => {
  const x0 = pts[0][0], x1 = pts[pts.length - 1][0]
  const n = Math.round((x1 - x0) / NO)
  const repouso = new Float32Array(n + 1)
  for (let i = 0; i <= n; i++) {
    const p = (i / n) * (pts.length - 1), k = Math.min(Math.floor(p), pts.length - 2)
    repouso[i] = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * (p - k)
  }
  return { id, x0, x1, n, repouso, u: new Float32Array(n + 1), v: new Float32Array(n + 1), carga: new Float32Array(n + 1) }
})
const POR_ID = new Map(FIOS.map((f) => [f.id, f]))
export const fio = (id: string) => POR_ID.get(id)!

const ler = (f: Fio, a: Float32Array, x: number) => {
  const p = Math.min(Math.max(((x - f.x0) / (f.x1 - f.x0)) * f.n, 0), f.n - 0.001), i = Math.floor(p)
  return a[i] + (a[i + 1] - a[i]) * (p - i)
}
export const alturaDoFio = (f: Fio, x: number) => ler(f, f.repouso, x) + ler(f, f.u, x)
export const velocidadeDoFio = (f: Fio, x: number) => ler(f, f.v, x)

/** Divide `valor` entre os dois nós vizinhos de x. */
const espalhar = (f: Fio, a: Float32Array, x: number, valor: number) => {
  const p = Math.min(Math.max(((x - f.x0) / (f.x1 - f.x0)) * f.n, 1), f.n - 1.001), i = Math.floor(p)
  a[i] += valor * (1 - (p - i))
  a[i + 1] += valor * (p - i)
}

/** Tranco: positivo empurra pra baixo. */
export function tranco(f: Fio, x: number, forca: number) {
  for (let k = -3; k <= 3; k++) {
    const px = x + k * NO
    if (px > f.x0 + NO && px < f.x1 - NO) espalhar(f, f.v, px, forca * Math.exp(-(k * k) / 4))
  }
}

/** Põe o peso dos pássaros pousados; chamar uma vez por quadro. */
export function pesar(pousados: { fio: Fio; x: number }[]) {
  for (const f of FIOS) f.carga.fill(0)
  for (const p of pousados) espalhar(p.fio, p.fio.carga, p.x, PESO)
}

export function simular(segundos: number) {
  const passos = Math.max(1, Math.round(segundos / PASSO))
  for (const f of FIOS) {
    const { u, v, carga, n } = f
    // vãos em repouso e sem peso não precisam de conta
    let vivo = false
    for (let i = 1; i < n && !vivo; i++) vivo = carga[i] !== 0 || Math.abs(u[i]) > 0.02 || Math.abs(v[i]) > 0.2
    if (!vivo) { u.fill(0); v.fill(0); continue }
    for (let s = 0; s < passos; s++) {
      let vAnt = v[0]
      for (let i = 1; i < n; i++) {
        const vi = v[i]
        const a = TENSAO * (u[i - 1] - 2 * u[i] + u[i + 1]) + RIGIDEZ * (vAnt - 2 * vi + v[i + 1]) - FREIO * vi + carga[i]
        vAnt = vi
        v[i] = vi + a * PASSO
      }
      for (let i = 1; i < n; i++) u[i] += v[i] * PASSO
    }
  }
}
