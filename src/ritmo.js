// Caja de ritmos con Web Audio: todos los sonidos se sintetizan acá, no hay samples.
export const PASOS = 16
const BPM = 132

export const pistas = [
  { id: 'bombo', nombre: 'Bombo', pasos: [0, 4, 8, 12] },
  { id: 'bajo', nombre: 'Bajo', pasos: [2, 3, 6, 7, 10, 11, 14] },
  { id: 'hat', nombre: 'Hi-hat', pasos: [2, 6, 10, 14, 15] },
  { id: 'clap', nombre: 'Clap', pasos: [4, 12] },
]

let ctx, salida, ruidoBlanco, timer, siguiente = 0, paso = 0
let golpes = []

function preparar() {
  ctx = new AudioContext()
  const comp = ctx.createDynamicsCompressor()
  salida = ctx.createGain()
  salida.gain.value = 0.55
  salida.connect(comp).connect(ctx.destination)
  ruidoBlanco = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate)
  const d = ruidoBlanco.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
}

function envolvente(t, nivel, largo) {
  const g = ctx.createGain()
  g.gain.setValueAtTime(nivel, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + largo)
  g.connect(salida)
  return g
}
function ruido(t, tipo, freq, nivel, largo) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter()
  s.buffer = ruidoBlanco
  f.type = tipo
  f.frequency.value = freq
  s.connect(f).connect(envolvente(t, nivel, largo))
  s.start(t)
  s.stop(t + largo)
}

const sonidos = {
  bombo(t) {
    const o = ctx.createOscillator()
    o.frequency.setValueAtTime(155, t)
    o.frequency.exponentialRampToValueAtTime(44, t + 0.11)
    o.connect(envolvente(t, 1, 0.36))
    o.start(t)
    o.stop(t + 0.36)
  },
  bajo(t, n) {
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter()
    o.type = 'sawtooth'
    o.frequency.value = n % 8 === 7 ? 58.3 : 49
    f.type = 'lowpass'
    f.Q.value = 9
    f.frequency.setValueAtTime(720, t)
    f.frequency.exponentialRampToValueAtTime(110, t + 0.15)
    o.connect(f).connect(envolvente(t, 0.4, 0.17))
    o.start(t)
    o.stop(t + 0.18)
  },
  hat: (t) => ruido(t, 'highpass', 8200, 0.28, 0.06),
  clap: (t) => [0, 0.011, 0.023].forEach((d) => ruido(t + d, 'bandpass', 1500, 0.42, 0.13)),
}

// patron(): matriz actual de pasos encendidos. alPaso(n): avisa qué paso está sonando.
export async function tocar(patron, alPaso) {
  if (!ctx) preparar()
  await ctx.resume()
  clearInterval(timer)
  paso = 0
  siguiente = ctx.currentTime + 0.06
  timer = setInterval(() => {
    // Con la pestaña en segundo plano el reloj se atrasa: retomar sin disparar todo junto.
    if (siguiente < ctx.currentTime - 0.2) siguiente = ctx.currentTime + 0.05
    while (siguiente < ctx.currentTime + 0.12) {
      const n = paso, t = siguiente, p = patron()
      pistas.forEach((pista, i) => p[i][n] && sonidos[pista.id](t, n))
      if (p[0][n]) golpes = [...golpes.slice(-3), t]
      setTimeout(() => timer && alPaso(n), Math.max(0, (t - ctx.currentTime) * 1000))
      paso = (n + 1) % PASOS
      siguiente += 60 / BPM / 4
    }
  }, 25)
}

export function parar() {
  clearInterval(timer)
  timer = null
  golpes = []
}

// 1 justo en el golpe de bombo, y cae suave hasta 0. Lo usa el fondo.
export function pulso() {
  if (!timer) return 0
  const ahora = ctx.currentTime, ult = golpes.findLast((t) => t <= ahora)
  return ult === undefined ? 0 : Math.exp(-(ahora - ult) * 4.5)
}
