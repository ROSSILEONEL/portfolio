import {
  BoxGeometry, Color, DirectionalLight, Euler, Group, HemisphereLight, Mesh, MeshDepthMaterial, MeshStandardMaterial,
  PCFShadowMap, PerspectiveCamera, PlaneGeometry, Quaternion, RGBADepthPacking, Scene, ShadowMaterial, Vector3, WebGLRenderer,
} from 'three'
import { figuras, PIEZAS, PISO } from './figuras.js'

// Stop motion: la escena solo existe en cuadros. Nada se interpola entre uno y otro.
const CUADROS_POR_SEGUNDO = 10
const CUADROS_POR_CAMBIO = 20

const RUIDO = /* glsl */ `
  float azar(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float ruido(vec3 x){
    vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
    return mix(mix(mix(azar(i), azar(i + vec3(1,0,0)), f.x), mix(azar(i + vec3(0,1,0)), azar(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(azar(i + vec3(0,0,1)), azar(i + vec3(1,0,1)), f.x), mix(azar(i + vec3(0,1,1)), azar(i + vec3(1,1,1)), f.x), f.y), f.z);
  }`

// Convierte un cubo en caja redondeada, bola o cilindro, y lo amasa un poco.
const MODELADO = /* glsl */ `
  uniform vec3 uTam; uniform float uRadio, uCil, uSemilla;
  varying vec3 vMasa;
  ${RUIDO}
  void amasar(vec3 v, out vec3 p, out vec3 n){
    float r = min(uRadio, min(uTam.x, min(uTam.y, uTam.z)));
    vec3 q = v * uTam, dentro = clamp(q, -(uTam - r), uTam - r);
    vec3 nCaja = normalize(q - dentro), pCaja = dentro + r * nCaja;
    vec2 dir = v.xz / max(length(v.xz), 1e-4);
    float rad = max(abs(v.x), abs(v.z)) * uTam.x;
    float radDentro = min(rad, uTam.x - r), yDentro = clamp(q.y, -(uTam.y - r), uTam.y - r);
    vec2 borde = normalize(vec2(rad - radDentro, q.y - yDentro) + 1e-6);
    vec3 nCil = vec3(dir.x * borde.x, borde.y, dir.y * borde.x);
    vec3 pCil = vec3(dir.x * radDentro, yDentro, dir.y * radDentro) + r * nCil;
    p = mix(pCaja, pCil, uCil); n = normalize(mix(nCaja, nCil, uCil));
    vec3 m = p * 3.2 + uSemilla; float a = .05, e = .05;
    float b = ruido(m);
    vec3 grad = vec3(ruido(m + vec3(e,0,0)) - b, ruido(m + vec3(0,e,0)) - b, ruido(m + vec3(0,0,e)) - b) / e * 3.2 * a;
    p += n * (b - .5) * a; n = normalize(n - (grad - n * dot(grad, n)));
    vMasa = p + uSemilla * .13;
  }`

function plastilina(uniforms, material, clave) {
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${MODELADO}`)
      .replace('#include <begin_vertex>', 'vec3 transformed, nMasa; amasar(position * 2., transformed, nMasa);')
      .replace('#include <beginnormal_vertex>', 'vec3 pTmp, objectNormal; amasar(position * 2., pTmp, objectNormal);')
    // Relieve fino: grumos y alguna huella digital.
    if (material.isMeshStandardMaterial)
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vMasa;\n${RUIDO}`)
        .replace('#include <normal_fragment_maps>', /* glsl */ `
          float zona = smoothstep(.56, .72, ruido(vMasa * 2.1 + 9.));
          float huella = sin(length(fract(vMasa.xy * 1.1 + vMasa.z * .4) - .5) * 95. + ruido(vMasa * 4.) * 5.);
          float alto = ruido(vMasa * 13.) * .016 + ruido(vMasa * 34.) * .005 + huella * zona * .0022;
          vec3 ex = dFdx(-vViewPosition), ey = dFdy(-vViewPosition);
          vec3 r1 = cross(ey, normal), r2 = cross(normal, ex); float det = dot(ex, r1);
          normal = normalize(abs(det) * normal - sign(det) * (dFdx(alto) * r1 + dFdy(alto) * r2));`)
  }
  material.customProgramCacheKey = () => clave
  return material
}

const sujetar = (x) => Math.min(1, Math.max(0, x))
const suave = (x) => x * x * (3 - 2 * x)
const azar = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return (s - Math.floor(s)) * 2 - 1 }

const poses = figuras.map((f) => f.map((s) => ({
  p: new Vector3(...s.p), h: new Vector3(...s.h), r: s.r, c: s.c,
  q: new Quaternion().setFromEuler(new Euler(...s.g)), k: new Color(s.k),
})))

export function crearEscena(canvas, secciones) {
  const render = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  render.shadowMap.enabled = true
  render.shadowMap.type = PCFShadowMap
  const escena = new Scene()
  const camara = new PerspectiveCamera(30, 1, 0.1, 60)
  const mesa = new Group()
  escena.add(mesa)

  escena.add(new HemisphereLight('#ffffff', '#e8c9a8', 1.75))
  const sol = new DirectionalLight('#fff1dc', 2.7)
  sol.position.set(-4, 7, 5)
  sol.castShadow = true
  sol.shadow.mapSize.set(1024, 1024)
  Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 })
  sol.shadow.radius = 4
  sol.shadow.normalBias = 0.03
  escena.add(sol)

  const piso = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ opacity: 0.26 }))
  piso.rotation.x = -Math.PI / 2
  piso.position.y = PISO
  piso.receiveShadow = true
  escena.add(piso)

  const geometria = new BoxGeometry(1, 1, 1, 22, 22, 22)
  const piezas = Array.from({ length: PIEZAS }, () => {
    const u = { uTam: { value: new Vector3() }, uRadio: { value: 0 }, uCil: { value: 0 }, uSemilla: { value: 0 } }
    const m = new Mesh(geometria, plastilina(u, new MeshStandardMaterial({ roughness: 0.58 }), 'plastilina'))
    m.customDepthMaterial = plastilina(u, new MeshDepthMaterial({ depthPacking: RGBADepthPacking }), 'plastilina-sombra')
    m.castShadow = m.receiveShadow = true
    m.frustumCulled = false
    mesa.add(m)
    return { m, u }
  })

  const quieto = matchMedia('(prefers-reduced-motion: reduce)')
  const esAngosto = () => innerWidth < 800
  let pausa = quieto.matches, cuadro = 0, ultimo = -1e9, sucio = true, puntero = 0, aplaste = 0, anterior = '', raf = 0

  // 0 = primera figura, 1.5 = a mitad de camino entre la segunda y la tercera, etc.
  function avance() {
    const alto = innerHeight
    let t = 0
    for (let i = 1; i < secciones.length; i++)
      t += sujetar((alto * 0.82 - secciones[i].getBoundingClientRect().top) / (alto * 0.74))
    return quieto.matches ? Math.round(t) : Math.floor(t * CUADROS_POR_CAMBIO + 0.001) / CUADROS_POR_CAMBIO
  }

  function medir() {
    const w = canvas.clientWidth, h = canvas.clientHeight, angosto = esAngosto()
    render.setPixelRatio(Math.min(devicePixelRatio, 1.75))
    render.setSize(w, h, false)
    camara.aspect = w / h
    // La distancia sale de cuánto lugar hay: media pantalla a la derecha, o la mitad de arriba en el celular.
    const anchoUtil = angosto ? 4.5 : 8.6, altoUtil = angosto ? 8.4 : 4.6
    const tg = Math.tan((camara.fov * Math.PI) / 360)
    const d = Math.max(anchoUtil / (2 * tg * camara.aspect), altoUtil / (2 * tg))
    camara.position.set(0, d * 0.22, d * 0.975)
    camara.lookAt(0, -0.1, 0)
    camara.setViewOffset(w, h, angosto ? 0 : -w * 0.23, angosto ? h * 0.23 : 0, w, h)
    sucio = true
  }

  const ejeGiro = new Vector3(0, 1, 0), dq = new Quaternion()
  function dibujar(T) {
    const i = Math.min(Math.floor(T), poses.length - 1), j = Math.min(i + 1, poses.length - 1), t = T - i
    const vivo = quieto.matches ? 0 : 1
    for (let n = 0; n < PIEZAS; n++) {
      const a = poses[i][n], b = poses[j][n], { m, u } = piezas[n]
      const orden = ((n * 7) % PIEZAS) / PIEZAS
      const k = suave(sujetar(t * 1.6 - orden * 0.6)), bollo = Math.sin(k * Math.PI)
      m.position.lerpVectors(a.p, b.p, k)
      m.position.x += bollo * azar(n + 3) * 0.5
      m.position.y += bollo * (0.5 + 0.5 * orden)
      m.position.z += bollo * (0.3 + azar(n + 9) * 0.5)
      m.quaternion.slerpQuaternions(a.q, b.q, k)
      if (bollo > 0.01) m.quaternion.multiply(dq.setFromAxisAngle(ejeGiro, bollo * azar(n) * 1.6))
      // a mitad de camino cada pieza se vuelve una bola del mismo volumen
      const tam = u.uTam.value.lerpVectors(a.h, b.h, k), radio = Math.cbrt(tam.x * tam.y * tam.z)
      tam.x += (radio - tam.x) * bollo
      tam.y += (radio - tam.y) * bollo
      tam.z += (radio - tam.z) * bollo
      const redondeo = a.r + (b.r - a.r) * k
      u.uRadio.value = redondeo + (radio - redondeo) * bollo
      u.uCil.value = a.c + (b.c - a.c) * k
      m.material.color.lerpColors(a.k, b.k, k)
      // el temblor de la mano entre foto y foto
      u.uSemilla.value = n * 3.7 + vivo * (cuadro % 4) * 0.11
      const s = cuadro * 31 + n
      m.position.x += vivo * azar(s) * 0.006
      m.position.y += vivo * azar(s + 0.3) * 0.004
      m.rotateZ(vivo * azar(s + 0.7) * 0.008)
    }
    const golpe = aplaste ? [0.5, 0.36, 0.62, 1.16, 0.93, 1.04][6 - aplaste] : 1
    mesa.scale.set(1 + (1 - golpe) * 0.42, golpe, 1 + (1 - golpe) * 0.42)
    mesa.position.y = PISO * (1 - golpe)
    mesa.rotation.y = -0.28 + puntero * 0.4 + vivo * Math.sin(cuadro * 0.13) * 0.05
    sol.intensity = 2.7 + vivo * azar(cuadro) * 0.06
    render.render(escena, camara)
  }

  function ciclo(ahora) {
    raf = requestAnimationFrame(ciclo)
    if (ahora - ultimo < 1000 / CUADROS_POR_SEGUNDO) return
    const T = avance(), clave = `${T}|${puntero}`
    if (pausa && !aplaste && !sucio && clave === anterior) return
    ultimo = ahora
    anterior = clave
    sucio = false
    if (!pausa) cuadro++
    dibujar(T)
    if (aplaste) { aplaste--; sucio = true }
  }

  const mover = (e) => {
    if (e.pointerType === 'mouse' && !quieto.matches) puntero = Math.round((e.clientX / innerWidth - 0.5) * 16) / 16
  }
  const tocar = (e) => {
    if (quieto.matches || e.target.closest('a, button, .recorrido')) return
    const cx = innerWidth * (esAngosto() ? 0.5 : 0.73), cy = innerHeight * (esAngosto() ? 0.27 : 0.5)
    if (Math.hypot(e.clientX - cx, e.clientY - cy) < Math.min(innerWidth * 0.4, innerHeight * 0.36)) aplaste = 6
  }
  addEventListener('resize', medir)
  addEventListener('pointermove', mover)
  addEventListener('click', tocar)
  medir()
  raf = requestAnimationFrame(ciclo)

  return {
    pausar(v) { pausa = v; sucio = true },
    destruir() {
      cancelAnimationFrame(raf)
      removeEventListener('resize', medir)
      removeEventListener('pointermove', mover)
      removeEventListener('click', tocar)
      geometria.dispose()
      piezas.forEach(({ m }) => { m.material.dispose(); m.customDepthMaterial.dispose() })
      render.dispose()
    },
  }
}
