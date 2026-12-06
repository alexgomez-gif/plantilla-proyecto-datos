# Actividad 11 · Proyecto integrador de dinámica y energía rotacional

**Física General · Unidad 3 · Momento 7**
Autor: **Alex Gómez**, con asistencia de IA (Claude, de Anthropic).
La guía plantea la actividad en grupo; esta entrega se presenta de forma
**individual**, por lo que Alex Gómez asume los cinco roles.

Sistema analizado: un malacate eléctrico de obra que iza un balde de 250 kg
hasta 12 m (cuatro pisos) a 0,5 m/s. El motor es de 2,2 kW a 1720 rpm y mueve,
a través de un reductor i = 36, un tambor de r = 0,100 m. La pregunta técnica
es si el motor trabaja con margen y cuánta energía se pierde en cada izada. La
mejora estudiada cambia el reductor de sin fin (η = 0,62) por uno helicoidal
(η = 0,95).

## Entregables (carpeta `entregables/`)

| Archivo | Producto | Peso | Páginas |
|---|---|---|---|
| `ACT11_Fase1_PlanTecnico_AlexGomez.pdf` | Plan técnico (matriz de siete filas, bocetos y roles) | 20 % | 4 |
| `ACT11_ProyectoRotacional_AlexGomez.pdf` | Informe del proyecto (6 bloques, 6 figuras, 2 tablas, APA 7) | 35 % + 20 % + 25 % | 8 |
| `ACT11_Fase3_RevisionYEntrega_AlexGomez.pdf` | Revisión dimensional y gráfica, autoevaluación y lista de entrega | — | 3 |
| `ACT11_SimuladorInteractivo_AlexGomez.html` | Material complementario opcional: simulador interactivo | — | — |
| `ACT11_SimuladorInteractivo_AlexGomez.zip` | El simulador comprimido (solo el HTML), listo para subir | — | — |

Los PDF son navegables: tienen marcadores, un índice con enlaces y pestañas
superiores. El simulador es un único archivo HTML que funciona sin conexión;
las fuentes, las fórmulas (MathML) y los parámetros van incluidos.

## Resultados principales

| Magnitud | Sin fin (actual) | Helicoidal (mejora) |
|---|---|---|
| Torque del motor en régimen | 11,68 N·m (96 % del nominal) | 7,62 N·m (62 %) |
| Torque de arranque (rampa de 0,8 s) | 14,30 N·m (117 %) | 9,96 N·m (82 %) |
| Rendimiento global | 47,8 % | 73,3 % |
| Energía eléctrica por izada | 61,5 kJ | 40,2 kJ (−35 %) |
| Carga máxima con el torque nominal | 261 kg | 401 kg |

- El torque nominal del motor es 12,2 N·m. El criterio de diseño pide que el
  régimen quede en el 80 % del nominal o menos y que el arranque no pase del
  150 %. Con el sin fin, el régimen no cumple.
- Con el sin fin, el reductor disipa 19,2 kJ de cada izada. Solo 29,4 kJ
  (mgh) quedan como energía útil.
- El ahorro del helicoidal es de unos 94 kWh al año, ≈ 85 mil COP (60 izadas
  diarias durante 264 días).
- El freno elegido es de 16 N·m (el mínimo calculado es 13,6 N·m). En una
  parada de emergencia detiene la carga en 0,20 s y 5,0 cm.
- El balance de energía del ciclo cierra con un error de 1,4 J (0,002 %).

## Origen de los datos

Los datos **no son mediciones**. Son valores típicos de catálogo para un
malacate de 2,2 kW, y el informe los declara en la Tabla 1 junto con su origen
(placa, catálogo, cálculo o supuesto). `src/modelo_malacate.py` resuelve la
ecuación de trabajo

τm = Jm·αm + [It·αt + m(g + a)·r/ηc] / (i·ηr)

con un perfil de velocidad trapezoidal (rampas de 0,8 s) y paso de 5 ms.
Integra la potencia de cada etapa y guarda los resultados en
`datos/resultados.json`. El simulador lee las mismas constantes del modelo y
comprueba, al generarse, que reproduce el torque de régimen del informe.

## Estructura

```
datos/       ciclo_izaje.csv, resultados.json
figuras/     fig_omega_t.svg, fig_torque_t.svg, fig_potencia_t.svg, fig_energia.svg (matplotlib)
src/
  modelo_malacate.py        parámetros, inercia del tambor, ciclo de izada, energía, freno y figuras
  ilustraciones.mjs         esquemas propios en SVG (malacate, flujo de potencia, portada)
  comun.mjs, estilos.css    sistema de diseño compartido y KaTeX
  doc_plan.mjs, doc_informe.mjs, doc_revision.mjs   los tres documentos
  build.mjs                 HTML → PDF con Chromium; mide páginas, figuras y desbordes
  metadatos_pdf.py          autor, título, palabras clave y marcadores del PDF
  simulador_html.mjs, simulador_cliente.js, simulador.css   simulador interactivo
```

## Cómo reproducirlo

```bash
python src/modelo_malacate.py   # 1. ciclo de izada, resultados y gráficas
npm install                     # 2. KaTeX y fuentes
npm run build                   # 3. tres PDF + simulador HTML
```

Requisitos:

- Python 3.12 o superior, con `matplotlib` y `pypdf`.
- Node 18 o superior.
- Playwright con Chromium disponible: `npm i -D playwright && npx playwright install chromium`.

`node src/build.mjs informe --png` construye solo el informe y guarda capturas
de cada página en `.preview/`. `node src/simulador_html.mjs --png` genera el
simulador, toma capturas y revisa que la consola no muestre errores.

## Antes de entregar (pendiente del estudiante)

1. Leer los tres documentos y confirmar que reflejan su propio análisis. La
   declaración de uso de IA está al final del informe.
2. La guía pide `[Equipo]` en el nombre de los archivos. Como la entrega es
   individual, se usó `AlexGomez`. Si el docente pide otro formato, cambiar
   `DOCS` en `src/build.mjs` y `ARCHIVO_INFORME` en `src/comun.mjs`, y volver a
   generar.
3. Cargar los archivos en la plataforma antes del cierre del Momento 7.
