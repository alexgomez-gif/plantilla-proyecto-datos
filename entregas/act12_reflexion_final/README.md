# Actividad 12 · Reflexión final del proceso de aprendizaje

**Física General · Unidad 3 · Momento 8**
Autor: **Alex Gómez** (Ingeniería de Datos e Inteligencia Artificial, 3.er
semestre), con asistencia de IA (Claude, de Anthropic). Entrega individual.

La guía pide un plan breve (Fase 1), una reflexión escrita en primera persona
de 600 a 800 palabras con autoevaluación (Fase 2) y una revisión antes de
enviar el formulario (Fase 3). El texto parte de las respuestas de Alex sobre
su proceso y se apoya en lo que hizo en el curso: el ventilador de la
Actividad 10, el malacate de la Actividad 11 y el texto guía TG-08.

## Entregables (carpeta `entregables/`)

| Archivo | Producto | Peso | Páginas |
|---|---|---|---|
| `ACT12_Fase1_PlanBreve_AlexGomez.pdf` | Idea central, los seis campos del plan, seis evidencias y la ruta al texto | 20 % | 2 |
| `ACT12_ReflexionFinal_AlexGomez.pdf` | Reflexión en seis bloques, mapa de modelos del curso y autoevaluación | 55 % + 15 % | 4 |
| `ACT12_Fase3_RevisionYEnvio_AlexGomez.pdf` | Protocolo de cinco pasos, afirmaciones con su evidencia, rúbrica y lista de envío | 10 % | 2 |
| `ACT12_TextoParaFormulario_AlexGomez.txt` | El mismo texto, sin formato, separado por campos del formulario | — | — |
| `ACT12_EntregaCompleta_AlexGomez.pdf` | Los tres PDF en un solo archivo, en orden de fases, con numeración continua y marcadores por fase | 100 % | 8 |

La entrega real es el formulario del aula virtual. Los PDF muestran el proceso
y el `.txt` deja cada bloque listo para pegar en su campo. Si la plataforma pide
un solo archivo, basta con `ACT12_EntregaCompleta_AlexGomez.pdf`: sus enlaces
internos (evidencias E1–E6, pestañas y bloques) siguen funcionando.

## Cifras del texto

| Verificación | Valor | Guía |
|---|---|---|
| Palabras en total | 778 (reflexión 676 + autoevaluación 102) | 600–800 |
| Conectores | inicialmente, posteriormente, sin embargo, por esta razón, en consecuencia, finalmente | los seis |
| Evidencias citadas | 6 (E1–E6) | entre 4 y 6 |
| Bloques | 12 %, 23 %, 20 %, 18 %, 16 % y 10 % del texto | cada uno en su franja |
| Frase más larga | 39 palabras | 45 o menos (criterio propio) |
| Secuencias de cuatro palabras repetidas | ninguna | — |

Todos los conteos se calculan al construir, sobre el mismo texto que va al
formulario. Si el texto cambia, las cifras de los tres PDF y del `.txt` se
actualizan solas.

## Estructura

```
src/
  reflexion.mjs             única fuente del texto: plan, evidencias, seis bloques,
                            autoevaluación y conteos (palabras, conectores, evidencias)
  ilustraciones.mjs         íconos, mapa de modelos del curso, trayectoria y portada (SVG)
  comun.mjs, estilos.css    sistema de diseño compartido
  doc_plan.mjs, doc_reflexion.mjs, doc_revision.mjs   los tres documentos
  build.mjs                 HTML → PDF con Chromium, revisa desbordes y escribe el .txt
  metadatos_pdf.py          autor, título, palabras clave y marcadores del PDF
  unir_pdf.py               une las tres fases en ACT12_EntregaCompleta_AlexGomez.pdf
```

En `reflexion.mjs`, `[[Conector]]` marca un conector de la guía y `{E1}` cita
una evidencia. En los PDF aparecen resaltados; en el `.txt` se eliminan.

## Cómo reproducirlo

```bash
npm install       # fuentes
npm run build     # tres PDF, el PDF unido y el texto para el formulario
```

Requisitos:

- Node 18 o superior.
- Python 3.12 o superior, con `pypdf`.
- Playwright con Chromium disponible: `npm i -D playwright && npx playwright install chromium`.

`node src/build.mjs reflexion --png` construye solo la reflexión y guarda
capturas de cada página en `.preview/`.

## Antes de enviar (pendiente del estudiante)

1. Leer el texto completo en voz alta. La guía pide redacción propia: cambiar
   lo que no suene a su voz. Los ejemplos de estrategias, la confusión entre
   momento y energía en los choques, el proyecto con el giroscopio y la
   valoración «avanzado» son propuestas construidas a partir de sus
   respuestas; confirmarlos o reemplazarlos.
2. Si cambia el texto, editar `src/reflexion.mjs`, ejecutar `npm run build` y
   comprobar que el total siga entre 600 y 800 palabras.
3. Pegar cada bloque en su campo del formulario, enviarlo antes del cierre del
   Momento 8 y guardar la confirmación de envío.
4. Decidir, según la política del curso, si se agrega la línea de uso de IA que
   aparece al final del `.txt`.
