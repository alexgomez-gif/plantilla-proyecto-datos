// Fuente única del contenido de la Actividad 12 (reflexión final del curso).
// Los tres PDF y el texto para el formulario se generan a partir de aquí, de
// modo que el conteo de palabras y conectores siempre corresponde al texto real.
// Marcas: [[Conector]] resalta un conector de la guía; {E1} enlaza una evidencia.
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).

export const IDENTIFICACION = [
  ['Estudiante', 'Alex Gómez'],
  ['Programa', 'Ingeniería de Datos e Inteligencia Artificial'],
  ['Semestre', 'Tercero'],
  ['Curso', 'Física General · Unidad 3'],
  ['Actividad', 'Actividad 12 · Momento 8'],
  ['Fecha', '6 de diciembre de 2026'],
];

export const IDEA_CENTRAL =
  'El cambio más importante en mi forma de pensar la física fue dejar de verla como un conjunto de fórmulas y empezar a tratarla como modelos: hipótesis con supuestos, unidades y un rango de validez que se debe verificar con datos.';

// Conectores exigidos por la guía (Fase 2, numeral 4)
export const CONECTORES = ['inicialmente', 'posteriormente', 'sin embargo', 'por esta razón', 'en consecuencia', 'finalmente'];

// Evidencias seleccionadas en la Fase 1 (la guía pide entre cuatro y seis)
export const EVIDENCIAS = [
  {
    id: 'E1',
    tipo: 'Datos, unidades y modelo',
    titulo: 'Tabla de datos y plan técnico del malacate',
    fuente: 'Actividad 11 · Fase 1 y Tabla 1 del informe',
    muestra: 'Cada dato con su unidad SI y su origen (placa, catálogo, cálculo o supuesto) antes de plantear la ecuación de trabajo.',
    color: 'omega',
  },
  {
    id: 'E2',
    tipo: 'Gráfica o simulación',
    titulo: 'Curva ω–t y simulador del ventilador',
    fuente: 'Actividad 10 · Figuras y simulador interactivo',
    muestra: 'El modelo de α constante solo es válido hasta 0,93 s; después subestima el arranque en un 43 %.',
    color: 'theta',
  },
  {
    id: 'E3',
    tipo: 'Dificultad superada',
    titulo: 'Variables angulares, torque y colisiones',
    fuente: 'TG-06, TG-07 y TG-08 · Actividades 10 y 11',
    muestra: 'Conversión de rpm a rad/s, separación del torque de inercia y de carga, y diferencia entre conservar p y conservar K.',
    color: 'tau',
  },
  {
    id: 'E4',
    tipo: 'Comunicación técnica',
    titulo: 'Informe integrador de 8 páginas',
    fuente: 'Actividad 11 · Presentación individual',
    muestra: 'Figuras con título y comentario, ecuaciones numeradas en pasos, comprobación dimensional y referencias en APA 7.',
    color: 'P',
  },
  {
    id: 'E5',
    tipo: 'Resultado de evaluación',
    titulo: 'Autoevaluación con las rúbricas',
    fuente: 'Fase 3 de las Actividades 10 y 11',
    muestra: 'Las rúbricas premian declarar supuestos y verificar; desde entonces reviso unidades y balances antes de entregar.',
    color: 'E',
  },
  {
    id: 'E6',
    tipo: 'Aplicación de ingeniería',
    titulo: 'Decisión técnica: cambiar el reductor',
    fuente: 'Actividad 11 · Escenarios y mejora',
    muestra: 'Con un reductor helicoidal el motor baja del 96 % al 62 % del nominal y cada izada consume un 35 % menos de energía.',
    color: 'mejora',
  },
];

// Plan breve de la Fase 1 (seis campos de la guía)
export const PLAN = [
  {
    campo: 'Aprendizaje principal',
    texto: 'Un modelo físico es una hipótesis con supuestos y un rango de validez: hay que declararlo, verificarlo y contrastarlo con datos.',
    porque: 'Cambió mi forma de resolver problemas: dejé de reemplazar datos en fórmulas.',
    ev: ['E2', 'E1'],
  },
  {
    campo: 'Evidencia concreta',
    texto: 'Actividad 10: el modelo de aceleración angular constante es válido hasta 0,93 s y predice un arranque de 2,03 s frente a los 3,59 s del registro.',
    porque: 'Es un resultado verificable que muestra el límite de un modelo.',
    ev: ['E2'],
  },
  {
    campo: 'Dificultad superada',
    texto: 'Variables angulares, torque y colisiones.',
    porque: 'Estrategias: analogía lineal–angular y conversión a rad/s; separar el torque de inercia del de carga; distinguir p y K con los ejemplos del TG-08.',
    ev: ['E3'],
  },
  {
    campo: 'Competencia fortalecida',
    texto: 'Modelar y verificar (datos, unidades, comprobación dimensional y balance de energía) y comunicar resultados técnicos.',
    porque: 'El balance de energía del malacate cerró con una diferencia de 0,002 %.',
    ev: ['E1', 'E4', 'E5'],
  },
  {
    campo: 'Aplicación futura',
    texto: 'Validar modelos de datos con un criterio de error, generar datos sintéticos por simulación y analizar series de tiempo de sensores.',
    porque: 'Primer paso: medir con el giroscopio del celular la velocidad angular de una silla giratoria y compararla con un modelo.',
    ev: ['E6', 'E2'],
  },
  {
    campo: 'Acción de mejora',
    texto: 'Resolver cada semana dos problemas de torque o colisiones primero a mano y usar la IA solo para contrastar.',
    porque: 'Registrar los errores para no repetirlos y ganar autonomía.',
    ev: ['E5'],
  },
];

// Reflexión escrita (Fase 2): seis bloques de la estructura de referencia de la guía.
// rango: extensión orientativa de la guía como fracción del texto.
export const BLOQUES = [
  {
    id: 'b1',
    n: 1,
    titulo: 'Punto de partida',
    campo: 'Valoración del proceso',
    rango: [0.1, 0.15],
    color: 'theta',
    parrafos: [
      '[[Inicialmente]] llegué a Física General con bases del colegio: sabía aplicar fuerzas al movimiento y resolver ejercicios de movimiento rectilíneo, parabólico y semiparabólico. Esperaba, sobre todo, recordar las magnitudes escalares y vectoriales y repasar fórmulas conocidas. [[Sin embargo]], los temas nuevos me generaban inseguridad: las colisiones, el torque y las variables angulares me parecían abstractos, porque no imaginaba cómo describir una rotación con números y unidades claras. Para mí, la física era entonces un conjunto de fórmulas en las que se reemplazan datos.',
    ],
  },
  {
    id: 'b2',
    n: 2,
    titulo: 'Aprendizajes conceptuales',
    campo: 'Aprendizajes',
    rango: [0.2, 0.25],
    color: 'omega',
    parrafos: [
      'Mi aprendizaje más importante es que un modelo físico es una hipótesis con supuestos y un rango de validez, no una fórmula aislada. Lo comprendí en la Actividad 10, al analizar el arranque de un ventilador {E2}: convertí vueltas y rpm a radianes y rad/s y estimé la aceleración angular por intervalos. Así comprobé que el modelo de aceleración angular constante solo era válido hasta 0,93 s; después subestimaba el tiempo de arranque en un 43 %. [[Posteriormente]], en la Actividad 11 integré el curso en un malacate de obra: la segunda ley de Newton para la carga, el torque y la inercia para el tambor, y la energía para seguir la potencia hasta el balde {E6}. Con el TG-08 entendí que en un choque se conserva el momento lineal si el sistema está aislado, pero la energía cinética solo en choques elásticos. Hoy veo medición, dinámica, energía, cantidad de movimiento y rotación como miradas de un mismo sistema.',
    ],
  },
  {
    id: 'b3',
    n: 3,
    titulo: 'Habilidades desarrolladas',
    campo: 'Competencias',
    rango: [0.2, 0.25],
    color: 'P',
    parrafos: [
      'En habilidades, mi mayor avance fue declarar antes de calcular. Ahora empiezo cada problema con datos, unidades, incógnitas y supuestos, como en la Tabla 1 del malacate, donde cada valor declara su origen {E1}. También aprendí a verificar: la comprobación dimensional y el balance de energía de la Actividad 11, que cerró con una diferencia de 0,002 %, me dieron confianza en los resultados. Las simulaciones cambiaron mi manera de interpretar: en la del ventilador vi crecer la aceleración centrípeta en la punta del aspa, y en la del malacate noté que el pico de torque aparece solo en la rampa de arranque. [[Por esta razón]], ya no reviso solo si un número es correcto, sino si su comportamiento en el tiempo tiene sentido físico. Además, fortalecí la comunicación técnica con informes que integran figuras, ecuaciones y referencias en APA {E4}.',
    ],
  },
  {
    id: 'b4',
    n: 4,
    titulo: 'Dificultades y estrategias',
    campo: 'Dificultades',
    rango: [0.15, 0.2],
    color: 'tau',
    parrafos: [
      'Mis mayores dificultades fueron tres: variables angulares, torque y colisiones {E3}. Con las variables angulares mezclaba rpm, vueltas y radianes; me apoyé en la analogía con la cinemática lineal y empecé a convertir todo a rad/s. Con el torque no entendía por qué el motor exige más al arrancar que en crucero, hasta que separé el término de inercia del de carga. En colisiones confundía conservar la energía con conservar el momento lineal; los ejemplos de carritos del TG-08 me aclararon la diferencia. Reconozco, además, un riesgo: desarrollé las actividades 10 y 11 con asistencia de inteligencia artificial y lo declaré en cada entrega. [[En consecuencia]], entendí que esa herramienta solo me ayuda a aprender si reviso por mi cuenta unidades, signos y órdenes de magnitud {E5}.',
    ],
  },
  {
    id: 'b5',
    n: 5,
    titulo: 'Aplicación y transferencia',
    campo: 'Competencias',
    rango: [0.15, 0.2],
    color: 'mejora',
    parrafos: [
      'Como estudiante de Ingeniería de Datos e Inteligencia Artificial, veo una conexión directa: un modelo físico se valida como un modelo de datos, con supuestos explícitos, un criterio de error y un rango en el que funciona. El criterio del 5 % de la Actividad 10 es una métrica de validación, y la simulación del malacate me mostró cómo generar datos sintéticos a partir de ecuaciones. Con datos de acelerómetros o giroscopios en robots y drones podré detectar resultados que violen una ley de conservación. Como primer paso, mediré con el giroscopio de mi celular la velocidad angular de una silla giratoria y la compararé con un modelo.',
    ],
  },
  {
    id: 'b6',
    n: 6,
    titulo: 'Cierre y compromiso',
    campo: 'Compromiso de mejora',
    rango: [0.08, 0.12],
    color: 'gold',
    parrafos: [
      '[[Finalmente]], mi balance es positivo: pasé de reemplazar datos en fórmulas a construir, verificar y comunicar modelos. Mi meta para el próximo semestre es resolver cada semana dos problemas de torque o colisiones primero a mano, con diagrama y unidades, y usar la inteligencia artificial solo para contrastar. Me queda una pregunta que ahora me hago siempre: ¿qué supone este modelo y dónde deja de ser válido?',
    ],
  },
];

// Autoevaluación cualitativa (producto de la Fase 2, 15 %)
export const AUTOEVALUACION = {
  valoracion: 'Avanzado',
  parrafos: [
    'Valoro mi desempeño como avanzado. Mis fortalezas son la organización de datos y unidades, la interpretación de gráficas y simulaciones, y la comunicación técnica. Mis debilidades siguen en las colisiones y en plantear problemas de torque sin apoyo, pues aún dependo de ejemplos resueltos. Las estrategias que mejor me funcionaron fueron las analogías entre traslación y rotación, las simulaciones y la verificación dimensional. Debo fortalecer el trabajo autónomo: la inteligencia artificial aceleró los proyectos del ventilador y del malacate, y ahora quiero demostrar que puedo plantear esos modelos por mi cuenta. Me comprometo a practicar cada semana y a registrar mis errores.',
  ],
  resumen: [
    ['Fortalezas', 'Datos y unidades; lectura de gráficas y simulaciones; comunicación técnica.'],
    ['Dificultades', 'Colisiones y planteamiento autónomo de problemas de torque.'],
    ['Estrategias', 'Analogía traslación–rotación, simulaciones y verificación dimensional.'],
    ['Compromiso', 'Práctica semanal a mano y registro de errores; IA solo para contrastar.'],
  ],
};

// ------------------------------------------------------------------ utilidades de texto
export const plano = (s) => s.replace(/\[\[([^\]]+)\]\]/g, '$1').replace(/\s*\{E\d\}/g, '');

// Palabras: secuencias separadas por espacios que contienen al menos una letra o cifra
export const palabras = (s) => plano(s).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
// Conteo "bruto" (todo token separado por espacios), como algunos formularios
export const tokens = (s) => plano(s).split(/\s+/).filter(Boolean).length;

export const textoBloque = (b) => b.parrafos.join('\n\n');

export function metricas() {
  const porBloque = BLOQUES.map((b) => ({ id: b.id, titulo: b.titulo, campo: b.campo, rango: b.rango, palabras: palabras(textoBloque(b)), tokens: tokens(textoBloque(b)) }));
  const reflexion = porBloque.reduce((a, b) => a + b.palabras, 0);
  const auto = palabras(AUTOEVALUACION.parrafos.join(' '));
  const todo = [...BLOQUES.map(textoBloque), ...AUTOEVALUACION.parrafos].join(' ');
  const bajo = plano(todo).toLowerCase();
  const conectores = CONECTORES.map((c) => ({ c, n: bajo.split(c).length - 1 }));
  return {
    porBloque: porBloque.map((b) => ({ ...b, frac: b.palabras / reflexion })),
    reflexion,
    autoevaluacion: auto,
    total: reflexion + auto,
    totalTokens: tokens(todo),
    conectores,
    evidenciasCitadas: [...new Set([...todo.matchAll(/\{(E\d)\}/g)].map((m) => m[1]))],
  };
}
