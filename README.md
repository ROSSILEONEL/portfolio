# Portfolio de Leonel Rossi

Portfolio personal animado en stop motion: 24 piezas de plastilina que se remodelan, cuadro por cuadro, en una
figura distinta para cada proyecto a medida que se hace scroll. Hecho con React, Vite y three.js.

```
npm install
npm run dev     # http://localhost:5180
npm run build   # genera dist/
```

| Archivo | Qué tiene |
|---|---|
| `src/contenido.js` | Los textos: proyectos, recorrido y tecnologías. |
| `src/figuras.js` | Las figuras, armadas pieza por pieza. |
| `src/escena.js` | La animación: material de plastilina, cuadros y cambios de figura. |
| `src/style.css` | Colores, tipografía y diseño responsive. |

La animación corre a 10 cuadros por segundo a propósito. Se puede pausar, y respeta la preferencia de
movimiento reducido del sistema.

Cada push a `main` publica el sitio con GitHub Pages (`.github/workflows/deploy.yml`).
