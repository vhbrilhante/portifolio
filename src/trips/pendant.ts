/*
 * Pingente de jade pendurado na argola: uma corrente de pontos (Verlet) com
 * gravidade, atrito, colisão com o caderno e o puxão do mouse. O disco, as
 * contas e o latão são peças rígidas; o cordão e a borla dobram com os ossos.
 * A luz já vem bakeada do Blender (cor por vértice + textura do disco).
 */
import * as THREE from "three"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js"
import { DEPTH, H, STEP_X, STEP_Y, W } from "./leaf"

const ANCHOR = new THREE.Vector3(-0.41, -3.85, -0.356)          // onde a laçada abraça a argola no modelo
const JOINTS = [-3.85, -6.2, -9.4, -10.55, -11.6, -12.7, -13.75] // laçada, nó, disco, latão, borla
const INV_MASS = [0, 0.7, 0.35, 0.6, 1.4, 1.6, 1.8]
const REST_YAW = THREE.MathUtils.degToRad(18)
const GRAVITY = 300, STEP = 1 / 120
const DOWN = new THREE.Vector3(0, -1, 0), UP = new THREE.Vector3(0, 1, 0)

export type Grab = { joint: number; point: THREE.Vector3 }

export class Pendant {
  group = new THREE.Group()
  /** ângulo de descanso em volta do cordão */
  twistTarget = 0
  grab: Grab | null = null
  breeze = 1
  private p = JOINTS.map((y) => new THREE.Vector3(ANCHOR.x, y, ANCHOR.z))
  private old = this.p.map((v) => v.clone())
  private bones = JOINTS.slice(0, -1).map(() => new THREE.Bone())
  private twist = 0
  private twistV = 0
  private time = 0
  private rest = 0
  private a = new THREE.Vector3()
  private b = new THREE.Vector3()
  private q = new THREE.Quaternion()

  static async load(base: string) {
    const tl = new THREE.TextureLoader()
    // O modelo vai dentro de um .js à parte (?inline) e é decodificado aqui, sem fetch:
    // a prévia do Claude não serve .glb e bloqueia fetch de "data:".
    const model = import("./pingente.glb?inline").then(({ default: uri }) => {
      const bytes = Uint8Array.from(atob(uri.slice(uri.indexOf(",") + 1)), (c) => c.charCodeAt(0))
      return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer, "")
    })
    const [gltf, light, normal] = await Promise.all([
      model,
      tl.loadAsync(`${base}disco-luz.webp`), tl.loadAsync(`${base}disco-normal.webp`),
    ])
    light.colorSpace = THREE.SRGBColorSpace
    for (const t of [light, normal]) { t.flipY = false; t.anisotropy = 8 }
    return new Pendant(gltf.scene, light, normal)
  }

  private constructor(model: THREE.Object3D, light: THREE.Texture, normal: THREE.Texture) {
    const mats = materials(light, normal)
    this.bones.forEach((b, i) => { b.position.set(ANCHOR.x, JOINTS[i], ANCHOR.z); this.group.add(b) })
    this.group.updateMatrixWorld(true)
    model.updateMatrixWorld(true)
    const skeleton = new THREE.Skeleton(this.bones)
    const meshes: THREE.Mesh[] = []
    model.traverse((o) => { if (o instanceof THREE.Mesh) meshes.push(o) })
    for (const m of meshes) {
      const name = (m.material as THREE.Material).name
      m.material = mats[name] ?? m.material
      m.castShadow = true
      m.frustumCulled = false
      const rigid = name === "Disco" || name === "Jade" ? 1 : name.startsWith("Lat") ? 2 : -1
      if (rigid >= 0) this.bones[rigid].attach(m)
      else {
        const s = new THREE.SkinnedMesh(weighted(m), m.material)
        s.castShadow = true
        s.frustumCulled = false
        s.bind(skeleton, new THREE.Matrix4())
        this.group.add(s)
      }
    }
  }

  /** Coloca o pingente parado embaixo da argola. */
  settle(hook: THREE.Vector3) {
    JOINTS.forEach((y, i) => { this.p[i].set(hook.x, hook.y + y - JOINTS[0], hook.z); this.old[i].copy(this.p[i]) })
    this.twist = this.twistTarget
  }

  /** Vento de página virando, ou um peteleco. */
  push(x: number, z: number, spin = 0) {
    for (let i = 1; i < this.p.length; i++) { this.old[i].x -= x * STEP; this.old[i].z -= z * STEP }
    this.twistV += spin
  }

  /** Junta mais perto de um ponto no plano da tela, se o ponto estiver em cima do pingente. */
  hit(point: THREE.Vector3): number | null {
    let best: number | null = null, bestD = Infinity
    for (let i = 0; i + 1 < this.p.length; i++) {
      const a = this.p[i], b = this.p[i + 1]
      const t = THREE.MathUtils.clamp(((point.x - a.x) * (b.x - a.x) + (point.y - a.y) * (b.y - a.y)) / ((b.x - a.x) ** 2 + (b.y - a.y) ** 2 || 1), 0, 1)
      const d = Math.hypot(point.x - a.x - t * (b.x - a.x), point.y - a.y - t * (b.y - a.y))
      if (d < (i === 1 ? 1.35 : 0.8) && d < bestD) { bestD = d; best = t > 0.5 || i === 0 ? i + 1 : i }
    }
    return best
  }

  get depth() { return this.p[2].z }

  update(dt: number, hook: THREE.Vector3, book: THREE.Object3D, opened: number) {
    this.rest = Math.min(this.rest + dt, STEP * 6)
    const from = this.p[0].clone()
    const n = Math.floor(this.rest / STEP)
    for (let k = 1; k <= n; k++) {
      this.p[0].lerpVectors(from, hook, k / n)
      this.step(book, opened)
    }
    this.rest -= n * STEP
    this.pose()
  }

  private step(book: THREE.Object3D, opened: number) {
    const { p, old, a, b } = this
    this.time += STEP
    const t = this.time
    const wind = this.breeze * (Math.sin(t * 0.9) + 0.6 * Math.sin(t * 2.3 + 1)) * 2.2
    for (let i = 1; i < p.length; i++) {
      a.copy(p[i]).sub(old[i]).multiplyScalar(0.9915)
      old[i].copy(p[i])
      p[i].add(a)
      p[i].y -= GRAVITY * STEP * STEP
      p[i].x += wind * STEP * STEP * i
      p[i].z += wind * 0.5 * STEP * STEP
    }
    // a borla resiste a dobrar demais
    for (let i = 3; i < p.length; i++) {
      a.copy(p[i - 1]).sub(p[i - 2]).normalize().multiplyScalar(JOINTS[i - 1] - JOINTS[i]).add(p[i - 1])
      p[i].lerp(a, 0.035)
    }
    if (this.grab) p[this.grab.joint].lerp(this.grab.point, 0.25)
    for (let it = 0; it < 10; it++) {
      for (let i = 0; i + 1 < p.length; i++) {
        const len = JOINTS[i] - JOINTS[i + 1], wa = INV_MASS[i], wb = INV_MASS[i + 1]
        a.copy(p[i + 1]).sub(p[i])
        const d = a.length() || 1e-6
        a.multiplyScalar((d - len) / d / (wa + wb))
        p[i].addScaledVector(a, wa)
        p[i + 1].addScaledVector(a, -wb)
      }
      if (it % 5 === 4) this.collide(book, opened)
    }
    // torção: o disco gira no cordão e volta; andar para o lado também faz girar
    a.copy(p[2]).sub(old[2])
    this.twistV += ((this.twistTarget - this.twist) * 26 + (a.x / STEP) * 0.35 * Math.sin(t * 1.7)) * STEP - this.twistV * 1.5 * STEP
    this.twist += this.twistV * STEP
    b.set(0, 0, 0)
  }

  private collide(book: THREE.Object3D, opened: number) {
    const { p, a, b } = this
    // centro do nó, centro do disco e as juntas de baixo: [junta A, junta B, meio-tamanho x, y, z]
    const parts: [number, number, number, number, number][] = [
      [0, 1, 0.2, 0.2, 0.12], [1, 2, 1.0, 0.9, 0.2], [2, 3, 0.4, 0.2, 0.12], [4, 4, 0.2, 0.1, 0.2], [5, 5, 0.25, 0.1, 0.25], [6, 6, 0.25, 0.1, 0.25],
    ]
    for (const [i, j, rx, ry, rz] of parts) {
      a.copy(p[i]).lerp(p[j], 0.5)
      book.worldToLocal(b.copy(a))
      let hit = push(b, 1, rx, ry, rz)
      if (opened > 0.95) hit = push(b, -1, rx, ry, rz) || hit
      if (!hit) continue
      book.localToWorld(b).sub(a).multiplyScalar(0.8)
      if (i > 0) p[i].add(b)
      if (j !== i) p[j].add(b)
    }
  }

  private pose() {
    const { p, a, q } = this
    q.setFromAxisAngle(UP, this.twist)
    for (let i = 0; i < this.bones.length; i++) {
      a.copy(p[i + 1]).sub(p[i]).normalize()
      this.bones[i].position.copy(p[i])
      this.bones[i].quaternion.setFromUnitVectors(DOWN, a).multiply(q)
    }
  }

  static readonly restYaw = REST_YAW
}

/** Empurra o ponto para fora de meia capa (dir = 1 direita, -1 esquerda), pelo lado mais perto. */
function push(v: THREE.Vector3, dir: number, rx: number, ry: number, rz: number) {
  const x = dir === 1 ? v.x : -0.2 - v.x
  const boxes = [[0, -STEP_Y, 0], [STEP_X, -H, 0]] as const   // [x inicial, y de baixo, y de cima]
  let moved = false
  for (const [x0, y0, y1] of boxes) {
    const left = x - (x0 - rx), front = rz - v.z, back = v.z + DEPTH + rz
    if (left <= 0 || x > W + rx || v.y < y0 - ry || v.y > y1 + ry || front <= 0 || back <= 0) continue
    const low = v.y - (y0 - ry)
    const m = Math.min(left, front, back, low)
    if (m === front) v.z += front
    else if (m === back) v.z -= back
    else if (m === low) v.y -= low
    else v.x -= left * dir
    moved = true
    break
  }
  return moved
}

/** Leva a malha para o espaço do caderno e dá pesos de osso pela altura do vértice. */
function weighted(m: THREE.Mesh) {
  const src = m.geometry as THREE.BufferGeometry
  const g = new THREE.BufferGeometry()
  const n = src.attributes.position.count
  for (const name of ["position", "normal", "color"]) {
    const at = src.attributes[name]
    if (!at) continue
    const size = Math.min(at.itemSize, 3), out = new Float32Array(n * size)
    for (let i = 0; i < n; i++) for (let k = 0; k < size; k++) out[i * size + k] = at.getComponent(i, k)
    g.setAttribute(name, new THREE.BufferAttribute(out, size))
  }
  g.setIndex(src.index)
  g.applyMatrix4(m.matrixWorld)
  const index = new Uint16Array(n * 4), weight = new Float32Array(n * 4)
  const y = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < n; i++) {
    const v = y.getY(i)
    let b = 0
    while (b + 1 < JOINTS.length - 1 && v < JOINTS[b + 1]) b++
    // nas peças rígidas a emenda é curta; na borla a dobra é espalhada
    const soft = b >= 4 || (b === 3 && v < -11.1) ? 0.5 : 0.12
    const up = JOINTS[b] - v, down = v - JOINTS[b + 1]
    let other = b, w = 0
    if (b > 0 && up < soft && b !== 3) { other = b - 1; w = 0.5 * (1 - up / soft) }
    else if (b < JOINTS.length - 2 && down < soft) { other = b + 1; w = 0.5 * (1 - down / soft) }
    index.set([b, other, 0, 0], i * 4)
    weight.set([1 - w, w, 0, 0], i * 4)
  }
  g.setAttribute("skinIndex", new THREE.BufferAttribute(index, 4))
  g.setAttribute("skinWeight", new THREE.BufferAttribute(weight, 4))
  return g
}

function materials(light: THREE.Texture, normal: THREE.Texture): Record<string, THREE.Material> {
  const decode = "vec3 luz = mix(vColor.rgb / 12.92, pow((vColor.rgb + 0.055) / 1.055, vec3(2.4)), step(0.04045, vColor.rgb));"
  const baked = (roughness: number, extra: THREE.MeshPhysicalMaterialParameters = {}) => {
    const m = new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness, vertexColors: true, ...extra })
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", `${decode} totalEmissiveRadiance = luz;`)
    }
    return m
  }
  const silk = { specularColor: new THREE.Color("#ff3a22"), specularIntensity: 0.6 }
  const coat = { clearcoat: 0.5, clearcoatRoughness: 0.08 }
  return {
    "Disco": new THREE.MeshPhysicalMaterial({
      color: 0x000000, emissive: 0xffffff, emissiveMap: light, normalMap: normal,
      normalMapType: THREE.ObjectSpaceNormalMap, roughness: 0.14, envMapIntensity: 0.85, ...coat,
    }),
    "Jade": baked(0.14, coat),
    "Seda vermelha": baked(0.5, silk),
    "Seda vermelha escura": baked(0.5, silk),
    "Latão envelhecido": new THREE.MeshStandardMaterial({ color: "#a6977a", metalness: 1, roughness: 0.42 }),
  }
}
