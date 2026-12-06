// Plantilla del plan de análisis (Fase 1): ACT10_Fase1_PlanDeAnalisis_AlexGomez.pdf
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
import { AUTOR, CURSO, FECHA, M, cabeza, fixGreek, footer, m, pie, topbar } from './comun.mjs';
import { C, arcArrow, arrow, icon, rotor } from './ilustraciones.mjs';

const TABS = [
  ['m1', '1', 'Sistema'],
  ['m2', '2', 'Pregunta'],
  ['m3', '3', 'Datos'],
  ['m4', '4', 'Supuestos'],
  ['m5', '5', 'Ecuaciones'],
  ['m6', '6', 'Gráfica'],
  ['m7', '7', 'Criterio'],
];
const TOTAL = 3;
const tb = (a) => topbar('ACT10 · Plan de análisis', '', TABS, a);
const ft = (n) => footer(`${AUTOR} · ${CURSO} · Actividad 10 · Fase 1`, n, TOTAL);

const ESTILO = `<style>
.tabs a{padding:3.5px 6px}
.band{position:relative;margin:-0.98in -0.78in 16px;padding:0.95in 0.78in 0.3in;background:radial-gradient(700px 320px at 85% 30%,#1f45a0 0%,#0f1f45 55%,#0a1530 100%);color:#fff;overflow:hidden}
.band .kick{font-family:var(--sans);font-size:8pt;letter-spacing:.18em;text-transform:uppercase;font-weight:700;color:var(--gold)}
.band h1{font-family:var(--display);font-size:32pt;font-weight:600;line-height:1.05;margin:6px 0 6px}
.band p{color:#d3def7;font-size:10.6pt;max-width:4.6in;text-align:left;margin:0 0 12px}
.band .meta{display:flex;gap:8px;flex-wrap:wrap}
.band .meta span{font-family:var(--sans);font-size:7.8pt;font-weight:600;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2)}
.band .meta span.g{background:var(--gold);color:var(--navy-900);border-color:var(--gold)}
.band .art{position:absolute;right:0.35in;top:0.62in;width:2.55in;height:2.55in}
.mx{display:grid;grid-template-columns:1.5in 1fr;border:1px solid var(--line);border-radius:14px;overflow:hidden;margin-bottom:10px;background:#fff}
.mx .h{background:linear-gradient(160deg,#0f1f45,#1a2f66);color:#fff;padding:12px 12px;display:flex;flex-direction:column;gap:7px}
.mx:nth-of-type(even) .h{background:linear-gradient(160deg,#1d4f9c,#2c6fb7)}
.mx .h .num{font-family:var(--display);font-size:20pt;font-weight:600;color:var(--gold);line-height:1}
.mx .h .ic{width:22px;height:22px;color:#cfe0ff}
.mx .h .t{font-family:var(--sans);font-weight:800;font-size:10pt;line-height:1.2}
.mx .h .d{font-family:var(--sans);font-size:7pt;color:#b9c9ee;line-height:1.35}
.mx .c{padding:11px 14px}
.mx .c p{margin:0 0 6px;font-size:10.2pt;line-height:1.45;text-align:left}
.mx .c p:last-child{margin-bottom:0}
.mx .c p.small{font-size:8pt;line-height:1.4}
.dt td{white-space:nowrap}
.mx .c .chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:7px}
.qbox{font-family:var(--display);font-size:13pt;line-height:1.35;color:var(--navy-900);font-style:italic;border-left:4px solid var(--gold);padding:2px 0 2px 12px;margin-bottom:8px}
.hyp{font-family:var(--sans);font-size:8pt;color:var(--ink-2);background:var(--tint);border-radius:10px;padding:7px 10px}
.hyp b{color:var(--navy-900)}
.dt th,.dt td{text-align:left;padding:3.5px 8px}
.supp{display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;font-family:var(--sans);font-size:8.2pt;color:var(--ink-2);line-height:1.38}
.supp div{display:flex;gap:7px;align-items:flex-start}
.supp i{flex:none;width:16px;height:16px;border-radius:50%;display:grid;place-items:center;background:var(--ok-bg);color:var(--ok);margin-top:1px}
.supp i svg{width:10px;height:10px}
.supp i.x{background:#eef1f6;color:var(--ink-3);font-style:normal;font-weight:800;font-size:9px}
.supp i.t{background:var(--warn-bg);color:var(--warn);font-style:normal;font-weight:800;font-size:9px}
.supp b{color:var(--navy-900)}
.eqs{display:grid;grid-template-columns:1fr 1fr;gap:6px}.eqs .wide{grid-column:span 2}.eqs .katex{font-size:1em}
.eqs .eq{padding:5px 10px 6px}
.eqs .eq .katex-display{margin:2px 0 0}
.thumbs{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
.thumbs .card{padding:8px 9px 9px}
.thumbs svg{width:100%;height:auto;display:block}
.thumbs .t{font-family:var(--sans);font-weight:800;font-size:8.2pt;color:var(--navy-900);margin-top:5px;display:flex;align-items:center;gap:6px}
.thumbs .d{font-family:var(--sans);font-size:7.5pt;color:var(--ink-2);line-height:1.38;margin-top:2px}
.tag-main{font-size:6.6pt;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:1px 6px;border-radius:999px;background:var(--navy-900);color:var(--gold)}
.crit{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.crit .card{padding:8px 10px;font-family:var(--sans);font-size:7.9pt;line-height:1.4;color:var(--ink-2)}
.crit .card b{display:block;color:var(--navy-900);font-size:8.4pt;margin-bottom:2px}
.scale{display:flex;height:22px;border-radius:8px;overflow:hidden;font-family:var(--sans);font-size:7.2pt;font-weight:700;margin:8px 0 2px}
.scale span{display:grid;place-items:center;color:#fff}
.route{display:flex;align-items:stretch;gap:0;margin:6px 0 4px}
.route .st{flex:1;text-align:center;font-family:var(--sans);font-size:7.4pt;color:var(--ink-2);padding:0 2px}
.route .st .b{width:40px;height:40px;border-radius:50%;margin:0 auto 5px;display:grid;place-items:center;background:#fff;border:2px solid var(--c);color:var(--c);font-weight:800;font-size:10pt;box-shadow:0 4px 10px rgba(10,21,48,.1)}
.route .st .b svg{width:19px;height:19px}
.route .st b{display:block;color:var(--navy-900);font-size:8pt}
.route .ar{width:16px;flex:none;color:var(--ink-3);display:grid;place-items:center;margin-top:-30px}
.route .ar svg{width:14px;height:14px}
.time{display:grid;grid-template-columns:35fr 95fr 30fr;gap:4px;margin-top:6px}
.time div{border-radius:8px;padding:6px 8px;font-family:var(--sans);font-size:7.4pt;color:#fff;font-weight:600}
.time div b{display:block;font-size:8.6pt}
</style>`;

// Bocetos de las gráficas previstas (sin datos: forma esperada)
function boceto(tipo) {
  const W = 220;
  const H = 130;
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
  s += `<rect x="0" y="0" width="${W}" height="${H}" rx="8" fill="#f7f9fd"/>`;
  for (let i = 1; i < 5; i++) s += `<line x1="28" x2="${W - 10}" y1="${18 + i * 22}" y2="${18 + i * 22}" stroke="#e3e8f1"/>`;
  s += `<path d="M28,12 V112 H${W - 8}" fill="none" stroke="#9aa6bd" stroke-width="1.2"/>`;
  const X = (t) => 28 + (t / 6) * (W - 40);
  if (tipo === 'omega') {
    const Y = (w) => 112 - (w / 140) * 96;
    let band = '';
    let d = '';
    for (let i = 0; i <= 40; i++) {
      const t = (2.2 * i) / 40;
      band += `${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(61 * t * 1.05).toFixed(1)} `;
    }
    for (let i = 40; i >= 0; i--) {
      const t = (2.2 * i) / 40;
      band += `L${X(t).toFixed(1)},${Y(61 * t * 0.95).toFixed(1)} `;
    }
    s += `<path d="${band}Z" fill="${C.alpha}" opacity=".18"/>`;
    s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(2.2)}" y2="${Y(134)}" stroke="${C.alpha}" stroke-width="2" stroke-dasharray="5 3"/>`;
    for (let i = 0; i <= 60; i++) {
      const t = (6 * i) / 60;
      d += `${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(125 * Math.tanh(t / 2)).toFixed(1)} `;
    }
    s += `<path d="${d} L${X(6)},112 L${X(0)},112 Z" fill="${C.theta}" opacity=".10"/>`;
    s += `<path d="${d}" fill="none" stroke="${C.omega}" stroke-width="2" stroke-dasharray="1.5 3.5" stroke-linecap="round"/>`;
    s += `<text x="${X(3.6)}" y="${Y(60)}" font-family="Inter" font-size="9" fill="${C.theta}" font-weight="700">área = Δθ</text>`;
    s += `<text x="${X(2.35)}" y="22" font-family="Inter" font-size="9" fill="#b24a12" font-weight="700">±5 %</text>`;
  } else if (tipo === 'alfa') {
    const Y = (a) => 112 - (a / 70) * 96;
    for (let k = 0; k < 12; k++) {
      const t = 0.25 + 0.5 * k;
      const a = 62.5 / Math.cosh(t / 2) ** 2;
      s += `<rect x="${(X(t) - 5).toFixed(1)}" y="${Y(a).toFixed(1)}" width="10" height="${(112 - Y(a)).toFixed(1)}" rx="2" fill="none" stroke="${C.alpha}" stroke-width="1.4" stroke-dasharray="3 2"/>`;
    }
    s += `<line x1="28" x2="${W - 10}" y1="${Y(62)}" y2="${Y(62)}" stroke="${C.ink}" stroke-dasharray="4 3"/>`;
    s += `<text x="${W - 12}" y="${Y(62) - 5}" text-anchor="end" font-family="Inter" font-size="9" fill="${C.ink}">¿constante?</text>`;
  } else {
    const Y = (th) => 112 - (th / 620) * 96;
    let d1 = '';
    let d2 = '';
    for (let i = 0; i <= 50; i++) {
      const t = (6 * i) / 50;
      d1 += `${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(250 * Math.log(Math.cosh(t / 2))).toFixed(1)} `;
      const t2 = (3.5 * i) / 50;
      d2 += `${i ? 'L' : 'M'}${X(t2).toFixed(1)},${Y(0.5 * 61 * t2 * t2).toFixed(1)} `;
    }
    s += `<path d="${d2}" fill="none" stroke="${C.alpha}" stroke-width="2" stroke-dasharray="5 3"/>`;
    s += `<path d="${d1}" fill="none" stroke="${C.theta}" stroke-width="2" stroke-dasharray="1.5 3.5" stroke-linecap="round"/>`;
    s += `<text x="${X(1.2)}" y="40" font-family="Inter" font-size="9" fill="#b24a12" font-weight="700">½αt²</text>`;
    s += `<text x="${X(4.1)}" y="${Y(250)}" font-family="Inter" font-size="9" fill="${C.theta}" font-weight="700">2πN</text>`;
  }
  s += `<text x="${W - 10}" y="125" text-anchor="end" font-family="Inter" font-size="8.5" fill="#7a8499">t (s)</text>`;
  const yl = tipo === 'omega' ? 'ω (rad/s)' : tipo === 'alfa' ? 'ᾱ (rad/s²)' : 'θ (rad)';
  s += `<text x="31" y="10" font-family="Inter" font-size="8.5" fill="#7a8499">${yl}</text>`;
  return s + '</svg>';
}

function arte() {
  const cx = 125;
  const cy = 125;
  const R = 92;
  let s = `<svg viewBox="0 0 250 250" class="art" xmlns="http://www.w3.org/2000/svg">`;
  s += `<circle cx="${cx}" cy="${cy}" r="118" fill="none" stroke="${C.gold}" stroke-opacity=".5" stroke-width="1"/>`;
  s += rotor({ cx, cy, R, theta: 0.5, blur: 1.2, tema: 'oscuro', ghosts: 20 });
  s += arcArrow(cx, cy, R + 14, 2.3, 3.4, { color: '#6fb0ff', w: 2.6, head: 11 });
  const th = 0.5;
  const px = cx - R * Math.sin(th);
  const py = cy - R * Math.cos(th);
  s += arrow(px, py, px - Math.cos(th) * 62, py + Math.sin(th) * 62, { color: '#2ee6b6', w: 2.6, head: 10 });
  return s + '</svg>';
}

const fila = (id, num, ic, titulo, desc, contenido) =>
  `<div class="mx" id="${id}"><div class="h"><span class="num">${num}</span><span class="ic">${ic}</span><span class="t">${titulo}</span><span class="d">${desc}</span></div><div class="c">${contenido}</div></div>`;

const p1 = `<section class="page">${tb('')}
<div class="band">${arte()}
  <div class="kick">Fase 1 · Selección del sistema y planificación del modelo</div>
  <h1>Plan de análisis</h1>
  <p>Matriz de planificación del sistema giratorio y del modelo físico que guía el informe técnico de la Actividad 10.</p>
  <div class="meta"><span>${AUTOR}</span><span>${CURSO} · Unidad 3</span><span>${FECHA}</span><span class="g">Producto 1 de 3 · 20 %</span></div>
</div>
${fila(
  'm1',
  '01',
  icon.rotor(),
  'Sistema elegido',
  'Objeto o mecanismo y su contexto de uso',
  `<p>Rotor de tres aspas de un <b>ventilador de pedestal de 40&nbsp;cm de diámetro</b> (radio de la punta r = 0,200&nbsp;m), accionado por un motor eléctrico, que <b>arranca desde el reposo</b> hasta su velocidad de régimen con la oscilación del cabezal desactivada.</p>
   <p>Contexto: ventilación doméstica y de oficinas. Su cinemática es la misma de turbinas, extractores y rotores de drones; la rapidez de la punta se relaciona con el ruido y la seguridad, y el tiempo de arranque con la selección del motor.</p>
   <div class="chips"><span class="chip">Caso: motor que acelera desde el reposo</span><span class="chip">Eje z del motor, fijo</span><span class="chip">Punto de estudio: punta del aspa marcada</span></div>`
)}
${fila(
  'm2',
  '02',
  icon.pregunta(),
  'Pregunta técnica',
  'Concreta y verificable con los datos',
  `<div class="qbox">¿Puede describirse todo el arranque con aceleración angular constante, aceptando un desvío máximo de 5&nbsp;% en ω, y qué rapidez tangencial alcanza la punta de las aspas en régimen?</div>
   <div class="hyp"><b>Hipótesis de trabajo:</b> el arrastre del aire crece con ω², por lo que α debería disminuir durante el arranque; el modelo de α constante solo sería válido en los primeros instantes.</div>`
)}
${fila(
  'm3',
  '03',
  icon.datos(),
  'Datos disponibles',
  'Con unidades, resolución y fuente',
  `<div class="tw"><table class="dt"><thead><tr><th>Dato</th><th>Símbolo</th><th>Unidad</th><th>Resolución</th><th>Fuente</th></tr></thead><tbody>
   <tr><td>Tiempo</td><td>${m`t`}</td><td>s</td><td>paso 0,5 s</td><td>reloj del simulador</td></tr>
   <tr><td>Vueltas acumuladas</td><td>${m`N`}</td><td>vuelta</td><td>0,01 vuelta</td><td>contador del aspa marcada</td></tr>
   <tr><td>Frecuencia de giro</td><td>${m`n`}</td><td>rpm</td><td>1 rpm</td><td>tacómetro simulado</td></tr>
   <tr><td>Diámetro de aspas</td><td>${m`D`}</td><td>cm</td><td>0,1 cm</td><td>valor representativo (40,0)</td></tr>
   </tbody></table></div>
   <p class="sans small" style="color:var(--ink-2);margin-top:7px">Registro de 13 lecturas entre 0 y 6,0 s generado con un <b>simulador propio en Python</b> (par motor constante y arrastre aerodinámico ∝ ω², integración RK4). Los parámetros son representativos, no de un equipo comercial concreto.</p>`
)}
${ft(1)}</section>`;

const p2 = `<section class="page">${tb('m4')}
${fila(
  'm4',
  '04',
  icon.supuestos(),
  'Supuestos del modelo',
  'Condiciones idealizadas que delimitan la validez',
  `<div class="supp">
    <div><i>${icon.check()}</i><span><b>Eje fijo:</b> el eje del motor no cambia de dirección (sin oscilación).</span></div>
    <div><i>${icon.check()}</i><span><b>Cuerpo rígido:</b> todas las partículas comparten θ, ω y α.</span></div>
    <div><i>${icon.check()}</i><span><b>Radio constante:</b> r = 0,200 m; las aspas no se deforman.</span></div>
    <div><i>${icon.check()}</i><span><b>Reposo inicial:</b> θ₀ = 0 y ω₀ = 0 en t = 0.</span></div>
    <div><i>${icon.check()}</i><span><b>Radianes y SI</b> en todas las ecuaciones (rpm y vueltas se convierten antes).</span></div>
    <div><i>${icon.check()}</i><span><b>Datos de simulación:</b> sin ruido; limitados por la resolución.</span></div>
    <div><i class="x">–</i><span><b>No aplica:</b> rodadura y deslizamiento (el rotor no rueda sobre una superficie).</span></div>
    <div><i class="t">?</i><span><b>A contrastar:</b> α constante. No se asume; se pone a prueba con el criterio del 5&nbsp;%.</span></div>
  </div>`
)}
${fila(
  'm5',
  '05',
  icon.ecuaciones(),
  'Ecuaciones a usar',
  'Relaciones angulares y lineales pertinentes',
  `<div class="eqs">
    <div class="eq" style="--bar:${C.theta}"><div class="tag">Conversiones</div>${M`\theta = 2\pi N\qquad \omega=\frac{2\pi n}{60}`}</div>
    <div class="eq" style="--bar:${C.omega}"><div class="tag">Valores medios</div>${M`\bar\omega=\frac{\Delta\theta}{\Delta t}\qquad \bar\alpha=\frac{\Delta\omega}{\Delta t}`}</div>
    <div class="eq wide" style="--bar:${C.alpha}"><div class="tag">Modelo de α constante (θ₀ = 0)</div>${M`\omega=\omega_0+\alpha t\quad \theta=\omega_0t+\tfrac12\alpha t^2\quad \omega^2=\omega_0^2+2\alpha\Delta\theta`}</div>
    <div class="eq wide" style="--bar:${C.v}"><div class="tag">Relaciones lineales-angulares (punta del aspa)</div>${M`s=r\theta\quad v=r\omega\quad a_t=r\alpha\quad a_c=\omega^2 r`}</div>
    <div class="eq" style="--bar:${C.theta}"><div class="tag">Desplazamiento como área</div>${M`\Delta\theta\approx\sum\tfrac{\omega_i+\omega_{i+1}}{2}\,\Delta t`}</div>
    <div class="eq" style="--bar:${C.ink}"><div class="tag">Desvío relativo</div>${M`\varepsilon=\frac{\omega_{\text{mod}}-\omega_{\text{dato}}}{\omega_{\text{dato}}}\times100\,\%`}</div>
  </div>`
)}
${fila(
  'm6',
  '06',
  icon.grafica(),
  'Gráfica prevista',
  'Qué se graficará y qué se leerá en ella',
  `<div class="thumbs">
    <div class="card">${boceto('omega')}<div class="t">ω–t <span class="tag-main">principal</span></div><div class="d">Registro frente a la recta del modelo con banda ±5&nbsp;%. Pendiente = α; área = Δθ.</div></div>
    <div class="card">${boceto('alfa')}<div class="t">ᾱ por intervalo</div><div class="d">Barras de Δω/Δt: si α fuera constante, todas tendrían la misma altura.</div></div>
    <div class="card">${boceto('theta')}<div class="t">θ–t</div><div class="d">Datos frente a la parábola ½αt²: comparación teórica frente a dato.</div></div>
  </div>
  <p class="sans small muted" style="margin-top:6px">Bocetos de la forma esperada (no son resultados). Ejes en unidades SI, título y comentario interpretativo en cada gráfica.</p>`
)}
<h3 style="margin-top:18px">Ruta de análisis</h3>
<div class="route">
  <div class="st" style="--c:${C.theta}"><div class="b">${icon.datos()}</div><b>Registro</b>t, N, n</div><div class="ar">${icon.flecha()}</div>
  <div class="st" style="--c:${C.omega}"><div class="b">SI</div><b>Conversión</b>θ, ω, r</div><div class="ar">${icon.flecha()}</div>
  <div class="st" style="--c:${C.alpha}"><div class="b">${icon.ecuaciones()}</div><b>Modelo</b>α constante</div><div class="ar">${icon.flecha()}</div>
  <div class="st" style="--c:${C.s}"><div class="b">Σ</div><b>Cálculos</b>θ, ω, α, s, v, a</div><div class="ar">${icon.flecha()}</div>
  <div class="st" style="--c:${C.v}"><div class="b">${icon.grafica()}</div><b>Gráficas</b>pendiente y área</div><div class="ar">${icon.flecha()}</div>
  <div class="st" style="--c:${C.ink}"><div class="b">${icon.criterio()}</div><b>Criterio</b>ε ≤ 5 %</div><div class="ar">${icon.flecha()}</div>
  <div class="st" style="--c:${C.gold}"><div class="b">${icon.check()}</div><b>Conclusión</b>respuesta</div>
</div>
${ft(2)}</section>`;

const p3 = `<section class="page">${tb('m7')}
${fila(
  'm7',
  '07',
  icon.criterio(),
  'Criterio de interpretación',
  'Cómo decidir si el resultado es coherente',
  `<p>El modelo de α constante se <b>acepta</b> en los instantes en que el desvío relativo entre su predicción y el dato es de 5&nbsp;% o menos, y se <b>rechaza</b> cuando lo supera:</p>
   <div class="scale"><span style="flex:5;background:#2f9e68">ε ≤ 5 %: α constante aceptable</span><span style="flex:3;background:#e0a21a">5 – 10 %: moderada</span><span style="flex:4;background:#d24b4b">ε &gt; 10 %: modelo no válido</span></div>
   <div class="crit" style="margin-top:10px">
     <div class="card"><b>Coherencia interna de los datos</b>El área bajo ω–t (trapecios) debe coincidir con θ = 2πN del contador dentro de 2&nbsp;%.</div>
     <div class="card"><b>Tendencia de α</b>Si los ᾱ por intervalo decrecen de forma sistemática, la discrepancia es física y no un error aleatorio.</div>
     <div class="card"><b>Plausibilidad física</b>La rapidez de la punta debe ser de decenas de m/s, muy inferior a la del sonido (343&nbsp;m/s).</div>
     <div class="card"><b>Unidades y cifras</b>Resultados en SI con tres cifras significativas, acordes con la resolución de 1 rpm y 0,01 vuelta.</div>
   </div>
   <h3>Limitaciones que podrían afectar los datos</h3>
   <div class="supp">
     <div><i class="t">!</i><span>Los datos son <b>simulados</b> con parámetros representativos, no medidos.</span></div>
     <div><i class="t">!</i><span>El <b>muestreo de 0,5 s</b> promedia α dentro de cada intervalo y suaviza cambios rápidos.</span></div>
     <div><i class="t">!</i><span>La <b>resolución</b> (1 rpm, 0,01 vuelta) limita las cifras significativas.</span></div>
     <div><i class="t">!</i><span>Un ventilador real añade vibración, fricción en cojinetes y variaciones de voltaje.</span></div>
   </div>`
)}
<h3 style="margin-top:14px">Planificación del tiempo (guía de la actividad)</h3>
<div class="time">
  <div style="background:${C.theta}"><b>Fase 1 · 35 min</b>Sistema y plan</div>
  <div style="background:${C.omega}"><b>Fase 2 · 95 min</b>Informe técnico: datos, modelo, cálculos, gráfica y conclusión</div>
  <div style="background:${C.alpha}"><b>Fase 3 · 20 min</b>Revisión</div>
</div>
<div class="callout light" style="margin-top:16px"><span class="ic">${icon.archivo()}</span><div class="lab">Producto siguiente</div>
<p style="font-size:10pt">Este plan se desarrolla en el informe <b>ACT10_InformeRotacional_AlexGomez.pdf</b> (Fase 2) y se verifica en <b>ACT10_Fase3_RevisionYEntrega_AlexGomez.pdf</b> (Fase 3). Elaborado con asistencia de IA generativa (Claude, de Anthropic).</p></div>
${ft(3)}</section>`;

export function planHTML() {
  return fixGreek(cabeza('ACT10 · Plan de análisis (Fase 1) · Alex Gómez') + ESTILO + p1 + p2 + p3 + pie());
}
