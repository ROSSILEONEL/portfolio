// Qué imagen va detrás de cada sección. Para cambiar una foto: guardarla en src/img y apuntarla acá.
// foco = dónde está lo importante (0 a 1, desde arriba a la izquierda). tinte = cuánto violeta y lima se le suma.
import entreno from './img/entreno.webp'
import retrato from './img/retrato.webp'

function lienzo(pintar) {
  return async () => {
    await document.fonts.load('800 100px "Archivo Variable"').catch(() => {})
    const c = document.createElement('canvas')
    c.width = 1600
    c.height = 1000
    const x = c.getContext('2d')
    x.fillStyle = '#05060a'
    x.fillRect(0, 0, 1600, 1000)
    pintar(x)
    return c
  }
}

// Retrato provisorio (recorte circular del CV) fundido a negro. Con una foto grande alcanza con { src, foco }.
const provisorio = async () => {
  const img = new Image()
  img.src = retrato
  await img.decode()
  return lienzo((x) => {
    const lado = 1120, cx = 1120, cy = 520
    x.drawImage(img, cx - lado / 2, cy - lado / 2, lado, lado)
    const g = x.createRadialGradient(cx, cy - 20, lado * 0.24, cx, cy, lado * 0.455)
    g.addColorStop(0, 'rgba(5,6,10,0)')
    g.addColorStop(1, 'rgba(5,6,10,1)')
    x.fillStyle = g
    x.fillRect(0, 0, 1600, 1000)
  })()
}

// Código real de Build Routine: el cálculo de fuerza máxima estimada.
const CODIGO = `export function estimar1RM(pesoKg, reps) {
  if (!esPositivo(pesoKg)) return null;
  if (reps < 1 || reps > MAX_REPS_1RM) return null;
  return reps === 1
    ? pesoKg
    : redondear(pesoKg * (1 + reps / 30));
}

export function calcularVolumen(peso, reps, series) {
  if (!esPositivo(peso)) return null;
  return redondear((series ?? 1) * reps * peso);
}`.split('\n')

const codigo = lienzo((x) => {
  x.setTransform(1, -0.13, 0.1, 1, 560, 150)
  x.font = '600 54px Consolas, "Courier New", monospace'
  CODIGO.forEach((linea, i) => {
    x.fillStyle = /function/.test(linea) ? '#f2ffd9' : /return/.test(linea) ? '#a8cf62' : '#8b7bd8'
    x.fillText(linea, 0, i * 82)
  })
})

const clases = lienzo((x) => {
  x.setTransform(1, -0.1, 0, 1, 0, 130)
  x.font = '800 168px "Archivo Variable", Arial, sans-serif'
  for (let i = 0; i < 8; i++) {
    x.fillStyle = i === 1 ? '#f2ffd9' : ['#33285f', '#4a3a8c', '#272046'][i % 3]
    x.fillText('hola, mundo  hola, mundo', i === 1 ? 250 : -560 + ((i * 290) % 700), i * 150)
  }
})

export const fotos = {
  inicio: { dibujo: provisorio, foco: [0.7, 0.5], tinte: 0.3 },
  codigo: { dibujo: codigo, foco: [0.62, 0.4], tinte: 0.15 },
  entreno: { src: entreno, foco: [0.4, 0.4], tinte: 0.55 },
  techno: { tubos: true },
  clases: { dibujo: clases, foco: [0.6, 0.4], tinte: 0.1 },
  contacto: { dibujo: provisorio, foco: [0.7, 0.5], tinte: 0.8 },
}
