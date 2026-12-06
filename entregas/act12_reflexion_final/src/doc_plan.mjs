// Plantilla del plan breve (Fase 1): ACT12_Fase1_PlanBreve_AlexGomez.pdf
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
import { AUTOR, CURSO, FECHA, MOMENTO, PROGRAMA, SEMESTRE, cabeza, es, footer, marcado, pie, topbar } from './comun.mjs';
import { C, heroSVG, icon, trayectoriaSVG } from './ilustraciones.mjs';
import { BLOQUES, EVIDENCIAS, IDEA_CENTRAL, PLAN, metricas } from './reflexion.mjs';

const TABS = [
  ['p1', '1', 'Idea central'],
  ['p2', '2', 'Plan breve'],
  ['p3', '3', 'Evidencias'],
  ['p4', '4', 'Trayectoria'],
  ['p5', '5', 'Ruta al texto'],
];
const TOTAL = 2;
const tb = (a) => topbar('ACT12 · Plan breve de reflexión', '', TABS, a);
const ft = (n) => footer(`${AUTOR} · ${CURSO} · Actividad 12 · Fase 1`, n, TOTAL);

const ICONOS = ['bombilla', 'evidencia', 'montana', 'engranaje', 'cohete', 'objetivo'];
const COLORES = [C.gold, C.theta, C.tau, C.P, C.mejora, C.E];

const ESTILO = `<style>
.mx{border:1px solid var(--line);border-radius:14px;overflow:hidden}
.mx .r{display:grid;grid-template-columns:1.62in 1fr 0.78in;border-bottom:1px solid var(--line)}
.mx .r:last-child{border-bottom:none}
.mx .r:nth-child(even){background:#fafbfe}
.mx .k{display:flex;gap:9px;align-items:center;padding:9px 10px 9px 12px;border-right:1px solid var(--line);position:relative}
.mx .k::before{content:'';position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--c)}
.mx .k .ic{flex:none;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 14%,#fff);color:var(--c)}
.mx .k .ic svg{width:17px;height:17px}
.mx .k b{font-family:var(--sans);font-size:8.6pt;font-weight:800;color:var(--navy-900);line-height:1.2}
.mx .k small{display:block;font-family:var(--sans);font-size:6.8pt;color:var(--ink-3);font-weight:600;margin-top:1px}
.mx .t{padding:8px 12px;font-size:9.6pt;line-height:1.42}
.mx .t p{margin:0;text-align:left}
.mx .t .por{font-family:var(--sans);font-size:7.8pt;color:var(--ink-2);margin-top:3px;line-height:1.4}
.mx .e{padding:8px 8px;display:flex;flex-wrap:wrap;gap:4px;align-content:center;justify-content:center;border-left:1px solid var(--line)}
.mx .e .evref{font-size:7.4pt;padding:3px 6px;margin:0}
.evs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.ev{border:1px solid var(--line);border-radius:12px;padding:8px 11px 8px;position:relative;background:#fff;overflow:hidden}
.ev::before{content:'';position:absolute;left:0;right:0;top:0;height:3px;background:var(--c)}
.ev .hd{display:flex;align-items:center;gap:7px;margin-bottom:4px}
.ev .id{font-family:var(--sans);font-weight:800;font-size:8pt;color:#fff;background:var(--c);border-radius:6px;padding:2px 6px}
.ev .tp{font-family:var(--sans);font-size:6.8pt;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-3)}
.ev h4{font-family:var(--sans);font-size:8.8pt;font-weight:800;color:var(--navy-900);margin:0 0 3px;line-height:1.25}
.ev .fu{font-family:var(--sans);font-size:7pt;color:var(--c);font-weight:700;margin-bottom:4px}
.ev p{font-size:8.6pt;line-height:1.38;margin:0;text-align:left;color:var(--ink-2)}
.ruta th,.ruta td{padding:4px 8px;text-align:left;vertical-align:middle}
.ruta td{font-size:8pt;line-height:1.3}
.ruta td.c,.ruta th.c{text-align:center}
.ruta .dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;vertical-align:0}
.ruta .evref{margin:0 2px 0 0}
.tiempos{display:grid;grid-template-columns:20fr 55fr 15fr;gap:5px;margin-top:4px}
.tiempos div{border-radius:9px;padding:5px 9px;font-family:var(--sans);font-size:7.6pt;color:#fff;line-height:1.3}
.tiempos b{display:block;font-size:9pt}
</style>`;

export function planHTML() {
  const met = metricas();
  const filas = PLAN.map(
    (r, i) => `<div class="r"><div class="k" style="--c:${COLORES[i]}"><span class="ic">${icon[ICONOS[i]]()}</span><div><b>${r.campo}</b><small>Campo ${i + 1} de 6</small></div></div>
<div class="t"><p>${r.texto}</p><div class="por">${r.porque}</div></div>
<div class="e">${r.ev.map((e) => `<a class="evref" href="#ev-${e}">${e}</a>`).join('')}</div></div>`
  ).join('');

  const p1 = `<section class="page">${tb('p1')}
<div class="band"><div class="hero">${heroSVG()}</div>
  <div class="kick">Actividad 12 · Fase 1 · Revisión de evidencias</div>
  <h1>Plan breve de reflexión</h1>
  <p>Organización de ideas y evidencias del curso antes de escribir en el formulario: la idea central, los seis campos que pide la guía y las evidencias que los sustentan.</p>
  <div class="meta"><span>${AUTOR} · ${PROGRAMA} · ${SEMESTRE}</span><span>${CURSO} · Unidad 3 · ${MOMENTO} · ${FECHA}</span><span class="g">Producto 1 de 3 · 20 %</span></div>
</div>
<div class="callout" id="p1" style="margin-top:4px"><span class="ic">${icon.bombilla()}</span><div class="lab">Idea central de la reflexión</div><p>${IDEA_CENTRAL}</p></div>
<div class="sh" id="p2"><span class="num">2</span><h3>Plan breve · seis campos de la guía</h3><span class="aside">las pastillas E1–E6 remiten a las evidencias de la página 2</span></div>
<div class="mx">${filas}</div>
${ft(1)}</section>`;

  const cards = EVIDENCIAS.map(
    (e) => `<div class="ev" id="ev-${e.id}" style="--c:${C[e.color]}"><div class="hd"><span class="id">${e.id}</span><span class="tp">${e.tipo}</span></div><h4>${e.titulo}</h4><div class="fu">${e.fuente}</div><p>${e.muestra}</p></div>`
  ).join('');

  const rutas = BLOQUES.map((b) => {
    const pb = met.porBloque.find((x) => x.id === b.id);
    const evs = [...new Set([...b.parrafos.join(' ').matchAll(/\{(E\d)\}/g)].map((m) => m[1]))];
    return `<tr><td><span class="dot" style="background:${C[b.color]}"></span><b>${b.n}. ${b.titulo}</b></td><td>${b.campo}</td><td class="c">${Math.round(b.rango[0] * 100)}–${Math.round(b.rango[1] * 100)} %</td><td class="c">${pb.palabras} (${es(100 * pb.frac)} %)</td><td>${evs.map((e) => `<a class="evref" href="#ev-${e}">${e}</a>`).join('') || '—'}</td></tr>`;
  }).join('');

  const p2 = `<section class="page">${tb('p3')}
<div class="sh" id="p3" style="margin-top:0"><span class="num">3</span><h3>Evidencias seleccionadas (6, la guía pide entre 4 y 6)</h3></div>
<div class="evs">${cards}</div>
<div class="sh" id="p4"><span class="num">4</span><h3>Trayectoria en el curso: base previa, retos y evidencias</h3><span class="aside">esquema cualitativo, sin escala</span></div>
<div class="card" style="padding:6px 10px 2px">${trayectoriaSVG()}</div>
<div class="sh" id="p5"><span class="num">5</span><h3>Ruta del plan al texto del formulario</h3><span class="aside">extensión de la guía frente al borrador</span></div>
<div class="tw"><table class="ruta"><thead><tr><th>Bloque de la estructura</th><th>Campo del formulario</th><th class="c">Guía</th><th class="c">Borrador</th><th>Evidencias</th></tr></thead><tbody>${rutas}
<tr><td><span class="dot" style="background:${C.gold}"></span><b>Autoevaluación</b></td><td>Valoración del proceso</td><td class="c">15 % de la nota</td><td class="c">${met.autoevaluacion}</td><td>—</td></tr>
</tbody></table></div>
<p class="sans small" style="margin:5px 0 0;color:var(--ink-2);text-align:left">Total previsto: <b>${met.total} palabras</b> (guía: 600–800), con los seis conectores de la guía. Tiempos de trabajo según la guía:</p>
<div class="tiempos"><div style="background:${C.theta}"><b>Fase 1 · 20 min</b>evidencias y plan</div><div style="background:${C.omega}"><b>Fase 2 · 55 min</b>escritura en el formulario y autoevaluación</div><div style="background:${C.P}"><b>Fase 3 · 15 min</b>revisión y envío</div></div>
${ft(2)}</section>`;

  return cabeza('ACT12 · Plan breve de reflexión (Fase 1) · Alex Gómez') + ESTILO + marcado(p1) + p2 + pie();
}
