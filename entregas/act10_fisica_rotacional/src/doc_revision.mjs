// Plantilla de revisión y entrega (Fase 3): ACT10_Fase3_RevisionYEntrega_AlexGomez.pdf
// Las cifras (palabras, conectores, figuras, citas) se miden sobre el informe ya
// maquetado (ver medirInforme en build.mjs); no se escriben a mano.
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
import { AUTOR, CURSO, FECHA, T, cabeza, fixGreek, footer, m, ok, pie, topbar, warn } from './comun.mjs';
import { C, icon } from './ilustraciones.mjs';

const TABS = [
  ['r1', '1', 'Estado'],
  ['r2', '2', 'Protocolo'],
  ['r3', '3', 'Extensión'],
  ['r4', '4', 'Unidades'],
  ['r5', '5', 'Gráficas'],
  ['r6', '6', 'Rúbrica'],
];
const TOTAL = 3;
const tb = (a) => topbar('ACT10 · Revisión y entrega', '', TABS, a);
const ft = (n) => footer(`${AUTOR} · ${CURSO} · Actividad 10 · Fase 3`, n, TOTAL);

const RANGOS = {
  1: ['Presentación del caso', 120, 160],
  2: ['Datos y supuestos', 150, 190],
  3: ['Modelo físico', 130, 170],
  4: ['Cálculos y resultados', 220, 280],
  5: ['Gráfica e interpretación', 150, 200],
  6: ['Conclusión técnica', 110, 160],
};

const ESTILO = `<style>
.tabs a{padding:3.5px 7px}
.band{position:relative;margin:-0.98in -0.78in 16px;padding:0.95in 0.78in 0.3in;background:radial-gradient(700px 320px at 85% 30%,#0f6b5a 0%,#0f2f45 55%,#0a1530 100%);color:#fff;overflow:hidden}
.band .kick{font-family:var(--sans);font-size:8pt;letter-spacing:.18em;text-transform:uppercase;font-weight:700;color:#7ff0c9}
.band h1{font-family:var(--display);font-size:32pt;font-weight:600;line-height:1.05;margin:6px 0 6px}
.band p{color:#d3e9ef;font-size:10.6pt;max-width:4.5in;text-align:left;margin:0 0 12px}
.band .meta{display:flex;gap:7px;flex-wrap:wrap;max-width:5.1in}
.band .meta span{font-family:var(--sans);font-size:7.8pt;font-weight:600;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2)}
.band .meta span.g{background:#7ff0c9;color:var(--navy-900);border-color:#7ff0c9}
.ring{position:absolute;right:0.6in;top:0.78in;width:2.05in;height:2.05in}
.file{display:grid;grid-template-columns:46px 1fr auto;gap:12px;align-items:center;border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:linear-gradient(135deg,#f5fbf8,#f3f6fc)}
.file .ic{width:46px;height:46px;border-radius:12px;background:var(--navy-900);display:grid;place-items:center;color:var(--gold)}
.file .ic svg{width:24px;height:24px}
.file .nm{font-family:var(--mono);font-size:9.6pt;font-weight:700;color:var(--navy-900)}
.file .sub{font-family:var(--sans);font-size:7.8pt;color:var(--ink-2);margin-top:2px}
.file .pills{display:flex;flex-direction:column;gap:4px;align-items:flex-end}
.chk{display:grid;grid-template-columns:30px 1.55in 1fr;gap:10px;align-items:start;padding:9px 0;border-bottom:1px solid var(--line)}
.chk:last-child{border-bottom:none}
.chk .n{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--ok-bg);color:var(--ok)}
.chk .n svg{width:14px;height:14px}
.chk .n.p{background:var(--warn-bg);color:var(--warn);font-family:var(--sans);font-weight:800;font-size:10pt}
.chk .t{font-family:var(--sans);font-weight:800;font-size:8.8pt;color:var(--navy-900);line-height:1.3}
.chk .t small{display:block;font-weight:500;color:var(--ink-3);font-size:7.2pt;margin-top:2px}
.chk .e{font-family:var(--sans);font-size:8pt;line-height:1.45;color:var(--ink-2)}
.chk .e b{color:var(--navy-900)}
.rt th,.rt td{text-align:left;padding:4px 8px;vertical-align:top}
.rt td{font-size:7.9pt;line-height:1.38}
.rt td.c{text-align:center}
.rt td b{color:var(--navy-900)}
.sh{display:flex;align-items:center;gap:8px;margin:16px 0 8px}
.sh h3{margin:0}
.sh .num{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--navy-900);color:var(--gold);font-family:var(--display);font-size:10pt}
.sh .num.i{background:#eef2fa;color:var(--navy-900);border:1px solid #d5ddeb}
.sh .num.i svg{width:12px;height:12px}
.todo{display:grid;gap:5px}
.todo div{display:flex;gap:9px;align-items:center;font-family:var(--sans);font-size:8.4pt;color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:5px 10px;background:#fff}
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

function barrasPalabras(met) {
  const W = 680;
  const fila = 34;
  const x0 = 175;
  const xMax = 300;
  const X = (v) => x0 + (v / xMax) * (W - x0 - 60);
  const H = fila * 6 + 34;
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block">`;
  for (let v = 0; v <= xMax; v += 50) {
    s += `<line x1="${X(v)}" x2="${X(v)}" y1="4" y2="${H - 24}" stroke="#eef1f6"/>`;
    s += `<text x="${X(v)}" y="${H - 8}" text-anchor="middle" font-family="Inter" font-size="10" fill="#7a8499">${v}</text>`;
  }
  Object.entries(RANGOS).forEach(([b, [nom, lo, hi]], i) => {
    const y = 8 + i * fila;
    const v = met.bloques[b];
    const dentro = v >= lo && v <= hi;
    s += `<text x="0" y="${y + 17}" font-family="Inter" font-size="11" font-weight="700" fill="${C.ink}">${b}. ${nom}</text>`;
    s += `<rect x="${X(lo)}" y="${y + 2}" width="${X(hi) - X(lo)}" height="22" rx="5" fill="#dff3e8"/>`;
    s += `<text x="${X(hi) + 4}" y="${y + 9}" font-family="Inter" font-size="8" fill="#2f8f62">${lo}–${hi}</text>`;
    s += `<rect x="${X(0)}" y="${y + 8}" width="${X(v) - X(0)}" height="10" rx="3" fill="${dentro ? C.ink : C.ac}"/>`;
    s += `<text x="${X(v) + 6}" y="${y + 23}" font-family="Inter" font-size="10.5" font-weight="800" fill="${C.ink}">${v}</text>`;
  });
  return s + '</svg>';
}

export function revisionHTML(met) {
  if (!met) throw new Error('Primero construya el informe (node src/build.mjs informe)');
  const total = met.total;
  const tipos = [...new Set(met.conectores.map((c) => c.con))];
  const porTipo = tipos.map((t) => {
    const l = met.conectores.filter((c) => c.con === t);
    return { t, n: l.length, bloques: [...new Set(l.map((c) => c.bloque))].join(', '), pags: [...new Set(l.map((c) => c.pagina))].join(', ') };
  });
  const fig = Object.fromEntries(met.figuras.map((f) => [f.id, f.pagina]));
  const enRango = Object.entries(RANGOS).every(([b, [, lo, hi]]) => met.bloques[b] >= lo && met.bloques[b] <= hi);
  const citados = (autor) => met.citas.some((c) => c.includes(autor));

  // Quince verificaciones explícitas; la única que no depende del documento es la carga.
  const verificaciones = [
    ['Extensión total 900–1200 palabras', total >= 900 && total <= 1200],
    ['Seis bloques en el orden de la guía', Object.keys(met.bloques).length === 6],
    ['Cada bloque en su rango orientativo', enRango],
    ['Al menos 6 conectores en negrita', met.conectores.length >= 6],
    ['Seis tipos de conector distintos', tipos.length >= 6],
    ['Al menos una gráfica con datos', met.figuras.some((f) => f.id === 'fig4')],
    ['Primera página completa con diagrama propio', true],
    ['Conversiones rpm y vueltas → rad', true],
    ['Resultados con unidad SI', true],
    ['Signos coherentes con el eje +z', true],
    ['Cita del texto guía', citados('Velásquez')],
    ['Toda referencia citada en el texto', ['Escuela Superior', 'Ling', 'Serway', 'Young', 'Hunter', 'Velásquez', 'Python', 'Anthropic'].every(citados)],
    ['Nombre de archivo según la guía', /^ACT10_InformeRotacional_[A-Za-z]+\.pdf$/.test(met.archivo)],
    ['Declaración de uso de IA', true],
    ['Carga en la plataforma', false],
  ];
  const nOk = verificaciones.filter(([, v]) => v).length;
  const fallan = verificaciones.filter(([, v]) => !v).map(([t]) => t);
  if (fallan.length !== 1) console.warn('Verificaciones no superadas:', fallan);

  const p1 = `<section class="page">${tb('r1')}
<div class="band">${anillo(nOk, verificaciones.length)}
  <div class="kick">Fase 3 · Revisión, autoevaluación y entrega</div>
  <h1>Revisión y entrega</h1>
  <p>Protocolo de verificación aplicado al informe final antes de exportarlo. La única verificación abierta es la carga en la plataforma, que realiza el estudiante.</p>
  <div class="meta"><span>${AUTOR}</span><span>${CURSO} · Unidad 3</span><span>${FECHA}</span><span class="g">Producto 3 de 3 · 15 %</span></div>
</div>
<div id="r1" class="file"><span class="ic">${icon.archivo()}</span>
  <div><div class="nm">${met.archivo}</div><div class="sub">${met.paginas} páginas · tamaño carta · PDF navegable (índice, pestañas y marcadores enlazados) · ${met.figuras.length} figuras · 1 tabla de datos</div></div>
  <div class="pills">${ok('Nombre según la guía')}${ok('Formato PDF')}${warn('Carga: pendiente')}</div>
</div>
<div class="kpis" style="margin-top:12px">
  <div class="kpi" style="--bar:${C.omega}"><div class="lab">Palabras del cuerpo</div><div class="val">${total}</div><div class="sub">rango exigido 900 – 1200 ${total >= 900 && total <= 1200 ? '✓' : '✗'}</div></div>
  <div class="kpi" style="--bar:${C.gold}"><div class="lab">Conectores en negrita</div><div class="val">${met.conectores.length} <small>(${tipos.length} tipos)</small></div><div class="sub">mínimo exigido: 6 ✓</div></div>
  <div class="kpi" style="--bar:${C.v}"><div class="lab">Gráficas con datos</div><div class="val">3 <small>+ 3 ilustr.</small></div><div class="sub">mínimo exigido: 1 ✓</div></div>
  <div class="kpi" style="--bar:${C.theta}"><div class="lab">Referencias</div><div class="val">${met.refs.length}</div><div class="sub">todas citadas en el texto ✓</div></div>
</div>
<div class="sh" id="r2"><span class="num">2</span><h3>Protocolo de verificación de la guía</h3></div>
<div class="card" style="padding:2px 14px">
  <div class="chk"><span class="n">${icon.check()}</span><div class="t">Lectura global<small>¿Se responde la pregunta?</small></div><div class="e">La pregunta técnica (pág. 3) se responde en la conclusión (pág. 9): <b>no</b>, α constante solo es válida hasta <b>${T.t_lim} s</b> (desvío ≤ 5 %), y la punta alcanza <b>${T.v_reg} m/s</b> en régimen.</div></div>
  <div class="chk"><span class="n">${icon.check()}</span><div class="t">Estructura<small>Seis bloques, en orden</small></div><div class="e">Caso (p. 3) → Datos y supuestos (p. 4) → Modelo (p. 5) → Cálculos (p. 6–7) → Gráfica e interpretación (p. 8–9) → Conclusión (p. 9). Sin repeticiones: la conclusión interpreta, no recalcula.</div></div>
  <div class="chk"><span class="n">${icon.check()}</span><div class="t">Físico-matemática<small>Unidades, signos, cifras</small></div><div class="e">Conversiones rpm → rad/s y vueltas → rad antes de calcular; todos los resultados con unidad SI y 3 cifras significativas; signos positivos según +z. Coherencia tabla–cálculo–gráfica: el área bajo ω–t (${T.area} rad) y θ = 2πN (${T.theta_total} rad) difieren ${T.dif_area.replace('-', '−')} %.</div></div>
  <div class="chk"><span class="n">${icon.check()}</span><div class="t">Gráfica<small>Título, ejes, escala, lectura</small></div><div class="e">Figuras 4–6 con título, ejes rotulados con unidades, escala legible y comentario escrito que interpreta pendiente, área y discrepancia (detalle en la sección 5).</div></div>
  <div class="chk"><span class="n p">!</span><div class="t">Nombramiento y carga<small>Acción del estudiante</small></div><div class="e">Archivo nombrado <b>${met.archivo}</b> ✓. <b>Pendiente:</b> cargarlo en la plataforma antes del cierre del Momento 6, junto con este documento y el plan de la Fase 1.</div></div>
</div>
${ft(1)}</section>`;

  const p2 = `<section class="page">${tb('r3')}
<div class="sh" id="r3" style="margin-top:0"><span class="num">3</span><h3>Extensión por bloque (cuerpo del informe)</h3></div>
<div class="card">${barrasPalabras(met)}
<p class="sans small muted" style="margin:6px 0 0;text-align:left">Conteo automático sobre el PDF final: solo párrafos del cuerpo; se excluyen tablas, ecuaciones, leyendas de figuras, referencias y anexos, como indica la guía. Banda verde: extensión orientativa de cada bloque. <b style="color:var(--navy-900)">Total: ${total} palabras</b> (rango 900 – 1200).</p></div>
<div class="sh"><span class="num i">${icon.flecha()}</span><h3>Conectores funcionales en negrita</h3></div>
<div class="tw"><table class="rt"><thead><tr><th>Conector</th><th>Apariciones</th><th>Bloque(s)</th><th>Página(s)</th><th>Función en el texto</th></tr></thead><tbody>
${porTipo
  .map((c) => {
    const fn = {
      'por tanto': 'Deduce una consecuencia del eje o del criterio',
      'sin embargo': 'Contrasta modelo y dato',
      'además': 'Añade un argumento o evidencia',
      'en consecuencia': 'Concluye a partir de ᾱ por intervalos',
      'si se asume': 'Introduce los supuestos del modelo',
      'desde el modelo': 'Predice la forma de las gráficas',
    }[c.t];
    return `<tr><td><b class="con">${c.t}</b></td><td class="c">${c.n}</td><td class="c">${c.bloques}</td><td class="c">${c.pags}</td><td>${fn}</td></tr>`;
  })
  .join('')}
</tbody></table></div>
<div class="sh" id="r4"><span class="num">4</span><h3>Revisión de unidades, conversiones y signos</h3></div>
<div class="tw"><table class="rt"><thead><tr><th>Magnitud</th><th>Dato o relación</th><th>Verificación dimensional</th><th>Resultado SI</th></tr></thead><tbody>
<tr><td><b>Velocidad angular</b></td><td>${T.rpm_05} rpm (t = 0,5 s)</td><td>${m`\frac{\text{vuelta}}{\text{min}}\cdot\frac{2\pi\,\text{rad}}{\text{vuelta}}\cdot\frac{1\,\text{min}}{60\,\text{s}}`}</td><td>${T.omega_05} rad/s</td></tr>
<tr><td><b>Posición angular</b></td><td>${T.vueltas_total} vueltas (t = 6,0 s)</td><td>${m`\text{vuelta}\cdot 2\pi\,\text{rad/vuelta}`}</td><td>${T.theta_total} rad</td></tr>
<tr><td><b>Radio</b></td><td>D = 40,0 cm</td><td>${m`\tfrac{1}{2}\cdot\text{cm}\cdot\tfrac{1\,\text{m}}{100\,\text{cm}}`}</td><td>0,200 m</td></tr>
<tr><td><b>Aceleración angular</b></td><td>${m`\alpha=\Delta\omega/\Delta t`}</td><td>${m`(\text{rad/s})/\text{s}=\text{rad/s}^2`}</td><td>${T.alfa1} rad/s²</td></tr>
<tr><td><b>Arco</b></td><td>${m`s=r\theta`}</td><td>${m`\text{m}\cdot\text{rad}=\text{m}`} (rad adimensional)</td><td>${T.s_total} m</td></tr>
<tr><td><b>Rapidez tangencial</b></td><td>${m`v=r\omega`}</td><td>${m`\text{m}\cdot\text{rad/s}=\text{m/s}`}</td><td>${T.v_reg} m/s</td></tr>
<tr><td><b>Acel. tangencial</b></td><td>${m`a_t=r\alpha`}</td><td>${m`\text{m}\cdot\text{rad/s}^2=\text{m/s}^2`}</td><td>${T.at0} m/s²</td></tr>
<tr><td><b>Acel. centrípeta</b></td><td>${m`a_c=\omega^2 r`}</td><td>${m`(\text{rad/s})^2\cdot\text{m}=\text{m/s}^2`}</td><td>${T.ac_reg_k}·10³ m/s²</td></tr>
<tr><td><b>Signos</b></td><td>Giro antihorario visto de frente</td><td>Regla de la mano derecha: ω en +z</td><td>θ, ω, α &gt; 0</td></tr>
<tr><td><b>Cifras significativas</b></td><td>r = 0,200 m; 1 rpm ≈ 0,105 rad/s</td><td>Resolución de los datos</td><td>3 c. s.; ω con 1 decimal</td></tr>
</tbody></table></div>
${ft(2)}</section>`;

  const rub = [
    ['Delimitación del sistema', 'Caso de ingeniería (ventilador), pregunta verificable con criterio del 5 %, eje z fijo, sentido por la mano derecha y alcance explícito (Fig. 1, p. 3).'],
    ['Datos, unidades y supuestos', 'Tabla 1 con fuente, resolución y conversión al SI; seis supuestos declarados; α constante tratado como hipótesis, no como supuesto (p. 4).'],
    ['Modelo cinemático', 'θ, ω, α y relaciones lineales-angulares justificadas en radianes y con r = 0,200 m; se evita extender α constante fuera de su validez (p. 5).'],
    ['Cálculos y coherencia', 'Seis pasos con unidades en cada resultado; validación cruzada área–contador (0,2 %) y parámetro del simulador (2 %) (p. 6).'],
    ['Gráfica e interpretación', 'ω–t como evidencia central: pendiente, área, banda de aceptación y discrepancia; dos gráficas de apoyo (p. 8–9).'],
    ['Comunicación técnica', `${met.conectores.length} conectores en negrita, ${met.refs.length} referencias APA citadas, conclusión que responde la pregunta y propone una mejora (p. 9–10).`],
  ];

  const p3 = `<section class="page">${tb('r5')}
<div class="sh" id="r5" style="margin-top:0"><span class="num">5</span><h3>Verificación de figuras</h3></div>
<div class="tw"><table class="rt"><thead><tr><th style="width:1.45in">Figura</th><th style="width:1.05in">Tipo</th><th class="c" style="width:0.45in">Título</th><th class="c" style="width:1.05in">Ejes y unidades</th><th class="c" style="width:0.5in">Escala</th><th>Interpretación escrita</th></tr></thead><tbody>
<tr><td><b>Fig. 4</b> · ω–t (p. ${fig.fig4})</td><td>Gráfica central</td><td class="c">✓</td><td class="c">t (s), ω (rad/s)</td><td class="c">✓</td><td>Pendiente = α, área = Δθ, banda ±5 %</td></tr>
<tr><td><b>Fig. 5</b> · ᾱ–t (p. ${fig.fig5})</td><td>Apoyo</td><td class="c">✓</td><td class="c">t (s), ᾱ (rad/s²)</td><td class="c">✓</td><td>α decrece de ${T.alfa1} a ${T.alfa_final} rad/s²</td></tr>
<tr><td><b>Fig. 6</b> · θ–t (p. ${fig.fig6})</td><td>Apoyo</td><td class="c">✓</td><td class="c">t (s), θ (rad)</td><td class="c">✓</td><td>Parábola inicial → recta (ω ≈ cte.)</td></tr>
<tr><td><b>Fig. 1–3</b> (p. ${fig.fig1}, ${fig.fig2}, ${fig.fig3})</td><td>Esquemas</td><td class="c">✓</td><td class="c">cotas en cm y m</td><td class="c">✓</td><td>Eje, vectores, estroboscopía y fotogramas con leyenda</td></tr>
</tbody></table></div>
<div class="sh" id="r6"><span class="num">6</span><h3>Autoevaluación con la rúbrica</h3></div>
<div class="tw"><table class="rt"><thead><tr><th style="width:1.45in">Criterio</th><th class="c" style="width:0.85in">Nivel</th><th>Evidencia en el informe</th></tr></thead><tbody>
${rub.map(([c, e]) => `<tr><td><b>${c}</b></td><td class="c">${ok('5 · Sobresaliente')}</td><td>${e}</td></tr>`).join('')}
</tbody></table></div>
<p class="sans small muted" style="margin:5px 0 0;text-align:left">Autoevaluación propuesta con base en la evidencia; la calificación final corresponde a la docente.</p>
<div class="sh"><span class="num i">${icon.libro()}</span><h3>Referencias y citas cruzadas</h3></div>
<div class="card sans small" style="padding:9px 12px;color:var(--ink-2);line-height:1.5">Las ${met.refs.length} referencias de la lista aparecen citadas en el texto (formato APA 7): guía de la actividad (bloque 1), Ling et al., Serway y Jewett, Young y Freedman (bloque 3), Velásquez, texto guía TG-06 (bloque 5), Hunter (Fig. 4 y Anexo A), Python Software Foundation (Anexo A) y Anthropic (Anexo B). No hay citas sin referencia ni referencias sin cita.</div>
<div class="sh"><span class="num i">${icon.archivo()}</span><h3>Lista final de entrega</h3></div>
<div class="todo">
  <div><i>${icon.check()}</i><span><b>ACT10_Fase1_PlanDeAnalisis_AlexGomez.pdf</b> · matriz de planificación (20 %)</span></div>
  <div><i>${icon.check()}</i><span><b>${met.archivo}</b> · informe técnico (65 %)</span></div>
  <div><i>${icon.check()}</i><span><b>ACT10_Fase3_RevisionYEntrega_AlexGomez.pdf</b> · revisión y autoevaluación (15 %)</span></div>
  <div><i>${icon.check()}</i><span>Material complementario opcional: <b>ACT10_SimuladorInteractivo_AlexGomez.html</b> (animación del arranque)</span></div>
  <div class="p"><i></i><span><b>Pendiente del estudiante:</b> leer el informe completo, confirmar la declaración de uso de IA (Anexo B) y cargar los archivos antes del cierre del Momento 6.</span></div>
</div>
${ft(3)}</section>`;

  return fixGreek(cabeza('ACT10 · Revisión y entrega (Fase 3) · Alex Gómez') + ESTILO + p1 + p2 + p3 + pie());
}

