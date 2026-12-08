-- Tamaño de los bloques por regla y pares candidatos que genera cada uno.
-- Espera una tabla o vista `clientes` con las claves ya normalizadas.
WITH claves AS (
    SELECT 'R1' AS regla, documento AS clave FROM clientes WHERE documento <> ''
    UNION ALL
    SELECT 'R2', correo FROM clientes WHERE correo <> ''
    UNION ALL
    SELECT 'R3', telefono FROM clientes WHERE telefono <> ''
    UNION ALL
    SELECT 'R4', nacimiento FROM clientes WHERE nacimiento <> ''
),
bloques AS (
    SELECT regla, clave, COUNT(*) AS k
    FROM claves
    GROUP BY regla, clave
)
SELECT
    regla,
    COUNT(*) AS bloques,
    SUM(k) AS registros,
    MAX(k) AS bloque_max,
    SUM(k * (k - 1) // 2) AS pares_candidatos
FROM bloques
GROUP BY regla
ORDER BY regla;
