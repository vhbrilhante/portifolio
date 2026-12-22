/*
 * Uma folha do caderno: malha com o contorno recortado da capa (medidas do
 * modelo do Blender, em cm) que gira em volta das argolas e entorta no caminho.
 */
import * as THREE from "three"

export const W = 10, H = 10.35
export const STEP_X = 1.42, STEP_Y = 5.28   // recorte de baixo, onde o pingente cai
export const DEPTH = 0.712                  // espessura do caderno fechado
export const AXIS_X = -0.1                  // centro das argolas; é em volta dele que a folha gira
export const AXIS_Z = -DEPTH / 2

const CORNER = 0.28, NOTCH_R = 0.18
const ROWS = 6

const round = (d: number, r: number) => (d < r ? r - Math.sqrt(Math.max(0, r * r - (r - d) ** 2)) : 0)

function top(x: number) {
  return -round(x, CORNER) - round(W - x, CORNER)
}
function bottom(x: number, notch: boolean) {
  if (!notch) return -H + round(x - STEP_X, CORNER) + round(W - x, CORNER)
  const d = x - (STEP_X - NOTCH_R)
  const fillet = d > 0 ? NOTCH_R - Math.sqrt(Math.max(0, NOTCH_R * NOTCH_R - d * d)) : 0
  return -STEP_Y + round(x, NOTCH_R) - fillet
}

/** O ponto (x, y) está em cima do papel? */
export function onPaper(x: number, y: number) {
  return x > 0 && x < W && y < 0 && y > (x < STEP_X ? -STEP_Y : -H)
}

function columns() {
  const xs: [number, boolean][] = []
  const span = (a: number, b: number, n: number, notch: boolean) => {
    for (let i = 0; i <= n; i++) xs.push([a + ((b - a) * i) / n, notch])
  }
  span(0, CORNER, 5, true)
  span(0.5, STEP_X - NOTCH_R, 3, true)
  span(STEP_X - NOTCH_R * 0.8, STEP_X, 4, true)
  span(STEP_X, STEP_X + CORNER, 5, false)      // coluna repetida: aqui a borda desce de uma vez
  span(2.1, W - 0.6, 20, false)
  span(W - CORNER, W, 6, false)
  return xs
}

export type LeafGeometry = { geometry: THREE.BufferGeometry; bend(p: number, curl: number): void }

/**
 * Grupos de material: 0 = frente, 1 = verso, 2 = corte do papel.
 * bend(p, curl): p = 0 deitada à direita, 1 = virada à esquerda; curl = quanto a ponta adianta (rad).
 */
export function leafGeometry(offset: number, thickness: number): LeafGeometry {
  const cols = columns()
  const pos: number[] = [], uv: number[] = [], index: number[] = []
  const side: number[] = []                      // +1 frente, -1 verso, 0/±2 corte (normal própria)
  const add = (x: number, y: number, front: boolean, kind: number) => {
    pos.push(x, y, front ? thickness / 2 : -thickness / 2)
    uv.push(front ? x / W : 1 - x / W, 1 + y / H)
    side.push(kind)
    return side.length - 1
  }
  const quad = (a: number, b: number, c: number, d: number) => index.push(a, b, c, a, c, d)
  const geometry = new THREE.BufferGeometry()

  for (const front of [true, false]) {
    const start = index.length
    const grid = cols.map(([x, notch]) => {
      const t = top(x), b = bottom(x, notch)
      return Array.from({ length: ROWS + 1 }, (_, r) => add(x, b + ((t - b) * r) / ROWS, front, front ? 1 : -1))
    })
    for (let i = 0; i + 1 < grid.length; i++) {
      if (cols[i][0] === cols[i + 1][0]) continue
      for (let r = 0; r < ROWS; r++) {
        const [a, b, c, d] = [grid[i][r], grid[i + 1][r], grid[i + 1][r + 1], grid[i][r + 1]]
        if (front) quad(a, b, c, d)
        else quad(a, d, c, b)
      }
    }
    geometry.addGroup(start, index.length - start, front ? 0 : 1)
  }

  // corte: contorno fechado, ligando a frente ao verso
  const start = index.length
  const loop = [
    ...cols.map(([x, n]) => [x, bottom(x, n)]),
    ...[...cols].reverse().map(([x]) => [x, top(x)]),
  ].filter(([x, y], i, all) => i === 0 || Math.hypot(x - all[i - 1][0], y - all[i - 1][1]) > 1e-5)
  const edgeNormal: number[] = []
  for (let i = 0; i < loop.length; i++) {
    const [x0, y0] = loop[i], [x1, y1] = loop[(i + 1) % loop.length]
    const l = Math.hypot(x1 - x0, y1 - y0) || 1
    const v = [add(x0, y0, false, 2), add(x1, y1, false, 2), add(x1, y1, true, 2), add(x0, y0, true, 2)]
    for (const k of v) { edgeNormal[k * 2] = (y1 - y0) / l; edgeNormal[k * 2 + 1] = -(x1 - x0) / l }
    quad(v[0], v[1], v[2], v[3])
  }
  geometry.addGroup(start, index.length - start, 2)

  const flat = new Float32Array(pos)
  const P = new THREE.BufferAttribute(new Float32Array(pos), 3)
  const N = new THREE.BufferAttribute(new Float32Array(pos.length), 3)
  geometry.setAttribute("position", P)
  geometry.setAttribute("normal", N)
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2))
  geometry.setIndex(index)

  // a curva é integrada ao longo da folha, uma vez para a borda de cima e outra para a de baixo
  const xs = [...new Set(cols.map(([x]) => x))]
  const slot = new Map(xs.map((x, i) => [Math.fround(x), i]))
  const curve = (p: number, curl: number) => {
    let x = 0, z = 0, s = AXIS_X
    return xs.map((end) => {
      const n = Math.max(1, Math.ceil((end - s) / 0.25)), ds = (end - s) / n
      let a = 0
      for (let i = 0; i < n; i++) {
        s += ds
        a = angle(s - ds / 2, p, curl)
        x += Math.cos(a) * ds; z += Math.sin(a) * ds
      }
      return [x, z, angle(end, p, curl)] as const
    })
  }
  const angle = (s: number, p: number, curl: number) => {
    const u = Math.max(0, (s - 0.9) / (W - 0.9))  // perto das argolas o papel não dobra
    return THREE.MathUtils.clamp(Math.PI * p + curl * u ** 1.25, 0, Math.PI)
  }

  const bend = (p: number, curl: number) => {
    const hi = curve(p, curl * 0.82), lo = curve(p, curl * 1.18)   // o canto de baixo puxa a folha
    for (let i = 0; i < side.length; i++) {
      const y = flat[i * 3 + 1], h = offset + flat[i * 3 + 2], k = -y / H
      const c = slot.get(flat[i * 3])!
      const x = hi[c][0] + (lo[c][0] - hi[c][0]) * k
      const z = hi[c][1] + (lo[c][1] - hi[c][1]) * k
      const a = hi[c][2] + (lo[c][2] - hi[c][2]) * k
      const cos = Math.cos(a), sin = Math.sin(a)
      P.setXYZ(i, AXIS_X + x - sin * h, y, AXIS_Z + z + cos * h)
      if (side[i] === 2) N.setXYZ(i, edgeNormal[i * 2] * cos, edgeNormal[i * 2 + 1], edgeNormal[i * 2] * sin)
      else N.setXYZ(i, -sin * side[i], 0, cos * side[i])
    }
    P.needsUpdate = N.needsUpdate = true
  }
  bend(0, 0)
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(AXIS_X, -H / 2, AXIS_Z), 14)
  return { geometry, bend }
}
