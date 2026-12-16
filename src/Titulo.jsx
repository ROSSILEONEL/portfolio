import { useEffect, useRef } from 'react'

// Título letra por letra. Las letras suben con --p, que fondo.js mueve junto con la foto.
// Con "elastico", además se ensanchan cerca del puntero y respiran solas.
export default function Titulo({ como: Tag = 'h2', elastico = false, quieto = false, children }) {
  const ref = useRef(null)
  let n = 0

  useEffect(() => {
    if (!elastico || quieto || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const letras = [...ref.current.querySelectorAll('.letra')]
    let raf = 0, visible = true, x = -1e4, y = -1e4
    const valor = letras.map(() => 112)
    const mover = (e) => { if (e.pointerType === 'mouse') { x = e.clientX; y = e.clientY } }
    const ciclo = (t) => {
      raf = requestAnimationFrame(ciclo)
      if (!visible) return
      const cajas = letras.map((l) => l.getBoundingClientRect())
      letras.forEach((l, i) => {
        const c = cajas[i], d = Math.hypot(c.left + c.width / 2 - x, (c.top + c.height / 2 - y) * 0.8)
        const cerca = Math.exp(-((d / (c.height * 1.3)) ** 2))
        const meta = 108 + Math.sin(t / 900 - i * 0.55) * 12 - cerca * 42
        valor[i] += (meta - valor[i]) * 0.12
        l.style.fontStretch = `${valor[i].toFixed(1)}%`
      })
    }
    const ob = new IntersectionObserver(([e]) => { visible = e.isIntersecting })
    ob.observe(ref.current)
    addEventListener('pointermove', mover)
    raf = requestAnimationFrame(ciclo)
    return () => {
      cancelAnimationFrame(raf)
      ob.disconnect()
      removeEventListener('pointermove', mover)
    }
  }, [elastico, quieto])

  return (
    <Tag className="titulo" ref={ref}>
      <span className="oculto">{children}</span>
      <span aria-hidden="true">
        {children.split(' ').map((palabra) => (
          <span className="palabra" key={palabra}>
            {[...palabra].map((l, i) => <span className="letra" key={i} style={{ '--i': n++ }}>{l}</span>)}
          </span>
        ))}
      </span>
    </Tag>
  )
}
