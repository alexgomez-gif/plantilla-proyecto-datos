// Construye los tres PDF de la entrega (HTML + KaTeX -> PDF con Chromium).
// Uso: npm run build            (todos)
//      node src/build.mjs informe plan   (solo algunos)
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import { RAIZ } from './comun.mjs';
import { informeHTML } from './doc_informe.mjs';
import { planHTML } from './doc_plan.mjs';
import { revisionHTML } from './doc_revision.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const TMP = path.join(RAIZ, '.preview');
const OUT = path.join(RAIZ, 'entregables');
fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const DOCS = {
  informe: { html: () => informeHTML(), pdf: 'ACT10_InformeRotacional_AlexGomez.pdf', titulo: 'Informe de análisis cinemático rotacional' },
  plan: { html: () => planHTML(), pdf: 'ACT10_Fase1_PlanDeAnalisis_AlexGomez.pdf', titulo: 'Plan de análisis (Fase 1)' },
  revision: {
    html: (met) => revisionHTML(met),
    pdf: 'ACT10_Fase3_RevisionYEntrega_AlexGomez.pdf',
    titulo: 'Revisión, autoevaluación y entrega (Fase 3)',
  },
};

const pedidos = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const lista = pedidos.length ? pedidos : ['informe', 'plan', 'revision'];
const capturas = process.argv.includes('--png');

async function medirInforme(page) {
  return page.evaluate(() => {
    const palabras = (s) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
    const bloques = {};
    document.querySelectorAll('[data-block]').forEach((el) => {
      const b = el.dataset.block;
      el.querySelectorAll('p').forEach((p) => {
        const c = p.cloneNode(true);
        c.querySelectorAll('.katex, .go').forEach((k) => k.remove());
        bloques[b] = (bloques[b] || 0) + palabras(c.textContent);
      });
    });
    const conectores = [...document.querySelectorAll('.con')].map((c) => ({
      con: c.dataset.con,
      bloque: c.closest('[data-block]')?.dataset.block ?? '?',
      pagina: [...document.querySelectorAll('.page')].indexOf(c.closest('.page')) + 1,
    }));
    const figuras = [...document.querySelectorAll('figure[id^="fig"]')].map((f) => ({
      id: f.id,
      pagina: [...document.querySelectorAll('.page')].indexOf(f.closest('.page')) + 1,
      caption: f.querySelector('figcaption')?.textContent.trim().slice(0, 90),
    }));
    const citas = [...document.querySelectorAll('.cite')].map((c) => c.textContent.trim());
    const refs = [...document.querySelectorAll('.refs p')].map((p) => p.textContent.trim());
    return { bloques, conectores, figuras, citas, refs, paginas: document.querySelectorAll('.page').length };
  });
}

async function desbordes(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('.page')]
      .map((p, i) => {
        const footer = p.querySelector('.footer');
        const limite = footer ? footer.getBoundingClientRect().top : p.getBoundingClientRect().bottom;
        let max = 0;
        p.querySelectorAll(':scope > *:not(.footer):not(.topbar):not(.stars):not(.cv-ai)').forEach((el) => {
          max = Math.max(max, el.getBoundingClientRect().bottom);
        });
        return { pagina: i + 1, sobra: Math.round(limite - max) };
      })
      .filter((x) => x.sobra < 6)
  );
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 1300 } });
let metricas = fs.existsSync(path.join(TMP, 'metricas.json')) ? JSON.parse(fs.readFileSync(path.join(TMP, 'metricas.json'), 'utf8')) : null;

for (const clave of lista) {
  const d = DOCS[clave];
  const html = d.html(metricas);
  const archivo = path.join(TMP, `${clave}.html`);
  fs.writeFileSync(archivo, html);
  await page.goto('file://' + archivo, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);

  const malas = await desbordes(page);
  if (malas.length) console.warn(`⚠ ${clave}: contenido muy cerca o fuera del pie →`, JSON.stringify(malas));

  if (clave === 'informe') {
    metricas = await medirInforme(page);
    metricas.archivo = d.pdf;
    const total = Object.values(metricas.bloques).reduce((a, b) => a + b, 0);
    metricas.total = total;
    fs.writeFileSync(path.join(TMP, 'metricas.json'), JSON.stringify(metricas, null, 1));
    console.log('Palabras por bloque:', metricas.bloques, 'total =', total);
    console.log('Conectores:', metricas.conectores.length, [...new Set(metricas.conectores.map((c) => c.con))].join(', '));
  }

  if (capturas) {
    const n = await page.locator('.page').count();
    for (let i = 0; i < n; i++) {
      await page.locator('.page').nth(i).screenshot({ path: path.join(TMP, `${clave}_p${String(i + 1).padStart(2, '0')}.png`) });
    }
  }

  await page.emulateMedia({ media: 'print' });
  await page.pdf({
    path: path.join(OUT, d.pdf),
    preferCSSPageSize: true,
    printBackground: true,
    outline: true,
    tagged: true,
  });
  await page.emulateMedia({ media: 'screen' });
  // Metadatos (autor, título, asunto): Chromium no los toma del <meta>
  const encabezados = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => h.textContent.replace(/\s+/g, ' ').trim()));
  const jsonEnc = path.join(TMP, `${clave}_encabezados.json`);
  fs.writeFileSync(jsonEnc, JSON.stringify(encabezados));
  try {
    execFileSync('python3', [path.join(RAIZ, 'src/metadatos_pdf.py'), path.join(OUT, d.pdf), d.titulo + ' · Alex Gómez', 'Física General · Actividad 10 · ' + d.titulo, jsonEnc]);
  } catch (e) {
    console.warn(`⚠ no se pudieron escribir los metadatos (¿falta pypdf?): ${String(e.message).split('\n')[0]}`);
  }
  console.log(`✓ ${d.pdf}`);
}
await browser.close();
