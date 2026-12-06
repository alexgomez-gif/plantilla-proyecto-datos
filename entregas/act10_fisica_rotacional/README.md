# Actividad 10 · Informe de análisis cinemático rotacional

**Física General · Unidad 3 · Momento 6**
Autor: **Alex Gómez**, con asistencia de IA (Claude, de Anthropic).

Caso analizado: el arranque de un ventilador doméstico de 40 cm. Se convierte el
registro (vueltas y rpm) a radianes, se estiman α por diferencias finitas y se
contrasta el modelo de aceleración angular constante con un criterio del 5 %.

## Entregables (carpeta `entregables/`)

| Archivo | Producto | Peso | Páginas |
|---|---|---|---|
| `ACT10_Fase1_PlanDeAnalisis_AlexGomez.pdf` | Plan de análisis (matriz de planificación) | 20 % | 3 |
| `ACT10_InformeRotacional_AlexGomez.pdf` | Informe técnico (1067 palabras en el cuerpo, 6 bloques) | 65 % | 11 |
| `ACT10_Fase3_RevisionYEntrega_AlexGomez.pdf` | Revisión, autoevaluación y lista de entrega | 15 % | 3 |
| `ACT10_SimuladorInteractivo_AlexGomez.html` | Material complementario opcional: animación interactiva | — | — |

Los PDF son navegables. Tienen marcadores, un índice con enlaces y pestañas
superiores que llevan a cada bloque. El simulador es un único archivo HTML que
funciona sin conexión: fuentes, fórmulas (MathML) y datos van incluidos.

## Resultados principales

- Aceleración angular inicial: α₁ = 61,2 rad/s².
- El modelo de α constante es válido hasta t ≈ 0,93 s (desvío ≤ 5 %).
- Ese modelo subestima el tiempo de arranque en un 43 %: predice 2,03 s y el
  registro muestra 3,59 s.
- En régimen, la punta del aspa va a 24,9 m/s (≈ 90 km/h). Su aceleración
  centrípeta es a_c ≈ 3,10·10³ m/s² (≈ 316 g).

## Origen de los datos

Los datos **no son mediciones**. Los genera `src/simulador_ventilador.py`, que
integra I·dω/dt = τ_m − kω² con RK4 usando parámetros representativos:

- I = 4,00·10⁻³ kg·m²
- τ_m = 0,250 N·m
- k = 1,60·10⁻⁵ N·m·s²

El simulador exporta un registro cada 0,5 s con la resolución de un contador de
vueltas (0,01 vuelta) y de un tacómetro (1 rpm). El Anexo A del informe
documenta el modelo y lo verifica contra la solución analítica.

## Estructura

```
datos/       registro_arranque.csv, curva_simulador.csv, resultados.json
figuras/     fig_omega_t.svg, fig_alfa_t.svg, fig_theta_t.svg (matplotlib)
src/
  simulador_ventilador.py   genera los datos
  analisis.py               conversiones, α por intervalos, criterio del 5 %, figuras
  ilustraciones.mjs         esquemas propios en SVG (rotor, vectores, estroboscopía, fotogramas)
  comun.mjs, estilos.css    sistema de diseño compartido y KaTeX
  doc_plan.mjs, doc_informe.mjs, doc_revision.mjs   los tres documentos
  build.mjs                 HTML → PDF con Chromium; mide palabras, conectores y figuras
  metadatos_pdf.py          autor, título y marcadores del PDF
  simulador_html.mjs, simulador_cliente.js, simulador.css   simulador interactivo
```

## Cómo reproducirlo

```bash
python src/simulador_ventilador.py   # 1. registro del arranque
python src/analisis.py               # 2. resultados y gráficas
npm install                          # 3. KaTeX y fuentes
npm run build                        # 4. tres PDF + simulador HTML
```

Requisitos:

- Python 3.12 o superior, con `matplotlib` y `pypdf`.
- Node 18 o superior.
- Playwright con Chromium disponible: `npm i -D playwright && npx playwright install chromium`.

`node src/build.mjs informe --png` construye solo el informe y guarda capturas
de cada página en `.preview/`. El conteo de palabras y conectores del informe se
guarda en `.preview/metricas.json`, y el documento de la Fase 3 toma de ahí sus
cifras.

## Antes de entregar (pendiente del estudiante)

1. Leer los tres documentos y confirmar que reflejan su propio análisis. La
   declaración de uso de IA está en el Anexo B del informe.
2. Si la plataforma exige el nombre completo (con segundo apellido), renombrar
   los archivos. Para regenerarlos con el nuevo nombre, cambiar `DOCS` en
   `src/build.mjs` y `ARCHIVO_INFORME` en `src/comun.mjs`.
3. Cargar los archivos en la plataforma antes del cierre del Momento 6.
