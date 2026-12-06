// Genera el simulador interactivo (un único HTML autónomo, sin conexión):
//   entregables/ACT10_SimuladorInteractivo_AlexGomez.html
// Usa los mismos parámetros y el mismo registro que el informe.
// Uso: node src/simulador_html.mjs [--png]
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { AUTOR, CURSO, FECHA, N, RAIZ, T } from './comun.mjs';
import { bladePath } from './ilustraciones.mjs';

const require = createRequire(import.meta.url);
const katex = require('katex');
const ARCHIVO = 'ACT10_SimuladorInteractivo_AlexGomez.html';

// Fórmulas en MathML nativo: se ven en cualquier navegador moderno sin cargar nada
const mm = (s, ...v) => katex.renderToString(String.raw({ raw: s.raw }, ...v), { output: 'mathml', throwOnError: true });

// ------------------------------------------------------------------ datos
const csv = (f) =>
  fs
    .readFileSync(path.join(RAIZ, 'datos', f), 'utf8')
    .trim()
    .split('\n')
    .slice(1)
    .map((l) => l.split(',').map(Number));
const reg = csv('registro_arranque.csv').map(([t, n, rpm]) => ({ t, N: n, rpm, theta: 2 * Math.PI * n, omega: (Math.PI * rpm) / 30 }));
const alfaInt = reg.slice(1).map((r, i) => (r.omega - reg[i].omega) / (r.t - reg[i].t));

// Parámetros del simulador (los mismos de src/simulador_ventilador.py)
const leerConst = (nombre) => {
  const py = fs.readFileSync(path.join(RAIZ, 'src/simulador_ventilador.py'), 'utf8');
  const m = py.match(new RegExp(`^${nombre}\\s*=\\s*([0-9.eE+-]+)`, 'm'));
  if (!m) throw new Error(`No se encontró ${nombre} en el simulador`);
  return Number(m[1]);
};
const I = leerConst('INERCIA');
const TAU_M = leerConst('PAR_MOTOR');
const K = leerConst('K_ARRASTRE');
const wf = Math.sqrt(TAU_M / K);
const tau = I / Math.sqrt(TAU_M * K);

let semilla = 7;
const rnd = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646;
const stars = Array.from({ length: 70 }, () => [+rnd().toFixed(3), +rnd().toFixed(3), +(0.4 + rnd() * 1.1).toFixed(2)]);

const SIM = {
  P: { r: N.radio, wf, tau, alfa1: N.alfa1, tlim: N.t_lim, wreg: N.omega_reg, t95: N.t95, umbral: 0.05 },
  reg,
  alfaInt,
  blade: bladePath(1),
  stars,
};

// ------------------------------------------------------------------ fuentes embebidas
const b64 = (p) => fs.readFileSync(path.join(RAIZ, 'node_modules', p)).toString('base64');
const fuentes = `
@font-face{font-family:'Inter';font-style:normal;font-display:swap;font-weight:100 900;src:url(data:font/woff2;base64,${b64('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2')}) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:'Inter';font-style:normal;font-display:swap;font-weight:100 900;src:url(data:font/woff2;base64,${b64('@fontsource-variable/inter/files/inter-greek-wght-normal.woff2')}) format('woff2');unicode-range:U+0370-0377,U+037A-037F,U+0384-038A,U+038C,U+038E-03A1,U+03A3-03FF}
@font-face{font-family:'Fraunces';font-style:normal;font-display:swap;font-weight:600;src:url(data:font/woff2;base64,${b64('@fontsource/fraunces/files/fraunces-latin-600-normal.woff2')}) format('woff2')}`;

// ------------------------------------------------------------------ piezas
const ic = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
  reset:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3 4v5h5"/></svg>',
};

const tile = (id, color, nombre, simbolo, unidad, formula, sub = '') =>
  `<div class="ro" style="--c:${color}"><div class="k"><span>${nombre}</span><i>${simbolo}</i></div>` +
  `<div class="val"><span id="o-${id}">0</span><small>${unidad}</small></div>` +
  (sub ? `<div class="sub">${sub}</div>` : '') +
  `<div class="f">${formula}</div></div>`;

const zonas = (() => {
  const a = (N.t_lim / 6) * 100;
  const b = ((N.t95 - N.t_lim) / 6) * 100;
  const c = 100 - a - b;
  return { a, b, c };
})();

const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="author" content="${AUTOR}">
<meta name="description" content="Simulador interactivo del arranque de un ventilador: cinemática rotacional, comparación con el modelo de aceleración angular constante. Física General, Actividad 10.">
<title>Arranque de un ventilador · Simulador interactivo · ${AUTOR}</title>
<style>${fuentes}
${fs.readFileSync(path.join(RAIZ, 'src/simulador.css'), 'utf8')}</style>
</head>
<body>
<header class="top">
  <div class="wrap">
    <div>
      <div class="kick">Actividad 10 · Material complementario del informe</div>
      <h1>Arranque de un ventilador: simulador interactivo</h1>
      <p>Encienda el rotor y observe cómo crecen θ, ω y las aceleraciones en la punta del aspa. Compare en vivo el arranque real (simulado) con el modelo de aceleración angular constante y vea en qué instante deja de ser válido.</p>
    </div>
    <div class="chips"><span class="chip">${AUTOR}</span><span class="chip">${CURSO} · Unidad 3</span><span class="chip">${FECHA}</span><span class="chip g">Datos simulados</span></div>
  </div>
</header>

<main>
  <section class="card stagecard" id="stagecard" aria-label="Animación del rotor">
    <div class="stage">
      <canvas id="stage" role="img" aria-label="Rotor de tres aspas visto de frente; el aspa marcada en ámbar lleva los vectores de velocidad y aceleración de su punta."></canvas>
      <div class="hud" aria-hidden="true"><span>t = <b id="o-hud-t">0,00</b> s</span><span><b id="o-hud-w">0</b> rpm</span><span><b id="o-hud-n">0,0</b> vueltas</span></div>
      <div class="legend-v" aria-hidden="true"><span><i style="background:#00b894"></i>v</span><span><i style="background:#f2a600"></i>a<sub>t</sub></span><span><i style="background:#ec4647"></i>a<sub>c</sub></span></div>
      <button class="playbig" id="playbig" type="button">${ic.play}Encender el ventilador</button>
    </div>
    <div class="controls">
      <div class="row">
        <button class="btn primary" id="play" type="button" aria-pressed="false">${ic.play}<span>Reproducir</span></button>
        <button class="btn" id="reset" type="button" aria-label="Volver a t = 0">${ic.reset}</button>
        <span class="lbl" style="margin-left:6px">Velocidad</span>
        <div class="seg" id="speed" role="group" aria-label="Velocidad de reproducción">
          <button type="button" data-v="1" aria-pressed="false">1×</button>
          <button type="button" data-v="0.5" aria-pressed="false">½×</button>
          <button type="button" data-v="0.25" aria-pressed="true">¼×</button>
          <button type="button" data-v="0.1" aria-pressed="false">⅒×</button>
        </div>
      </div>
      <div class="scrub">
        <div class="zones" aria-hidden="true">
          <div style="width:${zonas.a}%;background:#7fd3a6"></div>
          <div style="width:${zonas.b}%;background:#f7c873"></div>
          <div style="width:${zonas.c}%;background:#9cc3f2"></div>
        </div>
        <input type="range" id="scrub" min="0" max="6" step="0.01" value="0" aria-label="Instante de la simulación (s)">
        <div class="ticks" aria-hidden="true"><span>0 s</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6 s</span></div>
        <div class="zone-labels" aria-hidden="true">
          <span style="left:${zonas.a / 2}%">α ≈ constante</span>
          <span style="left:${zonas.a + zonas.b / 2}%">transición</span>
          <span style="left:${zonas.a + zonas.b + zonas.c / 2}%">régimen (ω ≈ cte.)</span>
        </div>
      </div>
      <div class="row" style="gap:18px">
        <label class="tog"><input type="checkbox" id="t-compare"><span></span>Comparar con α constante</label>
        <label class="tog"><input type="checkbox" id="t-vectors" checked><span></span>Vectores en la punta</label>
        <label class="tog"><input type="checkbox" id="t-blur" checked><span></span>Desenfoque de movimiento</label>
      </div>
      <p id="legend-cmp" hidden style="margin:0;font-size:12.5px;color:var(--ink-2);line-height:1.5">Izquierda: el rotor según el simulador. Derecha: el mismo rotor si α se mantuviera en ${T.alfa1} rad/s². Ambos parten juntos; la diferencia angular acumulada aparece al pie de la animación.</p>
    </div>
  </section>

  <div style="display:grid;gap:20px;align-content:start">
    <section class="card" aria-label="Lecturas instantáneas">
      <div class="head"><h2>Lecturas instantáneas</h2><span style="font-size:12px;color:var(--ink-3)">punta del aspa, r = 0,200 m</span></div>
      <div class="readouts" aria-live="off">
        ${tile('t', '#14213d', 'Tiempo', 't', 's', mm`\Delta t_{\text{reg}} = 0{,}5\ \mathrm{s}`, 'desde el encendido')}
        ${tile('th', 'var(--theta)', 'Posición angular', 'θ', 'rad', mm`\theta = 2\pi N`, 'N = <span id="o-N">0</span> vueltas')}
        ${tile('om', 'var(--omega)', 'Vel. angular', 'ω', 'rad/s', mm`\omega = \tfrac{\pi n}{30}`, '<span id="o-rpm">0</span> rpm')}
        ${tile('al', 'var(--alpha)', 'Acel. angular', 'α', 'rad/s²', mm`\alpha = \tfrac{\mathrm{d}\omega}{\mathrm{d}t}`, 'al inicio ≈ α₁')}
        ${tile('s', 'var(--s)', 'Arco recorrido', 's', 'm', mm`s = r\theta`, 'por la punta del aspa')}
        ${tile('v', 'var(--v)', 'Rapidez tangencial', 'v', 'm/s', mm`v = r\omega`, '<span id="o-kmh">0</span> km/h')}
        ${tile('at', 'var(--at)', 'Acel. tangencial', 'a<sub>t</sub>', 'm/s²', mm`a_t = r\alpha`, 'cambia la rapidez')}
        ${tile('ac', 'var(--ac)', 'Acel. centrípeta', 'a<sub>c</sub>', 'm/s²', mm`a_c = \omega^2 r`, '≈ <span id="o-g">0</span> g')}
      </div>
    </section>

    <section class="card" aria-label="Gráfica en vivo">
      <div class="head">
        <h2>Gráfica en vivo</h2>
        <div class="seg" id="view" role="group" aria-label="Magnitud representada">
          <button type="button" data-v="omega" aria-pressed="true">ω–t</button>
          <button type="button" data-v="theta" aria-pressed="false">θ–t</button>
          <button type="button" data-v="alpha" aria-pressed="false">α–t</button>
        </div>
      </div>
      <div class="plotwrap"><canvas id="plot" role="img" aria-label="Gráfica de la magnitud elegida frente al tiempo, con los puntos del registro, la curva del simulador y el modelo de aceleración angular constante. Pase el cursor para leer valores; haga clic para saltar a ese instante."></canvas><div class="tip" id="tip" hidden></div></div>
      <div class="plotlegend" id="plotlegend"></div>
      <div class="verdict ok" id="verdict" role="status"></div>
    </section>
  </div>

  <section class="card full" aria-label="Qué observar">
    <div class="head"><h2>Qué observar · recorrido guiado</h2><span style="font-size:12px;color:var(--ink-3)">cada botón lleva la animación al instante indicado</span></div>
    <div class="obs">
      <article><div class="n">1</div><h3>Arranque casi uniforme</h3><p>En el primer medio segundo ω crece casi en línea recta: α ≈ ${T.alfa1} rad/s² y el aspa marcada avanza en la proporción 1 : 3 : 5 : 7 del MRUV angular. Domina la aceleración tangencial.</p><button class="btn" type="button" data-goto="0.5" data-view="omega">Ir a t = 0,5 s</button></article>
      <article><div class="n">2</div><h3>Límite del modelo</h3><p>Hacia t ≈ ${T.t_lim} s el modelo de α constante se separa más de 5 % del dato (ω ≈ ${T.omega_lim} rad/s). Active la comparación: el rotor del modelo empieza a adelantarse.</p><button class="btn" type="button" data-goto="${N.t_lim.toFixed(2)}" data-view="omega" data-compare="1">Ir a t = ${T.t_lim} s</button></article>
      <article><div class="n">3</div><h3>α decrece</h3><p>El par de arrastre crece con ω², así que α cae de ${T.alfa1} a ${T.alfa_final} rad/s². En la vista α–t los escalones ᾱ = Δω/Δt del registro siguen la curva continua del simulador.</p><button class="btn" type="button" data-goto="2" data-view="alpha">Ir a t = 2,0 s</button></article>
      <article><div class="n">4</div><h3>Régimen</h3><p>Con ω ≈ ${T.omega_reg} rad/s (${T.rpm_reg} rpm) la punta va a ${T.v_reg} m/s y sufre a<sub>c</sub> ≈ ${T.ac_reg_k}·10³ m/s² (≈ ${T.ac_reg_g} g), aunque α ya sea casi nula. El modelo de α constante habría predicho el régimen en ${T.t_mod_reg} s, no en ${T.t95} s.</p><button class="btn" type="button" data-goto="6" data-view="omega">Ir a t = 6,0 s</button></article>
    </div>
  </section>

  <section class="card full" aria-label="Modelo y parámetros">
    <div class="head"><h2>Modelo detrás de la animación</h2></div>
    <div class="model">
      <div class="eqs">
        <div class="eq" style="--c:var(--ink)">${mm`I\,\dfrac{\mathrm{d}\omega}{\mathrm{d}t} = \tau_m - k\,\omega^2`}&nbsp; par del motor menos arrastre del aire</div>
        <div class="eq" style="--c:var(--omega)">${mm`\omega(t) = \omega_f\tanh\!\left(\tfrac{t}{\tau}\right),\quad \omega_f=\sqrt{\tau_m/k},\quad \tau=\dfrac{I}{\sqrt{\tau_m k}}`}</div>
        <div class="eq" style="--c:var(--theta)">${mm`\theta(t) = \omega_f\,\tau\,\ln\!\left[\cosh\!\left(\tfrac{t}{\tau}\right)\right],\qquad \alpha(t)=\dfrac{\omega_f}{\tau}\,\mathrm{sech}^2\!\left(\tfrac{t}{\tau}\right)`}</div>
        <div class="eq" style="--c:var(--alpha)">${mm`\text{Modelo contrastado: }\ \omega = \alpha_1 t,\quad \theta = \tfrac12\alpha_1 t^2,\quad \alpha_1 = ${T.alfa1.replace(',', '{,}')}\ \mathrm{rad/s^2}`}</div>
      </div>
      <div>
        <table>
          <thead><tr><th>Parámetro</th><th>Valor</th></tr></thead>
          <tbody>
            <tr><td>Momento de inercia ${mm`I`}</td><td>${String(I).replace('.', ',')} kg·m²</td></tr>
            <tr><td>Par del motor ${mm`\tau_m`}</td><td>${String(TAU_M).replace('.', ',')} N·m</td></tr>
            <tr><td>Coef. de arrastre ${mm`k`}</td><td>${(K * 1e5).toFixed(2).replace('.', ',')}·10⁻⁵ N·m·s²</td></tr>
            <tr><td>Velocidad final ${mm`\omega_f`}</td><td>${wf.toFixed(0)} rad/s · ${((wf * 30) / Math.PI).toFixed(0)} rpm</td></tr>
            <tr><td>Constante de tiempo ${mm`\tau`}</td><td>${tau.toFixed(2).replace('.', ',')} s</td></tr>
            <tr><td>Radio de la punta ${mm`r`}</td><td>0,200 m (D = 40,0 cm)</td></tr>
          </tbody>
        </table>
        <p style="margin:10px 0 0">La animación usa la solución exacta de la ecuación; el informe usa el registro cada 0,5 s que exporta el simulador numérico (RK4, Δt = 1 ms), que coincide con ella hasta 10⁻⁶ rad/s. Las flechas tienen longitud relativa al máximo de cada magnitud.</p>
      </div>
    </div>
  </section>
</main>

<footer>
  <b>${AUTOR}</b> · ${CURSO} · Actividad 10: Informe de análisis cinemático rotacional · ${FECHA}.<br>
  Los datos son <b>simulados</b> con parámetros representativos de un ventilador doméstico de 40 cm; no son mediciones. Elaborado con asistencia de IA (Claude, de Anthropic); el estudiante revisó el modelo, los cálculos y las conclusiones.
  Atajos: <b>Espacio</b> reproduce o pausa · <b>← →</b> avanza 0,05 s (con Mayús, 0,5 s) · <b>Inicio</b> vuelve a t = 0.
</footer>

<script>window.SIM = ${JSON.stringify(SIM)};</script>
<script>${fs.readFileSync(path.join(RAIZ, 'src/simulador_cliente.js'), 'utf8')}</script>
</body>
</html>
`;

const destino = path.join(RAIZ, 'entregables', ARCHIVO);
fs.writeFileSync(destino, html);
console.log(`✓ ${ARCHIVO} (${(html.length / 1024).toFixed(0)} KB)`);

// Capturas de control
if (process.argv.includes('--png')) {
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1360, height: 1000 }, deviceScaleFactor: 1 });
  const errores = [];
  page.on('pageerror', (e) => errores.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
  await page.goto('file://' + destino);
  await page.waitForTimeout(400);
  const tmp = path.join(RAIZ, '.preview');
  await page.screenshot({ path: path.join(tmp, 'sim_t0.png'), fullPage: true });
  await page.evaluate(() => window.simulador.seek(0.5));
  await page.screenshot({ path: path.join(tmp, 'sim_t05.png') });
  await page.click('#t-compare + span');
  await page.evaluate(() => window.simulador.seek(2.0));
  await page.click('#view [data-v="alpha"]');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.mouse.move(1100, 700);
  await page.screenshot({ path: path.join(tmp, 'sim_t2_cmp.png') });
  for (const t of [0.93, 6]) {
    await page.evaluate((x) => window.simulador.seek(x), t);
    await page.locator('#stagecard').screenshot({ path: path.join(tmp, `sim_stage_${t}.png`) });
  }
  await page.click('#play');
  await page.waitForTimeout(800);
  await page.click('#play');
  await page.screenshot({ path: path.join(tmp, 'sim_play.png') });
  await page.setViewportSize({ width: 420, height: 900 });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(tmp, 'sim_movil.png'), fullPage: true });
  await browser.close();
  console.log(errores.length ? `⚠ errores en consola: ${errores.join(' | ')}` : 'Sin errores en consola');
}
