# Portfolio de Leonel Rossi

Portfolio personal: desarrollo web, entrenamiento, techno y docencia. Hecho con React, Vite y WebGL, sin librerías
de animación.

```
npm install
npm run dev     # http://localhost:5180
npm run build   # genera dist/
```

| Archivo | Qué tiene |
|---|---|
| `src/contenido.js` | Proyectos, recorrido y tecnologías. |
| `src/fotos.js` | Qué foto va detrás de cada sección. |
| `src/fondo.js` | El fondo: fotos que se vuelven luz y partículas según el scroll. |
| `src/Titulo.jsx` | Títulos animados letra por letra. |
| `src/ritmo.js` | Caja de ritmos sintetizada con Web Audio. |
| `src/style.css` | Colores, tipografía y diseño responsive. |

El fondo se puede pausar, y el sitio respeta la preferencia de movimiento reducido del sistema.

Cada push a `main` publica el sitio con GitHub Pages (`.github/workflows/deploy.yml`).
