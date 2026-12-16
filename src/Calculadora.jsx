import { useState } from 'react'

const MAX_REPS = 12
const numero = (n) => n.toLocaleString('es-AR', { maximumFractionDigits: 1 })

// La misma fórmula (Epley) que usa Build Routine para estimar la repetición máxima.
export default function Calculadora() {
  const [peso, setPeso] = useState(80)
  const [reps, setReps] = useState(6)
  const rm = reps === 1 ? peso : peso * (1 + reps / 30)
  return (
    <section className="calculadora" aria-labelledby="t-rm">
      <div>
        <h3 id="t-rm">¿Cuánto levantás?</h3>
        <p>Es el cálculo que usa Build Routine para estimar tu repetición máxima. Mové los valores de una serie que hayas hecho.</p>
        <label htmlFor="peso">Peso <output htmlFor="peso">{numero(peso)} kg</output></label>
        <input id="peso" type="range" min="10" max="250" step="2.5" value={peso} onChange={(e) => setPeso(+e.target.value)} />
        <label htmlFor="reps">Repeticiones <output htmlFor="reps">{reps}</output></label>
        <input id="reps" type="range" min="1" max={MAX_REPS} value={reps} onChange={(e) => setReps(+e.target.value)} />
      </div>
      <div className="resultado">
        <p><strong>{numero(Math.round(rm * 10) / 10)}<small> kg</small></strong>repetición máxima estimada</p>
        <ul aria-label="Pesos para entrenar">
          {[[90, 'Fuerza'], [75, 'Hipertrofia'], [60, 'Técnica']].map(([pct, para]) => (
            <li key={pct} style={{ '--pct': `${pct}%` }}>
              <span>{para}, {pct}%</span><span>{numero(Math.round((rm * pct) / 100 / 2.5) * 2.5)} kg</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
