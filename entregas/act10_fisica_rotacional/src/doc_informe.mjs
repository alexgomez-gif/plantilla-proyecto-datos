// Plantilla del informe técnico (Fase 2): ACT10_InformeRotacional_AlexGomez.pdf
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
import fs from 'fs';
import path from 'path';
import { AUTOR, CURSO, FECHA, M, N, RAIZ, T, cabeza, con, fixGreek, footer, m, pie, q, seccion, topbar } from './comun.mjs';
import { C, estroboSVG, fotogramaSVG, heroSVG, icon, sistemaSVG, vectoresSVG } from './ilustraciones.mjs';

const TABS = [
  ['b1', '1', 'Caso'],
  ['b2', '2', 'Datos'],
  ['b3', '3', 'Modelo'],
  ['b4', '4', 'Cálculos'],
  ['b5', '5', 'Gráfica'],
  ['b6', '6', 'Conclusión'],
];
const TOTAL = 11;
const tb = (activa) => topbar('ACT10 · Informe rotacional', '', TABS, activa);
const ft = (n) => footer(`${AUTOR} · ${CURSO} · Actividad 10 · Momento 6`, n, TOTAL);
const svgFig = (nombre) =>
  fs
    .readFileSync(path.join(RAIZ, 'figuras', nombre), 'utf8')
    .replace(/<\?xml[^>]*>/, '')
    .replace(/<!DOCTYPE[^>]*>/, '')
    .replace(/<metadata>[\s\S]*?<\/metadata>/, '');

// θ(t) de la salida continua del simulador (para la estroboscopía)
const curva = fs
  .readFileSync(path.join(RAIZ, 'datos/curva_simulador.csv'), 'utf8')
  .trim()
  .split('\n')
  .slice(1)
  .map((l) => l.split(',').map(Number));
const thetaDe = (t) => curva[Math.round(t / 0.01)][1];

const F = T.filas;
const ESTILO = `<style>
/* ---------- portada ---------- */
.cover{background:radial-gradient(1200px 700px at 70% 22%,#1b3a86 0%,#0f1f45 38%,#0a1530 64%,#050b1a 100%);color:#fff;padding:0.55in 0.7in 0.5in}
.cover .stars{position:absolute;inset:0}
.cv-top{position:relative;display:flex;justify-content:space-between;align-items:center;font-family:var(--sans);font-size:7.8pt;letter-spacing:.16em;font-weight:700;color:#b9c7ec}
.cv-top .pill{border:1px solid rgba(245,184,65,.6);color:var(--gold);padding:5px 12px;border-radius:999px;letter-spacing:.14em}
.cv-hero{position:relative;width:4.85in;height:4.85in;margin:0.08in auto 0}
.cv-hero svg{width:100%;height:100%}
.fchip{position:absolute;font-size:10.5pt;padding:5px 11px;border-radius:12px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.22);color:#fff;backdrop-filter:blur(4px);white-space:nowrap;box-shadow:0 8px 20px rgba(0,0,0,.25)}
.fchip small{display:block;font-family:var(--sans);font-size:6.4pt;letter-spacing:.12em;text-transform:uppercase;color:#9fb3e6;margin-bottom:1px}
.cv-title{position:relative;margin-top:0.02in}
.cv-title .kick{font-family:var(--sans);font-size:8.4pt;letter-spacing:.2em;text-transform:uppercase;font-weight:700;color:var(--gold)}
.cv-title h1{font-family:var(--display);font-weight:600;font-size:31pt;line-height:1.04;letter-spacing:-.015em;margin:6px 0 10px}
.cv-title h1 em{font-style:italic;font-weight:500;color:#cfe0ff}
.cv-title .desc{font-size:10.6pt;line-height:1.5;color:#d6e0f7;max-width:6.6in;text-align:left;margin:0}
.cv-meta{position:relative;display:grid;grid-template-columns:1.05fr 1fr 1fr;gap:10px 18px;margin-top:16px;padding-top:14px;border-top:1px solid rgba(255,255,255,.16);font-family:var(--sans)}
.cv-meta div span{display:block;font-size:6.8pt;letter-spacing:.14em;text-transform:uppercase;color:#8ea3d6;font-weight:700}
.cv-meta div b{font-size:9.6pt;font-weight:600;color:#fff}
.cv-ai{position:absolute;left:.7in;right:.7in;bottom:.42in;display:flex;align-items:center;gap:10px;font-family:var(--sans);font-size:7.6pt;color:#b3c2e6;border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:8px 12px;background:rgba(255,255,255,.04)}
.cv-ai svg{width:18px;height:18px;color:var(--gold);flex:none}
/* ---------- índice ---------- */
.toc-title{font-family:var(--display);font-size:30pt;font-weight:600;color:var(--navy-900);margin:0 0 4px}
.toc{display:grid;gap:6px;margin:14px 0 20px}
.toc a{display:grid;grid-template-columns:34px 1fr auto;align-items:center;gap:12px;padding:8px 12px;border:1px solid var(--line);border-radius:12px;background:#fff}
.toc a .n{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--navy-900);color:var(--gold);font-family:var(--display);font-weight:600;font-size:11pt}
.toc a.anx .n{background:var(--tint-2);color:var(--navy-900);font-family:var(--sans);font-size:9pt;font-weight:800}
.toc a .t{font-family:var(--sans);font-weight:700;font-size:9.6pt;color:var(--navy-900)}
.toc a .d{font-family:var(--sans);font-size:7.8pt;color:var(--ink-2);margin-top:1px}
.toc a .p{font-family:var(--sans);font-weight:700;font-size:8.4pt;color:var(--omega);display:flex;align-items:center;gap:6px}
.toc a .p svg{width:13px;height:13px}
.legend{display:flex;flex-wrap:wrap;gap:6px}
.legend .chip{font-size:7.8pt}
.legend .chip .katex{font-size:1.05em}
/* ---------- fotogramas ---------- */
.film{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.frame{border-radius:14px;overflow:hidden;background:#0a1530;position:relative;box-shadow:0 10px 22px rgba(10,21,48,.22)}
.frame svg{display:block;width:100%;height:auto}
.hud{position:absolute;left:8px;right:8px;top:8px;display:flex;justify-content:space-between;font-family:var(--sans);font-size:7.4pt;font-weight:700;color:#fff}
.hud span{background:rgba(5,11,26,.62);border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:2px 8px}
.hud span.t{background:var(--gold);color:var(--navy-900);border-color:var(--gold)}
.readout{background:#0f1f45;padding:7px 10px 9px;font-family:var(--sans);color:#dbe5ff;font-size:7.4pt}
.readout .bar{height:5px;border-radius:5px;background:rgba(255,255,255,.12);overflow:hidden;margin:4px 0 5px}
.readout .bar i{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,#5aa6ff,var(--omega))}
.readout .row{display:flex;justify-content:space-between}
.readout b{color:#fff}
.scrub{margin-top:14px;border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:var(--tint)}
.scrub .ctrl{display:flex;align-items:center;gap:10px;font-family:var(--sans);font-size:7.8pt;color:var(--ink-2)}
.scrub .play{width:30px;height:30px;border-radius:50%;background:var(--navy-900);display:grid;place-items:center;flex:none}
.scrub .play svg{width:14px;height:14px}
.track{position:relative;height:12px;border-radius:6px;display:flex;overflow:hidden;flex:1}
.track i{display:block;height:100%}
.ticks{position:relative;height:16px;margin-left:40px;font-family:var(--sans);font-size:6.8pt;color:var(--ink-3)}
.ticks span{position:absolute;transform:translateX(-50%);top:2px}
.zones{display:flex;gap:14px;margin:8px 0 0 40px;font-family:var(--sans);font-size:7.4pt;color:var(--ink-2)}
.zones b{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}
/* ---------- datos ---------- */
.assume{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:6px}
.assume .card{padding:9px 11px;font-family:var(--sans);font-size:7.8pt;line-height:1.4;color:var(--ink-2)}
.assume .card b{display:flex;align-items:center;gap:6px;font-size:8.4pt;color:var(--navy-900);margin-bottom:2px}
.assume .card b i{width:16px;height:16px;color:var(--omega);display:inline-block}
.assume .card.test{background:#fff7e6;border-color:#f7deaa}
.assume .card.test b i{color:var(--alpha)}
.conv{display:flex;gap:8px;margin:6px 0 2px;flex-wrap:wrap}
.conv .chip{font-size:8.2pt;padding:4px 10px;background:#fff}
.answer{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}
.answer .card{padding:10px 12px}
.answer .card .lab{font-family:var(--sans);font-size:7pt;letter-spacing:.12em;text-transform:uppercase;font-weight:800}
.answer .card .big{font-family:var(--sans);font-size:13pt;font-weight:800;color:var(--navy-900);margin:2px 0}
.answer .card .sub{font-family:var(--sans);font-size:7.8pt;color:var(--ink-2);line-height:1.4}
.anx h3{margin-top:12px}
.ptab td,.ptab th{text-align:left}
.fig1 svg{height:3.05in}
.fig2 svg{height:2.85in}
.toc{gap:5px;margin:12px 0 16px}.toc a{padding:6px 12px}
table.data th,table.data td{padding:2.5px 8px}
.assume .card{padding:7px 10px;font-size:7.5pt;line-height:1.32}
.ticks span{white-space:nowrap}
.read3{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-top:12px}
.read3 .card{padding:9px 11px;font-family:var(--sans);font-size:7.7pt;line-height:1.4;color:var(--ink-2);position:relative}
.read3 .card b{display:block;font-size:8.6pt;color:var(--navy-900);margin-bottom:2px}
.read3 .card .katex{font-size:1em}
.nomen td,.nomen th{text-align:left;padding:3px 8px;white-space:nowrap}
.nomen td:first-child{width:46px;text-align:center}
.compl{display:grid;grid-template-columns:1.25in 1fr;gap:14px;align-items:center;margin-top:10px;padding:10px 14px}
.compl .thumb{border-radius:12px;overflow:hidden;box-shadow:0 8px 18px rgba(10,21,48,.2)}
.compl .thumb svg{display:block;width:100%;height:auto}
.ptab td:last-child,.ptab th:last-child{text-align:right}
</style>`;

function estrellas() {
  let s = '<svg class="stars" viewBox="0 0 816 1056" preserveAspectRatio="none">';
  let x = 7;
  for (let i = 0; i < 140; i++) {
    x = (x * 9301 + 49297) % 233280;
    const a = (x / 233280) * 816;
    x = (x * 9301 + 49297) % 233280;
    const b = (x / 233280) * 1056;
    x = (x * 9301 + 49297) % 233280;
    const r = 0.4 + (x / 233280) * 1.3;
    s += `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${(0.15 + (r / 1.7) * 0.5).toFixed(2)}"/>`;
  }
  s += `<path d="M-40,880 C200,760 520,980 900,800" fill="none" stroke="${C.gold}" stroke-opacity=".35" stroke-width="1.2"/>`;
  s += `<path d="M-40,905 C240,790 520,1010 900,830" fill="none" stroke="#8fb4ff" stroke-opacity=".18" stroke-width="1"/>`;
  return s + '</svg>';
}

// ------------------------------------------------------------------ página 1
const portada = `<section class="page cover">${estrellas()}
<div class="cv-top"><span>FÍSICA GENERAL · UNIDAD 3 · MOMENTO 6</span><span class="pill">ACTIVIDAD 10</span></div>
<div class="cv-hero">${heroSVG()}
  <div class="fchip" style="left:-0.55in;top:0.35in"><small>arco</small>${m`s = r\theta`}</div>
  <div class="fchip" style="right:-0.6in;top:0.5in"><small>rapidez tangencial</small>${m`v = r\omega`}</div>
  <div class="fchip" style="right:-0.75in;top:2.45in"><small>acel. tangencial</small>${m`a_t = r\alpha`}</div>
  <div class="fchip" style="left:-0.8in;top:2.75in"><small>acel. centrípeta</small>${m`a_c = \omega^2 r`}</div>
  <div class="fchip" style="right:-0.35in;bottom:0.15in"><small>acel. angular constante</small>${m`\theta = \theta_0+\omega_0 t + \tfrac12\alpha t^2`}</div>
</div>
<div class="cv-title">
  <div class="kick">Informe de análisis cinemático rotacional</div>
  <h1>Arranque de un ventilador: <br><em>¿aceleración angular constante?</em></h1>
  <p class="desc"><b>Sistema analizado.</b> Rotor de tres aspas de un ventilador de pedestal de 40&nbsp;cm de diámetro que arranca desde el reposo hasta su velocidad de régimen (≈&nbsp;${T.rpm_reg}&nbsp;rpm). Se calculan θ, ω y α del rotor y la rapidez y las aceleraciones de la punta de las aspas a partir de un registro de simulación.</p>
</div>
<div class="cv-meta">
  <div><span>Estudiante</span><b>${AUTOR}</b></div>
  <div><span>Curso</span><b>${CURSO}</b></div>
  <div><span>Fecha</span><b>${FECHA}</b></div>
  <div><span>Actividad</span><b>10 · Informe técnico individual</b></div>
  <div><span>Unidad</span><b>3 · Movimiento rotacional</b></div>
  <div><span>Institución</span><b>ESEIT</b></div>
</div>
<div class="cv-ai">${icon.ia()}<span>Elaborado con asistencia de inteligencia artificial generativa (Claude, de Anthropic) para programación, maquetación y revisión. Ver la declaración de uso en el <a href="#anexoB" style="color:#fff;text-decoration:underline">Anexo B</a>.</span></div>
</section>`;

// ------------------------------------------------------------------ página 2
const toc = [
  ['b1', '01', 'Presentación del caso', 'Sistema, aplicación y pregunta técnica', 3],
  ['b2', '02', 'Datos y supuestos', 'Origen de los datos, Tabla 1 y conversiones al SI', 4],
  ['b3', '03', 'Modelo físico', 'Eje, sentido, ecuaciones y relaciones lineales-angulares', 5],
  ['b4', '04', 'Cálculos y resultados', 'Seis pasos con unidades y fotogramas del arranque', 6],
  ['b5', '05', 'Gráfica e interpretación', 'Pendiente, área y discrepancia frente al modelo', 8],
  ['b6', '06', 'Conclusión técnica', 'Respuesta a la pregunta, limitaciones y mejoras', 9],
];
const indice = `<section class="page">${tb('')}
<div class="toc-title">Contenido</div>
<p class="lead mb0" style="text-align:left">Este PDF es navegable: el índice, las pestañas superiores y los botones ${'<span class="go" style="font-size:7pt">' + icon.play('#1b5fb0') + 'ir</span>'} son enlaces internos.</p>
<nav class="toc">
${toc.map(([id, n, t, d, p]) => `<a href="#${id}"><span class="n">${n}</span><span><div class="t">${t}</div><div class="d">${d}</div></span><span class="p">pág. ${p} ${icon.flecha()}</span></a>`).join('\n')}
<a class="anx" href="#refs"><span class="n">R</span><span><div class="t">Referencias</div><div class="d">Texto guía, guía de la actividad, textos de física y software</div></span><span class="p">pág. 10 ${icon.flecha()}</span></a>
<a class="anx" href="#anexoA"><span class="n">A</span><span><div class="t">Anexo A · Simulador del arranque</div><div class="d">Modelo, parámetros, verificación y código</div></span><span class="p">pág. 10 ${icon.flecha()}</span></a>
<a class="anx" href="#anexoB"><span class="n">B</span><span><div class="t">Anexo B · Uso de IA, trazabilidad y nomenclatura</div><div class="d">Declaración de uso de IA, archivos del análisis, símbolos y unidades</div></span><span class="p">pág. 11 ${icon.flecha()}</span></a>
</nav>
<h3 style="margin-top:4px">Resultados clave</h3>
<div class="kpis">
  <div class="kpi" style="--bar:${C.alpha}"><div class="lab">Aceleración angular inicial</div><div class="val">${T.alfa1} <small>rad/s²</small></div><div class="sub">pendiente inicial de ω–t</div></div>
  <div class="kpi" style="--bar:${C.theta}"><div class="lab">Validez de α constante</div><div class="val">≤ ${T.t_lim} <small>s</small></div><div class="sub">desvío ≤ 5 % en ω; después α decrece</div></div>
  <div class="kpi" style="--bar:${C.v}"><div class="lab">Rapidez de la punta</div><div class="val">${T.v_reg} <small>m/s</small></div><div class="sub">≈ ${T.v_reg_kmh} km/h en régimen</div></div>
  <div class="kpi" style="--bar:${C.ac}"><div class="lab">Aceleración centrípeta</div><div class="val">${T.ac_reg_k}·10³ <small>m/s²</small></div><div class="sub">≈ ${T.ac_reg_g} g en la punta</div></div>
</div>
<h3>Código de color de las magnitudes</h3>
<div class="legend">
  <span class="chip"><span class="dot" style="background:${C.theta}"></span>${m`\theta`} posición angular · rad</span>
  <span class="chip"><span class="dot" style="background:${C.omega}"></span>${m`\omega`} velocidad angular · rad/s</span>
  <span class="chip"><span class="dot" style="background:${C.alpha}"></span>${m`\alpha`} aceleración angular · rad/s²</span>
  <span class="chip"><span class="dot" style="background:${C.s}"></span>${m`s`} arco recorrido · m</span>
  <span class="chip"><span class="dot" style="background:${C.v}"></span>${m`v`} rapidez tangencial · m/s</span>
  <span class="chip"><span class="dot" style="background:${C.at}"></span>${m`a_t`} acel. tangencial · m/s²</span>
  <span class="chip"><span class="dot" style="background:${C.ac}"></span>${m`a_c`} acel. centrípeta · m/s²</span>
</div>
${ft(2)}</section>`;

// ------------------------------------------------------------------ página 3
const b1 = `<section class="page">${tb('b1')}
${seccion('b1', '01', 'Bloque 1 · Presentación del caso', 'Un rotor que arranca: caso y pregunta técnica')}
<div class="prose" data-block="1">
<p>Los ventiladores de pedestal son una aplicación cotidiana de los motores eléctricos y comparten su física con turbinas, extractores y rotores de drones. Este informe analiza el arranque del rotor de un ventilador de 40&nbsp;cm de diámetro, desde el reposo hasta su velocidad de régimen, para describir sus variables angulares y las magnitudes lineales de la punta de las aspas. ${con('Además')}, el caso tiene interés de ingeniería: la rapidez de la punta condiciona el ruido y el riesgo ante un contacto accidental, y el tiempo de arranque interviene en la selección del motor.</p>
<p>En los ejercicios introductorios, el arranque suele modelarse con aceleración angular constante. Como propone la guía de la actividad <span class="cite">(Escuela Superior de Empresa, Ingeniería y Tecnología, 2026)</span>, ese supuesto se convierte aquí en una pregunta verificable:</p>
<div class="callout"><span class="ic">${icon.pregunta()}</span><div class="lab">Pregunta técnica</div><p>¿Puede describirse todo el arranque con aceleración angular constante, aceptando un desvío máximo de 5&nbsp;% en ω, y qué rapidez tangencial alcanza la punta de las aspas en régimen?</p></div>
</div>
<figure class="figbox fig1" id="fig1">${sistemaSVG()}
<figcaption><span class="ft">FIGURA 1</span><b>Sistema y eje de análisis.</b> Rotor de tres aspas (D = 40,0 cm) con la punta del aspa marcada a r = 0,200 m. El eje z coincide con el eje del motor y sale de la página en la vista frontal; el giro observado es antihorario, por lo que ω apunta en +z. Esquema elaborado por el autor.</figcaption></figure>
<div class="card tint sans small" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:9px 12px">
<b style="color:var(--navy-900);margin-right:4px">Alcance del análisis</b>
<span class="chip">Eje: z, fijo</span><span class="chip">Intervalo: 0 – 6,0 s</span><span class="chip">Punto: punta del aspa, r = 0,200 m</span><span class="chip">Variables: θ, ω, α, s, v, ${m`a_t`}, ${m`a_c`}</span><span class="chip">Criterio: desvío ≤ 5 % en ω</span>
</div>
${ft(3)}</section>`;

// ------------------------------------------------------------------ página 4
const filas = F.map(
  (f, i) =>
    `<tr class="${i === 1 || i === F.length - 1 ? 'hl' : ''}"><td>${f.t}</td><td class="raw">${f.N}</td><td class="raw">${f.rpm}</td><td class="si k-theta">${f.theta}</td><td class="si k-omega">${f.omega}</td><td class="si k-v">${f.v}</td></tr>`
).join('');
const b2 = `<section class="page">${tb('b2')}
${seccion('b2', '02', 'Bloque 2 · Datos y supuestos', 'De dónde salen los datos y qué se idealiza')}
<div class="prose" data-block="2">
<p>Los datos provienen de un simulador propio escrito en Python <a class="go" href="#anexoA">${icon.play('#1b5fb0')}Anexo A</a>. El programa integra la ecuación de movimiento del rotor, con par motor constante y un arrastre aerodinámico proporcional a ${m`\omega^2`}, y exporta cada 0,5&nbsp;s dos lecturas que emulan instrumentos reales: las vueltas acumuladas del aspa marcada, con resolución de 0,01&nbsp;vuelta, y la frecuencia de giro de un tacómetro, con resolución de 1&nbsp;rpm. Los parámetros son valores representativos de un ventilador de 40&nbsp;cm, no mediciones de un equipo particular.</p>
<p>Antes de calcular, todas las lecturas se convierten al SI (Tabla 1). Las cifras se ajustan a la resolución de cada lectura: 1&nbsp;rpm equivale a 0,105&nbsp;rad/s, por lo que ω se informa con un decimal, y r tiene tres cifras significativas.</p>
</div>
<div class="conv">
  <span class="chip">${m`\theta = 2\pi N`} &nbsp;(1 vuelta = 2π rad)</span>
  <span class="chip">${m`\omega = \dfrac{2\pi n}{60} = \dfrac{\pi n}{30}`} &nbsp;(rpm → rad/s)</span>
  <span class="chip">${m`r = \tfrac{D}{2} = \tfrac{40{,}0\u{cm}}{2} = 0{,}200\u{m}`}</span>
</div>
<div class="tw" id="tab1" style="margin-top:8px"><table class="data">
<thead>
<tr class="grp"><th></th><th colspan="2"><span>Registro exportado</span></th><th colspan="3"><span>Conversión al SI</span></th></tr>
<tr><th>Tiempo t</th><th>Vueltas N</th><th>Frecuencia n</th><th>Posición θ = 2πN</th><th>Vel. angular ω = πn/30</th><th>Rapidez punta v = rω</th></tr>
<tr class="units"><th>s</th><th>vueltas (±0,01)</th><th>rpm (±1)</th><th>rad</th><th>rad/s</th><th>m/s</th></tr>
</thead><tbody>${filas}</tbody></table></div>
<p class="sans small muted" style="margin:5px 0 7px;text-align:left"><b style="color:var(--navy-900)">Tabla 1.</b> Registro del arranque (simulación propia, 13 lecturas) y conversión al SI. Resaltadas: primer intervalo (α₁) y régimen.</p>
<div class="prose" data-block="2">
<p>${con('Si se asume')} que el eje del motor permanece fijo (oscilación del cabezal desactivada), que el rotor es un cuerpo rígido y que el radio de la punta es constante, todas las partículas comparten los mismos θ, ω y α. La aceleración angular constante, en cambio, no se asume: es la hipótesis que se pone a prueba.</p>
</div>
<div class="assume">
  <div class="card"><b><i>${icon.supuestos()}</i>Eje fijo</b>Oscilación del cabezal desactivada.</div>
  <div class="card"><b><i>${icon.rotor()}</i>Cuerpo rígido</b>Aspas indeformables: r = 0,200 m.</div>
  <div class="card"><b><i>${icon.datos()}</i>Datos de simulación</b>Sin ruido; resolución 0,01 vuelta y 1 rpm.</div>
  <div class="card"><b><i>${icon.ecuaciones()}</i>Radianes y SI</b>Ecuaciones en rad, rad/s y rad/s².</div>
  <div class="card"><b><i>${icon.reloj()}</i>Condiciones iniciales</b>Reposo: θ₀ = 0 y ω₀ = 0 en t = 0.</div>
  <div class="card test"><b><i>${icon.criterio()}</i>Hipótesis a contrastar</b>α constante solo si el desvío en ω ≤ 5 %.</div>
</div>
${ft(4)}</section>`;

// ------------------------------------------------------------------ página 5
const b3 = `<section class="page">${tb('b3')}
${seccion('b3', '03', 'Bloque 3 · Modelo físico', 'Del ángulo del rotor a la punta del aspa')}
<div class="prose" data-block="3">
<p>El eje z coincide con el eje del motor y su sentido positivo se fija con la regla de la mano derecha según el giro observado; ${con('por tanto')}, θ, ω y α son positivos durante el arranque. La posición angular se mide desde la vertical de referencia hasta el aspa marcada <a class="go" href="#fig1">${icon.play('#1b5fb0')}Figura 1</a>.</p>
<p>El modelo de contraste es el de aceleración angular constante con θ₀ = 0 y ω₀ = 0, análogo rotacional del movimiento rectilíneo uniformemente acelerado <span class="cite">(Ling et al., 2021)</span>. Para la punta, situada a r = 0,200&nbsp;m, se usan las relaciones lineales-angulares de la Figura 2 <span class="cite">(Serway y Jewett, 2019)</span>. Estas igualdades exigen ángulos en radianes, porque el radián se define como el cociente entre arco y radio; con grados o rpm aparecerían factores de conversión ocultos <span class="cite">(Young y Freedman, 2019)</span>. ${con('Desde el modelo')}, si α fuera constante, la gráfica ω–t sería una recta, θ–t una parábola, y los ángulos barridos en intervalos iguales seguirían la secuencia 1&nbsp;:&nbsp;3&nbsp;:&nbsp;5&nbsp;:&nbsp;7.</p>
</div>
<div class="eqgrid">
  <div class="eq" style="--bar:${C.omega}"><div class="tag">Definiciones (valores medios)</div>${M`\bar\omega = \frac{\Delta\theta}{\Delta t}\qquad \bar\alpha = \frac{\Delta\omega}{\Delta t}`}<div class="note">Pendientes de θ–t y de ω–t entre dos lecturas.</div></div>
  <div class="eq" style="--bar:${C.alpha}"><div class="tag">Modelo de α constante</div>${M`\omega = \omega_0 + \alpha t \qquad \theta = \theta_0 + \omega_0 t + \tfrac12 \alpha t^2`}<div class="note">Con θ₀ = ω₀ = 0: ω = αt y θ = ½αt².</div></div>
  <div class="eq" style="--bar:${C.theta}"><div class="tag">Desplazamiento como área</div>${M`\Delta\theta = \int_{t_1}^{t_2}\omega\,\dd t \approx \sum \frac{\omega_i+\omega_{i+1}}{2}\,\Delta t`}<div class="note">Regla del trapecio con Δt = 0,5 s.</div></div>
  <div class="eq" style="--bar:${C.v}"><div class="tag">Relaciones lineales-angulares (punta)</div>${M`s = r\theta \quad v = r\omega \quad a_t = r\alpha \quad a_c = \omega^2 r`}<div class="note">Válidas con θ en rad; r = 0,200 m.</div></div>
</div>
<figure class="figbox fig2" id="fig2" style="margin-top:12px">
<div class="grid2" style="gap:6px;align-items:end">
  <div>${vectoresSVG()}<div class="sans small" style="text-align:center;font-weight:700;color:var(--ink-2)">(a) Variables en la punta P</div></div>
  <div>${estroboSVG(thetaDe)}<div class="sans small" style="text-align:center;font-weight:700;color:var(--ink-2)">(b) Estroboscopía de P en los primeros 0,40 s</div></div>
</div>
<figcaption><span class="ft">FIGURA 2</span><b>Modelo cinemático.</b> (a) Arco s = rθ, velocidad v = rω y aceleraciones ${m`a_t = r\alpha`} (tangente) y ${m`a_c = \omega^2 r`} (hacia el eje) en la punta P. (b) Posiciones de P cada 0,05 s (simulación): los ángulos barridos crecen como 1 : 3 : 5 : 7 : 9, firma de α constante; luego la razón cae bajo los impares (10,9; 12,9; 14,8): α empieza a disminuir. Elaboración propia.</figcaption>
</figure>
${ft(5)}</section>`;

// ------------------------------------------------------------------ página 6
const step = (n, color, titulo, res, math, texto) => `<div class="step" style="--bar:${color}"><span class="n">${n}</span>
<div class="h4row"><h4>${titulo}</h4><span class="res">${res}</span></div>
<div class="row"><div class="mathbox">${math}</div><div class="prose" data-block="4"><p>${texto}</p></div></div></div>`;

const b4 = `<section class="page">${tb('b4')}
${seccion('b4', '04', 'Bloque 4 · Cálculos y resultados', 'Seis pasos, del registro a la punta del aspa')}
<div class="prose" data-block="4"><p>Los cálculos siguen el orden del modelo, usan los valores convertidos de la Tabla 1 y conservan tres cifras significativas, coherentes con la resolución de los datos.</p></div>
<div class="steps">
${step(1, C.alpha, 'Aceleración angular inicial', q(T.alfa1, 'rad/s²'), M`\alpha_1=\frac{\Delta\omega}{\Delta t}=\frac{${T.omega_05_tex}-0}{0{,}5-0}\u{\frac{rad/s}{s}}=${T.alfa1_tex}\u{rad/s^2}`, `La pendiente del primer intervalo de ω–t estima la aceleración angular inicial. Difiere en 2&nbsp;% del parámetro del simulador (62,5&nbsp;rad/s²) porque α ya disminuye dentro del intervalo; aun así, el resultado valida el método de diferencias finitas.`)}
${step(2, C.theta, 'Prueba del modelo de α constante', `desvío ${T.desv_1s} %`, M`\begin{aligned}\omega_{\text{mod}}(1{,}0\u{s}) &= \alpha_1 t = ${T.alfa1_tex}\u{rad/s}\\ \text{desvío}&=\frac{${T.alfa1_tex}-${F[2].omega.replace(',', '{,}')}}{${F[2].omega.replace(',', '{,}')}}=${T.desv_1s_tex}\,\%\end{aligned}`, `A 1,0&nbsp;s el modelo ya supera el criterio de 5&nbsp;%. Interpolando los desvíos, la aproximación solo es válida hasta ${q('t ≈ ' + T.t_lim, 's')}, cuando ${q('ω ≈ ' + T.omega_lim, 'rad/s')}, menos de la mitad del régimen.`)}
${step(3, C.alpha, 'Aceleración media por intervalos', `${T.alfa1} → ${q(T.alfa_final, 'rad/s²')}`, M`\bar\alpha_k=\frac{\omega_{k+1}-\omega_k}{\Delta t}=${T.alfa1_tex};\ ${T.alfa_int_2_tex};\ \dots;\ ${T.alfa_final_tex}\u{rad/s^2}`, `${con('En consecuencia')}, α no es constante: disminuye en cada intervalo hasta ${q(T.alfa_final, 'rad/s²')}, y la aceleración media de todo el registro es solo ${q(T.alfa_media_total, 'rad/s²')}, un tercio del valor inicial.`)}
${step(4, C.omega, 'Tiempo para llegar al régimen', `${q(T.t_mod_reg, 's')} vs ${q(T.t95, 's')}`, M`t_{\text{mod}}=\frac{\omega_{\text{reg}}}{\alpha_1}=\frac{${T.omega_reg_tex}\u{rad/s}}{${T.alfa1_tex}\u{rad/s^2}}=${T.t_mod_reg_tex}\u{s}`, `${con('Sin embargo')}, el registro alcanza el 95&nbsp;% del régimen recién a los ${q(T.t95, 's')}; con α constante se subestimaría el tiempo de arranque en ${T.subestima_t}&nbsp;%, porque el modelo supone que el rotor conserva su aceleración inicial.`)}
${step(5, C.s, 'Desplazamiento angular y arco de la punta', q(T.s_total, 'm'), M`\begin{aligned}\theta&=2\pi N=2\pi(${T.vueltas_total_tex})=${T.theta_total_tex}\u{rad}\\ s&=r\theta=(0{,}200\u{m})(${T.theta_total_tex}\u{rad})=${T.s_total_tex}\u{m}\end{aligned}`, `En 6,0&nbsp;s el rotor gira ${T.vueltas_total} vueltas y la punta recorre ${q(T.s_total, 'm')}, más que el largo de una cancha de fútbol; como el radián es adimensional, m·rad = m.`)}
${step(6, C.v, 'Rapidez y aceleraciones de la punta en régimen', q(T.v_reg, 'm/s'), M`\begin{aligned}v&=r\omega=(0{,}200)(${T.omega_reg_tex})=${T.v_reg_tex}\u{m/s}\\ a_t&=r\alpha_1=(0{,}200)(${T.alfa1_tex})=${T.at0_tex}\u{m/s^2}\\ a_c&=\omega^2 r=(${T.omega_reg_tex})^2(0{,}200)=${T.ac_reg_k_tex}\times10^{3}\u{m/s^2}\end{aligned}`, `En régimen la punta se mueve a ${q(T.v_reg, 'm/s')} (≈&nbsp;${T.v_reg_kmh}&nbsp;km/h). La aceleración centrípeta, cercana a ${T.ac_reg_g}&nbsp;g, supera ampliamente a la tangencial inicial, de modo que la aceleración total de la punta apunta casi hacia el eje.`)}
</div>
${ft(6)}</section>`;

// ------------------------------------------------------------------ página 7
const idxFrames = [0, 1, 2, 4, 6, 12];
const frames = idxFrames
  .map((i) => {
    const th = (N.theta[i] % (2 * Math.PI)) + 0;
    const om = N.omega[i];
    const pct = Math.round((100 * om) / N.omega_reg);
    return `<div class="frame">${fotogramaSVG({ theta: th, omega: om })}
<div class="hud"><span class="t">t = ${F[i].t} s</span><span>N = ${F[i].N}</span></div>
<div class="readout"><div class="row"><span>ω = <b>${F[i].omega} rad/s</b></span><span>${pct} % del régimen</span></div><div class="bar"><i style="width:${Math.max(pct, 1)}%"></i></div><div class="row"><span>v = <b>${F[i].v} m/s</b></span><span>θ = <b>${F[i].theta} rad</b></span></div></div></div>`;
  })
  .join('');
const W0 = (100 * N.t_lim) / 6;
const W1 = (100 * (N.t95 - N.t_lim)) / 6;
const fotos = `<section class="page">${tb('b4')}
<div class="sec-kicker">Bloque 4 · Resultados en movimiento</div>
<h2 style="margin-bottom:6px">Fotogramas del arranque</h2>
<p class="lead" style="text-align:left;margin-bottom:12px">Secuencia reconstruida con la Tabla 1, como si se filmara el ventilador con una exposición de 1/30&nbsp;s: la estela de cada aspa es el ángulo barrido ωΔt durante la exposición.</p>
<figure id="fig3" style="margin:0">
<div class="film">${frames}</div>
<div class="scrub">
  <div class="ctrl"><span class="play">${icon.play('#fff')}</span>
    <div class="track"><i style="width:${W0}%;background:#7dd3a8"></i><i style="width:${W1}%;background:#ffd27a"></i><i style="flex:1;background:#9cc3f5"></i></div>
  </div>
  <div class="ticks">${[0, 1, 2, 3, 4, 5, 6].map((x) => `<span style="left:${(100 * x) / 6}%;${x === 6 ? 'transform:translateX(-100%)' : x === 0 ? 'transform:none' : ''}">${x} s</span>`).join('')}
  ${idxFrames.map((i) => `<span style="left:${(100 * N.t[i]) / 6}%;top:-24px;color:var(--navy-900)">▼</span>`).join('')}</div>
  <div class="zones"><span><b style="background:#7dd3a8"></b>0 – ${T.t_lim} s: α ≈ constante (desvío ≤ 5 %)</span><span><b style="background:#ffd27a"></b>${T.t_lim} – ${T.t95} s: α decreciente</span><span><b style="background:#9cc3f5"></b>&gt; ${T.t95} s: ≈ régimen (ω ≥ 95 %)</span></div>
</div>
<figcaption><span class="ft">FIGURA 3</span><b>Arranque cuadro a cuadro.</b> En cada fotograma el aspa marcada (ámbar) ocupa su posición real θ mod 2π, calculada con θ = 2πN, y la flecha verde representa v = rω con longitud proporcional. La estela pasa de 58° a 0,5 s a cubrir el disco completo en régimen, porque el ángulo barrido en la exposición es proporcional a ω. La barra de tiempo resume el hallazgo central: la zona de α constante ocupa solo el primer ${T.t_lim} s del arranque. Elaboración propia a partir de la Tabla 1.</figcaption>
</figure>
${ft(7)}</section>`;

// ------------------------------------------------------------------ página 8
const b5 = `<section class="page">${tb('b5')}
${seccion('b5', '05', 'Bloque 5 · Gráfica e interpretación', 'La pendiente y el área de ω–t cuentan la historia')}
<figure class="figbox" id="fig4" style="margin-top:0">${svgFig('fig_omega_t.svg')}
<figcaption><span class="ft">FIGURA 4</span><b>Velocidad angular del rotor frente al tiempo.</b> Puntos: registro de la simulación (Tabla 1); curva tenue: salida continua del simulador; línea discontinua: modelo de α constante (α₁ = ${T.alfa1} rad/s²) con su banda de aceptación de ±5&nbsp;%; área violeta: desplazamiento angular Δθ. La pendiente decreciente muestra que α disminuye con el tiempo. Elaborada con Matplotlib <span class="cite">(Hunter, 2007)</span>.</figcaption>
</figure>
<div class="prose" data-block="5">
<p>La Figura 4 es la evidencia central del análisis. Su pendiente representa α y el área bajo la curva representa el desplazamiento angular <span class="cite">(Velásquez, 2026)</span>. Los puntos del registro coinciden con la recta del modelo solo al inicio: la pendiente es máxima en t = 0 y disminuye de forma continua, por lo que la curva se dobla hasta volverse horizontal cerca de ${q(T.omega_reg, 'rad/s')}. La banda de ±5&nbsp;% muestra que los datos la abandonan hacia ${q('t ≈ ' + T.t_lim, 's')}.</p>
<p>${con('Sin embargo')}, la discrepancia no se debe a errores de lectura: es sistemática y crece con ω, tal como se espera del arrastre del aire, que aumenta con ${m`\omega^2`} y reduce el par neto disponible para acelerar. El área bajo ω–t, calculada por trapecios, vale ${q(T.area, 'rad')} frente a ${q(T.theta_total, 'rad')} del contador de vueltas (diferencia de ${T.dif_area.replace('-', '−')}&nbsp;%), lo que confirma la coherencia entre ambas lecturas.</p>
</div>
<div class="read3">
  <div class="card" style="border-top:3px solid ${C.alpha}"><b>Pendiente → α</b>${T.alfa1} rad/s² en el origen; casi nula en régimen. La curva se dobla porque α disminuye.</div>
  <div class="card" style="border-top:3px solid ${C.theta}"><b>Área → Δθ</b>${T.area} rad por trapecios frente a ${T.theta_total} rad del contador: coherencia de ${T.dif_area.replace('-', '−')} %.</div>
  <div class="card" style="border-top:3px solid ${C.ink}"><b>Banda ±5 % → criterio</b>Los datos salen de la banda en t ≈ ${T.t_lim} s: ahí termina la validez de α constante.</div>
</div>
${ft(8)}</section>`;

// ------------------------------------------------------------------ página 9
const b6 = `<section class="page">${tb('b6')}
<div class="grid2" style="gap:12px">
<figure class="figbox" id="fig5" style="margin:0">${svgFig('fig_alfa_t.svg')}
<figcaption><span class="ft">FIGURA 5</span><b>Aceleración angular media por intervalo.</b> ᾱ = Δω/Δt cae de ${T.alfa1} a ${T.alfa_final} rad/s²; la línea discontinua marca el valor que tendría si α fuera constante.</figcaption></figure>
<figure class="figbox" id="fig6" style="margin:0">${svgFig('fig_theta_t.svg')}
<figcaption><span class="ft">FIGURA 6</span><b>Posición angular frente al tiempo.</b> θ = 2πN sigue la parábola ½α₁t² al inicio y luego se vuelve recta (ω casi constante); a 2,0 s el modelo ya sobrestima θ en ${Math.round((100 * (N.theta_mod_2s - N.theta_2s)) / N.theta_2s)} %.</figcaption></figure>
</div>
<div class="prose" data-block="5" style="margin-top:10px">
<p>${con('Además')}, la Figura 5 muestra que ᾱ cae hasta ${q(T.alfa_final, 'rad/s²')} y la Figura 6 que θ–t pasa de una parábola a una recta, propia de la rotación uniforme; ambas gráficas confirman, por dos vías independientes, el comportamiento observado en la Figura 4.</p>
</div>
${seccion('b6', '06', 'Bloque 6 · Conclusión técnica', 'Respuesta a la pregunta')}
<div class="answer">
  <div class="card" style="border-left:4px solid var(--bad)"><div class="lab" style="color:var(--bad)">¿α constante en todo el arranque?</div><div class="big">No: solo hasta ${T.t_lim} s</div><div class="sub">Desvío ≤ 5 % únicamente al inicio; luego α decrece hasta anularse.</div></div>
  <div class="card" style="border-left:4px solid var(--v)"><div class="lab" style="color:#00876b">Rapidez de la punta en régimen</div><div class="big">${T.v_reg} m/s ≈ ${T.v_reg_kmh} km/h</div><div class="sub">v = rω con r = 0,200 m y ω = ${T.omega_reg} rad/s.</div></div>
</div>
<div class="prose" data-block="6">
<p>El arranque del ventilador no puede describirse completo con aceleración angular constante. El modelo cumple el criterio de 5&nbsp;% solo durante los primeros ${q(T.t_lim, 's')}, cuando el rotor aún no alcanza la mitad de su velocidad de régimen; después, α decrece hasta anularse y ω se acerca asintóticamente a ${q(T.omega_reg, 'rad/s')}. ${con('Por tanto')}, usar α constante en todo el arranque subestimaría el tiempo de aceleración en ${T.subestima_t}&nbsp;%. En régimen, la punta de las aspas alcanza ${q(T.v_reg, 'm/s')} (≈&nbsp;${T.v_reg_kmh}&nbsp;km/h) con una aceleración centrípeta cercana a ${T.ac_reg_g}&nbsp;g, valores que justifican la rejilla de protección y el uso de aspas rígidas y balanceadas.</p>
<p>La principal limitación es que los datos provienen de una simulación con parámetros representativos y no de un equipo medido. Como mejora, se propone registrar un ventilador real con video de alta velocidad o con un tacómetro óptico y ajustar el modelo ${m`\omega(t)=\omega_f\tanh(t/\tau)`}, coherente con el arrastre cuadrático.</p>
</div>
${ft(9)}</section>`;

// ------------------------------------------------------------------ página 10
const refs = `<section class="page">${tb('')}
<div class="sec-kicker" id="refs">Fuentes</div><h2 style="margin-bottom:10px">Referencias</h2>
<div class="refs">
<p>Anthropic. (2026). <i>Claude</i> [Modelo de lenguaje de gran tamaño]. <a href="https://claude.ai">https://claude.ai</a></p>
<p>Escuela Superior de Empresa, Ingeniería y Tecnología. (2026). <i>Guía didáctica de la actividad 10: Informe de análisis cinemático rotacional</i> [Guía de curso, Física General]. ESEIT.</p>
<p>Hunter, J. D. (2007). Matplotlib: A 2D graphics environment. <i>Computing in Science &amp; Engineering, 9</i>(3), 90–95. <a href="https://doi.org/10.1109/MCSE.2007.55">https://doi.org/10.1109/MCSE.2007.55</a></p>
<p>Ling, S. J., Sanny, J., &amp; Moebs, W. (2021). <i>Física universitaria volumen 1</i> (cap. 10, Rotación de eje fijo). OpenStax. <a href="https://openstax.org/details/books/f%C3%ADsica-universitaria-volumen-1">https://openstax.org/details/books/física-universitaria-volumen-1</a></p>
<p>Python Software Foundation. (2025). <i>Python</i> (versión 3.13) [Software]. <a href="https://www.python.org">https://www.python.org</a></p>
<p>Serway, R. A., &amp; Jewett, J. W. (2019). <i>Physics for scientists and engineers</i> (10th ed.). Cengage Learning.</p>
<p>Velásquez, G. (2026). <i>Variables angulares y movimiento rotacional aplicado</i> (Texto guía 6, Física General). Escuela Superior de Empresa, Ingeniería y Tecnología.</p>
<p>Young, H. D., &amp; Freedman, R. A. (2019). <i>University physics with modern physics in SI units</i> (15th ed., Vol. 1). Pearson.</p>
</div>
<div class="anx" id="anexoA" style="margin-top:14px">
<div class="sec-kicker">Anexo A</div><h2 style="font-size:16pt;margin-bottom:6px">Simulador del arranque: modelo, parámetros y verificación</h2>
<div class="grid2" style="gap:14px;align-items:start">
<div>
<p class="small sans" style="text-align:left;color:var(--ink-2)">El simulador (Python 3.13, solo biblioteca estándar; <span class="cite">Python Software Foundation, 2025</span>) integra con Runge-Kutta de 4.º orden, paso de 1&nbsp;ms, la ecuación de movimiento del rotor:</p>
${M`I\,\frac{\dd\omega}{\dd t} = \tau_m - k\,\omega^2`}
<div class="tw"><table class="ptab"><thead><tr><th>Parámetro</th><th>Valor</th></tr></thead><tbody>
<tr><td>Momento de inercia, ${m`I`}</td><td>4,00 × 10⁻³ kg·m²</td></tr>
<tr><td>Par motor, ${m`\tau_m`}</td><td>0,250 N·m</td></tr>
<tr><td>Coef. de arrastre, ${m`k`}</td><td>1,60 × 10⁻⁵ N·m·s²</td></tr>
<tr><td>${m`\alpha_0=\tau_m/I`}</td><td>62,5 rad/s²</td></tr>
<tr><td>${m`\omega_f=\sqrt{\tau_m/k}`}</td><td>125 rad/s (1194 rpm)</td></tr>
<tr><td>${m`\tau=I/\sqrt{\tau_m k}`}</td><td>2,00 s</td></tr>
</tbody></table></div>
</div>
<div>
<p class="small sans" style="text-align:left;color:var(--ink-2)"><b>Verificación.</b> La solución analítica de la ecuación es</p>
${M`\omega(t)=\omega_f\tanh\frac{t}{\tau},\qquad \theta(t)=\omega_f\,\tau\,\ln\cosh\frac{t}{\tau}`}
<p class="small sans" style="text-align:left;color:var(--ink-2)">La integración numérica coincide con ella con un error máximo menor que 10⁻⁶ en θ (rad) y ω (rad/s). Cada 0,5&nbsp;s se exportan N (redondeado a 0,01 vuelta) y n (redondeado a 1 rpm) a <code>datos/registro_arranque.csv</code>; el análisis y las gráficas se generan con <code>src/analisis.py</code> y Matplotlib <span class="cite">(Hunter, 2007)</span>.</p>
<p class="small sans" style="text-align:left;color:var(--ink-2)"><b>Nota de trazabilidad.</b> Los datos son simulados; los parámetros son representativos de un ventilador de 40 cm y no provienen de la ficha técnica de un modelo comercial.</p>
</div>
</div>
<pre class="code"><span class="c"># Fragmento de src/simulador_ventilador.py</span>
<span class="k">def</span> <span class="n">aceleracion_angular</span>(omega):
    <span class="k">return</span> (PAR_MOTOR - K_ARRASTRE * omega**2) / INERCIA      <span class="c"># α = (τm − kω²)/I</span>

<span class="k">def</span> <span class="n">paso_rk4</span>(theta, omega, h):
    k1_t, k1_w = omega, aceleracion_angular(omega)
    k2_t, k2_w = omega + <span class="s">0.5</span>*h*k1_w, aceleracion_angular(omega + <span class="s">0.5</span>*h*k1_w)
    k3_t, k3_w = omega + <span class="s">0.5</span>*h*k2_w, aceleracion_angular(omega + <span class="s">0.5</span>*h*k2_w)
    k4_t, k4_w = omega + h*k3_w, aceleracion_angular(omega + h*k3_w)
    theta += h/<span class="s">6</span>*(k1_t + <span class="s">2</span>*k2_t + <span class="s">2</span>*k3_t + k4_t)
    omega += h/<span class="s">6</span>*(k1_w + <span class="s">2</span>*k2_w + <span class="s">2</span>*k3_w + k4_w)
    <span class="k">return</span> theta, omega</pre>
</div>
${ft(10)}</section>`;

// ------------------------------------------------------------------ página 11
const anexoB = `<section class="page">${tb('')}
<div class="anx" id="anexoB">
<div class="sec-kicker">Anexo B</div><h2 style="font-size:16pt;margin-bottom:8px">Uso de IA, trazabilidad y nomenclatura</h2>
<div class="callout light"><span class="ic">${icon.ia()}</span><div class="lab">Declaración de uso de IA generativa</div>
<p style="font-size:10pt">Este informe fue elaborado por ${AUTOR} con asistencia de Claude, un modelo de lenguaje de <span class="cite" style="color:inherit">Anthropic (2026)</span>. La herramienta se usó para estructurar el documento según la guía de la actividad, programar el simulador y el análisis en Python, generar las gráficas e ilustraciones, maquetar el PDF y revisar la coherencia de cálculos, unidades y redacción. El estudiante revisó los supuestos, los cálculos y las conclusiones, y asume la responsabilidad por el contenido entregado.</p></div>
<h3>Trazabilidad de los resultados</h3>
<div class="tw"><table class="ptab"><thead><tr><th>Elemento</th><th>Archivo o procedimiento</th></tr></thead><tbody>
<tr><td>Generación de datos</td><td><code>src/simulador_ventilador.py</code> → <code>datos/registro_arranque.csv</code></td></tr>
<tr><td>Cálculos y gráficas (Figuras 4–6)</td><td><code>src/analisis.py</code> → <code>datos/resultados.json</code>, <code>figuras/*.svg</code></td></tr>
<tr><td>Ilustraciones (Figuras 1–3)</td><td><code>src/ilustraciones.mjs</code>, construidas con los datos de la Tabla 1</td></tr>
<tr><td>Maquetación del PDF</td><td><code>src/build.mjs</code> (HTML + KaTeX → PDF con Chromium)</td></tr>
</tbody></table></div>
<h3>Cómo reproducir el análisis</h3>
<pre class="code">python src/simulador_ventilador.py   <span class="c"># 1. genera el registro (datos/registro_arranque.csv)</span>
python src/analisis.py               <span class="c"># 2. calcula resultados y gráficas</span>
npm install &amp;&amp; npm run build         <span class="c"># 3. maqueta los tres PDF de la entrega</span></pre>
<h3 id="nomen">Nomenclatura: toda variable usada, con su unidad</h3>
<div class="grid2" style="gap:10px">
<div class="tw"><table class="nomen"><thead><tr><th>Símbolo</th><th>Significado</th><th>Unidad SI</th></tr></thead><tbody>
<tr><td>${m`t`}</td><td>Tiempo desde el encendido</td><td>s</td></tr>
<tr><td>${m`N`}</td><td>Vueltas acumuladas</td><td>vuelta</td></tr>
<tr><td>${m`n`}</td><td>Frecuencia (tacómetro)</td><td>rpm</td></tr>
<tr><td>${m`\theta`}</td><td>Posición angular</td><td>rad</td></tr>
<tr><td>${m`\omega`}</td><td>Velocidad angular</td><td>rad/s</td></tr>
<tr><td>${m`\alpha,\ \alpha_1`}</td><td>Acel. angular; inicial</td><td>rad/s²</td></tr>
<tr><td>${m`\bar\omega,\ \bar\alpha`}</td><td>Medias por intervalo</td><td>rad/s · rad/s²</td></tr>
</tbody></table></div>
<div class="tw"><table class="nomen"><thead><tr><th>Símbolo</th><th>Significado</th><th>Unidad SI</th></tr></thead><tbody>
<tr><td>${m`r,\ D`}</td><td>Radio de punta; diámetro</td><td>m</td></tr>
<tr><td>${m`s`}</td><td>Arco de la punta</td><td>m</td></tr>
<tr><td>${m`v`}</td><td>Rapidez tangencial</td><td>m/s</td></tr>
<tr><td>${m`a_t,\ a_c`}</td><td>Acel. tangencial; centrípeta</td><td>m/s²</td></tr>
<tr><td>${m`\omega_{\text{reg}}`}</td><td>Vel. angular de régimen</td><td>rad/s</td></tr>
<tr><td>${m`I,\ \tau_m,\ k`}</td><td>Parámetros del simulador</td><td>ver Anexo A</td></tr>
<tr><td>${m`\omega_f,\ \tau`}</td><td>Vel. final; const. de tiempo</td><td>rad/s · s</td></tr>
</tbody></table></div>
</div>
<div class="compl card tint">
  <div class="thumb">${fotogramaSVG({ theta: 2.2, omega: 70 })}</div>
  <div><div class="sec-kicker" style="margin-bottom:2px">Material complementario</div>
  <div class="sans" style="font-weight:700;font-size:10.5pt;color:var(--navy-900)">Simulador interactivo animado del arranque</div>
  <p class="sans small" style="text-align:left;color:var(--ink-2);margin:3px 0 0">Archivo <code>ACT10_SimuladorInteractivo_AlexGomez.html</code>: anima el rotor con los mismos datos, dibuja ω–t en tiempo real, permite comparar el modelo de α constante con el registro y muestra θ, ω, α, v, a<sub>t</sub> y a<sub>c</sub> instante a instante. Se abre en cualquier navegador, sin conexión.</p></div>
</div>
</div>
${ft(11)}</section>`;

export function informeHTML() {
  return fixGreek(cabeza('ACT10 · Informe de análisis cinemático rotacional · Alex Gómez') + ESTILO + portada + indice + b1 + b2 + b3 + b4 + fotos + b5 + b6 + refs + anexoB + pie());
}
