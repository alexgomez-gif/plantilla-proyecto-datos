// Plantilla del plan técnico (Fase 1): ACT11_Fase1_PlanTecnico_AlexGomez.pdf
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
import { AUTOR, CURSO, FECHA, M, T, cabeza, fixGreek, footer, m, pie, topbar } from './comun.mjs';
import { C, arrow, heroSVG, icon } from './ilustraciones.mjs';

const TABS = [
  ['m1', '1', 'Sistema'],
  ['m2', '2', 'Frontera'],
  ['m3', '3', 'Datos'],
  ['m4', '4', 'Supuestos'],
  ['m5', '5', 'Dinámica'],
  ['m6', '6', 'Energía'],
  ['m7', '7', 'Mejora'],
];
const TOTAL = 4;
const tb = (a) => topbar('ACT11 · Plan técnico', '', TABS, a);
const ft = (n) => footer(`${AUTOR} · ${CURSO} · Actividad 11 · Fase 1`, n, TOTAL);

const ESTILO = `<style>
.tabs a{padding:3.5px 6px}
.band{position:relative;margin:-0.98in -0.78in 14px;padding:0.95in 0.78in 0.28in;background:radial-gradient(700px 320px at 85% 30%,#1f45a0 0%,#0f1f45 55%,#0a1530 100%);color:#fff;overflow:hidden}
.band .kick{font-family:var(--sans);font-size:8pt;letter-spacing:.18em;text-transform:uppercase;font-weight:700;color:var(--gold)}
.band h1{font-family:var(--display);font-size:32pt;font-weight:600;line-height:1.05;margin:6px 0 6px}
.band p{color:#d3def7;font-size:10.4pt;max-width:4.3in;text-align:left;margin:0 0 12px}
.band .meta{display:flex;gap:8px;flex-wrap:wrap;max-width:4.6in}
.band .meta span{font-family:var(--sans);font-size:7.8pt;font-weight:600;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2)}
.band .meta span.g{background:var(--gold);color:var(--navy-900);border-color:var(--gold)}
.band .art{position:absolute;right:0.25in;top:0.72in;width:2.75in;height:2.24in}
.band .art svg{width:100%;height:100%}
.mx{display:grid;grid-template-columns:1.42in 1fr;border:1px solid var(--line);border-radius:14px;overflow:hidden;margin-bottom:9px;background:#fff}
.mx .h{background:linear-gradient(160deg,#0f1f45,#1a2f66);color:#fff;padding:11px 12px;display:flex;flex-direction:column;gap:6px}
.mx.alt .h{background:linear-gradient(160deg,#1d4f9c,#2c6fb7)}
.mx .h .num{font-family:var(--display);font-size:20pt;font-weight:600;color:var(--gold);line-height:1}
.mx .h .ic{width:22px;height:22px;color:#cfe0ff}
.mx .h .t{font-family:var(--sans);font-weight:800;font-size:10pt;line-height:1.2}
.mx .h .d{font-family:var(--sans);font-size:7pt;color:#b9c9ee;line-height:1.35}
.mx .c{padding:10px 13px}
.mx .c p{margin:0 0 6px;font-size:9.9pt;line-height:1.45;text-align:left}
.mx .c p:last-child{margin-bottom:0}
.mx .c .chips{display:flex;gap:5px;flex-wrap:wrap;margin-top:6px}
.mx .c .chips .chip{font-size:7.6pt}
.qbox{font-family:var(--display);font-size:12.2pt;line-height:1.34;color:var(--navy-900);font-style:italic;border-left:4px solid var(--gold);padding:2px 0 2px 12px;margin:2px 0 7px}
.hyp{font-family:var(--sans);font-size:7.9pt;color:var(--ink-2);background:var(--tint);border-radius:10px;padding:6px 10px;line-height:1.4}
.hyp b{color:var(--navy-900)}
.io{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}
.io .card{padding:7px 10px;font-family:var(--sans);font-size:7.8pt;line-height:1.38;color:var(--ink-2)}
.io .card b{display:block;font-size:8.2pt;color:var(--navy-900);margin-bottom:2px}
.io ul{margin:0;padding-left:14px}
.frsvg svg{width:100%;height:auto;display:block}
.dt{table-layout:auto}
.dt td.o .tipo{margin-right:5px}
.dt th,.dt td{text-align:left;padding:2.6px 7px;white-space:nowrap}
.dt td.v{text-align:right;font-weight:700}
.dt td.o{white-space:normal;font-size:7.2pt;color:var(--ink-2)}
.tipo{font-size:6.4pt;font-weight:800;letter-spacing:.06em;text-transform:uppercase;padding:1px 6px;border-radius:999px}
.tipo.tp-p{background:#e3f0ff;color:#1b5fb0}.tipo.tp-c{background:#efe9ff;color:#5b3fc4}.tipo.tp-s{background:var(--warn-bg);color:var(--warn)}.tipo.tp-k{background:var(--ok-bg);color:var(--ok)}
.supp{display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;font-family:var(--sans);font-size:8.1pt;color:var(--ink-2);line-height:1.38}
.supp div{display:flex;gap:7px;align-items:flex-start}
.supp i{flex:none;width:16px;height:16px;border-radius:50%;display:grid;place-items:center;background:var(--ok-bg);color:var(--ok);margin-top:1px}
.supp i svg{width:10px;height:10px}
.supp i.x{background:#eef1f6;color:var(--ink-3);font-style:normal;font-weight:800;font-size:9px}
.supp i.t{background:var(--warn-bg);color:var(--warn);font-style:normal;font-weight:800;font-size:9px}
.supp b{color:var(--navy-900)}
.eqs{display:grid;grid-template-columns:1fr 1fr;gap:6px}.eqs .wide{grid-column:span 2}
.eqs .eq{padding:5px 10px 6px}
.eqs .eq .katex-display{margin:2px 0 0}
.eqs .eq .note{font-size:7.2pt}
.tq{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0}
.tq .card{padding:6px 9px;font-family:var(--sans);font-size:7.6pt;line-height:1.35;color:var(--ink-2)}
.tq .card b{display:block;font-size:8pt;color:var(--navy-900);margin-bottom:1px}
.tq .card .katex{font-size:1.05em}
.thumbs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px}
.thumbs .card{padding:7px 8px 8px}
.thumbs svg{width:100%;height:auto;display:block}
.thumbs .t{font-family:var(--sans);font-weight:800;font-size:8.1pt;color:var(--navy-900);margin-top:4px;display:flex;align-items:center;gap:6px}
.thumbs .d{font-family:var(--sans);font-size:7.3pt;color:var(--ink-2);line-height:1.36;margin-top:2px}
.tag-main{font-size:6.4pt;font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:1px 6px;border-radius:999px;background:var(--navy-900);color:var(--gold)}
.crit{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:6px}
.crit .card{padding:7px 9px;font-family:var(--sans);font-size:7.6pt;line-height:1.38;color:var(--ink-2)}
.crit .card b{display:block;color:var(--navy-900);font-size:8.2pt;margin-bottom:2px}
.time{display:grid;grid-template-columns:50fr 120fr 42fr;gap:4px;margin-top:6px}
.time div{border-radius:8px;padding:6px 8px;font-family:var(--sans);font-size:7.3pt;color:#fff;font-weight:600}
.time div b{display:block;font-size:8.5pt}
.roles{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:6px}
.roles .card{padding:6px 8px;font-family:var(--sans);font-size:7.3pt;color:var(--ink-2);line-height:1.3}
.roles .card b{display:block;font-size:8.2pt;color:var(--navy-900)}
.roles .card i{display:block;width:15px;height:15px;color:var(--omega);margin-bottom:3px}
</style>`;

const fila = (id, num, ic, titulo, desc, contenido, alt = false) =>
  `<div class="mx${alt ? ' alt' : ''}" id="${id}"><div class="h"><span class="num">${num}</span><span class="ic">${ic}</span><span class="t">${titulo}</span><span class="d">${desc}</span></div><div class="c">${contenido}</div></div>`;

// Esquema de bloques de la frontera del sistema y sus interacciones externas
function fronteraSVG() {
  const W = 584;
  const H = 200;
  const bloques = [
    ['Motor', '2,2 kW', C.motor],
    ['Freno', 'retención', C.ink2],
    ['Reductor', 'i = 36', C.actual],
    ['Tambor', 'r = 0,1 m', C.tau],
    ['Cable', 'acero', C.ink2],
    ['Polea', 'reenvío', C.E],
    ['Carga', '250 kg', C.v],
  ];
  const bw = 64;
  const gap = 10;
  const x0 = 46;
  const y = 74;
  const bh = 50;
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="Inter, sans-serif">`;
  s += `<rect x="38" y="52" width="${7 * bw + 6 * gap + 24}" height="94" rx="18" fill="${C.omega}" fill-opacity="0.07" stroke="${C.omega}" stroke-width="1.4" stroke-dasharray="7 4"/>`;
  s += `<text x="${38 + 12}" y="${52 + 84}" font-size="9.5" font-weight="800" fill="${C.omega}">FRONTERA DEL SISTEMA</text>`;
  bloques.forEach(([n, d, col], k) => {
    const x = x0 + k * (bw + gap);
    s += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="10" fill="#fff" stroke="${col}" stroke-width="1.8"/>`;
    s += `<rect x="${x}" y="${y}" width="${bw}" height="6" rx="3" fill="${col}"/>`;
    s += `<text x="${x + bw / 2}" y="${y + 25}" text-anchor="middle" font-size="11" font-weight="800" fill="${C.ink}">${n}</text>`;
    s += `<text x="${x + bw / 2}" y="${y + 40}" text-anchor="middle" font-size="8.4" fill="${C.ink2}">${d}</text>`;
    if (k < 6) s += arrow(x + bw + 1, y + bh / 2, x + bw + gap - 1, y + bh / 2, { color: C.ink2, w: 1.4, head: 6 });
  });
  const xb = (k) => x0 + k * (bw + gap) + bw / 2;
  // entrada eléctrica
  s += arrow(2, y + bh / 2, x0 - 2, y + bh / 2, { color: C.P, w: 3, head: 9 });
  s += `<text x="4" y="${y + bh / 2 - 8}" font-size="11" font-weight="800" font-style="italic" fill="${C.P}">P<tspan dy="3" font-size="8">e</tspan></text><text x="4" y="${y + bh / 2 + 16}" font-size="9" font-weight="600" fill="${C.ink2}">red</text>`;
  // pérdidas (calor) que salen por arriba
  for (const [k, t] of [[0, 'calor'], [2, 'calor'], [3, 'calor'], [5, 'calor']]) {
    s += arrow(xb(k), y - 2, xb(k), 18, { color: '#d06a4f', w: 1.8, head: 7, dash: '4 3' });
    s += `<text x="${xb(k) + 5}" y="30" font-size="9.5" font-weight="700" fill="#b5533a">${t}</text>`;
  }
  // gravedad y torre (externas)
  s += arrow(xb(6), y + bh + 2, xb(6), H - 6, { color: C.ink, w: 2.4, head: 8 });
  s += `<text x="${xb(6) - 6}" y="${H - 12}" text-anchor="end" font-size="9.5" font-weight="700" fill="${C.ink}">Tierra: mg</text>`;
  s += arrow(xb(5), H - 6, xb(5), y + bh + 2, { color: C.ink2, w: 2, head: 8 });
  s += `<text x="${xb(5) - 6}" y="${H - 12}" text-anchor="end" font-size="9.5" font-weight="600" fill="${C.ink2}">torre (W = 0)</text>`;
  s += arrow(xb(3), H - 6, xb(3), y + bh + 2, { color: C.ink2, w: 2, head: 8 });
  s += `<text x="${xb(3) - 6}" y="${H - 12}" text-anchor="end" font-size="9.5" font-weight="600" fill="${C.ink2}">bancada (W = 0)</text>`;
  return s + '</svg>';
}

// Bocetos de las gráficas previstas (forma esperada, sin datos)
function boceto(tipo) {
  const W = 220;
  const H = 130;
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="Inter, sans-serif">`;
  s += `<rect width="${W}" height="${H}" rx="8" fill="#f7f9fd"/>`;
  for (let i = 1; i < 5; i++) s += `<line x1="28" x2="${W - 10}" y1="${18 + i * 22}" y2="${18 + i * 22}" stroke="#e3e8f1"/>`;
  s += `<path d="M28,12 V112 H${W - 8}" fill="none" stroke="#9aa6bd" stroke-width="1.2"/>`;
  if (tipo === 'tau') {
    s += `<path d="M28,112 V36 H62 V54 H${W - 14}" fill="none" stroke="${C.actual}" stroke-width="2" stroke-dasharray="5 3"/>`;
    s += `<path d="M28,112 V64 H62 V80 H${W - 14}" fill="none" stroke="${C.mejora}" stroke-width="2" stroke-dasharray="5 3"/>`;
    s += `<line x1="28" x2="${W - 12}" y1="48" y2="48" stroke="${C.ink}" stroke-dasharray="2 3"/>`;
    s += `<text x="${W - 14}" y="44" text-anchor="end" font-size="8.5" fill="${C.ink}">τ nominal</text>`;
    s += `<text x="34" y="30" font-size="8.5" font-weight="700" fill="${C.actual}">arranque</text>`;
    s += `<text x="${W - 14}" y="${76}" text-anchor="end" font-size="8.5" font-weight="700" fill="${C.mejora}">mejora</text>`;
  } else if (tipo === 'pot') {
    s += `<path d="M30,112 L36,30 L40,44 L200,44 L206,112 Z" fill="${C.actual}" fill-opacity=".12" stroke="${C.actual}" stroke-width="2" stroke-dasharray="5 3"/>`;
    s += `<path d="M30,112 L38,84 L200,84 L206,112" fill="none" stroke="${C.ink}" stroke-width="1.6" stroke-dasharray="2 3"/>`;
    s += `<text x="110" y="68" text-anchor="middle" font-size="9" font-weight="700" fill="${C.actual}">área = energía (J)</text>`;
    s += `<text x="110" y="100" text-anchor="middle" font-size="8.5" fill="${C.ink}">P útil = mgv</text>`;
  } else {
    const fila = (y, partes) => {
      let x = 34;
      let r = '';
      for (const [w, c] of partes) {
        r += `<rect x="${x}" y="${y}" width="${w}" height="20" rx="3" fill="${c}" fill-opacity=".75"/>`;
        x += w + 2;
      }
      return r;
    };
    s += fila(26, [[70, C.P]]);
    s += fila(56, [[70, C.P], [46, C.actual], [26, C.motor], [6, C.E]]);
    s += fila(86, [[70, C.P], [4, C.actual], [18, C.motor], [6, C.E]]);
    s += `<text x="110" y="40" font-size="8.5" fill="${C.ink}">ideal</text><text x="186" y="70" font-size="8.5" fill="${C.ink}">actual</text><text x="132" y="100" font-size="8.5" fill="${C.ink}">mejora</text>`;
  }
  const xl = tipo === 'energia' ? 'E por ciclo (kJ)' : 't (s)';
  const yl = tipo === 'tau' ? 'τ motor (N·m)' : tipo === 'pot' ? 'P eléctrica (W)' : '';
  s += `<text x="${W - 10}" y="125" text-anchor="end" font-size="8.5" fill="#7a8499">${xl}</text>`;
  if (yl) s += `<text x="31" y="10" font-size="8.5" fill="#7a8499">${yl}</text>`;
  return s + '</svg>';
}

const tipo = (t) => ({ p: '<span class="tipo tp-p">placa</span>', c: '<span class="tipo tp-c">catálogo</span>', s: '<span class="tipo tp-s">supuesto</span>', k: '<span class="tipo tp-k">calculado</span>' })[t];

const p1 = `<section class="page">${tb('m1')}
<div class="band"><div class="art">${heroSVG()}</div>
  <div class="kick">Fase 1 · Planificación del sistema y del modelo</div>
  <h1>Plan técnico</h1>
  <p>Matriz de selección y delimitación del sistema rotacional que guía el proyecto integrador de dinámica y energía rotacional.</p>
  <div class="meta"><span>${AUTOR} · presentación individual</span><span>${CURSO} · Unidad 3 · Momento 7</span><span>${FECHA}</span><span class="g">Producto 1 de 3 · 20 %</span></div>
</div>
${fila(
  'm1',
  '01',
  icon.rotor(),
  'Sistema elegido',
  'Mecanismo, función y contexto de ingeniería',
  `<p><b>Malacate eléctrico de obra</b> (polea de izaje): un motor de inducción de 2,2&nbsp;kW y 1720&nbsp;rpm, con freno, mueve un reductor de tornillo sin fin (i = 36) que hace girar un tambor de acero de 200&nbsp;mm de diámetro. El cable sube por una polea de reenvío en lo alto de una torre y eleva un balde de 250&nbsp;kg hasta 12&nbsp;m (cuatro pisos) a 0,5&nbsp;m/s, unas 60 veces al día.</p>
   <p>Contexto: construcción de vivienda de mediana altura. Las decisiones de ingeniería en juego son la selección del motor y de la transmisión, el consumo de energía y la seguridad del freno.</p>
   <div class="qbox">¿Trabaja el motor con margen suficiente de torque al izar 250&nbsp;kg, cuánta energía consume cada izada y qué cambio en la transmisión reduciría su exigencia sin reemplazar el motor?</div>
   <div class="hyp"><b>Hipótesis de trabajo:</b> el reductor de sin fin, con un rendimiento cercano a 0,6, es la mayor pérdida del sistema y deja al motor trabajando cerca de su torque nominal.</div>`
)}
${fila(
  'm2',
  '02',
  icon.supuestos(),
  'Frontera del sistema',
  'Qué queda dentro y qué interacciones son externas',
  `<div class="frsvg">${fronteraSVG()}</div>
   <div class="io">
     <div class="card" style="border-left:3px solid ${C.omega}"><b>Dentro del análisis</b>Rotor del motor, freno, reductor, tambor, cable, polea de reenvío, balde y carga: sus inercias, torques internos y pérdidas.</div>
     <div class="card" style="border-left:3px solid ${C.ink2}"><b>Interacciones externas</b>Red eléctrica (entrada ${m`P_e`}), Tierra (peso ${m`mg`}), torre y bancada (reacciones sin trabajo) y ambiente (recibe el calor).</div>
   </div>`,
  true
)}
${ft(1)}</section>`;

const DATOS = [
  ['Masa de la carga', 'm', '250', 'kg', 's', 'capacidad nominal del balde lleno'],
  ['Altura de izado', 'h', '12,0', 'm', 's', '4 pisos × 3,0 m'],
  ['Rapidez de izado', 'v', '0,500', 'm/s', 'k', 'v = ω<sub>t</sub> r, a partir de la placa'],
  ['Radio del tambor', 'r', '0,100', 'm', 'c', 'Ø 200 mm → 0,200 m ÷ 2'],
  ['Potencia nominal', 'P_{\\text{nom}}', '2200', 'W', 'p', '2,2 kW × 1000'],
  ['Velocidad del motor', '\\omega_m', `${T.w_m}`, 'rad/s', 'p', '1720 rpm × 2π/60'],
  ['Torque nominal', '\\tau_{\\text{nom}}', `${T.tau_nom}`, 'N·m', 'k', 'P<sub>nom</sub>/ω<sub>m</sub>'],
  ['Relación del reductor', 'i', '36', '—', 'p', 'ω entrada / ω salida'],
  ['Inercia rotor + freno', 'J_m', '0,0080', 'kg·m²', 'c', '0,0060 + 0,0020 (estimado)'],
  ['Geometría del tambor', '\\rho', '7850', 'kg/m³', 'c', 'acero; cilindro, bridas y eje → I<sub>t</sub>'],
  ['Rendimientos', '\\eta', '0,82 | 0,62', '—', 'c', 'motor | reductor sin fin; tambor 0,98 y polea 0,96'],
  ['Rampa del variador', 't_r', '0,8', 's', 's', 'perfil trapezoidal de velocidad'],
  ['Operación', '—', '60', 'ciclos/día', 's', '264 días/año; tarifa 900 COP/kWh'],
];

const p2 = `<section class="page">${tb('m3')}
${fila(
  'm3',
  '03',
  icon.datos(),
  'Datos disponibles',
  'Valores con unidad SI y su origen',
  `<div class="tw"><table class="dt"><thead><tr><th>Dato</th><th>Símbolo</th><th style="text-align:right">Valor</th><th>Unidad SI</th><th>Origen y conversión</th></tr></thead><tbody>
   ${DATOS.map(([a, s, v, u, t, o]) => `<tr><td>${a}</td><td>${s === '—' ? '—' : m({ raw: [s] })}</td><td class="v">${v}</td><td>${u}</td><td class="o">${tipo(t)}${o}</td></tr>`).join('')}
   </tbody></table></div>
   <p class="sans small" style="color:var(--ink-2);margin-top:7px">Los datos son <b>estimados</b>: valores de placa y de catálogo típicos para un malacate de este tamaño, más supuestos de operación. No provienen de mediciones de un equipo particular; el informe lo declara y propone cómo validarlos.</p>`
)}
${fila(
  'm4',
  '04',
  icon.supuestos(),
  'Supuestos',
  'Condiciones que delimitan la validez del modelo',
  `<div class="supp">
    <div><i>${icon.check()}</i><span><b>Ejes fijos y cuerpos rígidos:</b> rotor, tambor y polea no se deforman.</span></div>
    <div><i>${icon.check()}</i><span><b>Cable ideal:</b> inextensible, sin masa y sin deslizar; una capa, r constante.</span></div>
    <div><i>${icon.check()}</i><span><b>Fricción considerada</b> como rendimientos constantes por etapa (η<sub>m</sub>, η<sub>r</sub>, η<sub>t</sub>, η<sub>p</sub>).</span></div>
    <div><i>${icon.check()}</i><span><b>Torque no constante:</b> rampa de 0,8 s, crucero a v constante y rampa de frenado.</span></div>
    <div><i>${icon.check()}</i><span><b>Freno liberado</b> durante el izado; actúa solo en la retención.</span></div>
    <div><i>${icon.check()}</i><span><b>Arrastre del aire despreciable</b> a 0,5 m/s; inercia de la polea despreciable.</span></div>
    <div><i class="x">–</i><span><b>No aplica:</b> rodadura; el tambor gira sobre un eje fijo y el cable no desliza.</span></div>
    <div><i class="t">?</i><span><b>A verificar:</b> que el motor no supere el 80 % de su torque nominal en régimen.</span></div>
  </div>`,
  true
)}
${ft(2)}</section>`;

const p3 = `<section class="page">${tb('m5')}
${fila(
  'm5',
  '05',
  icon.ecuaciones(),
  'Modelo dinámico',
  'Torques, eje, sentido positivo, inercia y ecuación principal',
  `<p><b>Eje de giro:</b> eje z del tambor (los ejes del motor y de la polea son paralelos). <b>Sentido positivo:</b> antihorario en vista frontal, el que enrolla el cable y sube la carga (+y).</p>
   <div class="tq">
     <div class="card" style="border-top:3px solid ${C.tau}"><b>Torques sobre el tambor</b>${m`+\tau_{\text{red}}`} del reductor; ${m`-Tr`} del cable (brazo r, ⟂); ${m`-\tau_f`} de fricción.</div>
     <div class="card" style="border-top:3px solid ${C.motor}"><b>Torques sobre el rotor</b>${m`+\tau_m`} electromagnético; ${m`-\tau_{\text{red}}/(i\eta_r)`} que devuelve el reductor.</div>
     <div class="card" style="border-top:3px solid ${C.theta}"><b>Momentos de inercia</b>${m`J_m`} de catálogo; ${m`I_t`} por composición (cilindro hueco + 2 bridas + eje); carga reflejada ${m`mr^2`}.</div>
   </div>
   <div class="eqs">
     <div class="eq" style="--bar:${C.v}"><div class="tag">Carga</div>${M`T - mg = ma`}</div>
     <div class="eq" style="--bar:${C.tau}"><div class="tag">Tambor</div>${M`\tau_{\text{red}} - Tr - \tau_f = I_t\alpha_t`}</div>
     <div class="eq wide" style="--bar:${C.navy}"><div class="tag">Ecuación principal (eje del motor)</div>${M`\tau_m = J_m\,\alpha_m + \frac{I_t\,\alpha_t + m\,(g+a)\,r/\eta_c}{i\,\eta_r},\qquad v=\omega_t r,\ \ \omega_m = i\,\omega_t`}<div class="note">Se evalúa en régimen (a = 0) y en el arranque (a = v/t<sub>r</sub>); se compara con ${m`\tau_{\text{nom}} = P_{\text{nom}}/\omega_m`}.</div></div>
   </div>`
)}
${fila(
  'm6',
  '06',
  icon.grafica(),
  'Modelo energético',
  'Entrada, útil, rotacional, potencia y pérdidas',
  `<div class="tq">
     <div class="card" style="border-top:3px solid ${C.P}"><b>Energía de entrada</b>Eléctrica, de la red: ${m`E_e = \int P_e\,\mathrm{d}t`}, con ${m`P_e = \tau_m\omega_m/\eta_m`}.</div>
     <div class="card" style="border-top:3px solid ${C.v}"><b>Energía útil</b>Potencial de la carga: ${m`\Delta U = mgh`}; potencia útil ${m`mgv`}.</div>
     <div class="card" style="border-top:3px solid ${C.theta}"><b>Energía rotacional</b>${m`K = \tfrac12 J_m\omega_m^2 + \tfrac12 I_t\omega_t^2 + \tfrac12 mv^2`} en crucero.</div>
   </div>
   <div class="eqs">
     <div class="eq" style="--bar:${C.tau}"><div class="tag">Trabajo y potencia de un torque</div>${M`W = \tau\,\Delta\theta \qquad P = \tau\,\omega`}</div>
     <div class="eq" style="--bar:${C.actual}"><div class="tag">Pérdidas (calor)</div>${M`P_{\text{pérd}} = P_{\text{ent}}\,(1-\eta)\ \text{por etapa}`}</div>
     <div class="eq wide" style="--bar:${C.E}"><div class="tag">Balance por ciclo y rendimiento global</div>${M`E_e = \Delta U + \Delta K + E_{\text{pérd}},\qquad \eta = \frac{\Delta U}{E_e} \approx \eta_m\,\eta_r\,\eta_c`}<div class="note">ΔK = 0 en un ciclo completo (la carga parte y llega en reposo).</div></div>
   </div>`,
  true
)}
${ft(3)}</section>`;

const p4 = `<section class="page">${tb('m7')}
${fila(
  'm7',
  '07',
  icon.criterio(),
  'Mejora o interpretación',
  'Decisión técnica que se quiere argumentar',
  `<p><b>Decisión:</b> eficiencia y operación, con una condición de seguridad. Se comparará el reductor actual de sin fin (η<sub>r</sub> ≈ 0,62) con uno helicoidal de la misma relación (η<sub>r</sub> ≈ 0,95), con el mismo motor. Como el helicoidal es reversible, la propuesta deberá dimensionar el freno de retención.</p>
   <div class="crit">
     <div class="card"><b>Margen del motor</b>τ<sub>m</sub> en régimen ≤ 80 % del nominal; arranque ≤ 150 %.</div>
     <div class="card"><b>Energía</b>Rendimiento global, energía por izada y kWh por año, con su costo aproximado.</div>
     <div class="card"><b>Seguridad</b>Freno ≥ 2 × torque de retención ${m`mgr/i`}; distancia de parada.</div>
   </div>
   <h3 style="margin:10px 0 2px">Gráficas previstas</h3>
   <div class="thumbs">
     <div class="card">${boceto('tau')}<div class="t">τ–t del motor <span class="tag-main">principal</span></div><div class="d">Pico de arranque y meseta frente al torque nominal, para los dos reductores.</div></div>
     <div class="card">${boceto('pot')}<div class="t">P–t eléctrica</div><div class="d">El área bajo la curva es la energía de cada izada; se compara con la potencia útil.</div></div>
     <div class="card">${boceto('energia')}<div class="t">Destino de la energía</div><div class="d">Barras por escenario: útil, pérdidas del reductor, del motor y del tambor.</div></div>
   </div>
   <p class="sans small muted" style="margin-top:5px">Bocetos de la forma esperada, no resultados. Cada gráfica llevará título, ejes con unidades SI, fuente de datos y comentario interpretativo.</p>`
)}
<h3 style="margin-top:12px">Roles del proyecto (presentación individual)</h3>
<div class="roles">
  <div class="card"><i>${icon.rotor()}</i><b>Modelado</b>${AUTOR}</div>
  <div class="card"><i>${icon.ecuaciones()}</i><b>Cálculos</b>${AUTOR}</div>
  <div class="card"><i>${icon.grafica()}</i><b>Gráficas</b>${AUTOR}</div>
  <div class="card"><i>${icon.archivo()}</i><b>Redacción</b>${AUTOR}</div>
  <div class="card"><i>${icon.check()}</i><b>Revisión</b>${AUTOR}</div>
</div>
<p class="sans small" style="color:var(--ink-2);margin:6px 0 0;text-align:left">La guía plantea la actividad para equipos; esta entrega es individual y un mismo autor asume los cinco roles.</p>
<h3 style="margin-top:12px">Planificación del tiempo (guía de la actividad)</h3>
<div class="time">
  <div style="background:${C.theta}"><b>Fase 1 · 50 min</b>Sistema y plan</div>
  <div style="background:${C.omega}"><b>Fase 2 · 130 min</b>Informe técnico: modelo, cálculos, gráficas y mejora</div>
  <div style="background:${C.tau}"><b>Fase 3 · 30 min</b>Revisión</div>
</div>
<div class="callout light" style="margin-top:14px"><span class="ic">${icon.archivo()}</span><div class="lab">Productos siguientes</div>
<p style="font-size:9.8pt">Este plan se desarrolla en <b>ACT11_ProyectoRotacional_AlexGomez.pdf</b> (Fase 2) y se verifica en <b>ACT11_Fase3_RevisionYEntrega_AlexGomez.pdf</b> (Fase 3). Elaborado con asistencia de IA generativa (Claude, de Anthropic).</p></div>
${ft(4)}</section>`;

export function planHTML() {
  return fixGreek(cabeza('ACT11 · Plan técnico (Fase 1) · Alex Gómez') + ESTILO + p1 + p2 + p3 + p4 + pie());
}
