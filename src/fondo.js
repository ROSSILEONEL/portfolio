// Fondo WebGL: una foto por sección. Al hacer scroll, una se rompe en bloques y aparece la siguiente.
// El glitch depende del scroll y no del reloj: si la persona no se mueve, la pantalla no parpadea.
import { pulso } from './ritmo.js'

const VERTICE = `attribute vec2 a; varying vec2 uv; void main(){ uv = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`

const FRAGMENTO = `precision highp float;
varying vec2 uv;
uniform sampler2D uA, uB; uniform vec4 uFA, uFB; uniform vec2 uTipo, uTinte, uTam;
uniform float uP, uT, uPulso, uAngosto;
float azar(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float azar2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(float x){ float i = floor(x), f = fract(x); return mix(azar(i), azar(i + 1.), f * f * (3. - 2. * f)); }

// Tubos de luz de la sección techno: no es una foto, se dibuja y sigue el ritmo.
vec3 tubos(vec2 p){
  float n = uAngosto > .5 ? 12. : 30., x = p.x * n, c = floor(x), f = fract(x) - .5;
  float alto = .12 + .5 * ruido(c * .7 + uT * .35) + uPulso * .3 * azar(c + 3.);
  float y = abs(p.y - .56);
  float luz = smoothstep(alto, alto * .25, y);
  float nucleo = exp(-f * f * 42.) * luz, halo = exp(-f * f * 5.) * luz * .42;
  vec3 color = azar(c * 1.7) > .82 ? vec3(.76, .95, .42) : mix(vec3(.2, .16, .95), vec3(.66, .34, 1.), azar(c + 9.));
  return color * (halo + nucleo * 1.1) + vec3(.9, .85, 1.) * nucleo * .28;
}
vec3 foto(vec2 p, float b){
  if (b > .5) return uTipo.y > .5 ? tubos(p) : texture2D(uB, p * uFB.xy + uFB.zw).rgb;
  return uTipo.x > .5 ? tubos(p) : texture2D(uA, p * uFA.xy + uFA.zw).rgb;
}
void main(){
  float g = sin(uP * 3.14159), paso = floor(uP * 16.), asp = uTam.x / uTam.y;
  vec2 p = uv;
  // franjas corridas
  float f1 = azar(floor(uv.y * 15.) + paso * 3.1), f2 = azar(floor(uv.y * 64.) + paso * 7.7);
  p.x += (step(.55, f1) * (azar(f1 * 91.) - .5) * .42 + step(.86, f2) * (azar(f2 * 57.) - .5) * .2) * g;
  // columnas estiradas, como una imagen que no termina de cargar
  float col = floor(uv.x * 22. * max(asp, .6));
  p.y = mix(p.y, (floor(p.y * 5.) + .5) / 5., step(.68, azar(col + paso)) * g * .85);
  // microcorte en reposo: corto, chico y cada varios segundos
  float reposo = step(.965, fract(uT * .16)) * (1. - g);
  p.x += step(.8, azar(floor(uv.y * 22.) + floor(uT))) * reposo * .018;
  // la foto nueva entra por bloques de distinto tamaño
  vec2 grande = floor(uv * vec2(7. * asp, 7.)), chico = floor(uv * vec2(28. * asp, 28.));
  float umbral = azar2(grande) * .55 + azar2(chico) * .25 + uv.x * .2;
  float b = step(umbral, uP * 1.04 - .02);
  float s = .0018 + g * .022 + reposo * .006 + uPulso * .003;
  float tubo = mix(uTipo.x, uTipo.y, b);
  s *= mix(1., .12, tubo * (1. - g)); // los tubos quedan limpios: violeta y lima
  vec3 centro = foto(p, b);
  vec3 c = vec3(foto(p + vec2(s, 0.), b).r, centro.g, foto(p - vec2(s, 0.), b).b);
  // tinte negro > violeta > lima
  float l = dot(c, vec3(.3, .59, .11));
  vec3 duo = mix(vec3(.015, .015, .03), vec3(.42, .2, .95), smoothstep(.02, .48, l));
  duo = mix(duo, vec3(.8, .97, .5), smoothstep(.42, .92, l));
  c = mix(c, duo, min(1., mix(uTinte.x, uTinte.y, b) + g * .6));
  // lugar para el texto
  c *= uAngosto > .5 ? mix(.16, 1., smoothstep(.3 + tubo * .34, .66 + tubo * .3, uv.y)) : mix(.1, 1., smoothstep(.26, .66, uv.x));
  c *= .95 + .05 * sin(gl_FragCoord.y * 2.1);
  c += (azar2(gl_FragCoord.xy + floor(uT * 12.)) - .5) * .035;
  gl_FragColor = vec4(c, 1.);
}`

const sujetar = (x) => Math.min(1, Math.max(0, x))

async function cargar(foto) {
  if (foto.dibujo) return foto.dibujo()
  const img = new Image()
  img.src = foto.src
  await img.decode()
  return img
}

export function crearFondo(canvas, secciones, fotos) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
  if (!gl) return null
  const compilar = (tipo, fuente) => {
    const s = gl.createShader(tipo)
    gl.shaderSource(s, fuente)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
    return s
  }
  const prog = gl.createProgram()
  gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VERTICE))
  gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, FRAGMENTO))
  gl.linkProgram(prog)
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.bindAttribLocation(prog, 0, 'a')
  gl.vertexAttribPointer(gl.getAttribLocation(prog, 'a'), 2, gl.FLOAT, false, 0, 0)
  const u = (n) => gl.getUniformLocation(prog, n)
  const U = Object.fromEntries(['uA', 'uB', 'uFA', 'uFB', 'uTipo', 'uTinte', 'uTam', 'uP', 'uT', 'uPulso', 'uAngosto'].map((n) => [n, u(n)]))
  gl.uniform1i(U.uA, 0)
  gl.uniform1i(U.uB, 1)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)

  let sucio = true, vivo = true, raf = 0, ultimo = 0, reloj = 0, antes = '', quieto = false
  const texturas = fotos.map((foto) => {
    const t = { tex: gl.createTexture(), w: 1, h: 1, foto }
    gl.bindTexture(gl.TEXTURE_2D, t.tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([8, 8, 14]))
    if (!foto.tubos)
      cargar(foto).then((img) => {
        if (!vivo) return
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, t.tex)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
        for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]])
          gl.texParameteri(gl.TEXTURE_2D, k, v)
        t.w = img.width
        t.h = img.height
        sucio = true
      }).catch(() => {})
    return t
  })

  // Como object-fit: cover, pero respetando dónde está lo importante de cada foto.
  function encuadre(t) {
    const r = canvas.width / canvas.height / (t.w / t.h), [fx, fy] = t.foto.foco ?? [0.5, 0.5]
    const ex = Math.min(1, r), ey = Math.min(1, 1 / r), libre = canvas.width > canvas.height ? 0.5 : fx
    return [ex, ey, sujetar((libre - ex / 2) / (1 - ex || 1)) * (1 - ex), (1 - fy) * (1 - ey)]
  }

  function medir() {
    const d = Math.min(devicePixelRatio, 1.25)
    canvas.width = Math.round(canvas.clientWidth * d)
    canvas.height = Math.round(canvas.clientHeight * d)
    gl.viewport(0, 0, canvas.width, canvas.height)
    sucio = true
  }

  const menos = matchMedia('(prefers-reduced-motion: reduce)')
  function ciclo(ahora) {
    raf = requestAnimationFrame(ciclo)
    if (ahora - ultimo < 32) return
    const dt = Math.min(0.1, (ahora - ultimo) / 1000)
    ultimo = ahora
    const alto = innerHeight
    let i = 0, p = 0, visible = false
    secciones.forEach((s, n) => {
      const r = s.getBoundingClientRect()
      if (r.top < alto && r.bottom > 0) {
        visible = true
        i = n
        p = n === 0 ? 1 : sujetar((alto * 0.7 - r.top) / (alto * 0.95))
        if (menos.matches) p = Math.round(p)
        s.style.setProperty('--g', menos.matches || n === 0 ? 0 : Math.sin(p * Math.PI).toFixed(3))
      }
    })
    const anima = !quieto && !menos.matches, clave = `${i}|${p.toFixed(3)}`
    if (!visible || (!anima && !sucio && clave === antes)) return
    if (anima) reloj += dt
    antes = clave
    sucio = false
    const a = texturas[Math.max(0, i - 1)], b = texturas[i]
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, a.tex)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, b.tex)
    gl.uniform4fv(U.uFA, encuadre(a))
    gl.uniform4fv(U.uFB, encuadre(b))
    gl.uniform2f(U.uTipo, a.foto.tubos ? 1 : 0, b.foto.tubos ? 1 : 0)
    gl.uniform2f(U.uTinte, a.foto.tinte ?? 0, b.foto.tinte ?? 0)
    gl.uniform2f(U.uTam, canvas.width, canvas.height)
    gl.uniform1f(U.uP, p)
    gl.uniform1f(U.uT, reloj)
    gl.uniform1f(U.uPulso, anima ? pulso() : 0)
    gl.uniform1f(U.uAngosto, innerWidth < 800 ? 1 : 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  addEventListener('resize', medir)
  medir()
  raf = requestAnimationFrame(ciclo)
  return {
    pausar(v) { quieto = v; sucio = true },
    destruir() {
      vivo = false
      cancelAnimationFrame(raf)
      removeEventListener('resize', medir)
    },
  }
}
