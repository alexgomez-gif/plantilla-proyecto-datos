// Genera el simulador interactivo del malacate (un único HTML autónomo, sin conexión):
//   entregables/ACT11_SimuladorInteractivo_AlexGomez.html
// Usa los mismos parámetros que src/modelo_malacate.py y que el informe.
// Uso: node src/simulador_html.mjs [--png]
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { AUTOR, CURSO, FECHA, N, RAIZ, T } from './comun.mjs';

const require = createRequire(import.meta.url);
const katex = require('katex');
const ARCHIVO = 'ACT11_SimuladorInteractivo_AlexGomez.html';

// Fórmulas en MathML nativo: se ven en cualquier navegador moderno sin cargar nada
const mm = (s, ...v) => katex.renderToString(String.raw({ raw: s.raw }, ...v), { output: 'mathml', throwOnError: true });

// ------------------------------------------------------------------ parámetros (fuente única: el modelo en Python)
const py = fs.readFileSync(path.join(RAIZ, 'src/modelo_malacate.py'), 'utf8');
const leer = (patron, nombre) => {
  const m = py.match(patron);
  if (!m) throw new Error(`No se encontró ${nombre} en modelo_malacate.py`);
  return Number(m[1]);
};
const cte = (nombre) => leer(new RegExp(`^${nombre}\\s*=\\s*([0-9.eE+-]+)`, 'm'), nombre);
const etaRed = (clave) => leer(new RegExp(`^ETA_REDUCTOR\\s*=.*"${clave}":\\s*([0-9.]+)`, 'm'), `ETA_REDUCTOR.${clave}`);

const P = {
  g: cte('G'),
  m: cte('MASA'),
  h: cte('ALTURA'),
  r: cte('RADIO'),
  rpm: cte('N_MOTOR'),
  pnom: cte('P_NOMINAL'),
  i: cte('RELACION'),
  jm: cte('J_ROTOR') + cte('J_FRENO'),
  it: N.i_t,
  tr: cte('T_RAMPA'),
  etam: cte('ETA_MOTOR'),
  etac: cte('ETA_TAMBOR') * cte('ETA_POLEA'),
  etar: { actual: etaRed('actual'), mejora: etaRed('mejora'), ideal: etaRed('ideal') },
  ciclos: cte('CICLOS_DIA'),
  dias: cte('DIAS_ANIO'),
  tarifa: cte('TARIFA'),
  criterio: 0.8,
};
P.wm = (P.rpm * Math.PI) / 30;
P.v = (P.wm / P.i) * P.r;
P.taunom = P.pnom / P.wm;

// Comprobación cruzada con los resultados del informe
const tauReg = (P.m * P.g * P.r) / (P.etac * P.i * P.etar.actual);
if (Math.abs(tauReg - N.esc.actual.tau_reg) > 1e-6) throw new Error('El simulador no reproduce el torque de régimen del informe');

let semilla = 11;
const rnd = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646;
const stars = Array.from({ length: 60 }, () => [+rnd().toFixed(3), +(rnd() * 0.55).toFixed(3), +(0.4 + rnd() * 1.1).toFixed(2)]);

const SIM = { P, stars };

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

const es = (x, d = 1) => x.toFixed(d).replace('.', ',');

const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="author" content="${AUTOR}">
<meta name="description" content="Simulador interactivo de un malacate eléctrico de obra: torque, inercia, potencia y energía de una izada, con reductor de sin fin o helicoidal. Física General, Actividad 11.">
<title>Malacate de obra · Simulador interactivo · ${AUTOR}</title>
<style>${fuentes}
${fs.readFileSync(path.join(RAIZ, 'src/simulador.css'), 'utf8')}</style>
</head>
<body>
<header class="top">
  <div class="wrap">
    <div>
      <div class="kick">Actividad 11 · Material complementario del informe</div>
      <h1>Malacate eléctrico de obra: simulador interactivo</h1>
      <p>Ice el balde cuatro pisos (12 m) y observe en vivo el torque que exige el motor, la potencia que toma de la red y a dónde se va la energía. Cambie el reductor, la carga o la rampa de arranque y compare.</p>
    </div>
    <div class="chips"><span class="chip">${AUTOR}</span><span class="chip">${CURSO} · Unidad 3</span><span class="chip">${FECHA}</span><span class="chip g">Datos estimados</span></div>
  </div>
</header>

<main>
  <section class="card stagecard" id="stagecard" aria-label="Animación del malacate">
    <div class="stage">
      <canvas id="stage" role="img" aria-label="Malacate en vista frontal: tambor que gira y enrolla el cable, polea de reenvío en la torre y balde que sube cuatro pisos, con las fuerzas sobre la carga."></canvas>
      <div class="hud" aria-hidden="true"><span>t = <b id="o-hud-t">0,0</b> s</span><span>y = <b id="o-hud-y">0,00</b> m</span><span>tambor <b id="o-hud-n">0,0</b> rpm</span></div>
      <div class="legend-v" aria-hidden="true"><span><i style="background:#ff8a8a"></i>T</span><span><i style="background:#e7efff"></i>mg</span><span><i style="background:#2ee6b6"></i>v</span><span><i style="background:#ffb36b"></i>τ</span></div>
      <button class="playbig" id="playbig" type="button">${ic.play}Izar el balde</button>
    </div>
    <div class="controls">
      <div class="row">
        <button class="btn primary" id="play" type="button" aria-pressed="false">${ic.play}<span>Reproducir</span></button>
        <button class="btn" id="reset" type="button" aria-label="Volver a t = 0">${ic.reset}</button>
        <span class="lbl" style="margin-left:6px">Velocidad</span>
        <div class="seg" id="speed" role="group" aria-label="Velocidad de reproducción">
          <button type="button" data-v="4" aria-pressed="false">4×</button>
          <button type="button" data-v="2" aria-pressed="true">2×</button>
          <button type="button" data-v="1" aria-pressed="false">1×</button>
          <button type="button" data-v="0.25" aria-pressed="false">¼×</button>
        </div>
      </div>
      <div class="scrub">
        <div class="zones" aria-hidden="true" id="zones"></div>
        <input type="range" id="scrub" min="0" max="25" step="0.01" value="0" aria-label="Instante de la izada (s)">
        <div class="ticks abs" aria-hidden="true" id="ticks"></div>
        <div class="zone-labels" aria-hidden="true" id="zlabels"></div>
      </div>
      <div class="row">
        <span class="lbl">Reductor</span>
        <div class="seg red" id="red" role="group" aria-label="Tipo de reductor">
          <button type="button" data-v="actual" aria-pressed="true">Sin fin · η = ${es(P.etar.actual, 2)}</button>
          <button type="button" data-v="mejora" aria-pressed="false">Helicoidal · η = ${es(P.etar.mejora, 2)}</button>
          <button type="button" data-v="ideal" aria-pressed="false">Ideal (sin pérdidas)</button>
        </div>
      </div>
      <div class="sliders">
        <label class="sl"><span>Masa de la carga</span><input type="range" id="masa" min="100" max="450" step="5" value="${P.m}"><b><span id="o-masa">${P.m}</span> kg</b></label>
        <label class="sl"><span>Rampa del variador</span><input type="range" id="rampa" min="0.2" max="3" step="0.1" value="${P.tr}"><b><span id="o-rampa">${es(P.tr)}</span> s</b></label>
      </div>
      <div class="row" style="gap:18px">
        <label class="tog"><input type="checkbox" id="t-vectors" checked><span></span>Fuerzas y torques</label>
        <label class="tog"><input type="checkbox" id="t-compare" checked><span></span>Curvas de los otros reductores</label>
        <label class="tog"><input type="checkbox" id="t-zoom"><span></span>Ampliar el arranque (0–3 s)</label>
      </div>
    </div>
  </section>

  <div style="display:grid;gap:20px;align-content:start">
    <section class="card" aria-label="Lecturas instantáneas">
      <div class="head"><h2>Lecturas instantáneas</h2><span style="font-size:12px;color:var(--ink-3)">eje del motor y carga</span></div>
      <div class="readouts" aria-live="off">
        ${tile('tau', 'var(--tau)', 'Torque del motor', 'τ<sub>m</sub>', 'N·m', mm`\tau_m = J_m\alpha_m + \tfrac{\tau_{\text{red}}}{i\,\eta_r}`, '<span id="o-taupct">0</span> % del nominal')}
        ${tile('pe', 'var(--P)', 'Potencia eléctrica', 'P<sub>e</sub>', 'W', mm`P_e = \tau_m\omega_m/\eta_m`, 'útil mgv: <span id="o-pu">0</span> W')}
        ${tile('wm', 'var(--omega)', 'Vel. angular motor', 'ω<sub>m</sub>', 'rad/s', mm`\omega_m = i\,\omega_t = i\,v/r`, '<span id="o-rpm">0</span> rpm')}
        ${tile('T', '#ec4647', 'Tensión del cable', 'T', 'N', mm`T = m(g+a)`, 'a = <span id="o-a">0</span> m/s²')}
        ${tile('K', 'var(--theta)', 'Energía cinética', 'K', 'J', mm`K = \textstyle\sum \tfrac12 J\omega^2 + \tfrac12 mv^2`, '<span id="o-kpct">0</span> % en el rotor')}
        ${tile('E', 'var(--E)', 'Energía consumida', 'E<sub>e</sub>', 'kJ', mm`E_e = \int P_e\,\mathrm{d}t`, 'de <span id="o-Etot">0</span> kJ por izada')}
        ${tile('U', 'var(--v)', 'Energía potencial', 'ΔU', 'kJ', mm`\Delta U = mgy`, 'y = <span id="o-y">0</span> m')}
        ${tile('eta', 'var(--mejora)', 'Rendimiento', 'η', '%', mm`\eta = \eta_m\,\eta_r\,\eta_c`, 'en régimen · por izada <span id="o-etaciclo">0</span> %')}
      </div>
    </section>

    <section class="card" aria-label="Gráfica en vivo">
      <div class="head">
        <h2>Gráfica en vivo</h2>
        <div class="seg" id="view" role="group" aria-label="Magnitud representada">
          <button type="button" data-v="tau" aria-pressed="true">τ–t</button>
          <button type="button" data-v="pe" aria-pressed="false">P–t</button>
          <button type="button" data-v="E" aria-pressed="false">E–t</button>
        </div>
      </div>
      <div class="plotwrap"><canvas id="plot" role="img" aria-label="Gráfica de la magnitud elegida frente al tiempo para el reductor seleccionado y, en tenue, para los otros. Pase el cursor para leer valores; haga clic para saltar a ese instante."></canvas><div class="tip" id="tip" hidden></div></div>
      <div class="plotlegend" id="plotlegend"></div>
      <div class="verdict ok" id="verdict" role="status"></div>
    </section>
  </div>

  <section class="card full" aria-label="Destino de la energía">
    <div class="head"><h2>Destino de la energía de una izada</h2><span style="font-size:12px;color:var(--ink-3)" id="ebar-sub"></span></div>
    <div class="elegend"><span><i style="background:var(--P)"></i>útil (mgh)</span><span><i style="background:var(--actual)"></i>reductor</span><span><i style="background:var(--motor)"></i>motor</span><span><i style="background:var(--E)"></i>tambor y polea</span></div>
    <div class="ebars" id="ebars"></div>
    <p class="enote" id="enote"></p>
  </section>

  <section class="card full" aria-label="Qué observar">
    <div class="head"><h2>Qué observar · recorrido guiado</h2><span style="font-size:12px;color:var(--ink-3)">cada botón prepara la simulación</span></div>
    <div class="obs">
      <article><div class="n">1</div><h3>El pico de arranque</h3><p>Durante la rampa, el motor acelera su propio rotor (α<sub>m</sub> = ${T.alfa_m} rad/s²) además de la carga: el torque sube a ${T.actual_tau_arr} N·m, el ${T.actual_tau_arr_pct} % del nominal. Acorte la rampa y vea cómo crece el pico.</p><button class="btn" type="button" data-goto="0.6" data-red="actual" data-view="tau" data-zoom="1">Ir a t = 0,6 s</button></article>
      <article><div class="n">2</div><h3>Régimen sin margen</h3><p>Con el sin fin, en crucero el motor entrega ${T.actual_tau_reg} N·m (${T.actual_tau_reg_pct} % del nominal): no cumple el criterio del 80 %. El 38 % de la potencia se pierde en el reductor.</p><button class="btn" type="button" data-goto="10" data-red="actual" data-view="tau">Ir al régimen</button></article>
      <article><div class="n">3</div><h3>Cambiar el reductor</h3><p>Con el helicoidal, el mismo motor baja a ${T.mejora_tau_reg} N·m (${T.mejora_tau_reg_pct} %) y cada izada consume ${T.mejora_E_p_e} kJ en lugar de ${T.actual_E_p_e} kJ. En la vista P–t compare las áreas bajo las curvas.</p><button class="btn" type="button" data-goto="12" data-red="mejora" data-view="pe">Comparar en P–t</button></article>
      <article><div class="n">4</div><h3>Carga máxima</h3><p>Suba la masa hasta que el torque de régimen toque el nominal: ≈ ${T.actual_m_max} kg con el sin fin y ≈ ${T.mejora_m_max} kg con el helicoidal. El reductor fija la capacidad del malacate.</p><button class="btn" type="button" data-goto="10" data-red="actual" data-view="tau" data-masa="260">Probar con 260 kg</button></article>
    </div>
  </section>

  <section class="card full" aria-label="Modelo y parámetros">
    <div class="head"><h2>Modelo detrás de la animación</h2></div>
    <div class="model">
      <div class="eqs">
        <div class="eq" style="--c:#ec4647">${mm`T - mg = ma \;\Rightarrow\; T = m\,(g+a)`}&nbsp; carga, +y hacia arriba</div>
        <div class="eq" style="--c:var(--tau)">${mm`\tau_{\text{red}} = I_t\,\alpha_t + \dfrac{T\,r}{\eta_c},\qquad \tau_m - \dfrac{\tau_{\text{red}}}{i\,\eta_r} = J_m\,\alpha_m`}</div>
        <div class="eq" style="--c:var(--omega)">${mm`v = \omega_t r,\quad a = \alpha_t r,\quad \omega_m = i\,\omega_t,\quad \alpha_m = i\,\alpha_t`}&nbsp; perfil trapezoidal de v</div>
        <div class="eq" style="--c:var(--P)">${mm`P_e = \dfrac{\tau_m\,\omega_m}{\eta_m},\qquad E_e = \int_0^{t_f} P_e\,\mathrm{d}t = \Delta U + E_{\text{pérd}}`}</div>
      </div>
      <div>
        <table>
          <thead><tr><th>Parámetro</th><th>Valor</th></tr></thead>
          <tbody>
            <tr><td>Motor ${mm`P_{\text{nom}},\ n_m`}</td><td>${es(P.pnom / 1000)} kW · ${P.rpm} rpm (${es(P.wm)} rad/s)</td></tr>
            <tr><td>Torque nominal ${mm`\tau_{\text{nom}}`}</td><td>${es(P.taunom)} N·m</td></tr>
            <tr><td>Inercia rotor + freno ${mm`J_m`}</td><td>${es(P.jm, 4)} kg·m²</td></tr>
            <tr><td>Relación ${mm`i`} · radio ${mm`r`}</td><td>${P.i} · ${es(P.r, 3)} m</td></tr>
            <tr><td>Inercia del tambor ${mm`I_t`}</td><td>${T.i_t} kg·m²</td></tr>
            <tr><td>Rendimientos ${mm`\eta_m,\ \eta_c`}</td><td>${es(P.etam, 2)} · ${es(P.etac, 3)}</td></tr>
            <tr><td>Altura · rapidez de crucero</td><td>${es(P.h)} m · ${es(P.v, 3)} m/s</td></tr>
          </tbody>
        </table>
        <p style="margin:10px 0 0">Las cifras coinciden con el informe (${T.actual_tau_reg} N·m y ${T.actual_E_p_e} kJ con 250 kg, sin fin y rampa de 0,8 s). La energía por izada se integra con Δt = 5 ms. Los datos son estimados a partir de valores típicos de catálogo, no mediciones.</p>
      </div>
    </div>
  </section>
</main>

<footer>
  <b>${AUTOR}</b> · ${CURSO} · Actividad 11: Proyecto integrador de dinámica y energía rotacional · ${FECHA}.<br>
  Datos <b>estimados</b> para un malacate representativo de 2,2 kW; no son mediciones. Elaborado con asistencia de IA (Claude, de Anthropic); el estudiante revisó el modelo, los cálculos y las conclusiones.
  Atajos: <b>Espacio</b> reproduce o pausa · <b>← →</b> avanza 0,1 s (con Mayús, 1 s) · <b>Inicio</b> vuelve a t = 0.
</footer>

<script>window.SIM = ${JSON.stringify(SIM)};</script>
<script>${fs.readFileSync(path.join(RAIZ, 'src/simulador_cliente.js'), 'utf8')}</script>
</body>
</html>
`;

const destino = path.join(RAIZ, 'entregables', ARCHIVO);
fs.mkdirSync(path.dirname(destino), { recursive: true });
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
  await page.evaluate(() => window.simulador.seek(0.6));
  await page.screenshot({ path: path.join(tmp, 'sim_t06.png') });
  await page.evaluate(() => window.simulador.seek(12));
  await page.click('#red [data-v="mejora"]');
  await page.click('#view [data-v="pe"]');
  await page.mouse.move(1100, 640);
  await page.screenshot({ path: path.join(tmp, 'sim_t12_mejora.png') });
  const lect = await page.evaluate(() => window.simulador.lecturas());
  console.log('Lecturas a t = 12 s (helicoidal):', JSON.stringify(lect));
  await page.click('#red [data-v="actual"]');
  await page.evaluate(() => window.simulador.seek(10));
  console.log('Lecturas a t = 10 s (sin fin):', JSON.stringify(await page.evaluate(() => window.simulador.lecturas())));
  await page.locator('#stagecard').screenshot({ path: path.join(tmp, 'sim_stage_10.png') });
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
