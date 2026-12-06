// Construye los entregables del ACT12: tres PDF (HTML -> PDF con Chromium) y el
// texto plano para pegar en el formulario del aula virtual.
// Uso: npm run build                    (todo)
//      node src/build.mjs reflexion --png   (uno, con capturas en .preview/)
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import { ARCHIVOS, AUTOR, RAIZ } from './comun.mjs';
import { AUTOEVALUACION, BLOQUES, IDENTIFICACION, metricas, palabras, plano } from './reflexion.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const TMP = path.join(RAIZ, '.preview');
const OUT = path.join(RAIZ, 'entregables');
fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const DOCS = {
  plan: { modulo: './doc_plan.mjs', fn: 'planHTML', pdf: ARCHIVOS.plan, titulo: 'Plan breve de reflexión (Fase 1)' },
  reflexion: { modulo: './doc_reflexion.mjs', fn: 'reflexionHTML', pdf: ARCHIVOS.reflexion, titulo: 'Reflexión final del proceso de aprendizaje (Fase 2)' },
  revision: { modulo: './doc_revision.mjs', fn: 'revisionHTML', pdf: ARCHIVOS.revision, titulo: 'Revisión, autoevaluación y envío (Fase 3)' },
};

const pedidos = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const lista = pedidos.length ? pedidos : ['plan', 'reflexion', 'revision'];
const capturas = process.argv.includes('--png');

// --------------------------------------------------------------- texto para el formulario
function textoFormulario() {
  const met = metricas();
  const b = Object.fromEntries(BLOQUES.map((x) => [x.id, x]));
  const cuerpo = (ids) => ids.map((id) => b[id].parrafos.map(plano).join('\n\n')).join('\n\n');
  const auto = AUTOEVALUACION.parrafos.map(plano).join('\n\n');
  const campos = [
    ['VALORACIÓN DEL PROCESO', 'Bloque 1 (punto de partida) y autoevaluación', `${cuerpo(['b1'])}\n\n${auto}`],
    ['APRENDIZAJES', 'Bloque 2 (aprendizajes conceptuales)', cuerpo(['b2'])],
    ['DIFICULTADES', 'Bloque 4 (dificultades y estrategias)', cuerpo(['b4'])],
    ['COMPETENCIAS', 'Bloques 3 (habilidades) y 5 (aplicación y transferencia)', cuerpo(['b3', 'b5'])],
    ['COMPROMISO DE MEJORA', 'Bloque 6 (cierre y compromiso)', cuerpo(['b6'])],
  ];
  const raya = '='.repeat(72);
  let s = `ACTIVIDAD 12 · REFLEXIÓN FINAL DEL PROCESO DE APRENDIZAJE\nTexto para pegar en el formulario del aula virtual\n${raya}\n\n`;
  s += 'IDENTIFICACIÓN\n';
  for (const [k, v] of IDENTIFICACION) s += `${k}: ${v}\n`;
  for (const [titulo, origen, texto] of campos) {
    s += `\n${raya}\n${titulo} — ${origen} · ${palabras(texto)} palabras\n${raya}\n\n${texto}\n`;
  }
  s += `\n${raya}\nTotal: ${met.total} palabras (guía: entre 600 y 800). Conectores: ${met.conectores.map((c) => c.c).join(', ')}.\n`;
  s += 'Si el formulario tiene campos distintos, pegue cada bloque en el más cercano y conserve el orden.\n';
  s += 'Antes de enviar: lea todo, ajuste a su voz lo que no le suene propio y, si cambia algo, vuelva a contar.\n';
  s += `\nOpcional, según la política del curso (no cuenta en las palabras): "Organicé este texto con apoyo de IA (Claude, de Anthropic) a partir de mis respuestas sobre el curso y lo revisé antes de enviarlo." · ${AUTOR}\n`;
  return { s, met };
}

const { s: txt, met } = textoFormulario();
fs.writeFileSync(path.join(OUT, ARCHIVOS.texto), txt);
console.log(`✓ ${ARCHIVOS.texto} (${met.total} palabras: reflexión ${met.reflexion} + autoevaluación ${met.autoevaluacion})`);
if (met.total < 600 || met.total > 800) {
  console.warn('⚠ el total está fuera del rango de 600 a 800 palabras');
  process.exitCode = 1;
}

// --------------------------------------------------------------- PDF
async function desbordes(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('.page')]
      .map((p, i) => {
        const footer = p.querySelector('.footer');
        const limite = footer ? footer.getBoundingClientRect().top : p.getBoundingClientRect().bottom;
        let max = 0;
        p.querySelectorAll(':scope > *:not(.footer):not(.topbar)').forEach((el) => {
          max = Math.max(max, el.getBoundingClientRect().bottom);
        });
        return { pagina: i + 1, sobra: Math.round(limite - max) };
      })
      .filter((x) => x.sobra < 6)
  );
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 1300 } });
let problemas = 0;

for (const clave of lista) {
  const d = DOCS[clave];
  const mod = await import(d.modulo);
  const html = mod[d.fn]();
  const archivo = path.join(TMP, `${clave}.html`);
  fs.writeFileSync(archivo, html);
  await page.goto('file://' + archivo, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);

  const malas = await desbordes(page);
  if (malas.length) {
    problemas++;
    console.warn(`⚠ ${clave}: contenido muy cerca o fuera del pie →`, JSON.stringify(malas));
  }
  const n = await page.locator('.page').count();
  if (capturas) {
    for (let i = 0; i < n; i++) {
      await page.locator('.page').nth(i).screenshot({ path: path.join(TMP, `${clave}_p${String(i + 1).padStart(2, '0')}.png`) });
    }
  }

  await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: path.join(OUT, d.pdf), preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
  await page.emulateMedia({ media: 'screen' });
  const encabezados = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => h.textContent.replace(/\s+/g, ' ').trim()));
  const jsonEnc = path.join(TMP, `${clave}_encabezados.json`);
  fs.writeFileSync(jsonEnc, JSON.stringify(encabezados));
  try {
    execFileSync('python3', [path.join(RAIZ, 'src/metadatos_pdf.py'), path.join(OUT, d.pdf), d.titulo + ' · Alex Gómez', 'Física General · Actividad 12 · ' + d.titulo, jsonEnc]);
  } catch (e) {
    console.warn(`⚠ no se pudieron escribir los metadatos (¿falta pypdf?): ${String(e.message).split('\n')[0]}`);
  }
  console.log(`✓ ${d.pdf} (${n} páginas)`);
}
await browser.close();
if (problemas) process.exitCode = 1;
