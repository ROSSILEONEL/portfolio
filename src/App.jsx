import { useEffect, useRef, useState } from 'react'
import { GITHUB, LINKEDIN, herramientas, proyectos, recorrido } from './contenido.js'

// Borde de papel cortado a mano, distinto en cada sección. Siempre arriba y, si se pide, también abajo.
function corte(semilla, abajo = false) {
  const diente = (i) => Math.round((Math.abs(Math.sin((i + 1) * 12.9898 * semilla) * 43758.5453) % 1) * 22)
  const puntos = []
  for (let i = 0; i <= 32; i++) puntos.push(`${(i / 32) * 100}% ${diente(i)}px`)
  for (let i = 32; i >= 0; i--) puntos.push(`${(i / 32) * 100}% calc(100% - ${abajo ? diente(i + 40) : 0}px)`)
  return { clipPath: `polygon(${puntos.join(',')})` }
}

function Escena({ id, semilla, children }) {
  return (
    <section id={id} className={`escena ${id}`} data-figura>
      <div className="papel" style={corte(semilla)} />
      <div className="cartel">{children}</div>
    </section>
  )
}

export default function App() {
  const lienzo = useRef(null)
  const escena = useRef(null)
  const [pausa, setPausa] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    let vivo = true
    // three.js se carga aparte: el texto aparece sin esperarlo.
    import('./escena.js')
      .then(({ crearEscena }) => {
        if (vivo) escena.current = crearEscena(lienzo.current, [...document.querySelectorAll('[data-figura]')])
      })
      .catch((e) => console.warn('Sin escena 3D:', e.message))
    return () => {
      vivo = false
      escena.current?.destruir()
    }
  }, [])

  const alternar = () => {
    escena.current?.pausar(!pausa)
    setPausa(!pausa)
  }

  return (
    <>
      <a className="saltar" href="#build-routine">Ir a los proyectos</a>
      <canvas ref={lienzo} className="lienzo" aria-hidden="true" />
      <header>
        <nav aria-label="Principal">
          <a href="#build-routine">Proyectos</a>
          <a href="#recorrido">Recorrido</a>
          <a href="#contacto">Contacto</a>
        </nav>
      </header>
      <main>
        <Escena id="inicio" semilla={1.1}>
          <h1>Leonel Rossi</h1>
          <p className="bajada">Desarrollo aplicaciones web de punta a punta y enseño programación en escuelas técnicas.</p>
          <div className="acciones">
            <a className="boton" href="#build-routine">Ver proyectos</a>
            <a className="enlace" href={GITHUB}>GitHub</a>
          </div>
        </Escena>

        {proyectos.map((p, i) => (
          <Escena key={p.id} id={p.id} semilla={1.7 + i * 0.6}>
            <h2>{p.titulo}</h2>
            <p>{p.texto}</p>
            <ul className="tecnologias" aria-label="Tecnologías">
              {p.tecnologias.map((t) => <li key={t}>{t}</li>)}
            </ul>
            <div className="acciones">
              <a className="boton" href={p.enlace}>Ver el código<span className="oculto"> de {p.titulo}</span></a>
            </div>
          </Escena>
        ))}

        <Escena id="docencia" semilla={3.9}>
          <h2>También doy clases</h2>
          <p>Desde 2014 enseño informática y programación en escuelas de Quilmes y Florencio Varela.</p>
          <div className="acciones">
            <a className="boton" href={`${GITHUB}/lpr2026`}>Material de mis clases</a>
          </div>
        </Escena>

        <section id="recorrido" className="recorrido">
          <div className="papel" style={corte(4.6, true)} />
          <div className="columnas">
            <div>
              <h2>Recorrido</h2>
              <ol>
                {recorrido.map((r) => (
                  <li key={r.que}>
                    <span>{r.cuando}</span>
                    <div><strong>{r.que}</strong><br />{r.donde}</div>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h2>Con qué trabajo</h2>
              <dl>
                {herramientas.map((h) => (
                  <div key={h.grupo}><dt>{h.grupo}</dt><dd>{h.lista}</dd></div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <Escena id="contacto" semilla={5.3}>
          <h2>¿Hacemos algo juntos?</h2>
          <p>Escribime por LinkedIn y contame qué estás armando.</p>
          <div className="acciones">
            <a className="boton" href={LINKEDIN}>Ir a mi LinkedIn</a>
            <a className="enlace" href={GITHUB}>GitHub</a>
          </div>
        </Escena>
      </main>
      <button className="pausa" type="button" onClick={alternar}>{pausa ? 'Animar' : 'Pausar'}</button>
    </>
  )
}
