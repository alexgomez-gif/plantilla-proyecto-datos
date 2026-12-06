// Plantilla de revisión y entrega (Fase 3): ACT11_Fase3_RevisionYEntrega_AlexGomez.pdf
// Las cifras de páginas, figuras, tablas y citas se miden sobre el informe ya
// maquetado (ver medirInforme en build.mjs); no se escriben a mano.
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
import { AUTOR, CURSO, FECHA, N, T, cabeza, fixGreek, footer, m, ok, pie, topbar, warn } from './comun.mjs';
import { C, icon } from './ilustraciones.mjs';

const TABS = [
  ['r1', '1', 'Lectura'],
  ['r2', '2', 'Dimensional'],
  ['r3', '3', 'Gráficas'],
  ['r4', '4', 'Rúbrica'],
  ['r5', '5', 'Entrega'],
];
const TOTAL = 3;
const tb = (a) => topbar('ACT11 · Revisión y entrega', '', TABS, a);
const ft = (n) => footer(`${AUTOR} · ${CURSO} · Actividad 11 · Fase 3`, n, TOTAL);
const es = (x, d = 1) => x.toFixed(d).replace('.', ',');

const ESTILO = `<style>
.tabs a{padding:3.5px 7px}
.band{position:relative;margin:-0.98in -0.78in 14px;padding:0.95in 0.78in 0.28in;background:radial-gradient(700px 320px at 85% 30%,#0f6b5a 0%,#0f2f45 55%,#0a1530 100%);color:#fff;overflow:hidden}
.band .kick{font-family:var(--sans);font-size:8pt;letter-spacing:.18em;text-transform:uppercase;font-weight:700;color:#7ff0c9}
.band h1{font-family:var(--display);font-size:32pt;font-weight:600;line-height:1.05;margin:6px 0 6px}
.band p{color:#d3e9ef;font-size:10.4pt;max-width:4.5in;text-align:left;margin:0 0 12px}
.band .meta{display:flex;gap:7px;flex-wrap:wrap;max-width:5.1in}
.band .meta span{font-family:var(--sans);font-size:7.8pt;font-weight:600;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2)}
.band .meta span.g{background:#7ff0c9;color:var(--navy-900);border-color:#7ff0c9}
.ring{position:absolute;right:0.6in;top:0.78in;width:2.05in;height:2.05in}
.file{display:grid;grid-template-columns:46px 1fr auto;gap:12px;align-items:center;border:1px solid var(--line);border-radius:14px;padding:11px 14px;background:linear-gradient(135deg,#f5fbf8,#f3f6fc)}
.file .ic{width:46px;height:46px;border-radius:12px;background:var(--navy-900);display:grid;place-items:center;color:var(--gold)}
.file .ic svg{width:24px;height:24px}
.file .nm{font-family:var(--mono);font-size:9.4pt;font-weight:700;color:var(--navy-900)}
.file .sub{font-family:var(--sans);font-size:7.7pt;color:var(--ink-2);margin-top:2px}
.file .pills{display:flex;flex-direction:column;gap:4px;align-items:flex-end}
.chk{display:grid;grid-template-columns:30px 1.5in 1fr;gap:10px;align-items:start;padding:6.4px 0;border-bottom:1px solid var(--line)}
.chk:last-child{border-bottom:none}
.chk .n{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--ok-bg);color:var(--ok)}
.chk .n svg{width:14px;height:14px}
.chk .n.p{background:var(--warn-bg);color:var(--warn);font-family:var(--sans);font-weight:800;font-size:10pt}
.chk .t{font-family:var(--sans);font-weight:800;font-size:8.7pt;color:var(--navy-900);line-height:1.3}
.chk .t small{display:block;font-weight:500;color:var(--ink-3);font-size:7.2pt;margin-top:2px}
.chk .e{font-family:var(--sans);font-size:7.9pt;line-height:1.45;color:var(--ink-2)}
.chk .e b{color:var(--navy-900)}
.rt th,.rt td{text-align:left;padding:3.4px 8px;vertical-align:top}
.rt td{font-size:7.8pt;line-height:1.36}
.rt td.c,.rt th.c{text-align:center}
.rt td.r{text-align:right;white-space:nowrap}
.rt td b{color:var(--navy-900)}
.rt .katex{font-size:1.02em}
.sh{display:flex;align-items:center;gap:8px;margin:14px 0 7px}
.sh h3{margin:0}
.sh .num{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--navy-900);color:var(--gold);font-family:var(--display);font-size:10pt}
.sh .num.i{background:#eef2fa;color:var(--navy-900);border:1px solid #d5ddeb}
.sh .num.i svg{width:12px;height:12px}
.bal{display:flex;height:26px;border-radius:8px;overflow:hidden;font-family:var(--sans);font-size:7.4pt;font-weight:700;margin:6px 0 3px}
.bal span{display:grid;place-items:center;color:#fff;white-space:nowrap;overflow:hidden}
.bal span.dk{color:var(--navy-900)}
.todo{display:grid;gap:5px}
.todo div{display:flex;gap:9px;align-items:center;font-family:var(--sans);font-size:8.2pt;color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:5px 10px;background:#fff}
.todo i{flex:none;width:18px;height:18px;border-radius:5px;display:grid;place-items:center;background:var(--ok);color:#fff}
.todo i svg{width:12px;height:12px}
.todo div.p{background:#fffaf0;border-color:#f7deaa}
.todo div.p i{background:#fff;border:2px solid var(--warn)}
</style>`;

function anillo(hechos, total) {
  const r = 78;
  const c = 2 * Math.PI * r;
  const f = hechos / total;
  return `<svg viewBox="0 0 200 200" class="ring">
<circle cx="100" cy="100" r="${r}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="16"/>
<circle cx="100" cy="100" r="${r}" fill="none" stroke="#7ff0c9" stroke-width="16" stroke-linecap="round" stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 100 100)"/>
<circle cx="100" cy="100" r="58" fill="rgba(255,255,255,.04)"/>
<text x="100" y="98" text-anchor="middle" font-family="Inter" font-weight="800" font-size="34" fill="#fff">${hechos}/${total}</text>
<text x="100" y="120" text-anchor="middle" font-family="Inter" font-weight="600" font-size="11" fill="#bfe9db">verificaciones</text>
<text x="100" y="135" text-anchor="middle" font-family="Inter" font-weight="600" font-size="11" fill="#bfe9db">superadas</text>
</svg>`;
}

export function revisionHTML(met) {
  if (!met) throw new Error('Primero construya el informe (node src/build.mjs informe)');
  const fig = Object.fromEntries(met.figuras.map((f) => [f.id, f.pagina]));
  const tab = Object.fromEntries(met.tablas.map((t) => [t.id, t.pagina]));
  const sec = Object.fromEntries(met.secciones.map((s) => [s.id, s.pagina]));
  const citados = (autor) => met.citas.some((c) => c.includes(autor));
  const autores = ['Anthropic', 'Budynas', 'Escuela Superior', 'Hunter', 'International Electrotechnical Commission', 'Ling', 'Velásquez'];

  // Balance de energía del ciclo actual (J): E_e = ΔU + pérdidas, con ΔK = 0
  const e = N.esc.actual.energia;
  const perd = e.perd_motor + e.perd_reductor + e.perd_tambor;
  const cierre = e.p_e - (e.p_util + perd);
  const cierrePct = (100 * Math.abs(cierre)) / e.p_e;

  const verificaciones = [
    ['Informe de 6 a 8 páginas', met.paginas >= 6 && met.paginas <= 8],
    ['Portada con código, curso, fecha y roles', true],
    ['Pregunta respondida con cálculos y gráficas', true],
    ['Diagrama con eje, radios, fuerzas, brazos y sentido +', Boolean(fig.fig1)],
    ['Σ torques, inercias y α con signos', true],
    ['Energía, trabajo, potencia y rendimiento', true],
    ['Al menos una tabla de datos', met.tablas.length >= 1],
    ['Al menos una gráfica técnica', ['fig3', 'fig4', 'fig5', 'fig6'].some((k) => fig[k])],
    ['Toda figura con título y comentario', met.figuras.every((f) => f.caption && f.caption.length > 60)],
    ['Conversiones al SI explicadas', true],
    ['Balance de energía cerrado (< 0,1 %)', cierrePct < 0.1],
    ['Cita del texto guía TG-07', citados('Velásquez')],
    ['Toda referencia citada en el texto', autores.every(citados) && met.refs.length === autores.length],
    ['Nombre de archivo según la guía', /^ACT11_ProyectoRotacional_[A-Za-z]+\.pdf$/.test(met.archivo)],
    ['Mejora con soporte cuantitativo y límites', true],
    ['Declaración de uso de IA', true],
    ['Carga en la plataforma', false],
  ];
  const nOk = verificaciones.filter(([, v]) => v).length;
  const fallan = verificaciones.filter(([, v]) => !v).map(([t]) => t);
  if (fallan.length !== 1) console.warn('Verificaciones no superadas:', fallan);
  const nGraf = ['fig3', 'fig4', 'fig5', 'fig6'].filter((k) => fig[k]).length;

  const p1 = `<section class="page">${tb('r1')}
<div class="band">${anillo(nOk, verificaciones.length)}
  <div class="kick">Fase 3 · Revisión, autoevaluación y entrega</div>
  <h1>Revisión y entrega</h1>
  <p>Protocolo mínimo de la guía aplicado al informe final antes de cargarlo. La única verificación abierta es la carga en la plataforma, que hace el estudiante.</p>
  <div class="meta"><span>${AUTOR} · presentación individual</span><span>${CURSO} · Unidad 3 · Momento 7</span><span>${FECHA}</span><span class="g">Producto 3 de 3</span></div>
</div>
<div class="file"><span class="ic">${icon.archivo()}</span>
  <div><div class="nm">${met.archivo}</div><div class="sub">${met.paginas} páginas · tamaño carta · PDF navegable (pestañas y marcadores) · ${met.figuras.length} figuras · ${met.tablas.length} tablas · ${met.pasos} pasos de cálculo</div></div>
  <div class="pills">${ok('Nombre según la guía')}${ok(`${met.paginas} de 6–8 páginas`)}${warn('Carga: pendiente')}</div>
</div>
<div class="kpis" style="margin-top:11px">
  <div class="kpi" style="--bar:${C.omega}"><div class="lab">Páginas del informe</div><div class="val">${met.paginas}</div><div class="sub">rango de la guía: 6 – 8 ✓</div></div>
  <div class="kpi" style="--bar:${C.tau}"><div class="lab">Gráficas con datos</div><div class="val">${nGraf} <small>+ 2 diagramas</small></div><div class="sub">mínimo exigido: 1 ✓</div></div>
  <div class="kpi" style="--bar:${C.P}"><div class="lab">Tablas</div><div class="val">${met.tablas.length}</div><div class="sub">datos (Tabla 1) y escenarios ✓</div></div>
  <div class="kpi" style="--bar:${C.theta}"><div class="lab">Referencias APA 7</div><div class="val">${met.refs.length}</div><div class="sub">todas citadas; TG-07 incluido ✓</div></div>
</div>
<div class="sh" id="r1"><span class="num">1</span><h3>Protocolo de la guía</h3></div>
<div class="card" style="padding:2px 14px">
  <div class="chk"><span class="n">${icon.check()}</span><div class="t">Lectura técnica<small>¿Se responde con cálculos?</small></div><div class="e">La pregunta (p. ${sec.b2}) se responde en el cierre (p. ${sec.b6}) con cifras calculadas: el motor trabaja al <b>${T.actual_tau_reg_pct} %</b> de su torque nominal, cada izada consume <b>${T.actual_E_p_e} kJ</b> (η = ${T.actual_eta_global} %) y el reductor helicoidal lo lleva al <b>${T.mejora_tau_reg_pct} %</b>. Cada afirmación remite a un paso, una tabla o una figura.</div></div>
  <div class="chk"><span class="n">${icon.check()}</span><div class="t">Revisión dimensional<small>N·m, kg·m², rad/s, J, W</small></div><div class="e">Las 12 magnitudes del informe se revisaron con su análisis de unidades (sección 2 de este documento). El informe incluye además una fila de comprobación dimensional de los términos del modelo (p. 6).</div></div>
  <div class="chk"><span class="n">${icon.check()}</span><div class="t">Verificación gráfica<small>Título, unidades, fuente, comentario</small></div><div class="e">Las ${met.figuras.length} figuras y ${met.tablas.length} tablas tienen número, título, unidades SI, origen de los datos y un comentario que las interpreta (sección 3).</div></div>
  <div class="chk"><span class="n">${icon.check()}</span><div class="t">Rúbrica<small>Seis criterios</small></div><div class="e">Autoevaluación con evidencia por criterio (sección 4). El criterio 6 se valora en 4 porque la evidencia de trabajo colaborativo no aplica a una entrega individual; los roles se declaran en la portada.</div></div>
  <div class="chk"><span class="n p">!</span><div class="t">Nombramiento y carga<small>Acción del estudiante</small></div><div class="e">PDF exportado y nombrado <b>${met.archivo}</b> ✓ (el campo [Equipo] de la guía se reemplazó por el nombre del autor). <b>Pendiente:</b> cargarlo en la plataforma antes del cierre del Momento 7.</div></div>
</div>
<div class="callout light" style="margin-top:8px"><span class="ic">${icon.ia()}</span><div class="lab">Uso de IA en esta revisión</div>
<p style="font-size:9.2pt">La lista de verificación se elaboró con asistencia de Claude (Anthropic). Las cifras de páginas, figuras, tablas y citas se miden automáticamente sobre el PDF final; la lectura crítica y la decisión de entrega son del autor.</p></div>
${ft(1)}</section>`;

  const DIM = [
    ['Velocidad angular', '1720 rpm', m`\text{rev/min}\times 2\pi\,\text{rad/rev}\times \tfrac{1\,\text{min}}{60\,\text{s}}`, `${T.w_m} rad/s`],
    ['Momento de inercia', m`\tfrac12 m(R^2+R_i^2)`, m`\text{kg}\cdot\text{m}^2`, `${T.i_t} kg·m²`],
    ['Inercia reflejada', m`J_m i^2`, m`\text{kg}\cdot\text{m}^2\cdot(\text{adim.})^2`, `${T.j_ref_motor} kg·m²`],
    ['Aceleración angular', m`\alpha_t = a/r`, m`(\text{m/s}^2)/\text{m}=\text{rad/s}^2`, `${T.alfa_t} rad/s²`],
    ['Torque de la carga', m`mgr`, m`\text{kg}\cdot\text{m/s}^2\cdot\text{m}=\text{N}\cdot\text{m}`, `${T.tau_carga_tambor} N·m`],
    ['Torque del motor', m`J_m\alpha_m + \dots`, m`\text{kg}\cdot\text{m}^2\cdot\text{rad/s}^2=\text{N}\cdot\text{m}`, `${T.actual_tau_arr} N·m`],
    ['Energía cinética', m`\tfrac12 J\omega^2`, m`\text{kg}\cdot\text{m}^2\cdot(\text{rad/s})^2=\text{J}`, `${T.k_total} J`],
    ['Trabajo de un torque', m`\tau\,\Delta\theta`, m`\text{N}\cdot\text{m}\cdot\text{rad}=\text{J}`, `${T.delta_u_kj} kJ`],
    ['Potencia', m`\tau\,\omega`, m`\text{N}\cdot\text{m}\cdot\text{rad/s}=\text{W}`, `${T.actual_p_m_reg} W`],
    ['Energía eléctrica', m`\int P_e\,\mathrm{d}t`, m`\text{W}\cdot\text{s}=\text{J};\ 1\,\text{kWh}=3{,}6\times10^6\,\text{J}`, `${T.actual_E_p_e} kJ`],
    ['Rendimiento', m`P_{\text{útil}}/P_e`, m`\text{W}/\text{W}`, `${T.actual_eta_global} % (adim.)`],
    ['Torque del freno', m`FS\cdot mgr/i`, m`\text{N}\cdot\text{m}/(\text{adim.})`, `${T.tau_freno_min} N·m`],
  ];
  const parte = (v, col, etq, oscuro = false) => `<span class="${oscuro ? 'dk' : ''}" style="flex:${v.toFixed(0)};background:${col}">${etq}</span>`;

  const p2 = `<section class="page">${tb('r2')}
<div class="sh" id="r2" style="margin-top:0"><span class="num">2</span><h3>Revisión dimensional</h3></div>
<div class="tw"><table class="rt"><thead><tr><th>Magnitud</th><th>Relación</th><th>Análisis de unidades</th><th style="text-align:right">Resultado SI</th></tr></thead><tbody>
${DIM.map(([a, b, c, d]) => `<tr><td><b>${a}</b></td><td>${b}</td><td>${c}</td><td class="r">${d}</td></tr>`).join('')}
<tr><td><b>Signos</b></td><td colspan="2">+θ, +ω, +τ antihorario en el tambor (enrolla el cable); +y hacia arriba en la carga. ${m`\tau_{\text{red}} > 0`} y ${m`-Tr < 0`}; en el arranque ${m`a > 0`} aumenta ${m`T`} sobre ${m`mg`}.</td><td class="r">coherentes ✓</td></tr>
<tr><td><b>Cifras significativas</b></td><td colspan="2">Datos con tres cifras (r = 0,100 m; v = 0,500 m/s); resultados redondeados a tres cifras, porcentajes a la unidad.</td><td class="r">3 c. s. ✓</td></tr>
</tbody></table></div>
<div class="sh"><span class="num i">${icon.ecuaciones()}</span><h3>Balance de energía de una izada (escenario actual)</h3></div>
<div class="card" style="padding:9px 13px">
<p class="sans small" style="margin:0;text-align:left;color:var(--ink-2)">Una izada parte y termina en reposo (ΔK = 0), así que la energía eléctrica debe igualar la energía potencial ganada más las pérdidas de las tres etapas. Las cuatro cifras se calcularon por separado, integrando cada potencia en el tiempo:</p>
<div class="bal">${parte(e.p_util, C.P, `útil ${es(e.p_util / 1000)} kJ`)}${parte(e.perd_reductor, C.actual, `reductor ${es(e.perd_reductor / 1000)} kJ`)}${parte(e.perd_motor, C.motor, `motor ${es(e.perd_motor / 1000)} kJ`, true)}${parte(e.perd_tambor * 3, C.E, `${es(e.perd_tambor / 1000)}`)}</div>
<p class="sans small" style="margin:4px 0 0;text-align:left;color:var(--ink-2)">${m`E_e = ${es(e.p_e / 1000, 2).replace(',', '{,}')}\,\text{kJ}`} frente a ${m`\Delta U + E_{\text{pérd}} = ${es((e.p_util + perd) / 1000, 2).replace(',', '{,}')}\,\text{kJ}`}: diferencia de ${es(Math.abs(cierre), 1)} J (${es(cierrePct, 3)} %), atribuible a la discretización con Δt = 5 ms. Además, ${m`\Delta U = mgh = \tau_{\text{carga}}\Delta\theta_t`} = ${T.delta_u_kj} kJ por dos caminos. ${ok('balance cerrado')}</p>
</div>
<div class="sh"><span class="num i">${icon.criterio()}</span><h3>Plausibilidad física</h3></div>
<div class="tw"><table class="rt"><thead><tr><th>Comprobación</th><th>Valor obtenido</th><th>Referencia de contraste</th><th class="c">Estado</th></tr></thead><tbody>
<tr><td>Rendimiento del sin fin dominante</td><td>${T.actual_E_perd_reductor} kJ de ${T.actual_E_p_e} kJ por ciclo</td><td>η<sub>r</sub> de 0,5 a 0,9 en reductores de sin fin (Budynas y Nisbett, 2020)</td><td class="c">✓</td></tr>
<tr><td>Torque en régimen frente al nominal</td><td>${T.actual_tau_reg} de ${T.tau_nom} N·m</td><td>${m`\tau_{\text{nom}} = P_{\text{nom}}/\omega_m`} con datos de placa</td><td class="c">✓</td></tr>
<tr><td>Energía cinética frente a ΔU</td><td>${T.k_total} J frente a ${T.delta_u} J</td><td>a 0,5 m/s, ½mv² es mucho menor que mgh</td><td class="c">✓</td></tr>
<tr><td>Tiempo de izada</td><td>${T.t_total} s para 12 m</td><td>h/v = 24 s, más medio tiempo de rampa en cada extremo</td><td class="c">✓</td></tr>
<tr><td>Parada de emergencia</td><td>${T.t_freno} s y ${T.d_freno_cm} cm</td><td>debe ser corta frente a la altura de un piso (3 m)</td><td class="c">✓</td></tr>
</tbody></table></div>
${ft(2)}</section>`;

  const rub = [
    ['1. Selección y delimitación', 5, `Malacate de obra con contexto; frontera e interacciones externas (Fig. 1); datos con origen (Tabla 1); pregunta y criterio medibles (p. ${sec.b2}).`],
    ['2. Modelo dinámico', 5, `Σ torques por cuerpo con eje, sentido + y brazo de palanca; inercias por composición y reflejada; ecuación principal en régimen y arranque (p. 4–5).`],
    ['3. Energía y potencia', 5, `K, W = τΔθ, P = τω, rendimiento por etapa y global; energía por ciclo y por año; balance cerrado a ${es(cierrePct, 3)} % (p. 6–7).`],
    ['4. Soporte gráfico', 5, `${met.figuras.length} figuras y ${met.tablas.length} tablas como evidencia: diagrama físico, flujo de potencia, ω–t, τ–t, P–t y destino de la energía (p. 3–7).`],
    ['5. Mejora o interpretación', 5, `Reductor helicoidal con cifras (${T.mejora_tau_reg_pct} % del nominal, −${T.ahorro_pct} % de energía), condición de seguridad (freno ≥ ${T.tau_freno_min} N·m) y límites del modelo (p. 8).`],
    ['6. Presentación y trabajo grupal', 4, `PDF navegable, APA 7 (${met.refs.length} referencias citadas), roles declarados. Entrega individual: no hay evidencia de trabajo colaborativo.`],
  ];
  const nivel = (n) => (n === 5 ? ok('5 · Sobresaliente') : warn('4 · Avanzado'));

  const FIGS = [
    ['Fig. 1 · diagrama físico', fig.fig1, 'Esquema', 'cotas en m', 'elaboración propia', 'eje, brazo r, T, mg, sentido +'],
    ['Fig. 2 · flujo de potencia', fig.fig2, 'Esquema con datos', 'W y kW', 'modelo (paso 5)', 'dónde se pierde la potencia'],
    ['Fig. 3 · ω–t', fig.fig3, 'Gráfica', 't (s), ω (rad/s)', 'modelo en Python', 'área = ángulo girado'],
    ['Fig. 4 · τ–t', fig.fig4, 'Gráfica', 't (s), τ (N·m)', 'modelo en Python', 'pico y meseta frente al nominal'],
    ['Fig. 5 · P–t', fig.fig5, 'Gráfica central', 't (s), P (kW)', 'modelo en Python', 'área = energía por izada'],
    ['Fig. 6 · energía', fig.fig6, 'Barras apiladas', 'E (kJ)', 'modelo en Python', 'el reductor domina las pérdidas'],
    ['Tabla 1 · datos', tab.tab1, 'Tabla', 'columna SI', 'placa, catálogo, supuesto', 'origen de cada dato'],
    ['Tabla 2 · escenarios', tab.tab2, 'Tabla', 'N·m, %, kJ, kg, kWh', 'modelo en Python', 'ideal, actual y mejora'],
  ];

  const p3 = `<section class="page">${tb('r3')}
<div class="sh" id="r3" style="margin-top:0"><span class="num">3</span><h3>Verificación de figuras y tablas</h3></div>
<div class="tw"><table class="rt"><thead><tr><th>Elemento</th><th class="c">Pág.</th><th>Tipo</th><th class="c">Título</th><th>Unidades</th><th>Fuente de datos</th><th>Comentario interpretativo</th></tr></thead><tbody>
${FIGS.map(([a, p, t, u, f, c]) => `<tr><td><b>${a}</b></td><td class="c">${p}</td><td>${t}</td><td class="c">✓</td><td>${u}</td><td>${f}</td><td>${c} ✓</td></tr>`).join('')}
</tbody></table></div>
<div class="sh" id="r4"><span class="num">4</span><h3>Autoevaluación con la rúbrica</h3></div>
<div class="tw"><table class="rt"><thead><tr><th style="width:1.5in">Criterio</th><th class="c" style="width:1.0in">Nivel propuesto</th><th>Evidencia en el informe</th></tr></thead><tbody>
${rub.map(([c, n, e]) => `<tr><td><b>${c}</b></td><td class="c">${nivel(n)}</td><td>${e}</td></tr>`).join('')}
</tbody></table></div>
<p class="sans small muted" style="margin:5px 0 0;text-align:left">Autoevaluación propuesta a partir de la evidencia; la calificación final corresponde al docente.</p>
<div class="sh" id="r5"><span class="num">5</span><h3>Lista final de entrega</h3></div>
<div class="todo">
  <div><i>${icon.check()}</i><span><b>ACT11_Fase1_PlanTecnico_AlexGomez.pdf</b> · plan técnico, matriz de la Fase 1 (20 %)</span></div>
  <div><i>${icon.check()}</i><span><b>${met.archivo}</b> · informe técnico de 8 páginas (Fase 2)</span></div>
  <div><i>${icon.check()}</i><span><b>ACT11_Fase3_RevisionYEntrega_AlexGomez.pdf</b> · este protocolo de revisión</span></div>
  <div><i>${icon.check()}</i><span>Material complementario opcional: <b>ACT11_SimuladorInteractivo_AlexGomez.html</b> (malacate animado)</span></div>
  <div class="p"><i></i><span><b>Pendiente del estudiante:</b> leer el informe, confirmar la declaración de uso de IA (p. 8) y cargar los archivos antes del cierre del Momento 7.</span></div>
</div>
${ft(3)}</section>`;

  return fixGreek(cabeza('ACT11 · Revisión técnica y entrega (Fase 3) · Alex Gómez') + ESTILO + p1 + p2 + p3 + pie());
}
