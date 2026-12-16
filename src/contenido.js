// Los textos que más cambian: proyectos, recorrido y tecnologías.
import brGrupos from './img/br-grupos.webp'
import brInicio from './img/br-inicio.webp'
import brPc from './img/br-pc.webp'
import brRutina from './img/br-rutina.webp'
import panol from './img/panol.webp'

export const GITHUB = 'https://github.com/ROSSILEONEL'
export const LINKEDIN = 'https://www.linkedin.com/in/rossileonel11'

export const buildRoutine = {
  enlace: `${GITHUB}/build-routine`,
  tecnologias: ['React', 'Node.js', 'Express', 'MongoDB'],
  capturas: {
    pc: { id: 'br-pc', src: brPc, w: 1800, h: 1125, alt: 'Build Routine en la computadora: plan de entrenamiento con las series de prensa de piernas' },
    cel: [
      { id: 'br-inicio', src: brInicio, w: 780, h: 1688, alt: 'Inicio de Build Routine en el celular, con el objetivo y el plan' },
      { id: 'br-rutina', src: brRutina, w: 780, h: 1688, alt: 'Sesión en curso: peso y repeticiones de cada serie' },
      { id: 'br-grupos', src: brGrupos, w: 780, h: 1688, alt: 'Catálogo de rutinas por grupo muscular' },
    ],
  },
}

export const totalPanol = {
  enlace: `${GITHUB}/total-pa-ol`,
  tecnologias: ['Next.js', 'TypeScript', 'Tailwind CSS'],
  captura: { id: 'panol', src: panol, w: 1600, h: 1000, alt: 'Total Pañol: tablero de netbooks en uso, disponibles y en mantenimiento, con datos de ejemplo' },
}

export const tienda = {
  enlace: `${GITHUB}/front-mongodb-ecommerce`,
  tecnologias: ['React', 'TypeScript', 'Redux Toolkit', 'Express', 'MongoDB'],
}

export const recorrido = [
  { cuando: '2014 a hoy', que: 'Docente de informática y programación', donde: 'Escuelas secundarias y técnicas de Quilmes y Florencio Varela' },
  { cuando: '2023', que: 'Desarrollo web, JavaScript y React', donde: 'Cursos en Coderhouse' },
  { cuando: '2019', que: 'Técnico superior en análisis de sistemas', donde: 'Instituto N.º 24 Bernardo Houssay' },
  { cuando: '2018', que: 'Operador Linux', donde: 'Educación IT' },
  { cuando: '2012 a 2018', que: 'Administrador de red', donde: 'EEST N.º 6 de Quilmes' },
]

export const herramientas = [
  { grupo: 'Interfaz', lista: 'JavaScript, TypeScript, React, Next.js, Redux Toolkit, Tailwind CSS' },
  { grupo: 'Servidor', lista: 'Node.js, Express, MongoDB, Mongoose, autenticación con JWT' },
  { grupo: 'Calidad', lista: 'Vitest, Supertest, Git y GitHub' },
  { grupo: 'Sistemas', lista: 'Linux y administración de redes' },
]
