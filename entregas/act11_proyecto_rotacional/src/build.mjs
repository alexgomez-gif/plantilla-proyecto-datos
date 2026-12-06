// Construye los tres PDF de la entrega del ACT11 (HTML + KaTeX -> PDF con Chromium).
// Uso: npm run build                 (todos)
//      node src/build.mjs informe --png   (uno, con capturas en .preview/)
// Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import { RAIZ } from './comun.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const TMP = path.join(RAIZ, '.preview');
const OUT = path.join(RAIZ, 'entregables');
fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const DOCS = {
  informe: {
    modulo: './doc_informe.mjs',
    fn: 'informeHTML',
    pdf: 'ACT11_ProyectoRotacional_AlexGomez.pdf',
    titulo: 'Proyecto integrador de dinámica y energía rotacional',
  },
  plan: { modulo: './doc_plan.mjs', fn: 'planHTML', pdf: 'ACT11_Fase1_PlanTecnico_AlexGomez.pdf', titulo: 'Plan técnico (Fase 1)' },
  revision: {
    modulo: './doc_revision.mjs',
    fn: 'revisionHTML',
    pdf: 'ACT11_Fase3_RevisionYEntrega_AlexGomez.pdf',
    titulo: 'Revisión técnica, autoevaluación y entrega (Fase 3)',
  },
};

const pedidos = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const lista = pedidos.length ? pedidos : ['informe', 'plan', 'revision'];
const capturas = process.argv.includes('--png');

// Métricas del informe que usa el documento de la Fase 3
async function medirInforme(page) {
  return page.evaluate(() => {
    const paginas = [...document.querySelectorAll('.page')];
    const pag = (el) => paginas.indexOf(el.closest('.page')) + 1;
    const palabras = (s) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
    const texto = paginas.map((p) => {
      const c = p.cloneNode(true);
      c.querySelectorAll('.katex, svg, .topbar, .footer, table').forEach((k) => k.remove());
      return palabras(c.textContent);
    });
    return {
      paginas: paginas.length,
      palabrasPorPagina: texto,
      figuras: [...document.querySelectorAll('figure[id^="fig"]')].map((f) => ({
        id: f.id,
        pagina: pag(f),
        caption: f.querySelector('figcaption')?.textContent.replace(/\s+/g, ' ').trim(),
      })),
      tablas: [...document.querySelectorAll('[id^="tab"]')].map((t) => ({ id: t.id, pagina: pag(t), filas: t.querySelectorAll('tbody tr').length })),
      pasos: document.querySelectorAll('.step').length,
      citas: [...document.querySelectorAll('.cite')].map((c) => c.textContent.trim()),
      refs: [...document.querySelectorAll('.refs p')].map((p) => p.textContent.trim()),
      secciones: [...document.querySelectorAll('header.sec')].map((h) => ({ id: h.id, pagina: pag(h), titulo: h.querySelector('h2')?.textContent })),
    };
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
const rutaMet = path.join(TMP, 'metricas.json');
let metricas = fs.existsSync(rutaMet) ? JSON.parse(fs.readFileSync(rutaMet, 'utf8')) : null;
let problemas = 0;

for (const clave of lista) {
  const d = DOCS[clave];
  const mod = await import(d.modulo);
  const html = mod[d.fn](metricas);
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

  if (clave === 'informe') {
    metricas = await medirInforme(page);
    metricas.archivo = d.pdf;
    fs.writeFileSync(rutaMet, JSON.stringify(metricas, null, 1));
    console.log(`Informe: ${metricas.paginas} páginas · ${metricas.figuras.length} figuras · ${metricas.tablas.length} tablas · ${metricas.pasos} pasos · ${metricas.refs.length} referencias`);
    console.log('Palabras por página:', metricas.palabrasPorPagina.join(' · '));
  }

  if (capturas) {
    const n = await page.locator('.page').count();
    for (let i = 0; i < n; i++) {
      await page.locator('.page').nth(i).screenshot({ path: path.join(TMP, `${clave}_p${String(i + 1).padStart(2, '0')}.png`) });
    }
  }

  await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: path.join(OUT, d.pdf), preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
  await page.emulateMedia({ media: 'screen' });
  // Metadatos y marcadores: Chromium no toma el autor del <meta> y une las líneas de los títulos
  const encabezados = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => h.textContent.replace(/\s+/g, ' ').trim()));
  const jsonEnc = path.join(TMP, `${clave}_encabezados.json`);
  fs.writeFileSync(jsonEnc, JSON.stringify(encabezados));
  try {
    execFileSync('python3', [path.join(RAIZ, 'src/metadatos_pdf.py'), path.join(OUT, d.pdf), d.titulo + ' · Alex Gómez', 'Física General · Actividad 11 · ' + d.titulo, jsonEnc]);
  } catch (e) {
    console.warn(`⚠ no se pudieron escribir los metadatos (¿falta pypdf?): ${String(e.message).split('\n')[0]}`);
  }
  console.log(`✓ ${d.pdf}`);
}
await browser.close();
if (problemas) process.exitCode = 1;
