import { sfx } from "@/lib/sfx"

/** Som de tecla: clique curto com ruído filtrado e tom levemente aleatório. */
let keyCtx: AudioContext | null = null
export function keyClick() {
  if (!sfx.enabled) return
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!AC) return
  keyCtx ??= new AC()
  const a = keyCtx
  if (a.state === "suspended") void a.resume()
  const t = a.currentTime, dur = 0.045
  const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4)
  const src = a.createBufferSource(); src.buffer = buf
  const f = a.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.4
  f.frequency.value = 1800 + Math.random() * 1400
  const g = a.createGain(); g.gain.value = 0.22
  src.connect(f).connect(g).connect(a.destination)
  src.start(t)
}
