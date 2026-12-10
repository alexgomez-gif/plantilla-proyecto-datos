# ACT11 · Proyecto integrador de consolidación SQL para ciencia de datos

**Autor:** Alex Gómez (con asistencia de inteligencia artificial, declarada en el informe)
**Motor:** PostgreSQL 16
**Pregunta:** al cierre de la semana 8 (31-mar-2026), ¿qué matrículas activas de 2026-1 muestran baja participación, bajo desempeño o ningún acompañamiento, y deben priorizarse para tutoría?

## Archivos para entregar

| Archivo | Qué es |
|---|---|
| `ACT11_ConsolidacionSQL_AlexGomez.docx` | Plan de integración (Parte A), informe técnico (Parte B) y revisión final (Anexo A) |
| `ACT11_ConsolidacionSQL_AlexGomez.sql` | Script completo: tablas, datos sintéticos, consultas, vista y validaciones |
| `ACT11_ConsolidacionSQL_AlexGomez.pdf` | Vista previa del informe (solo para revisar; no se pide) |
| `evidencias/` | Capturas de resultados y figuras incluidas en el informe |

## Cómo ejecutar el script

```bash
psql -d <base_de_datos> -v ON_ERROR_STOP=1 -f ACT11_ConsolidacionSQL_AlexGomez.sql
```

Todo se crea en el esquema `act11`, que el script borra y vuelve a crear, así que puede ejecutarse varias veces.
Para consultar la vista: `SELECT * FROM act11.vw_riesgo_permanencia_matricula;`

## Resultado en una línea

De 47 matrículas activas, hay **9 en riesgo ALTO** (ninguna ha recibido tutoría), **5 en MEDIO** y **33 en BAJO**. El curso GPR150 concentra el riesgo: 6 de sus 10 matrículas.

> Los datos son sintéticos y se generaron solo para este ejercicio.
