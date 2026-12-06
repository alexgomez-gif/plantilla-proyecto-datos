// Utilidades compartidas por las tres plantillas del ACT12 (HTML -> PDF).
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
import path from 'path';
import { fileURLToPath } from 'url';
import { icon } from './ilustraciones.mjs';

export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const AUTOR = 'Alex Gómez';
export const CURSO = 'Física General';
export const PROGRAMA = 'Ingeniería de Datos e Inteligencia Artificial';
export const SEMESTRE = '3.er semestre';
export const FECHA = '6 de diciembre de 2026';
export const ACTIVIDAD = 'Actividad 12';
export const MOMENTO = 'Momento 8';

export const ARCHIVOS = {
  plan: 'ACT12_Fase1_PlanBreve_AlexGomez.pdf',
  reflexion: 'ACT12_ReflexionFinal_AlexGomez.pdf',
  revision: 'ACT12_Fase3_RevisionYEnvio_AlexGomez.pdf',
  texto: 'ACT12_TextoParaFormulario_AlexGomez.txt',
  unido: 'ACT12_EntregaCompleta_AlexGomez.pdf',
};

export const es = (x, d = 0) => x.toFixed(d).replace('.', ',');

export function cabeza(titulo) {
  const nm = (p) => `../node_modules/${p}`;
  const fuentes = [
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
  return `<div class="topbar"><div class="doc"><span class="logo">${icon.objetivo()}</span>${doc} <small>${sub}</small></div><nav class="tabs">${t}</nav></div>`;
}

// Numeración de páginas. En el PDF unido, cada documento empieza donde terminó
// el anterior y el total es el del conjunto (build.mjs llama a paginacion()).
let PAG = { desde: 0, total: 0 };
export function paginacion(desde = 0, total = 0) {
  PAG = { desde, total };
}

export function footer(izq, n, total) {
  return `<div class="footer"><span>${izq}</span><span class="pg">Página <i>${n + PAG.desde}</i> de ${PAG.total || total}</span></div>`;
}

export const ok = (t) => `<span class="pill-ok">${icon.check()}${t}</span>`;
export const warn = (t) => `<span class="pill-warn">${t}</span>`;

// Conectores [[...]] resaltados y evidencias {E1} como pastillas enlazadas
export function marcado(s) {
  return s
    .replace(/\[\[([^\]]+)\]\]/g, (_, c) => `<b class="con">${c}</b>`)
    .replace(/\s*\{(E\d)\}/g, (_, e) => `<a class="evref" href="#ev-${e}">${e}</a>`);
}
