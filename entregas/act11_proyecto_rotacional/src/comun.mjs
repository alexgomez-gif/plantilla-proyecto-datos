// Utilidades compartidas por las tres plantillas del ACT11 (HTML -> PDF).
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { icon } from './ilustraciones.mjs';

const require = createRequire(import.meta.url);
const katex = require('katex');

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const R = JSON.parse(fs.readFileSync(path.join(RAIZ, 'datos/resultados.json'), 'utf8'));
export const N = R.num;
export const T = R.txt;

export const AUTOR = 'Alex Gómez';
export const CURSO = 'Física General';
export const FECHA = '6 de diciembre de 2026';
export const INSTITUCION = 'Escuela Superior de Empresa, Ingeniería y Tecnología (ESEIT)';
export const ARCHIVO_INFORME = 'ACT11_ProyectoRotacional_AlexGomez.pdf';

const macros = { '\\u': '\\,\\mathrm{#1}', '\\dd': '\\mathrm{d}' };
const render = (src, display) => katex.renderToString(src, { throwOnError: true, displayMode: display, macros, strict: false });

// Etiquetas de plantilla: m`...` en línea, M`...` en bloque (texto LaTeX crudo)
export const m = (s, ...v) => render(String.raw({ raw: s.raw }, ...v), false);
export const M = (s, ...v) => render(String.raw({ raw: s.raw }, ...v), true);

// Magnitud con unidad (no se separa al final de línea)
export const q = (num, unidad) => `<span class="q">${num}&#8239;${unidad}</span>`;
// Conector en negrita (se cuentan en la revisión de la Fase 3)
export const con = (t) => `<b class="con" data-con="${t.toLowerCase()}">${t}</b>`;

export function cabeza(titulo) {
  const nm = (p) => `../node_modules/${p}`;
  const fuentes = [
    'katex/dist/katex.min.css',
    '@fontsource/source-serif-4/400.css',
    '@fontsource/source-serif-4/400-italic.css',
    '@fontsource/source-serif-4/600.css',
    '@fontsource/source-serif-4/700.css',
    '@fontsource/fraunces/400.css',
    '@fontsource/fraunces/500.css',
    '@fontsource/fraunces/600.css',
    '@fontsource/fraunces/600-italic.css',
    '@fontsource/fraunces/700.css',
  ]
    .map((p) => `<link rel="stylesheet" href="${nm(p)}">`)
    .join('\n');
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${titulo}</title>
<meta name="author" content="${AUTOR}">
${fuentes}
<link rel="stylesheet" href="../src/estilos.css">
</head><body>`;
}

export const pie = () => '</body></html>';

export function topbar(doc, sub, tabs, activa) {
  const t = tabs
    .map(([id, n, lab]) => `<a href="#${id}" class="${id === activa ? 'on' : ''}"><b>${n}</b>${lab}</a>`)
    .join('');
  return `<div class="topbar"><div class="doc"><span class="logo">${icon.rotor()}</span>${doc} <small>${sub}</small></div><nav class="tabs">${t}</nav></div>`;
}

export function footer(izq, n, total) {
  return `<div class="footer"><span>${izq}</span><span class="pg">Página <i>${n}</i> de ${total}</span></div>`;
}

export function seccion(id, num, kicker, titulo, meta = '') {
  return `<header class="sec" id="${id}"><div class="sec-num">${num}</div><div><div class="sec-kicker">${kicker}</div><h2>${titulo}</h2></div>${meta ? `<div class="sec-meta">${meta}</div>` : ''}</header>`;
}

export const ok = (t) => `<span class="pill-ok">${icon.check()}${t}</span>`;
export const warn = (t) => `<span class="pill-warn">${t}</span>`;
export const bad = (t) => `<span class="pill-bad">${t}</span>`;

// Las etiquetas en versalitas (text-transform: uppercase) convertirían α en "Α";
// se protege cada letra griega con un span sin transformación.
export function fixGreek(html) {
  const wrap = (t) => t.replace(/([\u0370-\u03FF])/g, '<span style="text-transform:none">$1</span>');
  return html
    .replace(/(class="(?:tag|lab|sec-kicker|kick)"[^>]*>)([^<]*)/g, (_, a, b) => a + wrap(b))
    .replace(/(<small>)([^<]*)/g, (_, a, b) => a + wrap(b));
}

// Datos de la actividad 11
export const ACTIVIDAD = 'Actividad 11';
export const MOMENTO = 'Momento 7';
export const PIE = `${AUTOR} · ${CURSO} · Actividad 11 · Momento 7`;

// Lectura de figuras SVG de Matplotlib para incrustarlas en línea
export const svgFig = (nombre) =>
  fs
    .readFileSync(path.join(RAIZ, 'figuras', nombre), 'utf8')
    .replace(/<\?xml[^>]*>/, '')
    .replace(/<!DOCTYPE[^>]*>/, '')
    .replace(/<metadata>[\s\S]*?<\/metadata>/, '');
