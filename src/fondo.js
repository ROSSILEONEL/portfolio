// Fondo WebGL, siempre en movimiento. Cada foto flota, reacciona al puntero y, al hacer scroll,
// se vuelve luz y partículas que arman la siguiente. Dos capas: la imagen y las partículas.
import { pulso } from './ritmo.js'

const COMUN = `precision highp float;
uniform sampler2D uA, uB; uniform vec4 uFA, uFB; uniform vec2 uTipo, uTinte, uTam, uMouse, uBanda;
uniform vec3 uBajoA, uAltoA, uBajoB, uAltoB;
uniform float uP, uT, uPulso, uAngosto;
float azar(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float azar2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(azar2(i), azar2(i + vec2(1., 0.)), f.x), mix(azar2(i + vec2(0., 1.)), azar2(i + 1.), f.x), f.y);
}
float nube(vec2 p){ return ruido(p) * .62 + ruido(p * 2.3 + 7.) * .38; }
vec2 corriente(vec2 p, float t){
  float a = nube(p * 1.7 + vec2(t * .09, -t * .06)) * 12.57;
  return vec2(cos(a), sin(a));
}
// Orden en que cada zona pasa de una foto a la otra: de abajo hacia arriba, en forma de humo.
float umbral(vec2 p){ return nube(p * vec2(uTam.x / uTam.y, 1.) * 2.4) * .62 + p.y * .38; }
float avance(){ return uP * 1.3 - .15; }

vec3 tubos(vec2 p){
  float n = uAngosto > .5 ? 11. : 26., x = p.x * n + sin(p.y * 2. + uT * .3) * .25, c = floor(x), f = fract(x) - .5;
  float alto = .14 + .46 * (.5 + .5 * sin(uT * (.35 + azar(c) * .5) + c * 1.9)) + uPulso * .28 * azar(c + 3.);
  float luz = smoothstep(alto, alto * .2, abs(p.y - .56));
  return vec3(exp(-f * f * 36.) * luz * .95 + exp(-f * f * 5.) * luz * .24);
}
vec3 color(vec3 c, vec3 bajo, vec3 alto, float tinte){
  float l = dot(c, vec3(.3, .59, .11));
  vec3 d = mix(vec3(.012, .012, .03), bajo, smoothstep(.02, .42, l));
  return mix(c, mix(d, alto, smoothstep(.34, .9, l)), tinte);
}
vec3 fotoA(vec2 p){ return color(uTipo.x > .5 ? tubos(p) : texture2D(uA, p * uFA.xy + uFA.zw).rgb, uBajoA, uAltoA, uTinte.x); }
vec3 fotoB(vec2 p){ return color(uTipo.y > .5 ? tubos(p) : texture2D(uB, p * uFB.xy + uFB.zw).rgb, uBajoB, uAltoB, uTinte.y); }
// 1 detrás de las secciones con capturas y texto: ahí la foto casi se apaga y quedan las partículas.
float enBanda(float y){ return smoothstep(uBanda.x - .06, uBanda.x + .1, y) * (1. - smoothstep(uBanda.y - .1, uBanda.y + .06, y)); }
`
const V_IMAGEN = `attribute vec2 a; varying vec2 uv; void main(){ uv = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`
const F_IMAGEN = `${COMUN}
varying vec2 uv;
void main(){
  float g = sin(uP * 3.14159), asp = uTam.x / uTam.y;
  vec2 f = corriente(uv, uT), d = (uv - uMouse) * vec2(asp, 1.);
  float cerca = exp(-dot(d, d) * 9.);
  // respiración, profundidad y una lente de agua bajo el puntero
  vec2 p = uv + f * (.0016 + g * .05) + (uMouse - .5) * -.022 - d * cerca * .045 + f * cerca * .005;
  vec2 pa = (p - .5) * (.95 - uP * .22) + .5, pb = (p - .5) * (.95 + (1. - uP) * .28) + .5;
  float u = umbral(uv), b = smoothstep(u - .1, u + .1, avance());
  vec3 c = vec3(0.);
  if (g > .02) {
    // durante el cambio la luz se estira siguiendo la corriente
    vec2 largo = (vec2(0., 1.) + f * .7) * g * .034;
    for (int i = 0; i < 7; i++) {
      vec2 o = largo * (float(i) - 3.);
      c += mix(fotoA(pa + o), fotoB(pb + o), b);
    }
    c /= 7.;
    c *= 1. + g * .5;
  } else c = uP > .5 ? fotoB(pb) : fotoA(pa);
  vec3 luz = mix(uAltoA, uAltoB, uP);
  float frente = (avance() - u) / .07;
  c += luz * exp(-frente * frente) * g * .34;
  // velos de color que nunca se quedan quietos
  float velo = nube(uv * vec2(asp, 1.) * 1.3 + vec2(uT * .05, uT * .035));
  c += mix(uBajoA, uBajoB, uP) * smoothstep(.5, .95, velo) * .3;
  float tubo = mix(uTipo.x, uTipo.y, uP);
  c *= uAngosto > .5 ? mix(.17, 1., smoothstep(.3 + tubo * .34, .66 + tubo * .3, uv.y)) : mix(.14, 1., smoothstep(.22, .64, uv.x));
  c *= mix(1., .055, enBanda(uv.y));
  c += mix(uBajoA, uBajoB, uP) * smoothstep(.5, .95, velo) * .2 * enBanda(uv.y);
  c += (azar2(gl_FragCoord.xy) - .5) * .022;
  gl_FragColor = vec4(c, 1.);
}`

const V_PUNTOS = `${COMUN}
attribute vec3 a; varying vec4 vC;
void main(){
  float r = a.z, r2 = azar(r * 91.7), g = sin(uP * 3.14159);
  vec2 p = a.xy; float brillo, tam; vec3 c;
  if (r > .955) {
    // polvo: está siempre, en toda la página
    p.y = fract(p.y + uT * (.008 + r2 * .022));
    p.x = fract(p.x + sin(uT * .14 + r2 * 40.) * .03);
    p += corriente(p, uT) * (.014 + uPulso * .012 * r2);
    brillo = (.2 + .6 * r2) * (.6 + .4 * sin(uT * (.4 + r2) + r2 * 60.)) * smoothstep(0., .08, p.y) * smoothstep(1., .9, p.y);
    tam = 1.4 + r2 * r2 * 4.5;
    c = mix(uAltoA, uAltoB, uP);
  } else {
    // pedacitos de la foto que se despegan cuando les toca cambiar
    float v = avance() - umbral(p);
    brillo = smoothstep(-.09, .0, v) * (1. - smoothstep(.04, .4, v)) * smoothstep(.0, .12, g);
    c = fotoA(p) * 1.5 + mix(uAltoA, uAltoB, uP) * .14;
    brillo *= smoothstep(.1, .42, dot(c, vec3(.33)));
    float viaje = max(0., v + .05);
    p += corriente(p * 1.4 + r2 * .25, uT) * viaje * (.22 + r2 * .4) + vec2(0., viaje * (.3 + r2 * .7));
    tam = 1.2 + r2 * 2.6;
  }
  vec2 d = (p - uMouse) * vec2(uTam.x / uTam.y, 1.);
  p += d * exp(-dot(d, d) * 14.) * .4;
  float lado = uAngosto > .5 ? smoothstep(.12, .5, p.y) * .75 + .25 : smoothstep(.1, .6, p.x) * .7 + .3;
  vC = vec4(c, brillo * lado);
  gl_PointSize = brillo < .01 ? 0. : tam * uTam.y / 820.;
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`
const F_PUNTOS = `precision mediump float; varying vec4 vC;
void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vC.rgb * vC.a * smoothstep(.5, .1, d), 1.); }`

const UNIFORMES = ['uA', 'uB', 'uFA', 'uFB', 'uTipo', 'uTinte', 'uTam', 'uMouse', 'uBanda', 'uBajoA', 'uAltoA', 'uBajoB', 'uAltoB', 'uP', 'uT', 'uPulso', 'uAngosto']
const sujetar = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))

async function cargar(foto) {
  if (foto.dibujo) return foto.dibujo()
  const img = new Image()
  img.src = foto.src
  await img.decode()
  return img
}

export function crearFondo(canvas, secciones, bandas, fotos) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false })
  if (!gl) return null

  function programa(v, f) {
    const p = gl.createProgram()
    for (const [tipo, fuente] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const s = gl.createShader(tipo)
      gl.shaderSource(s, fuente)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
      gl.attachShader(p, s)
    }
    gl.bindAttribLocation(p, 0, 'a')
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p))
    return { p, u: Object.fromEntries(UNIFORMES.map((n) => [n, gl.getUniformLocation(p, n)])) }
  }
  const imagen = programa(V_IMAGEN, F_IMAGEN), puntos = programa(V_PUNTOS, F_PUNTOS)
  const buffer = (datos) => {
    const b = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW)
    return b
  }
  const CANTIDAD = innerWidth < 800 ? 11000 : 26000
  const triangulo = buffer(new Float32Array([-1, -1, 3, -1, -1, 3]))
  const nube = buffer(Float32Array.from({ length: CANTIDAD * 3 }, Math.random))
  gl.enableVertexAttribArray(0)
  gl.blendFunc(gl.ONE, gl.ONE)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)

  let sucio = true, vivo = true, raf = 0, ultimo = 0, reloj = 0, quieto = false
  // La primera entrada sale de negro: la página se arma sola al cargar.
  let pos = -1, listo = false
  const mouse = { x: 0.6, y: 0.5, px: 0.6, py: 0.5 }

  const negro = { w: 1, h: 1, foto: { ...fotos[0], tubos: false } }
  const texturas = [negro, ...fotos.map((foto) => ({ w: 1, h: 1, foto }))]
  texturas.forEach((t, n) => {
    t.tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, t.tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([5, 6, 10]))
    if (n === 0 || t.foto.tubos) return
    cargar(t.foto).then((img) => {
      if (!vivo) return
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, t.tex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]])
        gl.texParameteri(gl.TEXTURE_2D, k, v)
      t.w = img.width
      t.h = img.height
      sucio = true
    }).catch(() => {}).finally(() => { if (n === 1) listo = true })
  })

  // Como object-fit: cover, pero respetando dónde está lo importante de cada foto.
  function encuadre(t) {
    const r = canvas.width / canvas.height / (t.w / t.h), [fx, fy] = t.foto.foco ?? [0.5, 0.5]
    const ex = Math.min(1, r), ey = Math.min(1, 1 / r), cx = canvas.width > canvas.height ? 0.5 : fx
    return [ex, ey, sujetar(cx - ex / 2, 0, 1 - ex), (1 - fy) * (1 - ey)]
  }

  function medir() {
    const d = Math.min(devicePixelRatio, innerWidth < 800 ? 1.5 : 1)
    canvas.width = Math.round(canvas.clientWidth * d)
    canvas.height = Math.round(canvas.clientHeight * d)
    gl.viewport(0, 0, canvas.width, canvas.height)
    sucio = true
  }

  const menos = matchMedia('(prefers-reduced-motion: reduce)')
  function ciclo(ahora) {
    raf = requestAnimationFrame(ciclo)
    const dt = Math.min(0.05, (ahora - ultimo) / 1000)
    ultimo = ahora
    const alto = innerHeight, anima = !quieto && !menos.matches

    let destino = 0
    for (let n = 1; n < secciones.length; n++) destino += sujetar((alto * 0.85 - secciones[n].getBoundingClientRect().top) / (alto * 0.95))
    if (!listo) destino = -1
    if (menos.matches) pos = Math.round(destino)
    else {
      // Si se salta lejos desde el menú, se muestra solo el último cambio.
      if (Math.abs(destino - pos) > 1.4) pos = destino - Math.sign(destino - pos)
      const falta = destino - pos
      pos = Math.abs(falta) < 0.0005 ? destino : pos + falta * (1 - Math.exp(-dt * (pos < 0 ? 2.2 : 6)))
    }
    const moviendo = pos !== destino
    secciones.forEach((s, n) => {
      const p = sujetar(pos - n + 1).toFixed(3)
      if (s.dataset.p !== p) { s.dataset.p = p; s.style.setProperty('--p', p) }
    })

    mouse.x += (mouse.px - mouse.x) * (1 - Math.exp(-dt * 5))
    mouse.y += (mouse.py - mouse.y) * (1 - Math.exp(-dt * 5))
    let banda = [-2, -1]
    for (const b of bandas) {
      const r = b.getBoundingClientRect()
      if (r.top < alto && r.bottom > 0) banda = [1 - r.bottom / alto, 1 - r.top / alto]
    }
    const clave = `${banda} ${pos}`
    if (!anima && !moviendo && !sucio && clave === ciclo.antes) return
    ciclo.antes = clave
    sucio = false
    if (anima) reloj += dt

    const i = Math.min(Math.floor(pos) + 1, texturas.length - 2), p = pos + 1 - i
    const a = texturas[i], b = texturas[i + 1]
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, a.tex)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, b.tex)
    const capa = ({ p: prog, u }) => {
      gl.useProgram(prog)
      gl.uniform1i(u.uA, 0)
      gl.uniform1i(u.uB, 1)
      gl.uniform4fv(u.uFA, encuadre(a))
      gl.uniform4fv(u.uFB, encuadre(b))
      gl.uniform2f(u.uTipo, a.foto.tubos ? 1 : 0, b.foto.tubos ? 1 : 0)
      gl.uniform2f(u.uTinte, a.foto.tinte, b.foto.tinte)
      gl.uniform2f(u.uTam, canvas.width, canvas.height)
      gl.uniform2f(u.uMouse, mouse.x, mouse.y)
      gl.uniform2fv(u.uBanda, banda)
      gl.uniform3fv(u.uBajoA, a.foto.bajo)
      gl.uniform3fv(u.uAltoA, a.foto.alto)
      gl.uniform3fv(u.uBajoB, b.foto.bajo)
      gl.uniform3fv(u.uAltoB, b.foto.alto)
      gl.uniform1f(u.uP, p)
      gl.uniform1f(u.uT, reloj + 20)
      gl.uniform1f(u.uPulso, anima ? pulso() : 0)
      gl.uniform1f(u.uAngosto, innerWidth < 800 ? 1 : 0)
    }
    gl.disable(gl.BLEND)
    capa(imagen)
    gl.bindBuffer(gl.ARRAY_BUFFER, triangulo)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.enable(gl.BLEND)
    capa(puntos)
    gl.bindBuffer(gl.ARRAY_BUFFER, nube)
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0)
    gl.drawArrays(gl.POINTS, 0, CANTIDAD)
  }

  const mover = (e) => {
    if (e.pointerType !== 'mouse' || menos.matches || quieto) return
    mouse.px = e.clientX / innerWidth
    mouse.py = 1 - e.clientY / innerHeight
  }
  addEventListener('resize', medir)
  addEventListener('pointermove', mover)
  medir()
  raf = requestAnimationFrame(ciclo)
  return {
    pausar(v) { quieto = v; sucio = true },
    destruir() {
      vivo = false
      cancelAnimationFrame(raf)
      removeEventListener('resize', medir)
      removeEventListener('pointermove', mover)
    },
  }
}
