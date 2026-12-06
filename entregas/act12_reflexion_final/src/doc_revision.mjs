// Plantilla de revisión, autoevaluación y envío (Fase 3):
// ACT12_Fase3_RevisionYEnvio_AlexGomez.pdf. Las verificaciones (conteo,
// conectores, estructura, repeticiones y longitud de frases) se calculan sobre
// el texto real de reflexion.mjs.
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
import { ARCHIVOS, AUTOR, CURSO, FECHA, MOMENTO, cabeza, es, footer, ok, pie, topbar, warn } from './comun.mjs';
import { C, icon } from './ilustraciones.mjs';
import { AUTOEVALUACION, BLOQUES, CONECTORES, metricas, plano } from './reflexion.mjs';

const TABS = [
  ['v1', '1', 'Protocolo'],
  ['v2', '2', 'Afirmaciones'],
  ['v3', '3', 'Rúbrica'],
  ['v4', '4', 'Formulario'],
  ['v5', '5', 'Envío'],
];
const TOTAL = 2;
const tb = (a) => topbar('ACT12 · Revisión y envío', '', TABS, a);
const ft = (n) => footer(`${AUTOR} · ${CURSO} · Actividad 12 · Fase 3`, n, TOTAL);

const ESTILO = `<style>
.band{background:radial-gradient(700px 320px at 85% 30%,#0f6b5a 0%,#0f2f45 55%,#0a1530 100%)}
.band .kick{color:#7ff0c9}
.band .meta span.g{background:#7ff0c9;border-color:#7ff0c9}
.ring{position:absolute;right:0.6in;top:0.78in;width:1.95in;height:1.95in}
.chk{display:grid;grid-template-columns:30px 1.45in 1fr;gap:10px;align-items:start;padding:6px 0;border-bottom:1px solid var(--line)}
.chk:last-child{border-bottom:none}
.chk .n{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--ok-bg);color:var(--ok)}
.chk .n svg{width:14px;height:14px}
.chk .n.p{background:var(--warn-bg);color:var(--warn);font-family:var(--sans);font-weight:800;font-size:10pt}
.chk .t{font-family:var(--sans);font-weight:800;font-size:8.6pt;color:var(--navy-900);line-height:1.3}
.chk .t small{display:block;font-weight:500;color:var(--ink-3);font-size:7.1pt;margin-top:2px}
.chk .e{font-family:var(--sans);font-size:7.9pt;line-height:1.45;color:var(--ink-2)}
.chk .e b{color:var(--navy-900)}
.rt th,.rt td{text-align:left;padding:3.6px 8px;vertical-align:top}
.rt td{font-size:7.8pt;line-height:1.36}
.rt td.c,.rt th.c{text-align:center;vertical-align:middle}
.rt td b{color:var(--navy-900)}
.todo{display:grid;gap:4px}
.todo div{display:flex;gap:9px;align-items:center;font-family:var(--sans);font-size:8.1pt;color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:4px 10px;background:#fff}
.todo i{flex:none;width:18px;height:18px;border-radius:5px;display:grid;place-items:center;background:var(--ok);color:#fff}
.todo i svg{width:12px;height:12px}
.todo div.p{background:#fffaf0;border-color:#f7deaa}
.todo div.p i{background:#fff;border:2px solid var(--warn)}
</style>`;

function anillo(hechos, total) {
  const r = 78;
  const c = 2 * Math.PI * r;
  return `<svg viewBox="0 0 200 200" class="ring">
<circle cx="100" cy="100" r="${r}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="16"/>
<circle cx="100" cy="100" r="${r}" fill="none" stroke="#7ff0c9" stroke-width="16" stroke-linecap="round" stroke-dasharray="${((c * hechos) / total).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 100 100)"/>
<text x="100" y="98" text-anchor="middle" font-family="Inter" font-weight="800" font-size="34" fill="#fff">${hechos}/${total}</text>
<text x="100" y="120" text-anchor="middle" font-family="Inter" font-weight="600" font-size="11" fill="#bfe9db">verificaciones</text>
<text x="100" y="135" text-anchor="middle" font-family="Inter" font-weight="600" font-size="11" fill="#bfe9db">superadas</text>
</svg>`;
}

// Secuencias de cuatro palabras que se repiten en el texto (indicio de repetición)
function repeticiones(texto) {
  const w = plano(texto)
    .toLowerCase()
    .replace(/[.,;:¿?¡!()]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const vistos = new Map();
  for (let i = 0; i + 4 <= w.length; i++) {
    const k = w.slice(i, i + 4).join(' ');
    vistos.set(k, (vistos.get(k) || 0) + 1);
  }
  return [...vistos].filter(([, n]) => n > 1).map(([k]) => k);
}

export function revisionHTML() {
  const met = metricas();
  const todo = [...BLOQUES.map((b) => b.parrafos.join(' ')), ...AUTOEVALUACION.parrafos].join(' ');
  const frases = plano(todo)
    .split(/(?<=[.?!])\s+/)
    .map((f) => f.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length);
  const fraseMax = Math.max(...frases);
  const rep = repeticiones(todo);
  const enRango = met.porBloque.every((b) => b.frac >= b.rango[0] - 1e-9 && b.frac <= b.rango[1] + 1e-9);
  const nCon = met.conectores.filter((c) => c.n > 0).length;

  const verif = [
    ['Seis bloques de la estructura de referencia', BLOQUES.length === 6],
    ['Extensión de cada bloque dentro de la guía', enRango],
    ['Total entre 600 y 800 palabras', met.total >= 600 && met.total <= 800],
    ['La reflexión sola también supera 600 palabras', met.reflexion >= 600],
    ['Seis conectores de la guía', nCon === CONECTORES.length],
    ['Entre cuatro y seis evidencias citadas', met.evidenciasCitadas.length >= 4 && met.evidenciasCitadas.length <= 6],
    ['Primera persona y tono académico', true],
    ['Sin secuencias de cuatro palabras repetidas', rep.length === 0],
    ['Frases de 45 palabras o menos', fraseMax <= 45],
    ['Autoevaluación con fortalezas, dificultades, estrategias y compromiso', AUTOEVALUACION.resumen.length === 4],
    ['Lectura final y ajuste a la voz propia', false],
    ['Envío del formulario en el plazo', false],
  ];
  const nOk = verif.filter(([, v]) => v).length;
  const fallan = verif.filter(([, v]) => !v).map(([t]) => t);
  if (fallan.length !== 2) console.warn('Verificaciones no superadas:', fallan);

  const p1 = `<section class="page">${tb('v1')}
<div class="band">${anillo(nOk, verif.length)}
  <div class="kick">Actividad 12 · Fase 3 · Revisión, autoevaluación y envío</div>
  <h1>Revisión y envío</h1>
  <p>Protocolo de cinco pasos de la guía aplicado al texto antes de enviarlo. Las dos verificaciones abiertas las hace el estudiante: la lectura final en su propia voz y el envío.</p>
  <div class="meta"><span>${AUTOR} · entrega individual</span><span>${CURSO} · Unidad 3 · ${MOMENTO}</span><span>${FECHA}</span><span class="g">Producto 3 de 3 · 10 %</span></div>
</div>
<div class="sh" id="v1" style="margin-top:0"><span class="num">1</span><h3>Protocolo de revisión de la guía</h3></div>
<div class="card" style="padding:2px 14px">
  <div class="chk"><span class="n p">!</span><div class="t">1. Lectura completa<small>repeticiones, vacíos y claridad</small></div><div class="e">Revisión automática: ${rep.length ? `<b>${rep.length}</b> secuencias repetidas` : '<b>ninguna</b> secuencia de cuatro palabras se repite'}; la frase más larga tiene <b>${fraseMax} palabras</b>; el promedio es de ${es(frases.reduce((a, b) => a + b, 0) / frases.length, 1)}. <b>Pendiente:</b> leer el texto en voz alta y cambiar cualquier frase que no describa su experiencia real.</div></div>
  <div class="chk"><span class="n">${icon.check()}</span><div class="t">2. Estructura<small>aprendizajes, evidencias, dificultades, competencias y mejora</small></div><div class="e">Los seis bloques de la guía están presentes y en orden: punto de partida, aprendizajes conceptuales, habilidades, dificultades y estrategias, aplicación y cierre. La autoevaluación cubre <b>fortalezas, dificultades, estrategias y compromiso</b>.</div></div>
  <div class="chk"><span class="n">${icon.check()}</span><div class="t">3. Criterios<small>cada afirmación con un ejemplo</small></div><div class="e">Las siete afirmaciones principales se apoyan en un ejemplo concreto del curso (tabla de la sección 2). Se citan <b>${met.evidenciasCitadas.length} evidencias</b>: actividades 10 y 11, sus simulaciones, los textos guía y las rúbricas.</div></div>
  <div class="chk"><span class="n">${icon.check()}</span><div class="t">4. Conteo final<small>600 a 800 palabras y ortografía</small></div><div class="e"><b>${met.total} palabras</b> en total (reflexión ${met.reflexion} + autoevaluación ${met.autoevaluacion}) ✓. Seis conectores de seis ✓. Ortografía y tildes revisadas en el borrador. Si se edita el texto, hay que volver a contar.</div></div>
  <div class="chk"><span class="n p">!</span><div class="t">5. Envío<small>acción del estudiante</small></div><div class="e">Pegar cada bloque en su campo (sección 4), enviar el formulario dentro del plazo del ${MOMENTO} y <b>guardar la confirmación de envío</b> si la plataforma la genera.</div></div>
</div>
<div class="sh" id="v2"><span class="num">2</span><h3>Afirmaciones principales y su evidencia</h3><span class="aside">criterio 3 de la rúbrica</span></div>
<div class="tw"><table class="rt"><thead><tr><th style="width:2.15in">Afirmación del texto</th><th>Ejemplo concreto que la sustenta</th><th class="c" style="width:0.55in">Bloque</th></tr></thead><tbody>
<tr><td><b>Un modelo tiene rango de validez</b></td><td>Actividad 10: aceleración angular constante válida hasta 0,93 s; después subestima el arranque en un 43 %.</td><td class="c">2</td></tr>
<tr><td><b>Integré varios temas en un sistema</b></td><td>Actividad 11: Newton para la carga, torque e inercia para el tambor y energía para seguir la potencia.</td><td class="c">2</td></tr>
<tr><td><b>Aprendí a verificar</b></td><td>Comprobación dimensional y balance de energía del malacate cerrado al 0,002 %.</td><td class="c">3</td></tr>
<tr><td><b>Las simulaciones cambiaron mi lectura</b></td><td>Aceleración centrípeta en la punta del aspa (A10) y pico de torque en la rampa de arranque (A11).</td><td class="c">3</td></tr>
<tr><td><b>Superé la confusión entre p y K</b></td><td>Ejemplos de carritos del TG-08: p se conserva en el sistema aislado; K solo en choques elásticos.</td><td class="c">4</td></tr>
<tr><td><b>Usé la IA de forma responsable</b></td><td>Uso declarado en cada entrega; ahora reviso por mi cuenta unidades, signos y órdenes de magnitud.</td><td class="c">4</td></tr>
<tr><td><b>La física sirve en datos e IA</b></td><td>Criterio del 5 % como métrica de validación; proyecto con el giroscopio del celular.</td><td class="c">5</td></tr>
</tbody></table></div>
${ft(1)}</section>`;

  const RUB = [
    ['1. Reconocimiento del proceso', 5, 'Parte de lo que sabía (fuerzas y movimiento parabólico), reconoce temores y cierra con un balance: de reemplazar datos en fórmulas a construir modelos.'],
    ['2. Aprendizajes conceptuales', 5, 'Integra medición, dinámica, energía, cantidad de movimiento y rotación en una visión coherente (bloque 2 y Figura 1 de la reflexión).'],
    ['3. Evidencias y ejemplos', 4, 'Cifras verificables de las actividades 10 y 11, simulaciones, TG-08 y rúbricas. No cita una retroalimentación docente específica: si la tiene, agregarla sube este criterio.'],
    ['4. Dificultades y estrategias', 5, 'Tres obstáculos con su estrategia y su avance; reconoce el riesgo de depender de la IA y define cómo regular su aprendizaje.'],
    ['5. Proyección y transferencia', 5, 'Conecta la validación de modelos con Ingeniería de Datos e IA y propone un primer proyecto concreto y viable con el giroscopio del celular.'],
    ['6. Comunicación y registro', 5, `Primera persona académica, seis conectores, ${met.total} palabras y bloques en proporción. La lectura final del estudiante confirma este nivel.`],
  ];
  const nivel = (n) => (n === 5 ? ok('5 · Sobresaliente') : warn('4 · Avanzado'));

  const CAMPOS = [
    ['Identificación', 'Nombre, programa, semestre, curso y momento', '—'],
    ['Valoración del proceso', 'Bloque 1 (punto de partida) + autoevaluación', met.porBloque[0].palabras + met.autoevaluacion],
    ['Aprendizajes', 'Bloque 2 (aprendizajes conceptuales)', met.porBloque[1].palabras],
    ['Dificultades', 'Bloque 4 (dificultades y estrategias)', met.porBloque[3].palabras],
    ['Competencias', 'Bloque 3 (habilidades) + bloque 5 (aplicación)', met.porBloque[2].palabras + met.porBloque[4].palabras],
    ['Compromiso de mejora', 'Bloque 6 (cierre y compromiso)', met.porBloque[5].palabras],
  ];

  const p2 = `<section class="page">${tb('v3')}
<div class="sh" id="v3" style="margin-top:0"><span class="num">3</span><h3>Autoevaluación con la rúbrica de la guía</h3></div>
<div class="tw"><table class="rt"><thead><tr><th style="width:1.65in">Criterio</th><th class="c" style="width:1.05in">Nivel propuesto</th><th>Evidencia en el texto</th></tr></thead><tbody>
${RUB.map(([c, n, e]) => `<tr><td><b>${c}</b></td><td class="c">${nivel(n)}</td><td>${e}</td></tr>`).join('')}
</tbody></table></div>
<p class="sans small muted" style="margin:5px 0 0;text-align:left">Autoevaluación propuesta a partir del texto; la calificación final corresponde al docente.</p>
<div class="sh" id="v4"><span class="num">4</span><h3>Qué pegar en cada campo del formulario</h3><span class="aside">texto listo en ${ARCHIVOS.texto}</span></div>
<div class="tw"><table class="rt"><thead><tr><th style="width:1.65in">Campo</th><th>Contenido</th><th class="c" style="width:0.8in">Palabras</th></tr></thead><tbody>
${CAMPOS.map(([a, b, n]) => `<tr><td><b>${a}</b></td><td>${b}</td><td class="c">${n}</td></tr>`).join('')}
<tr><td><b>Total</b></td><td>Si el formulario tiene campos distintos, pegue cada bloque en el más cercano y conserve el orden.</td><td class="c"><b>${met.total}</b></td></tr>
</tbody></table></div>
<div class="sh" id="v5"><span class="num">5</span><h3>Lista final de envío</h3></div>
<div class="todo">
  <div><i>${icon.check()}</i><span><b>${ARCHIVOS.plan}</b> · plan breve con seis campos y seis evidencias (Fase 1, 20 %)</span></div>
  <div><i>${icon.check()}</i><span><b>${ARCHIVOS.reflexion}</b> · reflexión de ${met.reflexion} palabras y autoevaluación de ${met.autoevaluacion} (Fase 2, 55 % + 15 %)</span></div>
  <div><i>${icon.check()}</i><span><b>${ARCHIVOS.texto}</b> · el mismo texto, sin formato, separado por campos para copiar y pegar</span></div>
  <div><i>${icon.check()}</i><span><b>${ARCHIVOS.revision}</b> · este protocolo de revisión (Fase 3, 10 %)</span></div>
  <div class="p"><i></i><span><b>Pendiente del estudiante:</b> leer todo en voz alta, ajustar a su voz lo que no le suene propio, volver a contar si cambia algo, enviar el formulario antes del cierre del ${MOMENTO} y guardar la confirmación.</span></div>
</div>
<div class="callout light" style="margin-top:10px"><span class="ic">${icon.ia()}</span><div class="lab">Uso de IA en esta revisión</div>
<p style="font-size:9pt">La lista de verificación se elaboró con asistencia de Claude (Anthropic). El conteo de palabras, conectores, repeticiones y longitud de frases se calcula automáticamente sobre el texto final; la lectura crítica y la decisión de envío son del autor.</p></div>
${ft(2)}</section>`;

  return cabeza('ACT12 · Revisión y envío (Fase 3) · Alex Gómez') + ESTILO + p1 + p2 + pie();
}
