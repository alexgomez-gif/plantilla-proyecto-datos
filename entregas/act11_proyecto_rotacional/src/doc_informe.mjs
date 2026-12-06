// Plantilla del informe técnico (Fase 2): ACT11_ProyectoRotacional_AlexGomez.pdf
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
import { AUTOR, CURSO, FECHA, M, N, PIE, T, cabeza, fixGreek, footer, m, pie, q, seccion, svgFig, topbar } from './comun.mjs';
import { C, diagramaSVG, flujoSVG, heroSVG, icon } from './ilustraciones.mjs';

const TABS = [
  ['b1', '1', 'Roles'],
  ['b2', '2', 'Caso'],
  ['b3', '3', 'Modelo'],
  ['b4', '4', 'Cálculos'],
  ['b5', '5', 'Mejora'],
  ['b6', '6', 'Cierre'],
];
const TOTAL = 8;
const tb = (activa) => topbar('ACT11 · Proyecto rotacional', '', TABS, activa);
const ft = (n) => footer(PIE, n, TOTAL);
const A = N.esc.actual;
const B = N.esc.mejora;
const pct = (x) => Math.round(100 * x);
const extraArr = N.tau_in_rotor + N.tau_in_resto;
const pctRotorExtra = pct(N.tau_in_rotor / extraArr);
const pctReductor = pct(A.energia.perd_reductor / A.energia.p_e);
const vueltasT = (N.delta_u / (250 * 9.81) / 0.1 / (2 * Math.PI)).toFixed(1).replace('.', ',');
const go = (href, t) => `<a class="go" href="${href}">${icon.play('#1b5fb0')}${t}</a>`;

const ESTILO = `<style>
/* ---------- portada ---------- */
.cover{background:radial-gradient(1100px 650px at 72% 20%,#1b3a86 0%,#0f1f45 38%,#0a1530 64%,#050b1a 100%);color:#fff;padding:0.5in 0.7in 0.45in}
.cover .stars{position:absolute;inset:0}
.cv-top{position:relative;display:flex;justify-content:space-between;align-items:center;font-family:var(--sans);font-size:7.8pt;letter-spacing:.16em;font-weight:700;color:#b9c7ec}
.cv-top .pill{border:1px solid rgba(245,184,65,.6);color:var(--gold);padding:5px 12px;border-radius:999px;letter-spacing:.14em}
.cv-hero{position:relative;width:4.75in;height:3.86in;margin:0.12in auto 0.04in}
.cv-hero svg{width:100%;height:100%}
.fchip{position:absolute;font-size:10pt;padding:4px 10px;border-radius:12px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.22);color:#fff;white-space:nowrap;box-shadow:0 8px 20px rgba(0,0,0,.25)}
.fchip small{display:block;font-family:var(--sans);font-size:6.2pt;letter-spacing:.12em;text-transform:uppercase;color:#9fb3e6;margin-bottom:1px}
.cv-title{position:relative;margin-top:0.06in}
.cv-title .kick{font-family:var(--sans);font-size:8.2pt;letter-spacing:.2em;text-transform:uppercase;font-weight:700;color:var(--gold)}
.cv-title h1{font-family:var(--display);font-weight:600;font-size:27pt;line-height:1.05;letter-spacing:-.015em;margin:6px 0 8px}
.cv-title h1 em{font-style:italic;font-weight:500;color:#cfe0ff}
.cv-title .desc{font-size:10pt;line-height:1.45;color:#d6e0f7;margin:0;text-align:left}
.cv-meta{position:relative;display:grid;grid-template-columns:1.05fr 1fr 1fr 1fr;gap:8px 16px;margin-top:12px;padding-top:11px;border-top:1px solid rgba(255,255,255,.16);font-family:var(--sans)}
.cv-meta div span{display:block;font-size:6.6pt;letter-spacing:.14em;text-transform:uppercase;color:#8ea3d6;font-weight:700}
.cv-meta div b{font-size:9.2pt;font-weight:600;color:#fff}
.roles{position:relative;margin-top:12px;border:1px solid rgba(255,255,255,.16);border-radius:14px;background:rgba(255,255,255,.05);padding:10px 12px 9px}
.roles .rt{display:flex;justify-content:space-between;align-items:baseline;font-family:var(--sans);font-size:7pt;letter-spacing:.16em;text-transform:uppercase;font-weight:800;color:var(--gold);margin-bottom:7px}
.roles .rt span{letter-spacing:.04em;text-transform:none;font-weight:600;color:#b3c2e6;font-size:7.4pt}
.rgrid{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}
.rol{border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);padding:6px 8px;font-family:var(--sans)}
.rol i{display:block;width:15px;height:15px;color:var(--gold);margin-bottom:3px}
.rol b{display:block;font-size:8.2pt;color:#fff}
.rol span{display:block;font-size:7pt;color:#b3c2e6;line-height:1.3}
.rol em{display:block;font-style:normal;font-size:7.6pt;color:#fff;font-weight:700;margin-top:3px}
.roles p{font-family:var(--sans);font-size:7.3pt;line-height:1.4;color:#b3c2e6;margin:7px 0 0;text-align:left}
.cv-ai{position:absolute;left:.7in;right:.7in;bottom:.36in;display:flex;align-items:center;gap:10px;font-family:var(--sans);font-size:7.4pt;color:#b3c2e6;border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:7px 12px;background:rgba(255,255,255,.04)}
.cv-ai svg{width:18px;height:18px;color:var(--gold);flex:none}
/* ---------- comunes ---------- */
.toc{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0 0}
.toc a{display:grid;grid-template-columns:28px 1fr auto;align-items:center;gap:9px;padding:6px 10px;border:1px solid var(--line);border-radius:12px;background:#fff}
.toc a .n{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--navy-900);color:var(--gold);font-family:var(--display);font-weight:600;font-size:10pt}
.toc a .t{font-family:var(--sans);font-weight:700;font-size:8.6pt;color:var(--navy-900)}
.toc a .d{font-family:var(--sans);font-size:7.2pt;color:var(--ink-2);margin-top:1px}
.toc a .p{font-family:var(--sans);font-weight:700;font-size:7.8pt;color:var(--omega);display:flex;align-items:center;gap:5px}
.toc a .p svg{width:12px;height:12px}
.crit{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:8px 0 10px}
.crit .card{padding:9px 12px;font-family:var(--sans);font-size:7.9pt;line-height:1.4;color:var(--ink-2)}
.crit .card b{display:block;font-size:8.6pt;color:var(--navy-900);margin-bottom:2px}
.assume{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px}
.assume .card{padding:6px 9px;font-family:var(--sans);font-size:7.4pt;line-height:1.32;color:var(--ink-2)}
.assume .card b{display:flex;align-items:center;gap:6px;font-size:8.1pt;color:var(--navy-900);margin-bottom:1px}
.assume .card b i{width:15px;height:15px;color:var(--omega);display:inline-block;flex:none}
.eqgrid.e4{grid-template-columns:1fr 1fr;gap:8px}
.eq .katex-display{margin:4px 0 2px}
.eqmain{margin-top:8px;border-radius:14px;background:var(--navy-900);color:#fff;padding:8px 16px 8px;display:grid;grid-template-columns:auto 1fr;gap:16px;align-items:center}
.eqmain .lab{font-family:var(--sans);font-size:7pt;letter-spacing:.14em;text-transform:uppercase;font-weight:800;color:var(--gold);line-height:1.35}
.eqmain .lab span{display:block;letter-spacing:.02em;text-transform:none;font-weight:500;color:#b9c7ec;font-size:7.4pt;margin-top:2px}
.eqmain .katex-display{margin:0}
.erow{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-top:8px}
.erow .card{padding:6px 8px 7px;text-align:center;font-family:var(--sans);font-size:7.1pt;color:var(--ink-2);line-height:1.3}
.erow .card .katex{font-size:1.12em;color:var(--navy-900)}
.erow .card b{display:block;font-size:7.2pt;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-2);margin-bottom:3px}
.ptab td,.ptab th{text-align:left;padding:2.1px 7px}
.ptab td.v,.ptab th.v{text-align:right;white-space:nowrap}
.ptab td.s{text-align:center;white-space:nowrap}
.ptab td.o{font-size:7.2pt;color:var(--ink-2)}
#tab1 td:not(.o),#tab1 th{white-space:nowrap}
#tab1 td.o{line-height:1.25}
.fig1 svg{width:100%;height:auto}
.esc td,.esc th{padding:2.2px 8px}
.esc td:first-child,.esc th:first-child{text-align:left}
.esc th.ac{background:#a3303f}.esc th.me{background:#155f8a}
.esc td.ac{color:#a3303f;font-weight:700}.esc td.me{color:#155f8a;font-weight:700}
.read3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}
.read3 .card{padding:8px 10px;font-family:var(--sans);font-size:7.5pt;line-height:1.38;color:var(--ink-2)}
.read3 .card b{display:block;font-size:8.4pt;color:var(--navy-900);margin-bottom:2px}
.answer{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 8px}
.answer .card{padding:8px 10px}
.answer .card .lab{font-family:var(--sans);font-size:6.8pt;letter-spacing:.12em;text-transform:uppercase;font-weight:800}
.answer .card .big{font-family:var(--sans);font-size:11.5pt;font-weight:800;color:var(--navy-900);margin:2px 0}
.answer .card .sub{font-family:var(--sans);font-size:7.4pt;color:var(--ink-2);line-height:1.35}
.mejora{display:grid;grid-template-columns:1.25fr 1fr;gap:10px;margin-top:6px}
.mejora .card{padding:9px 12px;font-family:var(--sans);font-size:7.8pt;line-height:1.42;color:var(--ink-2)}
.mejora .card h4{font-family:var(--sans);font-size:9pt;color:var(--navy-900);margin:0 0 3px;display:flex;align-items:center;gap:6px}
.mejora .card h4 i{width:16px;height:16px;color:var(--mejora);display:inline-block}
.mejora ul{margin:3px 0 0;padding-left:15px}
.mejora li{margin:1px 0}
.refs p{font-size:8.3pt;line-height:1.36;margin:0 0 3.5px}
.figs2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.figs2 figure{margin:0}
.step.apilado .row{display:block}
.step.apilado .mathbox{margin-bottom:5px}
.step.apilado .prose p{margin:0}
.fig1 svg{max-height:3.32in}
header.sec.tight{margin-top:12px}
.figs2 svg{width:100%;height:auto}
.dimrow{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:4px}
.dimrow .card{padding:6px 7px;text-align:center;font-family:var(--sans);font-size:7pt;line-height:1.3;color:var(--ink-2)}
.dimrow .card .katex{font-size:1.3em;color:var(--navy-900)}
.dimrow .card b{display:block;color:var(--ok);font-size:7.2pt;margin-top:2px}
figure.figbox svg{display:block}
</style>`;

function estrellas() {
  let s = '<svg class="stars" viewBox="0 0 816 1056" preserveAspectRatio="none">';
  let x = 11;
  for (let i = 0; i < 130; i++) {
    x = (x * 9301 + 49297) % 233280;
    const a = (x / 233280) * 816;
    x = (x * 9301 + 49297) % 233280;
    const b = (x / 233280) * 1056;
    x = (x * 9301 + 49297) % 233280;
    const r = 0.4 + (x / 233280) * 1.3;
    s += `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${(0.12 + (r / 1.7) * 0.45).toFixed(2)}"/>`;
  }
  return s + '</svg>';
}

// ------------------------------------------------------------------ página 1
const ROLES = [
  ['rotor', 'Modelado', 'frontera, diagrama y ecuaciones'],
  ['ecuaciones', 'Cálculos', 'unidades SI y sustitución'],
  ['grafica', 'Gráficas', 'Python + Matplotlib'],
  ['archivo', 'Redacción', 'informe y fuentes APA 7'],
  ['check', 'Revisión', 'dimensional y de coherencia'],
];
const portada = `<section class="page cover" id="b1">${estrellas()}
<div class="cv-top"><span>FÍSICA GENERAL · UNIDAD 3 · MOMENTO 7</span><span class="pill">ACTIVIDAD 11</span></div>
<div class="cv-hero">${heroSVG()}
  <div class="fchip" style="left:-0.95in;top:0.15in"><small>2.ª ley rotacional</small>${m`\textstyle\sum\tau = I\alpha`}</div>
  <div class="fchip" style="left:-1.05in;top:1.25in"><small>torque</small>${m`\tau = rF\sin\phi`}</div>
  <div class="fchip" style="right:-0.95in;top:0.95in"><small>potencia</small>${m`P = \tau\omega`}</div>
  <div class="fchip" style="right:-1.0in;top:2.0in"><small>rendimiento</small>${m`\eta = P_{\text{sal}}/P_{\text{ent}}`}</div>
  <div class="fchip" style="left:-0.9in;bottom:0.2in"><small>energía cinética</small>${m`K = \tfrac12 I\omega^2`}</div>
  <div class="fchip" style="right:-0.55in;bottom:0.05in"><small>trabajo</small>${m`W = \tau\,\Delta\theta`}</div>
</div>
<div class="cv-title">
  <div class="kick">Proyecto integrador de dinámica y energía rotacional</div>
  <h1>Malacate eléctrico de obra: <em>torque, potencia y energía para izar 250&nbsp;kg</em></h1>
  <p class="desc">Se modela la cadena motor → freno → reductor → tambor → cable → polea → carga de un malacate de 2,2&nbsp;kW que sube 12&nbsp;m de material de construcción. Se calculan torques, inercias y aceleraciones angulares, la energía y la potencia de cada izada y el rendimiento de la transmisión, y se propone una mejora justificada con los resultados.</p>
</div>
<div class="cv-meta">
  <div><span>Autor</span><b>${AUTOR}</b></div>
  <div><span>Curso</span><b>${CURSO}</b></div>
  <div><span>Código</span><b>ACT11 · Momento 7</b></div>
  <div><span>Fecha</span><b>${FECHA}</b></div>
</div>
<div class="roles">
  <div class="rt">Roles del proyecto <span>Presentación individual: un mismo autor asume los cinco roles</span></div>
  <div class="rgrid">${ROLES.map(([ic, r, d]) => `<div class="rol"><i>${icon[ic]()}</i><b>${r}</b><span>${d}</span><em>${AUTOR}</em></div>`).join('')}</div>
  <p>La guía plantea el proyecto para equipos; esta entrega se presenta de manera individual, por lo que los cinco roles recaen en ${AUTOR}. La revisión cruzada que haría un compañero se reemplazó por la lista de verificación del documento de la Fase 3.</p>
</div>
<div class="cv-ai">${icon.ia()}<span>Elaborado con asistencia de inteligencia artificial generativa (Claude, de Anthropic) para programación, maquetación y revisión; la IA no figura como integrante. Declaración de uso en la <a href="#ia" style="color:#fff;text-decoration:underline">página 8</a>.</span></div>
</section>`;

// ------------------------------------------------------------------ página 2
const toc = [
  ['b2', '2', 'Caso y pregunta técnica', 'Sistema, criterio y resultados clave', 2],
  ['b3', '3', 'Modelo físico', 'Diagrama, datos, supuestos y ecuaciones', 3],
  ['b4', '4', 'Cálculos y gráficas', 'Seis pasos con sustitución y unidades', 5],
  ['b5', '5', 'Interpretación y mejora', 'Escenarios, pérdidas y propuesta', 7],
  ['b6', '6', 'Cierre y referencias', 'Respuesta, fuentes APA 7 y uso de IA', 8],
];
const b2 = `<section class="page">${tb('b2')}
${seccion('b2', '2', 'Bloque 2 · Caso y pregunta', 'Un malacate que sube material cuatro pisos')}
<div class="prose">
<p>En las obras de vivienda de mediana altura, los bloques, el mortero y el concreto suben a los pisos superiores en un balde colgado de un malacate eléctrico: un motor que, a través de un reductor, hace girar un tambor donde se enrolla un cable de acero que pasa por una polea de reenvío en lo alto de una torre. El caso analizado es un malacate representativo de 2,2&nbsp;kW, con reductor de tornillo sin fin de relación ${m`i = 36`} y tambor de 0,200&nbsp;m de diámetro, que iza un balde de 250&nbsp;kg a 0,500&nbsp;m/s hasta 12,0&nbsp;m (cuatro pisos).</p>
<p>Es un buen caso de dinámica rotacional: el torque del motor se multiplica en el reductor, se convierte en tensión del cable a través del brazo de palanca del tambor y termina como energía potencial de la carga, con pérdidas en cada etapa. Como pide la guía de la actividad <span class="cite">(Escuela Superior de Empresa, Ingeniería y Tecnología, 2026)</span>, se responde una pregunta técnica con un modelo dinámico y uno energético. Los datos son estimados a partir de valores típicos de catálogo y de supuestos declarados (Tabla 1), no mediciones de un equipo particular.</p>
</div>
<div class="callout"><span class="ic">${icon.pregunta()}</span><div class="lab">Pregunta técnica</div><p>¿Trabaja el motor de 2,2&nbsp;kW con margen suficiente de torque al izar 250&nbsp;kg, cuánta energía consume cada izada y qué cambio en la transmisión reduciría su exigencia sin reemplazar el motor?</p></div>
<div class="crit">
  <div class="card" style="border-left:4px solid ${C.omega}"><b>Criterio de desempeño adoptado</b>En régimen, el torque del motor no debe superar el 80&nbsp;% del nominal (margen térmico para ciclos repetidos en clima cálido); en el arranque, no más del 150&nbsp;%.</div>
  <div class="card" style="border-left:4px solid ${C.P}"><b>Indicadores que se calculan</b>Torque en el eje del motor (régimen y arranque), potencia eléctrica, rendimiento global, energía por ciclo y por año, y torque del freno de retención.</div>
</div>
<h3 style="margin:2px 0 6px">Resultados clave</h3>
<div class="kpis">
  <div class="kpi" style="--bar:${C.actual}"><div class="lab">Torque en régimen</div><div class="val">${T.actual_tau_reg} <small>N·m</small></div><div class="sub">${T.actual_tau_reg_pct} % del nominal (${T.tau_nom} N·m): no cumple</div></div>
  <div class="kpi" style="--bar:${C.tau}"><div class="lab">Torque de arranque</div><div class="val">${T.actual_tau_arr} <small>N·m</small></div><div class="sub">${T.actual_tau_arr_pct} % del nominal durante 0,8 s</div></div>
  <div class="kpi" style="--bar:${C.P}"><div class="lab">Rendimiento global</div><div class="val">${T.actual_eta_global} <small>%</small></div><div class="sub">P útil ${T.p_util} W de ${T.actual_p_e_reg} W eléctricos</div></div>
  <div class="kpi" style="--bar:${C.mejora}"><div class="lab">Energía por izada</div><div class="val">${T.actual_E_p_e} <small>kJ</small></div><div class="sub">con la mejora: ${T.mejora_E_p_e} kJ (−${T.ahorro_pct} %)</div></div>
</div>
<h3 style="margin:12px 0 0">Ruta del informe</h3>
<nav class="toc">
${toc.map(([id, n, t, d, p]) => `<a href="#${id}"><span class="n">${n}</span><span><div class="t">${t}</div><div class="d">${d}</div></span><span class="p">pág. ${p} ${icon.flecha()}</span></a>`).join('\n')}
<a href="#refs"><span class="n" style="background:var(--tint-2);color:var(--navy-900);font-family:var(--sans);font-size:8pt;font-weight:800">R</span><span><div class="t">Referencias y uso de IA</div><div class="d">APA 7 · declaración de uso</div></span><span class="p">pág. 8 ${icon.flecha()}</span></a>
</nav>
${ft(2)}</section>`;

// ------------------------------------------------------------------ página 3
const DATOS = [
  ['Masa de la carga', 'm', '250', 'kg', 'Supuesto: capacidad nominal del balde lleno'],
  ['Altura de izado', 'h', '12,0', 'm', '4 pisos × 3,0 m'],
  ['Radio efectivo del tambor', 'r', '0,100', 'm', 'Ø 200 mm → 0,200 m / 2; una capa de cable'],
  ['Potencia nominal', 'P_{\\text{nom}}', '2200', 'W', 'Placa: 2,2 kW × 1000 W/kW'],
  ['Velocidad del motor', 'n_m \\to \\omega_m', `1720 rpm → ${T.w_m}`, 'rad/s', 'Placa (4 polos, 60 Hz); × 2π/60'],
  ['Inercia de rotor + freno', 'J_m', '0,0080', 'kg·m²', 'Catálogo típico: 0,0060 + 0,0020 (estimado)'],
  ['Relación del reductor', 'i', '36', '—', 'Placa del reductor: ω entrada / ω salida'],
  ['Inercia del tambor', 'I_t', T.i_t, 'kg·m²', 'Calculada por composición (paso 2)'],
  ['Rendimiento del motor', '\\eta_m', '0,82', '—', 'Supuesto: clase IE1 <span class="cite">(International Electrotechnical Commission [IEC], 2014)</span>'],
  ['Rendimiento del reductor', '\\eta_r', '0,62 | 0,95', '—', 'Sin fin | helicoidal (Budynas y Nisbett, 2020)'],
  ['Rend. tambor · polea', '\\eta_t\\cdot\\eta_p', '0,98 · 0,96', '—', `Rodamientos (estimado); ${m`\eta_c = ${T.eta_c_tex}`}`],
  ['Rampa del variador', 't_r', '0,8', 's', 'Supuesto; uso: 60 ciclos/día, 264 días/año, 900 COP/kWh'],
];
const b3a = `<section class="page">${tb('b3')}
${seccion('b3', '3', 'Bloque 3 · Modelo físico', 'Frontera, eje y fuerzas del malacate')}
<div class="prose">
<p>La frontera encierra motor, freno, reductor, tambor, cable, polea y carga (Figura 1): entra la potencia eléctrica ${m`P_e`} y sale calor; la gravedad y la torre son externas, y la torre no hace trabajo porque su apoyo no se mueve. Se analiza el eje z del tambor, que sale de la hoja; el sentido positivo de θ, ω, α y τ es antihorario: enrolla el cable y sube la carga (+y). El cable sale tangente al tambor, de modo que el brazo de palanca de la tensión T es el radio r y ${m`\tau = rT\sin 90^\circ = rT`} <span class="cite">(Velásquez, 2026)</span>.</p>
</div>
<figure class="figbox fig1" id="fig1" style="margin:6px 0 8px">${diagramaSVG(T)}
<figcaption><span class="ft">FIGURA 1</span><b>Diagrama físico del malacate.</b> Tambor en vista frontal (eje z), radio r como brazo de palanca perpendicular al cable, tensión T, peso mg y sentido positivo; ${m`\tau_{\text{red}}`} (+) se opone a ${m`-Tr`}. Esquema sin escala, elaboración propia.</figcaption></figure>
<div class="tw" id="tab1"><table class="ptab">
<thead><tr><th>Magnitud</th><th style="text-align:center">Símbolo</th><th class="v">Valor</th><th>Unidad SI</th><th>Origen y conversión</th></tr></thead>
<tbody>${DATOS.map(([a, s, v, u, o]) => `<tr><td>${a}</td><td class="s">${s === '—' ? '—' : m({ raw: [s] })}</td><td class="v"><b>${v}</b></td><td>${u}</td><td class="o">${o}</td></tr>`).join('')}</tbody></table></div>
<p class="sans small muted" style="margin:4px 0 0;text-align:left"><b style="color:var(--navy-900)">Tabla 1.</b> Datos de entrada en unidades SI con su origen: estimados o supuestos declarados, no mediciones.</p>
${ft(3)}</section>`;

// ------------------------------------------------------------------ página 4
const b3b = `<section class="page">${tb('b3')}
<div class="sec-kicker">Bloque 3 · Modelo físico (continuación)</div>
<h2 style="margin-bottom:4px">Supuestos y ecuaciones del modelo</h2>
<div class="assume">
  <div class="card"><b><i>${icon.rotor()}</i>Cuerpos rígidos</b>Ejes fijos; rotor, tambor y polea indeformables.</div>
  <div class="card"><b><i>${icon.supuestos()}</i>Cable ideal</b>Inextensible y de masa despreciable; una capa, r constante.</div>
  <div class="card"><b><i>${icon.ecuaciones()}</i>Pérdidas como η</b>Rendimientos constantes por etapa; sin arrastre del aire.</div>
  <div class="card"><b><i>${icon.reloj()}</i>Perfil trapezoidal</b>Rampas de 0,8 s y crucero a v constante.</div>
  <div class="card"><b><i>${icon.datos()}</i>Freno liberado</b>Durante el izado no aporta torque resistente.</div>
  <div class="card"><b><i>${icon.criterio()}</i>Polea de reenvío</b>Su inercia (≈ 0,01 kg·m²) se desprecia; su fricción entra en η<sub>p</sub>.</div>
</div>
<div class="prose" style="margin-top:8px"><p>El modelo dinámico aplica la segunda ley a cada cuerpo con su propio eje y lo enlaza con la cinemática de la cadena <span class="cite">(Ling et al., 2021; Velásquez, 2026)</span>. La fricción del tambor y de la polea se modela como un torque ${m`\tau_f = Tr\,(1/\eta_c - 1)`}, y la del reductor dividiendo el torque transmitido por ${m`\eta_r`}:</p></div>
<div class="eqgrid e4">
  <div class="eq" style="--bar:${C.v}"><div class="tag">Carga (traslación, +y hacia arriba)</div>${M`\textstyle\sum F_y = T - mg = ma \;\Rightarrow\; T = m(g+a)`}<div class="note">T: tensión del cable sobre la carga.</div></div>
  <div class="eq" style="--bar:${C.tau}"><div class="tag">Tambor (rotación, +θ antihorario)</div>${M`\textstyle\sum\tau = \tau_{\text{red}} - Tr - \tau_f = I_t\,\alpha_t`}<div class="note">Brazo de palanca r ⟂ T; ${m`\tau_{\text{red}} = I_t\alpha_t + Tr/\eta_c`}.</div></div>
  <div class="eq" style="--bar:${C.motor}"><div class="tag">Eje del motor (tras el reductor)</div>${M`\textstyle\sum\tau = \tau_m - \dfrac{\tau_{\text{red}}}{i\,\eta_r} = J_m\,\alpha_m`}<div class="note">El reductor multiplica el torque por ${m`i\eta_r`}.</div></div>
  <div class="eq" style="--bar:${C.omega}"><div class="tag">Acople cinemático</div>${M`v = \omega_t r,\quad a = \alpha_t r,\quad \omega_m = i\,\omega_t,\quad \alpha_m = i\,\alpha_t`}<div class="note">Cable sin deslizar; ángulos en radianes.</div></div>
</div>
<div class="eqmain"><div class="lab">Ecuación de trabajo<span>torque que debe dar el motor</span></div>${M`\tau_m = J_m\,\alpha_m + \frac{I_t\,\alpha_t + m\,(g+a)\,r/\eta_c}{i\,\eta_r}`}</div>
<div class="erow">
  <div class="card"><b>Energía cinética</b>${m`K = \tfrac12 I\omega^2`}<br>J = kg·m²·(rad/s)²</div>
  <div class="card"><b>Trabajo de un torque</b>${m`W = \tau\,\Delta\theta`}<br>J = N·m·rad</div>
  <div class="card"><b>Potencia</b>${m`P = \tau\,\omega`}<br>W = N·m·rad/s</div>
  <div class="card"><b>Rendimiento</b>${m`\eta = P_{\text{útil}}/P_e`}<br>${m`P_e = \tau_m\omega_m/\eta_m`}</div>
</div>
<figure class="figbox" id="fig2" style="margin:9px 0 0">${flujoSVG(N)}
<figcaption><span class="ft">FIGURA 2</span><b>Modelo energético: flujo de potencia en régimen.</b> Cada etapa entrega a la siguiente su potencia de entrada multiplicada por su rendimiento; el resto se disipa como calor. Las cifras se calculan en el paso 5. Ancho de banda proporcional a la potencia; elaboración propia.</figcaption></figure>
<p class="sans small muted" style="margin:5px 0 0;text-align:left"><b style="color:var(--navy-900)">Conversiones.</b> rpm → rad/s: × 2π/60; kW → W: × 1000; mm → m: ÷ 1000; kWh → J: × 3,6 × 10⁶. El radián es adimensional, por eso N·m·rad = J y N·m·rad/s = W.</p>
${ft(4)}</section>`;

// ------------------------------------------------------------------ página 5
const step = (n, color, titulo, res, math, texto, apilado = false) => `<div class="step${apilado ? ' apilado' : ''}" style="--bar:${color}"><span class="n">${n}</span>
<div class="h4row"><h4>${titulo}</h4><span class="res">${res}</span></div>
<div class="row"><div class="mathbox">${math}</div><div class="prose"><p>${texto}</p></div></div></div>`;

const b4a = `<section class="page">${tb('b4')}
${seccion('b4', '4', 'Bloque 4 · Cálculos y gráficas', 'Del dato de placa al torque del motor')}
<div class="prose"><p>Cada paso muestra la ecuación, la sustitución con unidades SI y el resultado con tres cifras significativas. Los cálculos se reproducen con <code>src/modelo_malacate.py</code>.</p></div>
<div class="steps">
${step(1, C.omega, 'Conversión de rpm y cinemática de la cadena', `${q(T.w_m, 'rad/s')} · ${q(T.v, 'm/s')}`, M`\begin{aligned}\omega_m&=\frac{2\pi n_m}{60}=\frac{2\pi(1720)}{60}=${T.w_m_tex}\u{rad/s}\\ \omega_t&=\frac{\omega_m}{i}=\frac{${T.w_m_tex}}{36}=${T.w_t_tex}\u{rad/s}\\ v&=\omega_t r=(${T.w_t_tex})(0{,}100)=${T.v_tex}\u{m/s}\\ \alpha_t&=\frac{a}{r}=\frac{v/t_r}{r}=\frac{${T.acel_tex}}{0{,}100}=${T.alfa_t_tex}\u{rad/s^2}\end{aligned}`, `Las rpm de placa se pasan a rad/s porque ${m`P = \tau\omega`} solo da vatios con ω en rad/s. El tambor gira a ${T.n_t} rpm y la izada dura ${q(T.t_total, 's')} (${T.t_crucero} s de crucero). En la rampa, la carga acelera a ${q(T.acel, 'm/s²')} y el rotor del motor a ${m`\alpha_m = i\alpha_t = ${T.alfa_m_tex}\u{rad/s^2}`}.`)}
${step(2, C.theta, 'Momento de inercia del tambor por composición', q(T.i_t, 'kg·m²'), M`\begin{aligned}I_t&=\underbrace{\tfrac12 m_c(R^2+R_i^2)}_{\text{cilindro hueco}}+2\,\underbrace{\tfrac12 m_b(R_b^2+r_e^2)}_{\text{bridas}}+\underbrace{\tfrac12 m_e r_e^2}_{\text{eje}}\\ &=${T.i_cil_tex}+2(${T.i_brida_tex})+${T.i_eje_tex}=${T.i_t_tex}\u{kg{\cdot}m^2}\\ J_m i^2&=(0{,}0080\u{kg{\cdot}m^2})(36)^2=${T.j_ref_motor_tex}\u{kg{\cdot}m^2}\quad\text{(inercia del rotor vista desde el tambor)}\end{aligned}`, `Con acero (7850 kg/m³), el cilindro hueco pesa ${T.m_cil} kg, cada brida ${T.m_brida} kg y el eje ${T.m_eje} kg (${T.m_tambor} kg en total). Aun así, el tambor aporta poca inercia: visto desde su eje, el rotor del motor equivale a ${q(T.j_ref_motor, 'kg·m²')} porque la inercia se refleja con ${m`i^2`}; supera a la carga (${m`mr^2 = ${T.j_ref_carga_tex}`}) y es el ${T.pct_j_motor} % del total.`, true)}
${step(3, C.actual, 'Torque en régimen (a = 0)', `${q(T.actual_tau_reg, 'N·m')} = ${T.actual_tau_reg_pct} %`, M`\begin{aligned}\tau_m&=\frac{mgr}{\eta_c\,i\,\eta_r}=\frac{(250)(9{,}81)(0{,}100)}{(${T.eta_c_tex})(36)(0{,}62)}=${T.actual_tau_reg_tex}\u{N{\cdot}m}\\ \tau_{\text{nom}}&=\frac{P_{\text{nom}}}{\omega_m}=\frac{2200\u{W}}{${T.w_m_tex}\u{rad/s}}=${T.tau_nom_tex}\u{N{\cdot}m}\end{aligned}`, `El peso crea en el tambor un torque de ${q(T.tau_carga_tambor, 'N·m')} con brazo r. El reductor lo divide por 36, pero el sin fin pierde el 38 % de la potencia, y el motor termina al ${T.actual_tau_reg_pct} % de su torque nominal: <b>no cumple el criterio del 80 %</b>. La carga máxima que admite a torque nominal es ${q(T.actual_m_max, 'kg')}.`, true)}
${step(4, C.tau, 'Torque de arranque (rampa de 0,8 s)', `${q(T.actual_tau_arr, 'N·m')} = ${T.actual_tau_arr_pct} %`, M`\begin{aligned}\tau_m&=J_m\alpha_m+\frac{I_t\alpha_t+m(g+a)\,r/\eta_c}{i\,\eta_r}\\ &=(0{,}0080)(${T.alfa_m_tex})+\frac{(${T.i_t_tex})(${T.alfa_t_tex})+(250)(9{,}81+${T.acel_tex})(0{,}100)/${T.eta_c_tex}}{(36)(0{,}62)}\\ &=${T.tau_in_rotor_tex}+${(N.esc.actual.tau_arr - N.tau_in_rotor).toFixed(2).replace('.', '{,}')}=${T.actual_tau_arr_tex}\u{N{\cdot}m}\end{aligned}`, `El arranque suma ${q((extraArr).toFixed(2).replace('.', ','), 'N·m')} al torque de régimen, y el ${pctRotorExtra} % de ese extra se gasta en acelerar el propio rotor del motor (${m`J_m\alpha_m`}), no la carga. El ${T.actual_tau_arr_pct} % del nominal durante 0,8 s está dentro del criterio (≤ 150 %).`, true)}
</div>
${ft(5)}</section>`;

// ------------------------------------------------------------------ página 6
const b4b = `<section class="page">${tb('b4')}
<div class="sec-kicker">Bloque 4 · Cálculos y gráficas (continuación)</div>
<h2 style="margin-bottom:6px">Velocidad, torque, potencia y energía del ciclo</h2>
<div class="figs2">
<figure class="figbox" id="fig3">${svgFig('fig_omega_t.svg')}
<figcaption><span class="ft">FIGURA 3</span><b>ω del motor en una izada.</b> Trapecio de 24,8 s; el área bajo la curva es el ángulo girado por el rotor, θ<sub>m</sub> ≈ 4320 rad = i·h/r.</figcaption></figure>
<figure class="figbox" id="fig4">${svgFig('fig_torque_t.svg')}
<figcaption><span class="ft">FIGURA 4</span><b>Torque en el eje del motor (0–3 s).</b> Pico de arranque y régimen frente al nominal (${T.tau_nom} N·m, línea discontinua): actual frente a mejora.</figcaption></figure>
</div>
<div class="steps" style="margin-top:8px">
${step(5, C.P, 'Potencia y rendimiento en régimen', `η = ${T.actual_eta_global} %`, M`\begin{aligned}P_{\text{útil}}&=mgv=(250)(9{,}81)(${T.v_tex})=${T.p_util_tex}\u{W}\\ P_m&=\tau_m\omega_m=(${T.actual_tau_reg_tex})(${T.w_m_tex})=${T.actual_p_m_reg_tex}\u{W}\\ P_e&=\frac{P_m}{\eta_m}=\frac{${T.actual_p_m_reg_tex}}{0{,}82}=${T.actual_p_e_reg_tex}\u{W}\\ \eta&=\frac{P_{\text{útil}}}{P_e}=\frac{${T.p_util_tex}}{${T.actual_p_e_reg_tex}}=${T.actual_eta_global_tex}\,\%\end{aligned}`, `El resultado coincide con el producto de rendimientos ${m`\eta_m\eta_r\eta_c = (0{,}82)(0{,}62)(${T.eta_c_tex})`}. Más de la mitad de la potencia eléctrica se vuelve calor: ${T.actual_Preg_reductor} W en el sin fin, ${T.actual_Preg_motor} W en el motor y ${T.actual_Preg_tambor} W en tambor y polea (Figura 2). En el pico de arranque, ${m`P_e`} llega a ${q((A.p_e_pico / 1000).toFixed(2).replace('.', ','), 'kW')}.`)}
${step(6, C.E, 'Trabajo, energía cinética y energía por ciclo', q(T.actual_E_p_e, 'kJ'), M`\begin{aligned}W&=\tau_{\text{carga}}\,\Delta\theta_t=(${T.tau_carga_tambor_tex}\u{N{\cdot}m})(120\u{rad})=${T.delta_u_kj_tex}\u{kJ}=mgh\\ K_m&=\tfrac12 J_m\omega_m^2=\tfrac12(0{,}0080)(${T.w_m_tex})^2=${T.k_motor_tex}\u{J}\\ E_e&=\int P_e\,\dd t\approx\textstyle\sum P_e\,\Delta t=${T.actual_E_p_e_tex}\u{kJ}\end{aligned}`, `El tambor gira ${m`\Delta\theta_t = h/r = 120\u{rad}`} (${vueltasT} vueltas), y el trabajo del torque de la carga iguala la ganancia de energía potencial: el modelo cierra su balance. La energía cinética en crucero es solo ${q(T.k_total, 'J')} (${T.pct_k_u} % de ΔU), así que la rampa casi no cambia la energía del ciclo, aunque domina el pico de torque. ${m`E_e`} se integra por trapecios con Δt = 5 ms.`, true)}
</div>
<h3 style="margin:10px 0 2px">Comprobación dimensional de los términos</h3>
<div class="dimrow">
  <div class="card">${m`J_m\alpha_m`}<br>kg·m² · rad/s²<b>= N·m ✓</b></div>
  <div class="card">${m`mgr`}<br>kg · m/s² · m<b>= N·m ✓</b></div>
  <div class="card">${m`\tau\omega`}<br>N·m · rad/s<b>= W ✓</b></div>
  <div class="card">${m`\tfrac12 J\omega^2`}<br>kg·m² · (rad/s)²<b>= J ✓</b></div>
  <div class="card">${m`\tau\,\Delta\theta`}<br>N·m · rad<b>= J ✓</b></div>
</div>
${ft(6)}</section>`;

// ------------------------------------------------------------------ página 7
const fila = (lab, k, u, fmt = (x) => x) => `<tr><td>${lab}</td><td>${fmt(T['ideal_' + k])}</td><td class="ac">${fmt(T['actual_' + k])}</td><td class="me">${fmt(T['mejora_' + k])}</td><td>${u}</td></tr>`;
const b5 = `<section class="page">${tb('b5')}
${seccion('b5', '5', 'Bloque 5 · Interpretación y mejora', 'Dónde se va la energía y cómo recuperarla')}
<figure class="figbox" id="fig5" style="margin:0 0 4px">${svgFig('fig_potencia_t.svg')}
<figcaption><span class="ft">FIGURA 5</span><b>Potencia eléctrica durante una izada.</b> El área bajo cada curva es la energía del ciclo (${T.actual_E_p_e} kJ actual; ${T.mejora_E_p_e} kJ con la mejora); la línea discontinua es la potencia útil ${m`mgv`} = ${T.p_util} W. Elaborada con Matplotlib <span class="cite">(Hunter, 2007)</span>.</figcaption></figure>
<figure class="figbox" id="fig6" style="margin:0 0 4px">${svgFig('fig_energia.svg')}
<figcaption><span class="ft">FIGURA 6</span><b>Destino de la energía de cada izada.</b> La energía útil (${T.delta_u_kj} kJ = mgh) es la misma en los tres escenarios; cambia la pérdida del reductor.</figcaption></figure>
<div class="grid2" style="gap:12px;align-items:start;grid-template-columns:1.08fr 1fr">
<div>
<div class="tw" id="tab2"><table class="esc">
<thead><tr><th>Indicador</th><th>Ideal</th><th class="ac">Actual</th><th class="me">Mejora</th><th>Unidad</th></tr></thead>
<tbody>
${fila('τ<sub>m</sub> en régimen', 'tau_reg', 'N·m')}
${fila('τ<sub>m</sub> régimen / nominal', 'tau_reg_pct', '%')}
${fila('τ<sub>m</sub> arranque / nominal', 'tau_arr_pct', '%')}
${fila('Rendimiento global', 'eta_global', '%')}
${fila('Energía por izada', 'E_p_e', 'kJ')}
${fila('Carga máx. a τ<sub>nom</sub>', 'm_max', 'kg')}
<tr><td>Energía por año</td><td>—</td><td class="ac">${T.kwh_act}</td><td class="me">${T.kwh_mej}</td><td>kWh</td></tr>
</tbody></table></div>
</div>
<div class="prose">
<p class="sans small muted" style="margin:0 0 5px;text-align:left"><b style="color:var(--navy-900)">← Tabla 2.</b> Escenarios: ideal (sin pérdidas), actual (sin fin, η<sub>r</sub> = 0,62) y mejora (helicoidal, η<sub>r</sub> = 0,95).</p>
<p><b>Lectura de las gráficas.</b> En la Figura 5, la meseta es el régimen y el pico inicial, el arranque. El área entre las curvas actual y de mejora vale ${q(T.ahorro_ciclo_kj, 'kJ')} por izada, y la Figura 6 muestra que casi toda sale del reductor: el sin fin disipa ${T.actual_E_perd_reductor} kJ por ciclo (${pctReductor} % de la energía eléctrica), más que el motor. El cuello de botella es la transmisión.</p>
</div>
</div>
${ft(7)}</section>`;

// ------------------------------------------------------------------ página 8
const b6 = `<section class="page">${tb('b6')}
<div class="sec-kicker">Bloque 5 · Propuesta de mejora</div>
<h2 style="margin-bottom:4px">Reductor helicoidal y freno de seguridad</h2>
<div class="mejora">
<div class="card" style="border-left:4px solid ${C.mejora}"><h4><i>${icon.rotor()}</i>Qué cambiar y qué se gana</h4>Reemplazar el reductor de sin fin por uno de engranajes helicoidales de la misma relación (i = 36), con ${m`\eta_r \approx 0{,}95`} <span class="cite">(Budynas y Nisbett, 2020)</span>. Con el mismo motor:
<ul><li>Torque en régimen: ${T.actual_tau_reg} → <b>${T.mejora_tau_reg} N·m</b> (${T.mejora_tau_reg_pct} % del nominal): cumple el criterio.</li>
<li>Rendimiento global: ${T.actual_eta_global} → <b>${T.mejora_eta_global} %</b>; energía por izada −${T.ahorro_pct} %.</li>
<li>${T.ahorro_kwh} kWh/año ≈ ${T.ahorro_cop} mil COP: el ahorro en dinero es modesto; el beneficio principal es el margen térmico y la capacidad (${T.actual_m_max} → ${T.mejora_m_max} kg).</li></ul></div>
<div class="card" style="border-left:4px solid ${C.actual}"><h4><i style="color:${C.actual}">${icon.criterio()}</i>Condición de seguridad</h4>El helicoidal es reversible: sin energía, la carga haría girar la transmisión hacia atrás. Se exige un freno por falta de corriente en el eje del motor:
${M`\tau_f \ge FS\,\frac{mgr}{i} = 2\,(${T.tau_ret_tex}) = ${T.tau_freno_min_tex}\u{N{\cdot}m}`}
Se elige 16 N·m. En una parada de emergencia bajando, detiene la carga en ${T.t_freno} s y ${T.d_freno_cm} cm, y disipa ${T.e_freno} J.</div>
</div>
<p class="sans small" style="margin:6px 0 0;text-align:left;color:var(--ink-2)"><b style="color:var(--navy-900)">Límites del modelo.</b> Los rendimientos son constantes, pero el del sin fin varía con la temperatura, la velocidad y la lubricación. Se asume una sola capa de cable; con más capas, r crece y también el torque. Se desprecia la masa del cable (≈ 1 % de m). Validación sugerida: medir la corriente del motor con pinza amperimétrica y la velocidad con un tacómetro.</p>
${seccion('b6', '6', 'Bloque 6 · Cierre', 'Respuesta a la pregunta técnica').replace('class="sec"', 'class="sec tight"')}
<div class="answer">
  <div class="card" style="border-top:4px solid var(--bad)"><div class="lab" style="color:var(--bad)">¿Hay margen de torque?</div><div class="big">No: ${T.actual_tau_reg_pct} % del nominal</div><div class="sub">${T.actual_tau_reg} N·m en régimen y ${T.actual_tau_arr} N·m (${T.actual_tau_arr_pct} %) al arrancar.</div></div>
  <div class="card" style="border-top:4px solid ${C.E}"><div class="lab" style="color:${C.E}">¿Energía por izada?</div><div class="big">${T.actual_E_p_e} kJ</div><div class="sub">Solo ${T.delta_u_kj} kJ suben la carga: η = ${T.actual_eta_global} %.</div></div>
  <div class="card" style="border-top:4px solid ${C.mejora}"><div class="lab" style="color:${C.mejora}">¿Qué cambiar?</div><div class="big">Helicoidal + freno</div><div class="sub">${T.mejora_tau_reg_pct} % del nominal, ${T.mejora_E_p_e} kJ por izada; freno ≥ ${T.tau_freno_min} N·m.</div></div>
</div>
<div class="prose"><p>El motor no está subdimensionado por su potencia, sino por la transmisión que lo acompaña: con el sin fin, la mayor parte de su torque se pierde en fricción. Cambiar el reductor devuelve el margen térmico sin tocar el motor, siempre que se garantice el freno de retención.</p></div>
<div class="sec-kicker" id="refs" style="margin-top:6px">Fuentes · APA 7</div>
<div class="refs">
<p>Anthropic. (2026). <i>Claude</i> [Modelo de lenguaje de gran tamaño]. <a href="https://claude.ai">https://claude.ai</a></p>
<p>Budynas, R. G., &amp; Nisbett, J. K. (2020). <i>Shigley's mechanical engineering design</i> (11th ed.). McGraw-Hill Education.</p>
<p>Escuela Superior de Empresa, Ingeniería y Tecnología. (2026). <i>Guía didáctica de la actividad 11: Proyecto integrador de dinámica y energía rotacional</i> [Guía de curso, Física General]. ESEIT.</p>
<p>Hunter, J. D. (2007). Matplotlib: A 2D graphics environment. <i>Computing in Science &amp; Engineering, 9</i>(3), 90–95. <a href="https://doi.org/10.1109/MCSE.2007.55">https://doi.org/10.1109/MCSE.2007.55</a></p>
<p>International Electrotechnical Commission. (2014). <i>Rotating electrical machines – Part 30-1: Efficiency classes of line operated AC motors (IE code)</i> (IEC 60034-30-1:2014). IEC.</p>
<p>Ling, S. J., Sanny, J., &amp; Moebs, W. (2021). <i>Física universitaria volumen 1</i> (cap. 10, Rotación de eje fijo). OpenStax. <a href="https://openstax.org/details/books/f%C3%ADsica-universitaria-volumen-1">https://openstax.org/details/books/física-universitaria-volumen-1</a></p>
<p>Velásquez, G. (2026). <i>Torque, inercia y energía en sistemas rotacionales</i> (Texto guía 7, Física General). Escuela Superior de Empresa, Ingeniería y Tecnología.</p>
</div>
<div class="callout light" id="ia" style="margin-top:6px"><span class="ic">${icon.ia()}</span><div class="lab">Declaración de uso de IA generativa</div>
<p style="font-size:8.6pt;line-height:1.42">Informe elaborado por ${AUTOR} con asistencia de Claude <span class="cite" style="color:inherit">(Anthropic, 2026)</span>, usado para estructurar el documento según la guía, programar el modelo en Python, generar gráficas e ilustraciones, maquetar el PDF y revisar cálculos, unidades y redacción. El autor revisó los supuestos, los cálculos y las conclusiones, y asume la responsabilidad del contenido. Material complementario: <code>ACT11_SimuladorInteractivo_AlexGomez.html</code>.</p></div>
${ft(8)}</section>`;

export function informeHTML() {
  return fixGreek(
    cabeza('ACT11 · Proyecto integrador de dinámica y energía rotacional · Alex Gómez') + ESTILO + portada + b2 + b3a + b3b + b4a + b4b + b5 + b6 + pie()
  );
}
