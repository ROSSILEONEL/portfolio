import { useEffect, useRef, useState } from 'react'
import { PASOS, parar, pistas, tocar } from './ritmo.js'

const inicial = () => pistas.map((p) => Array.from({ length: PASOS }, (_, i) => p.pasos.includes(i)))

export default function Secuenciador() {
  const [patron, setPatron] = useState(inicial)
  const [suena, setSuena] = useState(false)
  const [paso, setPaso] = useState(-1)
  const actual = useRef(patron), caja = useRef(null)
  actual.current = patron

  const frenar = () => {
    parar()
    setSuena(false)
    setPaso(-1)
  }
  // Si la persona se va de la sección, la música para sola.
  useEffect(() => {
    const ob = new IntersectionObserver(([e]) => { if (!e.isIntersecting) frenar() })
    ob.observe(caja.current)
    return () => { ob.disconnect(); parar() }
  }, [])

  const alternar = () => {
    if (suena) return frenar()
    setSuena(true)
    tocar(() => actual.current, setPaso)
  }
  const cambiar = (f, c) => setPatron((p) => p.map((fila, i) => (i === f ? fila.map((v, j) => (j === c ? !v : v)) : fila)))

  return (
    <div className="secuenciador" ref={caja}>
      {pistas.map((p, f) => (
        <div key={p.id} className="pista" role="group" aria-label={p.nombre}>
          <span aria-hidden="true">{p.nombre}</span>
          <div>
            {patron[f].map((v, c) => (
              <button key={c} type="button" aria-pressed={v} aria-label={`Paso ${c + 1}`} data-ahora={c === paso || undefined} onClick={() => cambiar(f, c)} />
            ))}
          </div>
        </div>
      ))}
      <div className="acciones">
        <button type="button" className="boton" onClick={alternar}>{suena ? 'Parar' : 'Escuchar'}</button>
        <button type="button" className="enlace" onClick={() => setPatron(pistas.map(() => Array(PASOS).fill(false)))}>Borrar todo</button>
      </div>
    </div>
  )
}
