// Cada figura usa las mismas 24 piezas de plastilina, así una se puede remodelar en la siguiente.
// Pieza: p = posición, h = medio tamaño [x, y, z], r = radio del borde, c = 1 si es cilindro (eje y),
// g = giro, k = color.
export const PIEZAS = 24
export const PISO = -1.3
const G = Math.PI / 2

const caja = (p, h, k, r = 0.06, g = [0, 0, 0]) => ({ p, h, r, c: 0, g, k })
const cil = (p, radio, alto, k, g = [0, 0, 0], r = 0.06) => ({ p, h: [radio, alto, radio], r, c: 1, g, k })
const bola = (p, radio, k) => ({ p, h: [radio, radio, radio], r: radio, c: 1, g: [0, 0, 0], k })

// Las piezas que sobran quedan como migas sobre la mesa.
function completar(piezas, colores) {
  for (let i = piezas.length; i < PIEZAS; i++) {
    const a = i * 2.4
    const radio = 0.06 + ((i * 7) % 5) * 0.018
    const p = [Math.cos(a) * (1.75 + (i % 3) * 0.16), PISO + radio, 0.75 + Math.sin(a) * 0.45]
    piezas.push(bola(p, radio, colores[i % colores.length]))
  }
  return piezas
}

function notebook() {
  const azul = '#2348e8', oscuro = '#1d1a2b', crema = '#fff3da'
  const s = [
    caja([0, -1.16, 0.15], [1.45, 0.11, 0.92], azul, 0.1),
    caja([0, -0.12, -0.98], [1.45, 0.96, 0.1], azul, 0.1, [-0.2, 0, 0]),
    caja([0, -0.1, -0.89], [1.28, 0.8, 0.06], oscuro, 0.05, [-0.2, 0, 0]),
    caja([0, -1.04, 0.79], [0.4, 0.035, 0.19], '#6f8bff', 0.03),
  ]
  for (let f = 0; f < 3; f++)
    for (let c = 0; c < 4; c++)
      s.push(caja([-0.93 + c * 0.62, -1.02, -0.4 + f * 0.36], [0.26, 0.07, 0.14], f === 1 && c === 2 ? '#ff5a36' : crema, 0.06))
  const linea = (x, y, l, k) => caja([x, y, -0.8 - (y + 0.1) * 0.2], [l, 0.07, 0.05], k, 0.05, [-0.2, 0, 0])
  s.push(
    linea(-0.62, 0.36, 0.44, '#ff9ec4'), linea(-0.2, 0.1, 0.62, '#c1f36b'),
    linea(0.05, -0.16, 0.5, '#ffc52e'), linea(-0.68, -0.42, 0.38, '#ff5a36'),
  )
  return completar(s, ['#ff5a36', '#2348e8', '#ff9ec4'])
}

function mancuerna() {
  const y = -0.42, acostado = [0, 0, G]
  const s = [cil([0, y, 0], 0.13, 1.75, '#f1ede4', acostado)]
  for (const l of [-1, 1])
    s.push(
      cil([l * 0.78, y, 0], 0.86, 0.17, '#1d1a2b', acostado, 0.1),
      cil([l * 1.1, y, 0], 0.7, 0.15, '#ff5a36', acostado, 0.1),
      cil([l * 1.38, y, 0], 0.5, 0.13, '#2348e8', acostado, 0.1),
      cil([l * 1.6, y, 0], 0.22, 0.08, '#ffc52e', acostado),
    )
  for (const x of [-0.36, -0.12, 0.12, 0.36]) s.push(cil([x, y, 0], 0.19, 0.08, '#ff9ec4', acostado))
  s.push(
    cil([0.15, PISO + 0.1, 1.05], 0.46, 0.1, '#1d1a2b', [0, 0, 0], 0.08),
    cil([0.19, PISO + 0.28, 1.03], 0.36, 0.09, '#ffc52e', [0, 0, 0], 0.08),
    cil([0.13, PISO + 0.45, 1.06], 0.26, 0.08, '#2348e8', [0, 0, 0], 0.07),
  )
  return completar(s, ['#ff5a36', '#1d1a2b', '#f1ede4'])
}

function herramientas() {
  const rojo = '#ff5a36', gris = '#d9dbe6', amarillo = '#ffc52e', oscuro = '#1d1a2b'
  return completar(
    [
      caja([0, -0.86, 0], [1.4, 0.44, 0.62], rojo, 0.1),
      caja([0, -0.4, 0], [1.48, 0.09, 0.7], '#c93518', 0.07),
      caja([-0.75, -0.6, 0.66], [0.14, 0.2, 0.07], amarillo, 0.05),
      caja([0.75, -0.6, 0.66], [0.14, 0.2, 0.07], amarillo, 0.05),
      caja([0, -0.95, 0.63], [0.42, 0.15, 0.05], '#fff3da', 0.05),
      // martillo
      cil([-0.85, 0.28, 0], 0.11, 0.72, amarillo, [0, 0, 0.16]),
      caja([-0.98, 1.06, 0], [0.4, 0.17, 0.17], oscuro, 0.07, [0, 0, 0.16]),
      cil([-1.42, 0.99, 0], 0.2, 0.09, oscuro, [0, 0, G + 0.16]),
      // destornillador
      cil([0.02, 0.0, 0.1], 0.06, 0.42, gris, [0, 0, -0.05]),
      cil([0.05, 0.66, 0.1], 0.18, 0.34, '#ff9ec4', [0, 0, -0.05], 0.14),
      cil([0.03, 0.33, 0.1], 0.13, 0.05, oscuro, [0, 0, -0.05]),
      // llave
      caja([0.86, 0.25, 0], [0.13, 0.66, 0.08], gris, 0.07, [0, 0, -0.2]),
      caja([0.98, 0.98, 0], [0.31, 0.15, 0.1], gris, 0.08, [0, 0, -0.2]),
      caja([0.8, 1.25, 0], [0.1, 0.23, 0.1], gris, 0.08, [0, 0, -0.02]),
      caja([1.27, 1.16, 0], [0.1, 0.23, 0.1], gris, 0.08, [0, 0, -0.38]),
      // tornillo en la mesa
      cil([-1.2, PISO + 0.1, 1.05], 0.06, 0.2, gris, [0, 0.5, G]),
      cil([-1.02, PISO + 0.13, 0.95], 0.13, 0.04, gris, [0, 0.5, G]),
    ],
    [amarillo, gris, '#ff9ec4'],
  )
}

function carrito() {
  const azul = '#2348e8', s = []
  for (let i = 0; i < 3; i++) {
    const y = -0.5 + i * 0.36, a = 0.92 + i * 0.1, b = 0.52 + i * 0.07
    s.push(
      cil([0.05, y, b], 0.065, a, azul, [0, 0, G]),
      cil([0.05, y, -b], 0.065, a, azul, [0, 0, G]),
      cil([0.05 + a, y, 0], 0.065, b, azul, [G, 0, 0]),
      cil([0.05 - a, y, 0], 0.065, b, azul, [G, 0, 0]),
    )
  }
  s.push(caja([0.05, -0.62, 0], [0.9, 0.06, 0.5], azul, 0.05))
  s.push(cil([-1.36, 0.6, 0], 0.11, 0.62, '#ff5a36', [G, 0, 0], 0.09))
  s.push(cil([-1.2, 0.4, 0.5], 0.06, 0.28, azul, [0, 0, 0.75]), cil([-1.2, 0.4, -0.5], 0.06, 0.28, azul, [0, 0, 0.75]))
  for (const x of [-0.62, 0.74])
    for (const z of [-0.42, 0.42]) s.push(cil([x, PISO + 0.24, z], 0.24, 0.1, '#1d1a2b', [G, 0, 0], 0.08))
  s.push(
    caja([-0.38, 0.28, 0], [0.4, 0.55, 0.34], '#ffc52e', 0.06, [0, 0.3, 0.1]),
    bola([0.5, 0.2, 0.05], 0.42, '#ff5a36'),
    cil([0.55, 0.68, 0.02], 0.16, 0.06, '#c1f36b', [0.2, 0, -0.2]),
    caja([0.1, -0.3, 0.05], [0.4, 0.2, 0.3], '#fff3da', 0.06, [0, -0.2, 0]),
  )
  return completar(s, [azul])
}

function pizarron() {
  const madera = '#ff9a3d', tiza = '#fff8ea'
  const trazo = (x, y, l, g, k = tiza) => caja([x, y, 0.1], [l, 0.065, 0.05], k, 0.05, [0, 0, g])
  return completar(
    [
      caja([0, 0.2, 0], [1.5, 0.92, 0.07], '#23212f', 0.05),
      caja([0, 1.14, 0], [1.64, 0.1, 0.13], madera, 0.08),
      caja([0, -0.74, 0], [1.64, 0.1, 0.13], madera, 0.08),
      caja([-1.56, 0.2, 0], [0.1, 1.0, 0.13], madera, 0.08),
      caja([1.56, 0.2, 0], [0.1, 1.0, 0.13], madera, 0.08),
      cil([-1.15, -0.95, -0.12], 0.1, 0.38, madera, [0.12, 0, -0.1]),
      cil([1.15, -0.95, -0.12], 0.1, 0.38, madera, [0.12, 0, 0.1]),
      caja([0, -0.62, 0.24], [1.0, 0.05, 0.15], madera, 0.04),
      cil([-0.5, -0.51, 0.26], 0.055, 0.17, tiza, [0, 0, G]),
      cil([-0.05, -0.51, 0.28], 0.055, 0.13, '#ff9ec4', [0, 0.2, G]),
      caja([0.52, -0.47, 0.26], [0.22, 0.1, 0.1], '#2348e8', 0.05),
      // </>
      trazo(-0.75, 0.46, 0.32, 0.65), trazo(-0.75, 0.12, 0.32, -0.65),
      trazo(0, 0.29, 0.52, 1.25, '#ffc52e'),
      trazo(0.75, 0.46, 0.32, -0.65), trazo(0.75, 0.12, 0.32, 0.65),
      // manzana
      bola([1.1, PISO + 0.3, 0.95], 0.3, '#ff5a36'),
      cil([1.11, PISO + 0.64, 0.95], 0.035, 0.1, '#6b3d1e', [0, 0, -0.15]),
      caja([1.24, PISO + 0.67, 0.95], [0.13, 0.045, 0.07], '#c1f36b', 0.04, [0, 0, 0.4]),
    ],
    [tiza, '#ff9ec4', '#ffc52e'],
  )
}

function carta() {
  const papel = '#fff3da', sombra = '#f0d9ae', azul = '#2348e8', rosa = '#ff9ec4', lima = '#c1f36b', amarillo = '#ffc52e'
  const z = 0.85, y = PISO + 0.36
  const palo = (x, alto, k, g = 0) => caja([x, y, z], [0.085, alto, 0.12], k, 0.07, [0, 0, g])
  return completar(
    [
      caja([0, 0.22, -0.1], [1.5, 0.95, 0.13], papel, 0.09),
      caja([-0.7, 0.62, 0.06], [0.86, 0.06, 0.05], sombra, 0.05, [0, 0, -0.55]),
      caja([0.7, 0.62, 0.06], [0.86, 0.06, 0.05], sombra, 0.05, [0, 0, 0.55]),
      cil([0, 0.15, 0.1], 0.27, 0.08, azul, [G, 0, 0], 0.07),
      caja([1.12, -0.36, 0.06], [0.2, 0.25, 0.04], rosa, 0.03),
      // HOLA
      palo(-1.28, 0.34, amarillo), palo(-0.9, 0.34, amarillo), caja([-1.09, y, z], [0.2, 0.08, 0.1], amarillo, 0.07),
      cil([-0.42, y, z], 0.34, 0.12, rosa, [G, 0, 0], 0.08), cil([-0.42, y, z + 0.08], 0.14, 0.09, '#b81f4f', [G, 0, 0], 0.05),
      palo(0.14, 0.34, lima), caja([0.32, y - 0.26, z], [0.2, 0.08, 0.12], lima, 0.07),
      palo(0.78, 0.36, azul, -0.36), palo(1.04, 0.36, azul, 0.36), caja([0.91, y - 0.1, z + 0.03], [0.16, 0.06, 0.1], azul, 0.05),
    ],
    [papel, amarillo, azul],
  )
}

export const figuras = [notebook(), mancuerna(), herramientas(), carrito(), pizarron(), carta()]
