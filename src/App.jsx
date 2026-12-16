import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import Calculadora from './Calculadora.jsx'
import Secuenciador from './Secuenciador.jsx'
import Titulo from './Titulo.jsx'
import { GITHUB, LINKEDIN, buildRoutine, herramientas, recorrido, tienda, totalPanol } from './contenido.js'
import { crearFondo } from './fondo.js'
import { fotos } from './fotos.js'

const SECCIONES = [
  ['codigo', 'Código'],
  ['entreno', 'Entreno'],
  ['techno', 'Techno'],
  ['clases', 'Clases'],
  ['contacto', 'Contacto'],
]

const Inmersiva = ({ id, children }) => (
  <section id={id} className={`inmersiva ${id}`} data-foto={id}>
    <div className="fija">{children}</div>
  </section>
)

const Tecnologias = ({ lista }) => (
  <ul className="tecnologias" aria-label="Tecnologías">{lista.map((t) => <li key={t}>{t}</li>)}</ul>
)

function Captura({ foto, abrir, className = '' }) {
  return (
    <button type="button" className={`captura ${className}`} onClick={(e) => abrir(foto, e.currentTarget.firstChild)}>
      <img src={foto.src} width={foto.w} height={foto.h} alt={foto.alt} loading="lazy" />
      <span className="oculto">Ampliar</span>
    </button>
  )
}

export default function App() {
  const lienzo = useRef(null), fondo = useRef(null), visor = useRef(null), origen = useRef(null)
  const [quieto, setQuieto] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [activa, setActiva] = useState('')
  const [ampliada, setAmpliada] = useState(null)

  useEffect(() => {
    const secciones = [...document.querySelectorAll('[data-foto]')]
    try {
      fondo.current = crearFondo(lienzo.current, secciones, [...document.querySelectorAll('.banda')], secciones.map((s) => fotos[s.dataset.foto]))
    } catch (e) {
      console.warn('Sin fondo animado:', e.message)
    }
    const alScroll = () => {
      let id = ''
      for (const s of secciones) if (s.getBoundingClientRect().top < innerHeight * 0.5) id = s.id
      setActiva(id)
      document.documentElement.dataset.seccion = id
    }
    alScroll()
    addEventListener('scroll', alScroll, { passive: true })
    return () => {
      removeEventListener('scroll', alScroll)
      fondo.current?.destruir()
    }
  }, [])

  // La captura se agranda desde su lugar hasta el visor (View Transitions). Sin soporte, abre directo.
  async function transicion(img, cambio, alFinal) {
    if (!document.startViewTransition) {
      cambio()
      return alFinal?.()
    }
    if (img) img.style.viewTransitionName = 'captura'
    const t = document.startViewTransition(() => {
      if (img) img.style.viewTransitionName = ''
      cambio()
    })
    t.finished.finally(() => alFinal?.())
  }
  const abrir = (foto, img) => {
    origen.current = img
    transicion(img, () => {
      flushSync(() => setAmpliada(foto))
      visor.current.showModal()
    })
  }
  const cerrar = (e) => {
    e?.preventDefault()
    const img = origen.current
    transicion(null, () => {
      visor.current.close()
      flushSync(() => setAmpliada(null))
      if (img) img.style.viewTransitionName = 'captura'
    }, () => { if (img) img.style.viewTransitionName = '' })
  }

  const alternar = () => {
    fondo.current?.pausar(!quieto)
    setQuieto(!quieto)
  }

  const { pc, cel } = buildRoutine.capturas
  return (
    <>
      <a className="saltar" href="#codigo">Ir a los proyectos</a>
      <canvas ref={lienzo} className="fondo" aria-hidden="true" />

      <header>
        <a className="marca" href="#inicio">Leonel Rossi</a>
        <button type="button" onClick={alternar}>{quieto ? 'Animar fondo' : 'Pausar fondo'}</button>
      </header>
      <nav className="barra" aria-label="Secciones">
        {SECCIONES.map(([id, nombre]) => (
          <a key={id} href={`#${id}`} aria-current={activa === id ? 'true' : undefined}>{nombre}</a>
        ))}
      </nav>

      <main>
        <Inmersiva id="inicio">
          <Titulo como="h1" elastico quieto={quieto}>Leonel Rossi</Titulo>
          <p>Desarrollo aplicaciones web, entreno gente, hago techno y enseño programación.</p>
          <div className="acciones">
            <a className="boton" href="#codigo">Ver proyectos</a>
            <a className="enlace" href={GITHUB}>GitHub</a>
          </div>
        </Inmersiva>

        <Inmersiva id="codigo">
          <Titulo>Código</Titulo>
          <p>Hago aplicaciones completas: la interfaz, la API y la base de datos.</p>
        </Inmersiva>

        <div className="banda">
          <article className="proyecto principal">
            <div className="ficha">
              <h3>Build Routine</h3>
              <div>
                <p>Rutinas de gimnasio con registro de peso y repeticiones serie por serie, temporizador de descanso, técnica de cada ejercicio y fuerza máxima estimada.</p>
                <Tecnologias lista={buildRoutine.tecnologias} />
                <a className="boton" href={buildRoutine.enlace}>Ver el código<span className="oculto"> de Build Routine</span></a>
              </div>
            </div>
            <div className="escenario">
              <Captura foto={pc} abrir={abrir} className="pc" />
              <div className="celulares">
                {cel.map((c) => <Captura key={c.id} foto={c} abrir={abrir} className="cel" />)}
              </div>
            </div>
          </article>

          <article className="proyecto doble">
            <Captura foto={totalPanol.captura} abrir={abrir} className="pc" />
            <div>
              <h3>Total Pañol</h3>
              <p>Control de herramientas y netbooks para el pañol de una escuela técnica: qué está disponible, en uso o en mantenimiento, y quién lo tiene. En desarrollo.</p>
              <Tecnologias lista={totalPanol.tecnologias} />
              <a className="boton" href={totalPanol.enlace}>Ver el código<span className="oculto"> de Total Pañol</span></a>
            </div>
          </article>

          <article className="proyecto ficha">
            <h3>Tienda online</h3>
            <div>
              <p>E-commerce con catálogo, carrito, registro de usuarios y panel de administración. La API maneja roles y tiene sus propios tests.</p>
              <Tecnologias lista={tienda.tecnologias} />
              <a className="boton" href={tienda.enlace}>Ver el código<span className="oculto"> de la tienda online</span></a>
            </div>
          </article>

          <div className="cintas" aria-hidden="true">
            {[['React', 'Node.js', 'TypeScript', 'MongoDB', 'Next.js'], ['Express', 'Tailwind CSS', 'Redux', 'Vitest', 'Linux']].map((fila) => (
              <p key={fila[0]}>{[...fila, ...fila].map((x, i) => <span key={i}>{x}</span>)}</p>
            ))}
          </div>
        </div>

        <Inmersiva id="entreno">
          <Titulo>Entreno</Titulo>
          <p>Como Rossi Fit armo rutinas de musculación para mis alumnos. También desarrollé mi propia app para registrarlas.</p>
        </Inmersiva>
        <div className="banda"><Calculadora /></div>

        <Inmersiva id="techno">
          <Titulo>Techno</Titulo>
          <p>Prendé y apagá pasos para armar tu ritmo. El fondo sigue al bombo.</p>
          <Secuenciador />
        </Inmersiva>

        <Inmersiva id="clases">
          <Titulo>Clases</Titulo>
          <p>Desde 2014 enseño informática y programación en escuelas de Quilmes y Florencio Varela.</p>
          <div className="acciones"><a className="boton" href={`${GITHUB}/lpr2026`}>Material de mis clases</a></div>
        </Inmersiva>

        <div className="banda columnas">
          <section aria-labelledby="t-recorrido">
            <h3 id="t-recorrido">Recorrido</h3>
            <ol>
              {recorrido.map((r) => (
                <li key={r.que}><span>{r.cuando}</span><div><strong>{r.que}</strong><br />{r.donde}</div></li>
              ))}
            </ol>
          </section>
          <section aria-labelledby="t-trabajo">
            <h3 id="t-trabajo">Con qué trabajo</h3>
            <dl>{herramientas.map((h) => <div key={h.grupo}><dt>{h.grupo}</dt><dd>{h.lista}</dd></div>)}</dl>
          </section>
        </div>

        <Inmersiva id="contacto">
          <Titulo>Hablemos</Titulo>
          <p>Escribime por LinkedIn y contame qué estás armando.</p>
          <div className="acciones">
            <a className="boton" href={LINKEDIN}>Ir a mi LinkedIn</a>
            <a className="enlace" href={GITHUB}>GitHub</a>
          </div>
        </Inmersiva>
      </main>

      <dialog ref={visor} onCancel={cerrar} onClick={(e) => e.target === visor.current && cerrar()} aria-label="Captura ampliada">
        <button type="button" className="boton" onClick={cerrar}>Cerrar</button>
        {ampliada && <img src={ampliada.src} width={ampliada.w} height={ampliada.h} alt={ampliada.alt} style={{ viewTransitionName: 'captura' }} />}
      </dialog>
    </>
  )
}
