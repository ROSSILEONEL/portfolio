// Todo el texto del portfolio vive acá: para cambiar algo no hace falta tocar los componentes.
export const GITHUB = 'https://github.com/ROSSILEONEL'
export const LINKEDIN = 'https://www.linkedin.com/in/rossileonel11'

export const proyectos = [
  {
    id: 'build-routine',
    titulo: 'Build Routine',
    texto:
      'App para armar rutinas de gimnasio y registrar peso y repeticiones serie por serie. Tiene temporizador de descanso, video con la técnica de cada ejercicio y seguimiento del progreso.',
    tecnologias: ['React', 'Node.js', 'Express', 'MongoDB'],
    enlace: `${GITHUB}/build-routine`,
  },
  {
    id: 'total-panol',
    titulo: 'Total Pañol',
    texto:
      'Control de herramientas y netbooks para el pañol de una escuela técnica de Quilmes. Muestra qué está disponible, en uso o en mantenimiento, y qué curso, docente o alumno lo tiene. Está en desarrollo.',
    tecnologias: ['Next.js', 'TypeScript', 'Tailwind CSS'],
    enlace: `${GITHUB}/total-pa-ol`,
  },
  {
    id: 'tienda',
    titulo: 'Tienda online',
    texto:
      'E-commerce con catálogo, carrito, registro de usuarios y un panel de administración para cargar y editar productos. La API maneja roles y tiene sus propios tests.',
    tecnologias: ['React', 'TypeScript', 'Redux Toolkit', 'Express', 'MongoDB'],
    enlace: `${GITHUB}/front-mongodb-ecommerce`,
  },
]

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
