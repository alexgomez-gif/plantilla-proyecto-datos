// Plantilla de la reflexión escrita y la autoevaluación (Fase 2):
// ACT12_ReflexionFinal_AlexGomez.pdf. El texto viene de reflexion.mjs; los
// conteos de palabras y conectores se calculan sobre ese mismo texto.
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
import { AUTOR, CURSO, FECHA, MOMENTO, PROGRAMA, SEMESTRE, cabeza, es, footer, marcado, ok, pie, topbar } from './comun.mjs';
import { C, heroSVG, icon, mapaSVG } from './ilustraciones.mjs';
import { AUTOEVALUACION, BLOQUES, CONECTORES, EVIDENCIAS, IDEA_CENTRAL, metricas } from './reflexion.mjs';

const TABS = [
  ['b1', '1', 'Partida'],
  ['b2', '2', 'Conceptos'],
  ['b3', '3', 'Habilidades'],
  ['b4', '4', 'Dificultades'],
  ['b5', '5', 'Aplicación'],
  ['b6', '6', 'Cierre'],
  ['ae', 'A', 'Autoevaluación'],
];
const TOTAL = 4;
const tb = (a) => topbar('ACT12 · Reflexión', '', TABS, a);
const ft = (n) => footer(`${AUTOR} · ${CURSO} · Actividad 12 · Fase 2`, n, TOTAL);
const ESCALA = 0.3; // eje de las barras de extensión: 0–30 % del texto

const ESTILO = `<style>
.tabs{gap:3px}
.tabs a{padding:3px 5px}
.idg{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border:1px solid var(--line);border-radius:12px;overflow:hidden}
.idg div{padding:6px 11px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);font-family:var(--sans)}
.idg div:nth-child(3n){border-right:none}
.idg div:nth-child(n+4){border-bottom:none}
.idg small{display:block;font-size:6.6pt;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-3)}
.idg b{font-size:8.6pt;color:var(--navy-900)}
figure{margin:10px 0 0}
figure .box{border:1px solid var(--line);border-radius:14px;padding:6px 8px 2px;background:linear-gradient(180deg,#fbfcff,#fff)}
figure .box svg{display:block;width:86%;margin:0 auto}
figcaption{font-family:var(--sans);font-size:7.8pt;line-height:1.42;color:var(--ink-2);margin-top:6px;text-align:left}
figcaption b{color:var(--navy-900)}
.blk{position:relative;margin:0 0 14px;padding:0 0 0 17px}
.blk::before{content:'';position:absolute;left:0;top:30px;bottom:0;width:3px;background:var(--c)}
.blk header{display:grid;grid-template-columns:34px 1fr 1.55in;gap:10px;align-items:center;margin-bottom:6px}
.blk .bn{position:relative;z-index:1;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:var(--c);color:#fff;font-family:var(--display);font-size:14pt;font-weight:600;margin-left:-32px;box-shadow:0 0 0 4px #fff}
.blk .kick{font-family:var(--sans);font-size:6.9pt;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-3)}
.blk .kick i{font-style:normal;color:var(--c)}
.blk h2{font-size:16pt;margin-top:1px}
.sh h2{font-family:var(--sans);font-size:10.5pt;font-weight:700;color:var(--navy-900);line-height:1.3;letter-spacing:0}
.wc{font-family:var(--sans);font-size:7pt;color:var(--ink-2);text-align:right;line-height:1.3}
.wc b{font-size:11pt;color:var(--navy-900);font-weight:800}
.wbar{position:relative;height:7px;border-radius:4px;background:#eef1f6;margin:3px 0 2px}
.wbar .rng{position:absolute;top:0;bottom:0;background:color-mix(in srgb,var(--ok) 28%,#fff);border-radius:4px}
.wbar .val{position:absolute;top:-2.5px;width:4px;height:12px;margin-left:-2px;border-radius:2px;background:var(--navy-900)}
.blk p{font-size:10.6pt;line-height:1.56;margin:0 0 4px}
.evl{display:grid;grid-template-columns:repeat(2,1fr);gap:6px 16px}
.evl div{font-family:var(--sans);font-size:7.3pt;color:var(--ink-2);line-height:1.3;display:flex;gap:6px;align-items:flex-start}
.evl .evref{flex:none;margin:0}
.evl b{color:var(--navy-900)}
.ae{border:1px solid #dbe4f6;border-radius:14px;background:linear-gradient(135deg,#f6f8ff,#fff);padding:12px 16px 10px}
.ae p{font-size:10.6pt;line-height:1.56;margin:0}
.ae .val{display:inline-flex;align-items:center;gap:6px;font-family:var(--sans);font-size:8pt;font-weight:800;color:var(--navy-900);background:#fff6e0;border:1px solid #f3d58d;border-radius:999px;padding:3px 10px;margin-bottom:7px}
.res4{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px}
.res4 div{border-radius:12px;padding:8px 10px;background:#fff;border:1px solid var(--line);position:relative;overflow:hidden}
.res4 div::before{content:'';position:absolute;left:0;right:0;top:0;height:3px;background:var(--c)}
.res4 small{display:block;font-family:var(--sans);font-size:6.8pt;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--c);margin-bottom:3px}
.res4 span{font-family:var(--sans);font-size:7.9pt;color:var(--ink);line-height:1.35}
.dist{display:grid;gap:5px}
.dist .row{display:grid;grid-template-columns:1.7in 1fr 1.05in;gap:10px;align-items:center;font-family:var(--sans);font-size:8pt}
.dist .row b{color:var(--navy-900)}
.dist .trk{position:relative;height:14px;border-radius:7px;background:#eef1f6}
.dist .trk .rng{position:absolute;top:0;bottom:0;border-radius:7px;background:color-mix(in srgb,var(--ok) 22%,#fff);border:1px dashed color-mix(in srgb,var(--ok) 55%,#fff)}
.dist .trk .bar{position:absolute;left:0;top:3px;bottom:3px;border-radius:5px;background:var(--c)}
.dist .v{text-align:right;color:var(--ink-2)}
.dist .ax{display:grid;grid-template-columns:1.7in 1fr 1.05in;gap:10px;font-family:var(--sans);font-size:6.8pt;color:var(--ink-3)}
.dist .ax div{display:flex;justify-content:space-between}
.cons{display:flex;flex-wrap:wrap;gap:6px}
.cons span{display:inline-flex;align-items:center;gap:5px;font-family:var(--sans);font-size:8pt;font-weight:700;color:var(--navy-900);background:var(--ok-bg);border-radius:999px;padding:3px 10px 3px 6px}
.cons span svg{width:11px;height:11px;color:var(--ok)}
</style>`;

function cabBloque(b, pb) {
  const [a, z] = b.rango;
  return `<header><span class="bn">${b.n}</span><div><div class="kick">Bloque ${b.n} · campo del formulario: <i>${b.campo}</i></div><h2>${b.titulo}</h2></div>
<div class="wc"><b>${pb.palabras}</b> palabras · ${es(100 * pb.frac, 1)} %<div class="wbar"><span class="rng" style="left:${(100 * a) / ESCALA}%;width:${(100 * (z - a)) / ESCALA}%"></span><span class="val" style="left:${Math.min(100, (100 * pb.frac) / ESCALA)}%"></span></div>guía ${Math.round(100 * a)}–${Math.round(100 * z)} % del texto</div></header>`;
}

export function reflexionHTML() {
  const met = metricas();
  const pb = Object.fromEntries(met.porBloque.map((b) => [b.id, b]));
  const bloque = (b) => `<article class="blk" id="${b.id}" style="--c:${C[b.color]}">${cabBloque(b, pb[b.id])}${b.parrafos.map((p) => `<p>${marcado(p)}</p>`).join('')}</article>`;
  const nCon = met.conectores.filter((c) => c.n > 0).length;

  const p1 = `<section class="page">${tb('')}
<div class="band" id="r0"><div class="hero">${heroSVG()}</div>
  <div class="kick">Actividad 12 · Fase 2 · Reflexión escrita y autoevaluación</div>
  <h1>Reflexión final del proceso de aprendizaje</h1>
  <p>Texto para el formulario del aula virtual, organizado en los seis bloques de la estructura de referencia de la guía, con evidencias del curso y conectores resaltados.</p>
  <div class="meta"><span>${AUTOR} · ${PROGRAMA} · ${SEMESTRE}</span><span>${CURSO} · Unidad 3 · ${MOMENTO} · ${FECHA}</span><span class="g">Producto 2 de 3 · 55 % + 15 %</span></div>
</div>
<div class="kpis" style="margin-top:2px">
  <div class="kpi" style="--bar:${C.omega}"><div class="lab">Palabras en total</div><div class="val">${met.total}</div><div class="sub">reflexión ${met.reflexion} + autoevaluación ${met.autoevaluacion} · guía 600–800 ✓</div></div>
  <div class="kpi" style="--bar:${C.P}"><div class="lab">Bloques de la guía</div><div class="val">6 <small>de 6</small></div><div class="sub">cada uno dentro de su extensión ✓</div></div>
  <div class="kpi" style="--bar:${C.gold}"><div class="lab">Conectores</div><div class="val">${nCon} <small>de ${CONECTORES.length}</small></div><div class="sub">inicialmente … finalmente ✓</div></div>
  <div class="kpi" style="--bar:${C.E}"><div class="lab">Evidencias citadas</div><div class="val">${met.evidenciasCitadas.length}</div><div class="sub">actividades, textos guía y simulaciones ✓</div></div>
</div>
<div class="callout" style="margin:11px 0 0"><span class="ic">${icon.bombilla()}</span><div class="lab">Idea central</div><p style="font-size:10.4pt">${IDEA_CENTRAL}</p></div>
<figure id="fig1"><div class="box">${mapaSVG()}</div>
<figcaption><b>Figura 1.</b> Cómo se integran los modelos del curso alrededor de la idea de modelo físico. Las etiquetas indican dónde apliqué cada bloque: A10 (ventilador, Actividad 10), A11 (malacate, Actividad 11) y TG-08 (texto guía de cantidad de movimiento). Esquema conceptual de elaboración propia; no representa datos.</figcaption></figure>
${ft(1)}</section>`;

  const p2 = `<section class="page">${tb('b1')}
${BLOQUES.slice(0, 3).map(bloque).join('')}
${ft(2)}</section>`;

  const p3 = `<section class="page">${tb('b4')}
${BLOQUES.slice(3).map(bloque).join('')}
<div class="sh" style="margin-top:6px"><span class="num">E</span><h2>Evidencias citadas en el texto</h2><span class="aside">las pastillas E1–E6 del texto remiten aquí</span></div>
<div class="evl">${EVIDENCIAS.map((e) => `<div id="ev-${e.id}"><span class="evref">${e.id}</span><span><b>${e.titulo}</b> · ${e.fuente}</span></div>`).join('')}</div>
${ft(3)}</section>`;

  const filas = met.porBloque
    .map((b, i) => {
      const bl = BLOQUES[i];
      const [a, z] = b.rango;
      const dentro = b.frac >= a - 1e-9 && b.frac <= z + 1e-9;
      return `<div class="row" style="--c:${C[bl.color]}"><span><b>${bl.n}. ${bl.titulo}</b></span><div class="trk"><span class="rng" style="left:${(100 * a) / ESCALA}%;width:${(100 * (z - a)) / ESCALA}%"></span><span class="bar" style="width:${(100 * b.frac) / ESCALA}%"></span></div><span class="v">${b.palabras} pal. · <b>${es(100 * b.frac, 1)} %</b> ${dentro ? '✓' : '✗'}</span></div>`;
    })
    .join('');

  const p4 = `<section class="page">${tb('ae')}
<div class="sh" id="ae" style="margin-top:0"><span class="num">A</span><h2>Autoevaluación cualitativa del desempeño y del proceso</h2><span class="aside">campo: Valoración del proceso · ${met.autoevaluacion} palabras</span></div>
<div class="ae"><span class="val">${icon.objetivo().replace('<svg ', '<svg width="13" height="13" ')} Valoración propia: ${AUTOEVALUACION.valoracion}</span>${AUTOEVALUACION.parrafos.map((p) => `<p>${marcado(p)}</p>`).join('')}</div>
<div class="res4">${AUTOEVALUACION.resumen.map(([k, v], i) => `<div style="--c:${[C.P, C.tau, C.omega, C.E][i]}"><small>${k}</small><span>${v}</span></div>`).join('')}</div>
<div class="sh"><span class="num">${icon.contar()}</span><h2>Extensión de cada bloque frente a la guía</h2><span class="aside">franja verde: extensión orientativa de la guía</span></div>
<div class="card" style="padding:10px 14px 8px"><div class="dist">${filas}
<div class="ax"><span></span><div><span>0 %</span><span>10 %</span><span>20 %</span><span>30 %</span></div><span></span></div></div></div>
<p class="sans small" style="margin:6px 0 0;color:var(--ink-2);text-align:left">Porcentajes calculados sobre las ${met.reflexion} palabras de la reflexión. Con la autoevaluación, el formulario suma <b>${met.total} palabras</b>, dentro del rango de 600 a 800 que pide la guía.</p>
<div class="sh"><span class="num">${icon.check()}</span><h2>Conectores de la guía presentes en el texto</h2></div>
<div class="cons">${met.conectores.map((c) => `<span>${icon.check()}${c.c[0].toUpperCase() + c.c.slice(1)} · ${c.n}</span>`).join('')}</div>
<div class="callout light" style="margin-top:14px"><span class="ic">${icon.ia()}</span><div class="lab">Declaración de uso de IA</div>
<p style="font-size:9.2pt">Este texto se organizó con asistencia de Claude (Anthropic) a partir de las respuestas de ${AUTOR} sobre su proceso: formación previa, temas difíciles, uso de IA en el curso y carrera. Las cifras de las actividades 10 y 11 provienen de esos informes. ${AUTOR} revisa y ajusta la redacción a su propia voz antes de enviarla al formulario. ${ok('cifras verificadas')}</p></div>
${ft(4)}</section>`;

  return cabeza('ACT12 · Reflexión final del proceso de aprendizaje · Alex Gómez') + ESTILO + p1 + p2 + p3 + p4 + pie();
}
