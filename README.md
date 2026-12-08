# Deduplicación de clientes por índices de bloqueo

> ACT12 · Propuesta individual de optimización algorítmica para IA y datos
> (Algoritmos y lógica matemática, Momento 8). Escenario: limpieza de registros
> duplicados en una base de clientes.

## Objetivo

La base de clientes (unos 120.000 registros de web, tienda y marketplace, con
1.500 nuevos al día) se deduplica cada noche comparando todos los pares: O(n²),
unas 48 h estimadas. La propuesta usa índices hash por clave de bloqueo, reglas
explícitas, union-find y procesamiento incremental. Llega al mismo resultado
en segundos y deja una explicación de cada unión.

Criterios de éxito: misma partición que el proceso actual, el lote dentro de la
ventana nocturna de 4 h y cada unión con su regla, su clave enmascarada y su
puntaje.

## Entregables

| Archivo | Contenido |
|---------|-----------|
| `entregables/ACT12_PropuestaOptimizacion_AlexGomez.docx` | Propuesta escrita (plan técnico, seis bloques, tablas, figura, APA 7) |
| `entregables/ACT12_PropuestaOptimizacion_AlexGomez.pdf` | La misma propuesta en PDF |
| `entregables/ACT12_Presentacion_AlexGomez.html` | Presentación interactiva en 10 niveles: cartas, quiz, simulador de pares frente a bloques, mediciones, explicaciones y taller de código con modo captura |

## Estructura relevante

```
src/proyecto/
├── deduplicacion.py     # Normalización, reglas R1–R4, vetos, union-find, índice incremental, bitácora
├── datos_sinteticos.py  # Clientes sintéticos con duplicados y persona real conocida
└── medicion.py          # Línea base frente a bloques, escala, incremental, memoria, figura
sql/pares_candidatos.sql # Tamaño de bloques y pares candidatos por regla (DuckDB)
tests/                   # Reglas, vetos, equivalencia de resultados, incremental y calidad
reports/                 # mediciones.json, CSV, muestra de bitácora y figura
```

## Instalación y uso

```bash
python3.12 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
pip install -e .

python -m proyecto.medicion            # Regenera reports/ y reports/figures/ (≈ 2 min)
python -m proyecto.medicion --millon   # Punto de un millón de registros (≈ 2 min, 1,5 GB)
pytest                                 # 18 pruebas
```

Uso del índice desde Python:

```python
from proyecto.deduplicacion import IndiceClientes

# registros: lista de dicts con id, nombre, documento, correo, telefono, nacimiento
indice = IndiceClientes()
resultado = indice.agregar_lote(registros)
resultado.grupos()  # grupos de ids de la misma persona
resultado.explicar("C000006")  # evidencia de cada unión del grupo
resultado.en_revision()  # grupos con documentos distintos por encadenamiento
```

## Datos

Los datos son sintéticos (`generar_clientes`, semilla 12) e incluyen la persona
real de cada registro para medir precisión y exhaustividad. No hay datos
personales reales en el repositorio.

## Resultados (120.000 clientes)

| Medida | Proceso actual | Índice de bloqueo |
|--------|----------------|-------------------|
| Pares evaluados | 7.199.940.000 | 400.832 |
| Similitudes calculadas | 7.199.940.000 | 43.855 |
| Tiempo por lote | ≈ 47,8 h (extrapolado) | 3,7 s |
| Lote diario de 1.500 registros | — | 0,07 s (56 veces menos que reprocesar) |
| Precisión / exhaustividad por pares | — | 99,8 % / 94,8 % |

Con 240.000 registros tarda 11,8 s y con un millón, 130 s. El cajón de fecha
de nacimiento concentra el 98 % de los pares a esa escala. La partición coincide
con la del proceso actual en todas las muestras comparadas. Los tiempos dependen
del equipo; las cuentas de pares no.

## Calidad de código

```bash
ruff check .
ruff format --check .
pytest
```

## Autoría

Alex Gómez. Trabajo individual elaborado con asistencia de IA (Claude, de Anthropic).
