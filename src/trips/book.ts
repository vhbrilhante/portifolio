/*
 * Motor do journal: caderno de argolas fechado (dá para girar e ver o verso),
 * que abre e folheia, com o pingente pendurado. Sem React aqui dentro.
 */
import * as THREE from "three"
import { AXIS_X, AXIS_Z, DEPTH, H, STEP_X, W, leafGeometry, onPaper, type LeafGeometry } from "./leaf"
import { Pendant } from "./pendant"

export type BookState = {
  /** folhas viradas: 0 = fechado, 1 = capa aberta, ... */
  turned: number
  /** última posição possível */
  last: number
  /** páginas (a partir de 0) que estão à vista; vazio com o caderno fechado */
  visible: number[]
  canNext: boolean
  back: boolean
}

type Options = {
  pages: string[]
  cover: string | null
  base: string
  onState(s: BookState): void
  onTurn(kind: "page" | "cover"): void
  onReady(): void
}

const SHEETS = 22, SHEET_T = 0.022, COVER_T = 0.045, GAP = 0.006
const RINGS_Y = [-1.35, -2.15, -2.99, -3.85], RING_R = 0.7, WIRE_R = 0.1
const FOV = 20
const REST_YAW = 0.46, PAD_TOP = 92, PAD_BOTTOM = 92
const { clamp, lerp, damp } = THREE.MathUtils

type Leaf = { p: number; v: number; wait: number; held: boolean; h: number; body?: LeafGeometry; mats?: THREE.MeshStandardMaterial[]; dirty: boolean }

export class Book {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private cam = new THREE.PerspectiveCamera(FOV, 1, 5, 400)
  private pivot = new THREE.Group()      // gira com o arraste
  private book = new THREE.Group()       // coordenadas do modelo
  private coverHinge = new THREE.Group()
  private leaves: Leaf[] = []
  private pendant: Pendant | null = null
  private turned = 0
  private side: 0 | 1 = 1                // tela estreita: 0 = página da esquerda, 1 = direita
  private yaw = REST_YAW; private yawV = 0; private half = 0
  private pitch = 0; private pitchV = 0
  private pointer = new THREE.Vector2(); private tilt = new THREE.Vector2()
  private drag: null | { kind: "spin" | "page" | "pendant"; id: number; x: number; y: number; moved: number; leaf?: Leaf; from?: number; to?: number; vx: number; t: number } = null
  private view = { x: 0, y: 0, dist: 0 }
  private last = 0; private slow = 0
  private ratio = Math.min(window.devicePixelRatio, 2)
  private calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  private loader = new THREE.TextureLoader()
  private asked = new Set<number>()
  private env: THREE.Texture
  private ro: ResizeObserver
  private off: (() => void)[] = []
  private dead = false
  private ray = new THREE.Raycaster()
  private hookNow = new THREE.Vector3()

  private el: HTMLElement
  private opt: Options

  constructor(el: HTMLElement, opt: Options) {
    this.el = el
    this.opt = opt
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.toneMapping = THREE.NoToneMapping  // a luz do pingente já saiu do Blender com o AgX aplicado
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap
    this.env = studio(this.renderer)
    this.scene.environment = this.env
    this.scene.add(this.pivot)
    this.pivot.add(this.book)
    this.build()
    this.lights()
    this.layout(true)
    this.ro = new ResizeObserver(() => this.layout())
    this.ro.observe(el)
    el.append(this.renderer.domElement)
    this.listen()
    this.wantTextures()
    this.emit()
    void Pendant.load(opt.base).then((p) => {
      if (this.dead) return
      this.pendant = p
      p.breeze = this.calm ? 0 : 1
      this.place(0)
      p.twistTarget = this.twist()
      p.settle(this.hook())
      this.scene.add(p.group)
    }).catch((e) => console.error("pingente", e)).finally(() => {
      if (this.dead) return
      this.renderer.setAnimationLoop((t) => this.frame(t))
      opt.onReady()
    })
  }

  /* ───────── comandos ───────── */
  get narrow() { return this.el.clientWidth / Math.max(1, this.el.clientHeight - PAD_TOP - PAD_BOTTOM) < 1.25 }
  private get end() { return this.leaves.length }

  next() {
    if (this.turned > 0 && this.narrow && this.side === 0) { this.side = 1; this.emit(); return }
    if (this.turned >= this.end) return
    const opening = this.turned === 0
    this.go(this.turned + 1)
    this.side = opening ? 1 : 0
    this.emit()
  }

  prev() {
    if (this.turned > 1 && this.narrow && this.side === 1) { this.side = 0; this.emit(); return }
    if (this.turned === 0) return
    this.go(this.turned - 1)
    this.side = 1
    this.emit()
  }

  close() { if (this.turned) { this.go(0); this.emit() } }

  /** Mostra a contracapa (só fechado). */
  flip() { if (!this.turned) { this.half++; this.opt.onTurn("cover"); this.emit() } }

  private go(to: number) {
    const from = this.turned
    if (from === to) return
    this.turned = to
    // várias folhas de uma vez: uma atrás da outra
    this.leaves.forEach((l, i) => { l.wait = to > from ? Math.max(0, i - from) * 0.09 : Math.max(0, from - 1 - i) * 0.09 })
    if (from === 0) this.half = Math.round((this.yaw - REST_YAW) / (2 * Math.PI)) * 2  // abre sempre de frente
    this.opt.onTurn(Math.min(from, to) === 0 ? "cover" : "page")
    this.pendant?.push(to > from ? -7 : 7, 6, to > from ? -2.2 : 2.2)
    this.wantTextures()
  }

  private emit() {
    const t = this.turned, n = this.opt.pages.length
    let visible = t === 0 ? [] : [2 * t - 3, 2 * t - 2]
    if (t && this.narrow) visible = [visible[this.side]]
    this.opt.onState({
      turned: t, last: this.end, visible: visible.filter((i) => i >= 0 && i < n),
      canNext: t < this.end || (this.narrow && this.side === 0), back: t === 0 && this.half % 2 !== 0,
    })
  }

  dispose() {
    this.dead = true
    this.renderer.setAnimationLoop(null)
    this.ro.disconnect()
    this.off.forEach((f) => f())
    this.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      o.geometry.dispose()
      for (const m of [o.material].flat() as THREE.MeshStandardMaterial[]) {
        m.map?.dispose(); m.emissiveMap?.dispose(); m.normalMap?.dispose(); m.dispose()
      }
    })
    this.env.dispose()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }

  /* ───────── montagem ───────── */
  private build() {
    const paper = () => new THREE.MeshStandardMaterial({ color: "#f3f2ec", roughness: 0.85, envMapIntensity: 0.12 })
    const cream = new THREE.MeshPhysicalMaterial({ color: "#ece8d8", roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.3, envMapIntensity: 0.3 })
    // dois tons alternados no corte, para dar para contar as folhas
    const edges = ["#e6e2d6", "#a8a395"].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, envMapIntensity: 0.1 }))
    const solid = (o: THREE.Mesh) => { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; return o }

    // capa da frente: rígida, gira na dobradiça das argolas
    const topH = DEPTH / 2 - COVER_T / 2
    const cover = solid(new THREE.Mesh(leafGeometry(topH, COVER_T).geometry, cream))
    this.coverHinge.position.set(AXIS_X, 0, AXIS_Z)
    cover.position.set(-AXIS_X, 0, -AXIS_Z)
    this.coverHinge.add(cover)
    if (this.opt.cover) {
      const art = solid(new THREE.Mesh(new THREE.PlaneGeometry(8.33, 9.8), new THREE.MeshStandardMaterial({ roughness: 0.55, envMapIntensity: 0.15, visible: false })))
      art.castShadow = false
      art.position.set(5.695 - AXIS_X, -5.15, 0.004 - AXIS_Z)
      this.coverHinge.add(art)
      this.texture(this.opt.cover, (t) => { const m = art.material as THREE.MeshStandardMaterial; m.map = t; m.visible = true; m.needsUpdate = true })
    }
    this.book.add(this.coverHinge)
    this.leaves.push({ p: 0, v: 0, wait: 0, held: false, h: topH, dirty: true })

    // folhas com conteúdo
    const count = Math.min(SHEETS - 2, Math.ceil(this.opt.pages.length / 2))
    const pitch = (DEPTH - 2 * COVER_T - 2 * GAP) / SHEETS
    const height = (i: number) => DEPTH / 2 - COVER_T - GAP - pitch * (i + 0.5)
    const jitter = (o: THREE.Object3D, i: number) => { o.position.x = 0.025 * Math.sin(i * 1.7); o.position.y = 0.02 * Math.cos(i * 2.3) }
    for (let i = 0; i < count; i++) {
      const body = leafGeometry(height(i), SHEET_T)
      const mats = [paper(), paper(), edges[i % 2]]
      const m = solid(new THREE.Mesh(body.geometry, mats))
      jitter(m, i)
      this.book.add(m)
      this.leaves.push({ p: 0, v: 0, wait: 0, held: false, h: height(i), body, mats, dirty: true })
    }
    // o resto do miolo fica em branco, parado à direita
    const rest = SHEETS - count
    const o = new THREE.Object3D()
    for (const tone of [0, 1]) {
      const mine = Array.from({ length: rest }, (_, i) => count + i).filter((i) => i % 2 === tone)
      const blank = new THREE.InstancedMesh(leafGeometry(0, SHEET_T).geometry, [paper(), paper(), edges[tone]], mine.length)
      mine.forEach((i, k) => { jitter(o, i); o.position.z = height(i); o.updateMatrix(); blank.setMatrixAt(k, o.matrix) })
      this.book.add(solid(blank))
    }
    this.book.add(solid(new THREE.Mesh(leafGeometry(-topH, COVER_T).geometry, cream)))

    // argolas
    const wire = new THREE.MeshPhysicalMaterial({ color: "#0b0c0e", roughness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.1 })
    const torus = new THREE.TorusGeometry(RING_R, WIRE_R, 14, 64)
    for (const y of RINGS_Y) {
      const r = solid(new THREE.Mesh(torus, wire))
      r.rotation.x = Math.PI / 2
      r.position.set(AXIS_X, y, AXIS_Z)
      this.book.add(r)
    }
  }

  private lights() {
    const key = new THREE.DirectionalLight("#fff8ef", 1.6)
    key.position.set(-13, 12, 24)
    key.castShadow = true
    key.shadow.mapSize.setScalar(this.el.clientWidth < 700 ? 1024 : 2048)
    Object.assign(key.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 5, far: 70 })
    key.shadow.bias = -0.0006
    key.shadow.normalBias = 0.02
    key.shadow.radius = 5
    const fill = new THREE.DirectionalLight("#e6eeff", 0.45)
    fill.position.set(12, -2, 16)
    const rim = new THREE.DirectionalLight("#ffffff", 0.8)
    rim.position.set(4, 8, -14)
    this.scene.add(key, fill, rim, new THREE.AmbientLight("#fff", 0.55))
    // parede invisível atrás do caderno: só recebe a sombra, sobre a cor do tema
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(90, 60), new THREE.ShadowMaterial({ opacity: 0.1 }))
    wall.position.z = -6.5
    wall.receiveShadow = true
    this.scene.add(wall)
  }

  private texture(url: string, use: (t: THREE.Texture) => void) {
    this.loader.load(url, (t) => {
      if (this.dead) { t.dispose(); return }
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy())
      this.renderer.initTexture(t)
      use(t)
    }, undefined, () => console.error("não carregou", url))
  }

  /** Baixa só as páginas à vista e as vizinhas. */
  private wantTextures() {
    for (let i = 2 * this.turned - 5; i <= 2 * this.turned + 1; i++) {
      const src = this.opt.pages[i], leaf = this.leaves[(i >> 1) + 1]
      if (!src || !leaf?.mats || this.asked.has(i)) continue
      this.asked.add(i)
      const m = leaf.mats[i % 2]
      this.texture(src, (t) => { m.map = t; m.color.set("#fff"); m.needsUpdate = true })
    }
  }

  /* ───────── câmera ───────── */
  private layout(jump = false) {
    const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1
    this.renderer.setPixelRatio(this.ratio)
    this.renderer.setSize(w, h, false)
    this.cam.aspect = w / h
    this.cam.updateProjectionMatrix()
    const v = this.wantedView()
    if (jump) this.view = v
    else this.emit()
  }

  private wantedView() {
    const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1, free = Math.max(120, h - PAD_TOP - PAD_BOTTOM)
    const open = this.turned > 0
    let cx = open ? 0 : -0.7, bw = open ? 21.6 : 13.4
    if (open && this.narrow) { cx = this.side ? 4.75 : -4.75; bw = 11.4 }
    const unit = Math.max(14.6 / free, bw / w)                 // cm por pixel
    return { x: cx, y: -1.75 + ((PAD_TOP - PAD_BOTTOM) / 2) * unit, dist: (unit * h) / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) }
  }

  /** Quantos cm vale um pixel agora. */
  private get unit() { return (this.view.dist * 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / this.el.clientHeight }

  /* ───────── quadro a quadro ───────── */
  private hook() {
    // a laçada corre pela argola: fechado fica do lado, aberto vem para a frente, no meio do recorte
    const a = lerp(Math.PI, Math.PI / 2, smooth(this.leaves[0].p))
    this.hookNow.set(AXIS_X + RING_R * Math.cos(a), RINGS_Y[3], AXIS_Z + RING_R * Math.sin(a))
    return this.book.localToWorld(this.hookNow)
  }

  private twist() { return this.pivot.rotation.y - Pendant.restYaw * smooth(this.leaves[0].p) }

  private place(dt: number) {
    const open = smooth(this.leaves[0].p)
    this.book.position.set(-lerp(W / 2, AXIS_X, open), H / 2, DEPTH / 2)
    const lean = this.calm ? 0 : 1
    this.tilt.x = damp(this.tilt.x, this.pointer.x * lean, 4, dt)
    this.tilt.y = damp(this.tilt.y, this.pointer.y * lean, 4, dt)
    this.pivot.rotation.set(this.pitch - this.tilt.y * 0.05, this.yaw + this.tilt.x * 0.07, 0, "YXZ")
    this.pivot.updateMatrixWorld(true)
  }

  private frame(now: number) {
    const ms = Math.min(now - this.last, 100), dt = ms / 1000
    this.last = now
    this.slow = ms > 28 ? this.slow + 1 : Math.max(0, this.slow - 1)
    if (this.slow > 45 && this.ratio > 1) { this.ratio = Math.max(1, this.ratio - 0.5); this.slow = 0; this.layout() }
    this.advance(dt)
    this.renderer.render(this.scene, this.cam)
  }

  /** Avança a animação dt segundos (separado do render para poder testar). */
  advance(dt: number) {
    for (let left = dt; left > 1e-6; left -= 1 / 60) this.tick(Math.min(left, 1 / 60))
  }

  private tick(dt: number) {
    const open = this.turned > 0
    // giro do caderno: mola para a frente ou para o verso; aberto fica de frente
    if (this.drag?.kind !== "spin") {
      const rest = open ? this.half * Math.PI : REST_YAW + this.half * Math.PI
      this.yawV += ((rest - this.yaw) * 30 - this.yawV * 7.5) * dt
      this.pitchV += (((open ? -0.04 : 0) - this.pitch) * 40 - this.pitchV * 9) * dt
      this.yaw += this.yawV * dt
      this.pitch += this.pitchV * dt
    }
    this.leaves.forEach((l, i) => this.turn(l, i, dt))
    this.place(dt)
    if (this.pendant) {
      this.pendant.twistTarget = this.twist()
      this.pendant.update(dt, this.hook(), this.book, this.leaves[0].p)
    }
    const v = this.wantedView(), s = 3.6
    this.view.x = damp(this.view.x, v.x, s, dt)
    this.view.y = damp(this.view.y, v.y, s, dt)
    this.view.dist = damp(this.view.dist, v.dist, s, dt)
    this.cam.position.set(this.view.x, this.view.y, this.view.dist)
    this.cam.lookAt(this.view.x, this.view.y, 0)
  }

  private turn(l: Leaf, i: number, dt: number) {
    const target = i < this.turned ? 1 : 0
    if (l.held) l.dirty = true
    else if (l.wait > 0) { l.wait -= dt; return }
    else if (l.p !== target || l.v) {
      const k = this.calm ? 160 : i === 0 ? 20 : 26, c = 2 * Math.sqrt(k) * (i === 0 ? 0.92 : 0.86)
      l.v += ((target - l.p) * k - l.v * c) * dt
      l.p += l.v * dt
      if (l.p <= 0 || l.p >= 1 || (Math.abs(target - l.p) < 4e-4 && Math.abs(l.v) < 0.01)) {
        l.p = Math.abs(target - l.p) < 0.5 ? target : clamp(l.p, 0, 1)
        l.v = 0
      }
      l.dirty = true
    }
    if (!l.dirty) return
    l.dirty = false
    if (i === 0) this.coverHinge.rotation.y = -Math.PI * l.p
    else {
      // quem vira segura a ponta: no começo ela adianta, no fim o ar segura
      const curl = this.calm ? 0 : 1.25 * Math.sin(2 * Math.PI * l.p) - 0.16 * l.v * Math.sin(Math.PI * l.p)
      l.body!.bend(l.p, curl)
    }
  }

  /* ───────── mouse, toque ───────── */
  private aim(e: PointerEvent, z: number) {
    const r = this.el.getBoundingClientRect()
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2)
    this.ray.setFromCamera(ndc, this.cam)
    const { origin: o, direction: d } = this.ray.ray
    return o.clone().addScaledVector(d, (z - o.z) / d.z)
  }

  /** O que tem embaixo do ponteiro. */
  private under(e: PointerEvent): { kind: "pendant"; joint: number } | { kind: "closed" } | { kind: "left" | "right" } | null {
    if (this.pendant) {
      const joint = this.pendant.hit(this.aim(e, this.pendant.depth))
      if (joint !== null) return { kind: "pendant", joint }
    }
    const at = this.aim(e, 0)
    if (this.turned === 0) return Math.abs(at.x) < 5.6 && Math.abs(at.y) < 5.4 ? { kind: "closed" } : null
    const y = at.y - H / 2
    if (onPaper(at.x + AXIS_X, y)) return { kind: "right" }
    if (onPaper(-at.x + AXIS_X, y)) return { kind: "left" }
    return Math.abs(at.x) < STEP_X && y < 0 && y > -5.28 ? { kind: "right" } : null
  }

  private listen() {
    const c = this.renderer.domElement
    const on = <K extends keyof HTMLElementEventMap>(t: K, f: (e: HTMLElementEventMap[K]) => void) => {
      c.addEventListener(t, f)
      this.off.push(() => c.removeEventListener(t, f))
    }
    on("pointerdown", (e) => {
      if (this.drag || e.button !== 0) return
      const u = this.under(e)
      const base = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, vx: 0, t: e.timeStamp }
      if (u?.kind === "pendant") {
        this.drag = { ...base, kind: "pendant" }
        this.pendant!.grab = { joint: u.joint, point: this.aim(e, this.pendant!.depth) }
      } else if (this.turned === 0) this.drag = { ...base, kind: "spin" }
      else {
        const right = u ? u.kind === "right" : this.aim(e, 0).x > 0
        this.drag = { ...base, kind: "page", from: right ? 0 : 1 }
      }
      c.setPointerCapture(e.pointerId)
      c.style.cursor = "grabbing"
    })
    on("pointermove", (e) => {
      const r = this.el.getBoundingClientRect()
      if (e.pointerType === "mouse") this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2)
      const d = this.drag
      if (!d) { const u = this.under(e); c.style.cursor = u?.kind === "pendant" ? "grab" : u ? "pointer" : "default"; return }
      if (e.pointerId !== d.id) return
      const dx = e.clientX - d.x, dy = e.clientY - d.y, t = Math.max(1, e.timeStamp - d.t)
      d.moved = Math.max(d.moved, Math.hypot(dx, dy))
      if (d.kind === "pendant") this.pendant!.grab!.point.copy(this.aim(e, this.pendant!.depth))
      if (d.kind === "spin" && d.moved > 6) {
        this.yaw += (e.movementX || 0) * 0.009
        this.pitch = clamp(this.pitch + (e.movementY || 0) * 0.004, -0.5, 0.5)
        this.yawV = lerp(this.yawV, ((e.movementX || 0) * 0.009 * 1000) / t, 0.4)
      }
      if (d.kind === "page") {
        if (!d.leaf && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 0.7) this.pickLeaf(d, dx)
        if (d.leaf) {
          const span = Math.min(this.el.clientWidth * 0.8, 19 / this.unit)
          const p = clamp(d.from! - dx / span, 0, 1)
          d.vx = lerp(d.vx, ((p - d.leaf.p) * 1000) / t, 0.5)
          d.leaf.p = p
        }
      }
      d.t = e.timeStamp
    })
    const up = (e: PointerEvent) => {
      const d = this.drag
      if (!d || e.pointerId !== d.id) return
      this.drag = null
      c.style.cursor = "pointer"
      const tap = d.moved < 7 && e.type === "pointerup"
      if (d.kind === "pendant") { this.pendant!.grab = null; if (tap) this.pendant!.push(0, -26, 9) }
      if (d.kind === "spin") {
        if (tap) { if (this.under(e)) this.next() }
        else {
          this.half = Math.round((this.yaw + clamp(this.yawV, -12, 12) * 0.22 - REST_YAW) / Math.PI)
          this.emit()
        }
      }
      if (d.kind === "page") {
        if (d.leaf) this.dropLeaf(d.leaf, d.vx)
        else if (tap && this.under(e)) { if (d.from === 0) this.next(); else this.prev() }
      }
    }
    on("pointerup", up)
    on("pointercancel", up)
    on("pointerleave", () => this.pointer.set(0, 0))
  }

  /** Arraste para a esquerda pega a próxima folha; para a direita, a anterior. */
  private pickLeaf(d: NonNullable<Book["drag"]>, dx: number) {
    const forward = dx < 0
    if (this.narrow && this.turned > 0) {
      // tela estreita: passar para a outra página do mesmo par só desliza
      if (forward && this.side === 0) { this.side = 1; this.emit(); this.drag = null; return }
      if (!forward && this.side === 1 && this.turned > 1) { this.side = 0; this.emit(); this.drag = null; return }
    }
    const leaf = this.leaves[forward ? this.turned : this.turned - 1]
    if (!leaf) { this.drag = null; return }
    leaf.held = true
    leaf.wait = 0
    d.leaf = leaf
    d.from = leaf.p
    d.x += dx > 0 ? 8 : -8
    this.wantTextures()
  }

  private dropLeaf(leaf: Leaf, v: number) {
    leaf.held = false
    leaf.v = clamp(v, -6, 6)
    const i = this.leaves.indexOf(leaf), forward = i === this.turned
    const turned = leaf.p + leaf.v * 0.18 > 0.5
    if (turned !== forward) { if (forward) leaf.v = Math.min(leaf.v, 0); return }
    this.side = forward && i > 0 ? 0 : 1
    this.go(forward ? this.turned + 1 : this.turned - 1)
    this.emit()
  }
}

const smooth = (x: number) => x * x * (3 - 2 * x)

/** Os mesmos três softboxes do estúdio do Blender, para o brilho da jade e das argolas. */
function studio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene()
  const boxes: [number, number, number, number, number, string][] = [
    [-14, 9, 9, 5, 34, "#ffe9d2"], [10, -2, 14, 10, 1.6, "#d8e6ff"], [2, 6, -12, 6, 12, "#ffffff"],
  ]
  for (const [x, y, z, size, power, color] of boxes) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    room.add(m)
  }
  const gen = new THREE.PMREMGenerator(renderer)
  const tex = gen.fromScene(room, 0, 0.1, 100).texture
  gen.dispose()
  return tex
}
