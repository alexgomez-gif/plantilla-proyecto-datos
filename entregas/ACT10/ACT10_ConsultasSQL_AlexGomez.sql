-- =====================================================================
-- ACT10 · Consultas básicas y filtrado para exploración de datos
-- Autor: Alex Gómez · Bases de datos para ciencia de datos (CD_906)
-- Motor: PostgreSQL 16 · Base: tienda_en_linea · Esquema: tienda
-- Corte de los datos: 30 de junio de 2026 (fecha de referencia fija)
-- Pregunta general: ¿qué pedidos y pagos del primer semestre de 2026
-- muestran fricción en el flujo de venta y deben priorizarse?
-- =====================================================================
SET search_path TO tienda;

-- ---------------------------------------------------------------------
-- C1 · Lectura base (SELECT / FROM)
-- Reconoce las columnas de pedido y su grano: una fila = un pedido.
-- ---------------------------------------------------------------------
SELECT id_pedido,
       id_cliente,
       fecha_pedido,
       estado
FROM pedido;

-- ---------------------------------------------------------------------
-- C2 · Filtrado con WHERE y operadores comparativos (>=, <, IN)
-- Pedidos del semestre que no han llegado al pago.
-- Rango semiabierto: incluye todo el 30 de junio sin depender de la hora.
-- ---------------------------------------------------------------------
SELECT id_pedido,
       id_cliente,
       fecha_pedido,
       estado
FROM pedido
WHERE fecha_pedido >= TIMESTAMP '2026-01-01 00:00:00'
  AND fecha_pedido <  TIMESTAMP '2026-07-01 00:00:00'
  AND estado IN ('borrador', 'confirmado');

-- ---------------------------------------------------------------------
-- C3 · Operadores lógicos (AND, OR) con paréntesis y tratamiento de NULL
-- Pagos del semestre que no se completaron.
-- ---------------------------------------------------------------------
SELECT id_pago,
       id_pedido,
       fecha_pago,
       metodo_pago,
       monto,
       referencia,
       estado
FROM pago
WHERE fecha_pago >= TIMESTAMP '2026-01-01 00:00:00'
  AND fecha_pago <  TIMESTAMP '2026-07-01 00:00:00'
  AND (estado = 'rechazado' OR estado = 'pendiente');

-- ---------------------------------------------------------------------
-- C4 · Ordenamiento y limitación (ORDER BY + LIMIT)
-- Los 10 pagos no completados de mayor monto; id_pago desempata.
-- ---------------------------------------------------------------------
SELECT id_pago,
       id_pedido,
       fecha_pago,
       metodo_pago,
       monto,
       estado
FROM pago
WHERE fecha_pago >= TIMESTAMP '2026-01-01 00:00:00'
  AND fecha_pago <  TIMESTAMP '2026-07-01 00:00:00'
  AND (estado = 'rechazado' OR estado = 'pendiente')
ORDER BY monto DESC, id_pago ASC
LIMIT 10;

-- ---------------------------------------------------------------------
-- C5 · Funciones de cadena y de fecha
-- Normaliza correos y nombres; deriva dominio, año y antigüedad.
-- Solo muestra clientes cuyo correo o nombre cambia al normalizarlo.
-- ---------------------------------------------------------------------
SELECT id_cliente,
       correo                                    AS correo_original,
       LOWER(TRIM(correo))                       AS correo_normalizado,
       LENGTH(correo) - LENGTH(TRIM(correo))     AS espacios_sobrantes,
       SPLIT_PART(LOWER(TRIM(correo)), '@', 2)   AS dominio,
       nombres                                   AS nombres_original,
       INITCAP(TRIM(nombres)) || ' ' || INITCAP(TRIM(apellidos)) AS nombre_completo,
       COALESCE(ciudad, 'Sin registrar')         AS ciudad,
       EXTRACT(YEAR FROM fecha_registro)         AS anio_registro,
       DATE '2026-06-30' - fecha_registro        AS dias_antiguedad
FROM cliente
WHERE correo  <> LOWER(TRIM(correo))
   OR nombres <> INITCAP(TRIM(nombres))
ORDER BY id_cliente;

-- ---------------------------------------------------------------------
-- C6 · Clasificación con CASE WHEN
-- Prioridad de seguimiento de cada pedido del semestre.
-- Umbrales (supuestos de negocio): 7 días sin pago = estancado;
-- 10 días pagado o enviado sin entrega = entrega demorada.
-- ---------------------------------------------------------------------
SELECT id_pedido,
       id_cliente,
       CAST(fecha_pedido AS DATE)                      AS fecha,
       estado,
       DATE '2026-06-30' - CAST(fecha_pedido AS DATE)  AS dias_desde_pedido,
       CASE
         WHEN estado = 'entregado' THEN 'Cerrado'
         WHEN estado = 'cancelado' THEN 'Cancelado'
         WHEN estado IN ('borrador', 'confirmado')
              AND DATE '2026-06-30' - CAST(fecha_pedido AS DATE) > 7
           THEN 'Alerta: estancado'
         WHEN estado IN ('pagado', 'enviado')
              AND DATE '2026-06-30' - CAST(fecha_pedido AS DATE) > 10
           THEN 'Alerta: entrega demorada'
         ELSE 'En curso'
       END AS prioridad_seguimiento
FROM pedido
WHERE fecha_pedido >= TIMESTAMP '2026-01-01 00:00:00'
  AND fecha_pedido <  TIMESTAMP '2026-07-01 00:00:00'
ORDER BY prioridad_seguimiento, dias_desde_pedido DESC;

-- =====================================================================
-- Consultas de verificación (V1–V6)
-- Usan COUNT, SUM y GROUP BY solo para comprobar las cifras citadas en
-- el informe; la agregación se profundiza en momentos posteriores.
-- =====================================================================

-- V1 · Grano y cobertura de pedido (C1)
SELECT COUNT(*)                   AS filas,
       COUNT(DISTINCT id_pedido)  AS pedidos_unicos,
       COUNT(*) - COUNT(estado)   AS estados_nulos,
       MIN(fecha_pedido)          AS primer_pedido,
       MAX(fecha_pedido)          AS ultimo_pedido
FROM pedido;

-- V2 · Tamaño del semestre y efecto de BETWEEN con fechas (C2)
SELECT COUNT(*) AS pedidos_semestre
FROM pedido
WHERE fecha_pedido >= TIMESTAMP '2026-01-01 00:00:00'
  AND fecha_pedido <  TIMESTAMP '2026-07-01 00:00:00';

SELECT COUNT(*) AS filas_con_between          -- pierde el pedido del 30-jun 21:37
FROM pedido
WHERE fecha_pedido BETWEEN DATE '2026-01-01' AND DATE '2026-06-30'
  AND estado IN ('borrador', 'confirmado');

-- V3 · Paréntesis y nulos en pago (C3)
SELECT COUNT(*) AS filas_sin_parentesis       -- AND se evalúa antes que OR
FROM pago
WHERE fecha_pago >= TIMESTAMP '2026-01-01 00:00:00'
  AND fecha_pago <  TIMESTAMP '2026-07-01 00:00:00'
  AND estado = 'rechazado' OR estado = 'pendiente';

SELECT COUNT(*) AS filas_igual_null           -- siempre 0: NULL no se compara con =
FROM pago
WHERE fecha_pago >= TIMESTAMP '2026-01-01 00:00:00'
  AND fecha_pago <  TIMESTAMP '2026-07-01 00:00:00'
  AND (estado = 'rechazado' OR estado = 'pendiente')
  AND referencia = NULL;

SELECT COUNT(*)    AS pagos_no_completados,
       COUNT(*) FILTER (WHERE referencia IS NULL) AS sin_referencia,
       SUM(monto)  AS monto_no_completado
FROM pago
WHERE fecha_pago >= TIMESTAMP '2026-01-01 00:00:00'
  AND fecha_pago <  TIMESTAMP '2026-07-01 00:00:00'
  AND (estado = 'rechazado' OR estado = 'pendiente');

-- V4 · Peso del top 10 y estado actual de esos pedidos (C4)
SELECT SUM(monto) AS monto_top10
FROM pago
WHERE id_pago IN (279, 160, 192, 295, 196, 172, 115, 286, 247, 164);

SELECT id_pedido, estado
FROM pedido
WHERE id_pedido IN (279, 158, 191, 293, 196, 171, 116, 283, 249, 163)
ORDER BY id_pedido;

-- V5 · Cuentas duplicadas ocultas y ciudades faltantes (C5)
SELECT LOWER(TRIM(correo)) AS correo_normalizado,
       COUNT(*)            AS cuentas,
       STRING_AGG(id_cliente::TEXT, ', ' ORDER BY id_cliente) AS ids
FROM cliente
GROUP BY LOWER(TRIM(correo))
HAVING COUNT(*) > 1;

SELECT COUNT(*) - COUNT(ciudad) AS clientes_sin_ciudad
FROM cliente;

SELECT id_cliente, COUNT(*) AS pedidos
FROM pedido
WHERE id_cliente IN (12, 104, 40, 117)
GROUP BY id_cliente;

-- V6 · Distribución de la prioridad de seguimiento (C6)
SELECT prioridad_seguimiento, COUNT(*) AS pedidos
FROM (
  SELECT CASE
           WHEN estado = 'entregado' THEN 'Cerrado'
           WHEN estado = 'cancelado' THEN 'Cancelado'
           WHEN estado IN ('borrador', 'confirmado')
                AND DATE '2026-06-30' - CAST(fecha_pedido AS DATE) > 7
             THEN 'Alerta: estancado'
           WHEN estado IN ('pagado', 'enviado')
                AND DATE '2026-06-30' - CAST(fecha_pedido AS DATE) > 10
             THEN 'Alerta: entrega demorada'
           ELSE 'En curso'
         END AS prioridad_seguimiento
  FROM pedido
  WHERE fecha_pedido >= TIMESTAMP '2026-01-01 00:00:00'
    AND fecha_pedido <  TIMESTAMP '2026-07-01 00:00:00'
) AS c6
GROUP BY prioridad_seguimiento
ORDER BY pedidos DESC;

-- V7 · ¿Qué pasó con los pedidos de los 48 pagos no completados? (anticipa Momento 7)
SELECT estado, COUNT(*) AS pedidos
FROM pedido
WHERE id_pedido IN (
  SELECT id_pedido
  FROM pago
  WHERE fecha_pago >= TIMESTAMP '2026-01-01 00:00:00'
    AND fecha_pago <  TIMESTAMP '2026-07-01 00:00:00'
    AND (estado = 'rechazado' OR estado = 'pendiente')
)
GROUP BY estado
ORDER BY pedidos DESC;
