/* =============================================================================
   ACT11 · Proyecto integrador de consolidación SQL para ciencia de datos
   Curso   : Bases de datos para ciencia de datos (ESEIT) · Momento 7
   Autor   : Alex Gómez (elaborado con asistencia de inteligencia artificial)
   Motor   : PostgreSQL 16
   Caso    : Permanencia estudiantil · periodo 2026-1 · corte semana 8 (2026-03-31)
   Pregunta: ¿Qué matrículas activas de 2026-1 muestran baja participación o bajo
             desempeño al corte de la semana 8, y cuáles no han recibido tutoría?
   Grano   : UNA FILA POR MATRÍCULA ACTIVA (estudiante–curso) del periodo 2026-1.

   Sintaxis específica de PostgreSQL usada (ajustar si se cambia de motor):
     · COUNT(*) FILTER (WHERE ...)      → MySQL/SQL Server: SUM(CASE WHEN ... THEN 1 ELSE 0 END)
     · conversión con :: (p. ej. x::numeric) → CAST(x AS NUMERIC)
     · resta de fechas date - date = días     → DATEDIFF en MySQL/SQL Server
     · STRING_AGG(...)                  → en MySQL: GROUP_CONCAT(...)
     · DROP SCHEMA ... CASCADE, COMMENT ON VIEW, tipo BOOLEAN
   Ejecución: psql -d <base_de_datos> -f ACT11_ConsolidacionSQL_AlexGomez.sql
   El script es re-ejecutable: crea todo dentro del esquema act11.
   ============================================================================= */

-- -----------------------------------------------------------------------------
-- 0. PREPARACIÓN: esquema aislado para no interferir con otras tablas
-- -----------------------------------------------------------------------------
DROP SCHEMA IF EXISTS act11 CASCADE;
CREATE SCHEMA act11;
SET search_path TO act11;

-- -----------------------------------------------------------------------------
-- 1. MODELO RELACIONAL (DDL)
--    Todas las uniones se hacen por claves primarias/foráneas numéricas,
--    nunca por nombres, correos u otros textos.
-- -----------------------------------------------------------------------------

-- Catálogo de programas académicos
CREATE TABLE programa (
    id_programa  INTEGER      PRIMARY KEY,
    nombre       VARCHAR(80)  NOT NULL,
    facultad     VARCHAR(80)  NOT NULL
);

-- Estudiantes: contiene datos personales que la vista NO expondrá (minimización)
CREATE TABLE estudiante (
    id_estudiante         INTEGER      PRIMARY KEY,
    codigo_institucional  VARCHAR(12)  NOT NULL UNIQUE,
    nombres               VARCHAR(60)  NOT NULL,
    apellidos             VARCHAR(60)  NOT NULL,
    correo                VARCHAR(120) NOT NULL UNIQUE,
    id_programa           INTEGER      NOT NULL REFERENCES programa (id_programa),
    fecha_ingreso         DATE         NOT NULL
);

-- Catálogo de cursos
CREATE TABLE curso (
    id_curso        INTEGER      PRIMARY KEY,
    codigo          VARCHAR(10)  NOT NULL UNIQUE,
    nombre          VARCHAR(80)  NOT NULL,
    area_formacion  VARCHAR(60)  NOT NULL,
    creditos        SMALLINT     NOT NULL CHECK (creditos > 0)
);

-- Matrícula = inscripción de un estudiante en un curso y periodo (tabla principal)
CREATE TABLE matricula (
    id_matricula       INTEGER     PRIMARY KEY,
    id_estudiante      INTEGER     NOT NULL REFERENCES estudiante (id_estudiante),
    id_curso           INTEGER     NOT NULL REFERENCES curso (id_curso),
    periodo_academico  VARCHAR(6)  NOT NULL,
    estado_matricula   VARCHAR(12) NOT NULL
                       CHECK (estado_matricula IN ('activa', 'retirada', 'finalizada')),
    fecha_matricula    DATE        NOT NULL,
    UNIQUE (id_estudiante, id_curso, periodo_academico)  -- evita matrículas duplicadas
);

-- Actividades evaluables publicadas en cada curso y periodo
CREATE TABLE actividad (
    id_actividad       INTEGER     PRIMARY KEY,
    id_curso           INTEGER     NOT NULL REFERENCES curso (id_curso),
    periodo_academico  VARCHAR(6)  NOT NULL,
    nombre             VARCHAR(60) NOT NULL,
    fecha_limite       DATE        NOT NULL,
    peso_porcentual    SMALLINT    NOT NULL
);

-- Entregas: evento N por matrícula. calificacion NULL = entregada pero aún sin calificar
CREATE TABLE entrega (
    id_entrega     INTEGER      PRIMARY KEY,
    id_matricula   INTEGER      NOT NULL REFERENCES matricula (id_matricula),
    id_actividad   INTEGER      NOT NULL REFERENCES actividad (id_actividad),
    fecha_entrega  DATE         NOT NULL,
    calificacion   NUMERIC(2,1) CHECK (calificacion BETWEEN 0 AND 5),
    UNIQUE (id_matricula, id_actividad)  -- una entrega por actividad y matrícula
);

-- Tutorías: evento N por matrícula (asistio = FALSE registra inasistencia)
CREATE TABLE tutoria (
    id_tutoria     INTEGER     PRIMARY KEY,
    id_matricula   INTEGER     NOT NULL REFERENCES matricula (id_matricula),
    fecha_tutoria  DATE        NOT NULL,
    modalidad      VARCHAR(12) NOT NULL CHECK (modalidad IN ('virtual', 'presencial')),
    asistio        BOOLEAN     NOT NULL
);

-- -----------------------------------------------------------------------------
-- 2. DATOS DE PRUEBA (sintéticos y ficticios; extracción del 2026-04-20)
--    La base incluye eventos POSTERIORES al corte (abril) a propósito: la vista
--    debe ignorarlos para no usar "información del futuro".
-- -----------------------------------------------------------------------------

INSERT INTO programa (id_programa, nombre, facultad) VALUES
    (1, 'Ingeniería de Datos', 'Ingeniería'),
    (2, 'Ingeniería de Software', 'Ingeniería'),
    (3, 'Administración de Empresas', 'Ciencias Empresariales');

INSERT INTO estudiante (id_estudiante, codigo_institucional, nombres, apellidos, correo, id_programa, fecha_ingreso) VALUES
    (1, '20261001', 'Laura', 'Méndez', 'laura.mendez1@correo.ejemplo.edu', 1, DATE '2025-01-27'),
    (2, '20261002', 'Andrés', 'Rojas', 'andres.rojas2@correo.ejemplo.edu', 1, DATE '2025-01-27'),
    (3, '20261003', 'Camila', 'Torres', 'camila.torres3@correo.ejemplo.edu', 1, DATE '2025-07-28'),
    (4, '20261004', 'Julián', 'Pardo', 'julian.pardo4@correo.ejemplo.edu', 1, DATE '2025-01-27'),
    (5, '20261005', 'Valentina', 'Ríos', 'valentina.rios5@correo.ejemplo.edu', 1, DATE '2025-01-27'),
    (6, '20261006', 'Santiago', 'Vargas', 'santiago.vargas6@correo.ejemplo.edu', 1, DATE '2025-07-28'),
    (7, '20261007', 'Mariana', 'López', 'mariana.lopez7@correo.ejemplo.edu', 1, DATE '2025-01-27'),
    (8, '20262008', 'Felipe', 'Castro', 'felipe.castro8@correo.ejemplo.edu', 2, DATE '2025-01-27'),
    (9, '20262009', 'Daniela', 'Moreno', 'daniela.moreno9@correo.ejemplo.edu', 2, DATE '2025-07-28'),
    (10, '20262010', 'Sebastián', 'Gil', 'sebastian.gil10@correo.ejemplo.edu', 2, DATE '2025-01-27'),
    (11, '20262011', 'Natalia', 'Herrera', 'natalia.herrera11@correo.ejemplo.edu', 2, DATE '2025-01-27'),
    (12, '20262012', 'Mateo', 'Suárez', 'mateo.suarez12@correo.ejemplo.edu', 2, DATE '2025-07-28'),
    (13, '20262013', 'Paula', 'Jiménez', 'paula.jimenez13@correo.ejemplo.edu', 2, DATE '2025-01-27'),
    (14, '20263014', 'Tomás', 'Ruiz', 'tomas.ruiz14@correo.ejemplo.edu', 3, DATE '2025-01-27'),
    (15, '20263015', 'Sara', 'Ortiz', 'sara.ortiz15@correo.ejemplo.edu', 3, DATE '2025-07-28'),
    (16, '20263016', 'David', 'Navarro', 'david.navarro16@correo.ejemplo.edu', 3, DATE '2025-01-27'),
    (17, '20263017', 'Isabella', 'Peña', 'isabella.pena17@correo.ejemplo.edu', 3, DATE '2025-01-27'),
    (18, '20263018', 'Nicolás', 'Cárdenas', 'nicolas.cardenas18@correo.ejemplo.edu', 3, DATE '2025-07-28');

INSERT INTO curso (id_curso, codigo, nombre, area_formacion, creditos) VALUES
    (1, 'BDC201', 'Bases de datos para ciencia de datos', 'Analítica de datos', 3),
    (2, 'EST210', 'Estadística aplicada', 'Analítica de datos', 3),
    (3, 'PRG110', 'Programación en Python', 'Desarrollo de software', 4),
    (4, 'GPR150', 'Gestión de proyectos', 'Gestión', 2);

INSERT INTO matricula (id_matricula, id_estudiante, id_curso, periodo_academico, estado_matricula, fecha_matricula) VALUES
    (1, 1, 1, '2026-1', 'activa', DATE '2026-01-26'), (2, 1, 2, '2026-1', 'activa', DATE '2026-01-20'),
    (3, 1, 3, '2026-1', 'activa', DATE '2026-01-20'), (4, 2, 1, '2026-1', 'activa', DATE '2026-01-29'),
    (5, 2, 2, '2026-1', 'activa', DATE '2026-01-28'), (6, 2, 3, '2026-1', 'activa', DATE '2026-01-22'),
    (7, 3, 1, '2026-1', 'activa', DATE '2026-01-29'), (8, 3, 2, '2026-1', 'activa', DATE '2026-01-26'),
    (9, 3, 3, '2026-1', 'activa', DATE '2026-01-29'), (10, 4, 1, '2026-1', 'activa', DATE '2026-01-21'),
    (11, 4, 2, '2026-1', 'activa', DATE '2026-01-19'), (12, 4, 3, '2026-1', 'activa', DATE '2026-01-22'),
    (13, 5, 1, '2026-1', 'activa', DATE '2026-01-28'), (14, 5, 2, '2026-1', 'activa', DATE '2026-01-20'),
    (15, 5, 3, '2026-1', 'activa', DATE '2026-01-22'), (16, 6, 1, '2026-1', 'activa', DATE '2026-01-24'),
    (17, 6, 2, '2026-1', 'activa', DATE '2026-01-22'), (18, 7, 1, '2026-1', 'activa', DATE '2026-01-20'),
    (19, 7, 2, '2026-1', 'activa', DATE '2026-01-25'), (20, 7, 3, '2026-1', 'activa', DATE '2026-01-27'),
    (21, 8, 1, '2026-1', 'activa', DATE '2026-01-28'), (22, 8, 3, '2026-1', 'activa', DATE '2026-01-21'),
    (23, 8, 4, '2026-1', 'activa', DATE '2026-01-26'), (24, 9, 1, '2026-1', 'activa', DATE '2026-01-20'),
    (25, 9, 3, '2026-1', 'activa', DATE '2026-01-29'), (26, 9, 4, '2026-1', 'activa', DATE '2026-01-26'),
    (27, 10, 1, '2026-1', 'activa', DATE '2026-01-24'), (28, 10, 3, '2026-1', 'activa', DATE '2026-01-29'),
    (29, 10, 4, '2026-1', 'activa', DATE '2026-01-29'), (30, 11, 1, '2026-1', 'activa', DATE '2026-01-27'),
    (31, 11, 3, '2026-1', 'activa', DATE '2026-01-27'), (32, 11, 4, '2026-1', 'activa', DATE '2026-01-26'),
    (33, 12, 1, '2026-1', 'activa', DATE '2026-01-24'), (34, 12, 3, '2026-1', 'activa', DATE '2026-01-23'),
    (35, 12, 4, '2026-1', 'activa', DATE '2026-01-26'), (36, 13, 1, '2026-1', 'activa', DATE '2026-01-28'),
    (37, 13, 3, '2026-1', 'activa', DATE '2026-01-21'), (38, 14, 2, '2026-1', 'activa', DATE '2026-01-20'),
    (39, 14, 4, '2026-1', 'activa', DATE '2026-01-25'), (40, 15, 2, '2026-1', 'activa', DATE '2026-01-28'),
    (41, 15, 4, '2026-1', 'activa', DATE '2026-01-23'), (42, 16, 2, '2026-1', 'activa', DATE '2026-01-19'),
    (43, 16, 4, '2026-1', 'activa', DATE '2026-01-25'), (44, 17, 2, '2026-1', 'activa', DATE '2026-01-22'),
    (45, 17, 4, '2026-1', 'activa', DATE '2026-01-20'), (46, 18, 2, '2026-1', 'activa', DATE '2026-01-27'),
    (47, 18, 4, '2026-1', 'activa', DATE '2026-01-29'), (48, 8, 2, '2026-1', 'retirada', DATE '2026-01-22'),
    (49, 17, 1, '2026-1', 'retirada', DATE '2026-01-22'), (50, 1, 4, '2025-2', 'finalizada', DATE '2025-07-21'),
    (51, 3, 4, '2025-2', 'finalizada', DATE '2025-07-21'), (52, 5, 2, '2025-2', 'finalizada', DATE '2025-07-21'),
    (53, 10, 2, '2025-2', 'finalizada', DATE '2025-07-21'), (54, 12, 1, '2025-2', 'finalizada', DATE '2025-07-21'),
    (55, 15, 3, '2025-2', 'finalizada', DATE '2025-07-21');

INSERT INTO actividad (id_actividad, id_curso, periodo_academico, nombre, fecha_limite, peso_porcentual) VALUES
    (1, 1, '2026-1', 'Taller 1', DATE '2026-02-20', 20), (2, 1, '2026-1', 'Quiz 1', DATE '2026-03-06', 20),
    (3, 1, '2026-1', 'Taller 2', DATE '2026-03-27', 30), (4, 1, '2026-1', 'Proyecto - avance', DATE '2026-04-17', 30),
    (5, 2, '2026-1', 'Taller 1', DATE '2026-02-20', 20), (6, 2, '2026-1', 'Quiz 1', DATE '2026-03-06', 20),
    (7, 2, '2026-1', 'Taller 2', DATE '2026-03-27', 30), (8, 2, '2026-1', 'Proyecto - avance', DATE '2026-04-17', 30),
    (9, 3, '2026-1', 'Taller 1', DATE '2026-02-20', 20), (10, 3, '2026-1', 'Quiz 1', DATE '2026-03-06', 20),
    (11, 3, '2026-1', 'Taller 2', DATE '2026-03-27', 30), (12, 3, '2026-1', 'Proyecto - avance', DATE '2026-04-17', 30),
    (13, 4, '2026-1', 'Taller 1', DATE '2026-02-27', 20), (14, 4, '2026-1', 'Quiz 1', DATE '2026-03-20', 20),
    (15, 4, '2026-1', 'Taller 2', DATE '2026-04-03', 30), (16, 4, '2026-1', 'Proyecto - avance', DATE '2026-04-24', 30);

INSERT INTO entrega (id_entrega, id_matricula, id_actividad, fecha_entrega, calificacion) VALUES
    (1, 1, 1, DATE '2026-02-18', 4.6), (2, 1, 2, DATE '2026-03-02', 4.5), (3, 1, 3, DATE '2026-03-22', 4.4),
    (4, 1, 4, DATE '2026-04-17', NULL), (5, 2, 5, DATE '2026-02-18', 4.4), (6, 2, 6, DATE '2026-03-01', 3.8),
    (7, 2, 7, DATE '2026-03-27', NULL), (8, 2, 8, DATE '2026-04-13', NULL), (9, 3, 9, DATE '2026-02-19', 3.2),
    (10, 3, 10, DATE '2026-03-07', 3.5), (11, 4, 1, DATE '2026-02-18', 4.5), (12, 4, 2, DATE '2026-03-02', 4.2),
    (13, 4, 3, DATE '2026-03-27', 4.3), (14, 4, 4, DATE '2026-04-15', 4.4), (15, 5, 5, DATE '2026-02-20', 4.7),
    (16, 5, 6, DATE '2026-03-03', 4.8), (17, 5, 7, DATE '2026-03-24', NULL), (18, 5, 8, DATE '2026-04-16', 4.8),
    (19, 6, 9, DATE '2026-02-16', 3.6), (20, 6, 10, DATE '2026-03-01', 4.0), (21, 6, 11, DATE '2026-03-24', 4.5),
    (22, 6, 12, DATE '2026-04-17', NULL), (23, 7, 1, DATE '2026-02-15', 4.9), (24, 7, 2, DATE '2026-03-01', 4.8),
    (25, 7, 3, DATE '2026-03-26', 4.1), (26, 7, 4, DATE '2026-04-14', 4.1), (27, 8, 5, DATE '2026-02-17', 4.4),
    (28, 8, 6, DATE '2026-03-06', 4.5), (29, 8, 7, DATE '2026-03-27', NULL), (30, 8, 8, DATE '2026-04-17', NULL),
    (31, 9, 9, DATE '2026-02-18', 4.0), (32, 9, 10, DATE '2026-03-02', 4.5), (33, 9, 11, DATE '2026-03-22', 4.6),
    (34, 9, 12, DATE '2026-04-14', 3.8), (35, 11, 5, DATE '2026-02-18', 2.7), (36, 11, 7, DATE '2026-04-02', 2.7),
    (37, 13, 1, DATE '2026-02-20', 3.8), (38, 13, 2, DATE '2026-03-03', 4.7), (39, 13, 3, DATE '2026-03-22', NULL),
    (40, 13, 4, DATE '2026-04-12', NULL), (41, 14, 5, DATE '2026-02-24', NULL), (42, 14, 6, DATE '2026-03-09', 3.2),
    (43, 14, 7, DATE '2026-03-27', NULL), (44, 14, 8, DATE '2026-04-16', NULL), (45, 15, 9, DATE '2026-02-20', 4.3),
    (46, 15, 10, DATE '2026-03-05', 4.0), (47, 15, 11, DATE '2026-03-25', 4.1), (48, 15, 12, DATE '2026-04-17', NULL),
    (49, 16, 1, DATE '2026-02-16', 4.3), (50, 16, 2, DATE '2026-03-04', 4.8), (51, 16, 3, DATE '2026-03-25', 4.5),
    (52, 16, 4, DATE '2026-04-12', NULL), (53, 17, 5, DATE '2026-02-15', 4.2), (54, 17, 6, DATE '2026-03-02', 3.8),
    (55, 17, 7, DATE '2026-03-22', 4.6), (56, 17, 8, DATE '2026-04-14', 4.1), (57, 18, 1, DATE '2026-02-19', 4.8),
    (58, 18, 2, DATE '2026-03-02', 4.1), (59, 18, 3, DATE '2026-03-26', 4.3), (60, 18, 4, DATE '2026-04-13', NULL),
    (61, 19, 5, DATE '2026-02-19', 4.2), (62, 19, 6, DATE '2026-03-02', 4.7), (63, 19, 7, DATE '2026-03-26', NULL),
    (64, 19, 8, DATE '2026-04-17', NULL), (65, 20, 9, DATE '2026-02-16', 4.3), (66, 20, 10, DATE '2026-03-02', 4.7),
    (67, 20, 11, DATE '2026-03-24', NULL), (68, 20, 12, DATE '2026-04-16', NULL), (69, 21, 4, DATE '2026-04-20', NULL),
    (70, 22, 9, DATE '2026-02-19', 4.4), (71, 22, 10, DATE '2026-03-05', 4.5), (72, 22, 11, DATE '2026-03-24', 4.5),
    (73, 22, 12, DATE '2026-04-17', NULL), (74, 23, 14, DATE '2026-03-19', NULL), (75, 23, 15, DATE '2026-04-02', 4.4),
    (76, 23, 16, DATE '2026-04-19', NULL), (77, 24, 2, DATE '2026-03-11', 3.0), (78, 24, 3, DATE '2026-03-28', 3.5),
    (79, 24, 4, DATE '2026-04-17', NULL), (80, 25, 9, DATE '2026-02-15', 3.7), (81, 25, 10, DATE '2026-03-05', 3.9),
    (82, 25, 11, DATE '2026-03-25', NULL), (83, 25, 12, DATE '2026-04-14', NULL), (84, 26, 14, DATE '2026-03-18', 2.7),
    (85, 26, 15, DATE '2026-04-06', NULL), (86, 27, 1, DATE '2026-02-16', 4.2), (87, 27, 2, DATE '2026-03-05', 4.4),
    (88, 27, 3, DATE '2026-03-26', 4.2), (89, 27, 4, DATE '2026-04-13', 4.8), (90, 30, 4, DATE '2026-04-20', NULL),
    (91, 32, 15, DATE '2026-04-11', 1.7), (92, 33, 1, DATE '2026-02-16', 4.3), (93, 33, 2, DATE '2026-03-06', 3.9),
    (94, 33, 3, DATE '2026-03-27', NULL), (95, 33, 4, DATE '2026-04-17', NULL), (96, 34, 9, DATE '2026-02-15', 4.3),
    (97, 34, 10, DATE '2026-03-05', 3.9), (98, 34, 11, DATE '2026-03-25', NULL), (99, 34, 12, DATE '2026-04-12', 4.1),
    (100, 35, 13, DATE '2026-02-22', 3.8), (101, 35, 14, DATE '2026-03-20', NULL), (102, 35, 15, DATE '2026-04-03', NULL),
    (103, 36, 1, DATE '2026-02-15', 3.9), (104, 36, 2, DATE '2026-03-05', NULL), (105, 36, 3, DATE '2026-03-26', 4.7),
    (106, 36, 4, DATE '2026-04-15', 4.5), (107, 37, 9, DATE '2026-02-15', 3.8), (108, 37, 10, DATE '2026-03-05', 4.2),
    (109, 37, 11, DATE '2026-03-23', 4.5), (110, 37, 12, DATE '2026-04-14', NULL), (111, 38, 5, DATE '2026-02-19', 3.8),
    (112, 38, 6, DATE '2026-03-11', 3.8), (113, 38, 7, DATE '2026-03-27', 3.8), (114, 38, 8, DATE '2026-04-17', NULL),
    (115, 39, 13, DATE '2026-02-26', 4.1), (116, 39, 14, DATE '2026-03-15', 4.2), (117, 39, 15, DATE '2026-03-30', 4.3),
    (118, 39, 16, DATE '2026-04-20', NULL), (119, 40, 5, DATE '2026-02-20', 3.6), (120, 40, 6, DATE '2026-03-05', 3.9),
    (121, 40, 7, DATE '2026-03-27', 3.8), (122, 41, 13, DATE '2026-02-23', 4.7), (123, 41, 14, DATE '2026-03-16', 3.9),
    (124, 41, 15, DATE '2026-04-03', 4.0), (125, 44, 5, DATE '2026-02-17', 4.4), (126, 44, 7, DATE '2026-03-24', 4.4),
    (127, 44, 8, DATE '2026-04-17', NULL), (128, 45, 13, DATE '2026-02-25', 3.5), (129, 46, 5, DATE '2026-02-16', 4.5),
    (130, 46, 7, DATE '2026-03-24', NULL), (131, 46, 8, DATE '2026-04-12', 4.4), (132, 47, 13, DATE '2026-02-24', 3.7),
    (133, 47, 14, DATE '2026-03-15', NULL), (134, 47, 15, DATE '2026-03-29', NULL), (135, 47, 16, DATE '2026-04-19', NULL),
    (136, 48, 5, DATE '2026-02-21', 2.4), (137, 49, 1, DATE '2026-02-19', 3.1);

INSERT INTO tutoria (id_tutoria, id_matricula, fecha_tutoria, modalidad, asistio) VALUES
    (1, 5, DATE '2026-03-03', 'presencial', TRUE), (2, 7, DATE '2026-04-14', 'presencial', TRUE),
    (3, 8, DATE '2026-03-28', 'virtual', FALSE), (4, 9, DATE '2026-02-16', 'presencial', TRUE),
    (5, 10, DATE '2026-03-02', 'virtual', TRUE), (6, 12, DATE '2026-03-04', 'virtual', TRUE),
    (7, 13, DATE '2026-03-12', 'virtual', FALSE), (8, 14, DATE '2026-03-19', 'virtual', FALSE),
    (9, 15, DATE '2026-02-19', 'presencial', TRUE), (10, 20, DATE '2026-02-09', 'virtual', TRUE),
    (11, 24, DATE '2026-04-12', 'virtual', TRUE), (12, 24, DATE '2026-04-10', 'virtual', TRUE),
    (13, 25, DATE '2026-04-13', 'virtual', TRUE), (14, 28, DATE '2026-03-18', 'virtual', TRUE),
    (15, 29, DATE '2026-03-02', 'presencial', TRUE), (16, 32, DATE '2026-02-27', 'presencial', TRUE),
    (17, 36, DATE '2026-03-17', 'presencial', TRUE), (18, 37, DATE '2026-03-20', 'presencial', TRUE),
    (19, 38, DATE '2026-04-04', 'presencial', TRUE), (20, 41, DATE '2026-04-13', 'presencial', FALSE),
    (21, 45, DATE '2026-04-09', 'presencial', FALSE), (22, 45, DATE '2026-04-06', 'virtual', TRUE),
    (23, 46, DATE '2026-04-08', 'presencial', TRUE), (24, 47, DATE '2026-02-12', 'virtual', TRUE),
    (25, 1, DATE '2026-02-16', 'virtual', TRUE), (26, 1, DATE '2026-03-09', 'virtual', TRUE);


-- -----------------------------------------------------------------------------
-- 3. POBLACIÓN BASE Y CONSULTA CON JOIN
-- -----------------------------------------------------------------------------

-- 3.1 Embudo de la población: de todas las matrículas a las activas del periodo
SELECT COUNT(*)                                             AS matriculas_totales,
       COUNT(*) FILTER (WHERE periodo_academico = '2026-1') AS matriculas_2026_1,
       COUNT(*) FILTER (WHERE periodo_academico = '2026-1'
                          AND estado_matricula = 'activa')  AS poblacion_analitica
FROM matricula;

-- 3.2 Consulta integradora con INNER JOIN (grano: matrícula).
--     INNER JOIN es correcto aquí: toda matrícula exige estudiante, programa y curso
--     válidos (FK NOT NULL), así que no se pierde ningún registro legítimo.
SELECT m.id_matricula,
       m.id_estudiante,              -- identificador técnico, sin nombres ni correo
       p.nombre  AS programa,
       c.codigo  AS codigo_curso,
       m.periodo_academico,
       m.estado_matricula
FROM matricula AS m
INNER JOIN estudiante AS e ON e.id_estudiante = m.id_estudiante
INNER JOIN programa   AS p ON p.id_programa   = e.id_programa
INNER JOIN curso      AS c ON c.id_curso      = m.id_curso
WHERE m.periodo_academico = '2026-1'
  AND m.estado_matricula  = 'activa'
ORDER BY m.id_matricula
LIMIT 5;

-- 3.3 Diagnóstico: por qué NO se unen entregas y tutorías "en crudo".
--     matricula 1:N entrega y matricula 1:N tutoria desde el mismo centro
--     producen un producto cruzado (entregas × tutorías) y los conteos se inflan.
SELECT m.id_matricula,
       COUNT(*)                      AS filas_generadas,
       COUNT(en.id_entrega)          AS entregas_contadas_mal,
       COUNT(DISTINCT en.id_entrega) AS entregas_reales,
       COUNT(DISTINCT t.id_tutoria)  AS tutorias_reales
FROM matricula AS m
LEFT JOIN entrega AS en ON en.id_matricula = m.id_matricula
LEFT JOIN tutoria AS t  ON t.id_matricula  = m.id_matricula
WHERE m.id_matricula = 1
GROUP BY m.id_matricula;

-- 3.4 El mismo efecto a escala de toda la población
SELECT COUNT(*)                       AS filas_union_cruda,
       COUNT(DISTINCT m.id_matricula) AS matriculas_reales
FROM matricula AS m
LEFT JOIN entrega AS en ON en.id_matricula = m.id_matricula
LEFT JOIN tutoria AS t  ON t.id_matricula  = m.id_matricula
WHERE m.periodo_academico = '2026-1'
  AND m.estado_matricula  = 'activa';
-- Solución aplicada en la vista: resumir cada tabla de eventos por matrícula
-- en su propia CTE y solo después unir (cada resumen tiene 1 fila por matrícula).

-- -----------------------------------------------------------------------------
-- 4. VISTA ANALÍTICA: vw_riesgo_permanencia_matricula
--    Grano : 1 fila por matrícula activa del periodo 2026-1
--    Corte : 2026-03-31 (semana 8). Solo cuenta eventos ocurridos hasta esa fecha.
--    Uso   : reporte de alertas tempranas, exploración y variables para modelos.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW vw_riesgo_permanencia_matricula AS
WITH
-- CTE 1 · parametros: periodo y fecha de corte declarados en un solo lugar
parametros AS (
    SELECT '2026-1'::varchar(6) AS periodo,
           DATE '2026-03-31'    AS fecha_corte
),
-- CTE 2 · poblacion_base: matrículas ACTIVAS del periodo (define el grano).
--         INNER JOIN: estudiante, programa y curso son relaciones obligatorias.
poblacion_base AS (
    SELECT m.id_matricula,
           m.id_estudiante,
           m.id_curso,
           c.codigo  AS codigo_curso,
           c.nombre  AS curso,
           p.nombre  AS programa,
           m.periodo_academico,
           par.fecha_corte
    FROM matricula AS m
    INNER JOIN parametros AS par ON par.periodo     = m.periodo_academico
    INNER JOIN estudiante AS e   ON e.id_estudiante = m.id_estudiante
    INNER JOIN programa   AS p   ON p.id_programa   = e.id_programa
    INNER JOIN curso      AS c   ON c.id_curso      = m.id_curso
    WHERE m.estado_matricula = 'activa'
),
-- CTE 3 · actividades_vencidas: denominador de la tasa (grano: curso).
--         Solo actividades cuya fecha límite ya pasó al corte.
actividades_vencidas AS (
    SELECT a.id_curso,
           COUNT(*) AS actividades_vencidas
    FROM actividad AS a
    INNER JOIN parametros AS par ON par.periodo = a.periodo_academico
    WHERE a.fecha_limite <= par.fecha_corte
    GROUP BY a.id_curso
),
-- CTE 4 · entregas_al_corte: resumen por matrícula ANTES de unir (grano: matrícula).
--         Filtros de tiempo: actividad vencida y entrega hecha hasta el corte,
--         para no usar información del futuro. AVG ignora calificaciones NULL.
entregas_al_corte AS (
    SELECT
        en.id_matricula,
        COUNT(*)                                       AS entregas_al_corte,
        COUNT(*) FILTER (WHERE en.fecha_entrega > a.fecha_limite)
                                                       AS entregas_tardias,
        COUNT(en.calificacion)                         AS entregas_calificadas,
        ROUND(AVG(en.calificacion), 2)                 AS promedio_calificacion,
        MAX(en.fecha_entrega)                          AS ultima_entrega
    FROM entrega AS en
    INNER JOIN actividad  AS a   ON a.id_actividad = en.id_actividad
    INNER JOIN parametros AS par ON par.periodo    = a.periodo_academico
    WHERE a.fecha_limite   <= par.fecha_corte
      AND en.fecha_entrega <= par.fecha_corte
    GROUP BY en.id_matricula
),
-- CTE 5 · tutorias_al_corte: tutorías ASISTIDAS hasta el corte (grano: matrícula)
tutorias_al_corte AS (
    SELECT t.id_matricula,
           COUNT(*) FILTER (WHERE t.asistio) AS tutorias_asistidas
    FROM tutoria AS t
    CROSS JOIN parametros AS par        -- parametros tiene 1 sola fila: no multiplica
    WHERE t.fecha_tutoria <= par.fecha_corte
    GROUP BY t.id_matricula
),
-- CTE 6 · indicadores: LEFT JOIN para CONSERVAR matrículas sin entregas o tutorías.
--         Con INNER JOIN desaparecerían justo los casos de mayor riesgo.
indicadores AS (
    SELECT
        pb.id_matricula,
        pb.id_estudiante,
        pb.codigo_curso,
        pb.curso,
        pb.programa,
        pb.periodo_academico,
        pb.fecha_corte,
        COALESCE(av.actividades_vencidas, 0) AS actividades_vencidas,
        COALESCE(ec.entregas_al_corte, 0)    AS entregas_al_corte,  -- sin fila = 0
        COALESCE(ec.entregas_tardias, 0)     AS entregas_tardias,
        COALESCE(ec.entregas_calificadas, 0) AS entregas_calificadas,
        ec.promedio_calificacion,            -- NULL = sin nota todavía (NO es 0)
        ec.ultima_entrega,                   -- NULL = nunca entregó antes del corte
        COALESCE(tc.tutorias_asistidas, 0)   AS tutorias_asistidas,
        ROUND(COALESCE(ec.entregas_al_corte, 0)::numeric
              / NULLIF(av.actividades_vencidas, 0), 2)
                                             AS tasa_entrega  -- NULLIF evita /0
    FROM poblacion_base AS pb
    LEFT JOIN actividades_vencidas AS av ON av.id_curso     = pb.id_curso
    LEFT JOIN entregas_al_corte    AS ec ON ec.id_matricula = pb.id_matricula
    LEFT JOIN tutorias_al_corte    AS tc ON tc.id_matricula = pb.id_matricula
),
-- CTE 7 · senales: reglas de alerta explícitas y auditables (1 = alerta encendida)
senales AS (
    SELECT
        i.*,
        CASE WHEN COALESCE(i.tasa_entrega, 0) < 0.60 THEN 1 ELSE 0 END
                                             AS senal_baja_entrega,
        CASE WHEN i.promedio_calificacion < 3.0 THEN 1 ELSE 0 END
                                             AS senal_bajo_desempeno,
        CASE WHEN i.tutorias_asistidas = 0 THEN 1 ELSE 0 END
                                             AS senal_sin_tutoria
    FROM indicadores AS i
),
-- CTE 8 · riesgo: índice de 0 a 4; la baja entrega pesa doble
riesgo AS (
    SELECT
        s.*,
        2 * s.senal_baja_entrega + s.senal_bajo_desempeno + s.senal_sin_tutoria
                                             AS indice_riesgo
    FROM senales AS s
)
-- Consulta final de la vista: columnas pertinentes + nivel de riesgo
SELECT
    id_matricula,
    id_estudiante,
    codigo_curso,
    curso,
    programa,
    periodo_academico,
    fecha_corte,
    actividades_vencidas,
    entregas_al_corte,
    entregas_tardias,
    tasa_entrega,
    entregas_calificadas,
    promedio_calificacion,
    ultima_entrega,
    fecha_corte - ultima_entrega             AS dias_sin_entregar,  -- NULL: sin entregas
    tutorias_asistidas,
    senal_baja_entrega,
    senal_bajo_desempeno,
    senal_sin_tutoria,
    indice_riesgo,
    CASE WHEN indice_riesgo >= 3 THEN 'ALTO'
         WHEN indice_riesgo = 2  THEN 'MEDIO'
         ELSE 'BAJO'
    END                                      AS nivel_riesgo,
    (indice_riesgo >= 3 AND tutorias_asistidas = 0)
                                             AS prioridad_tutoria
FROM riesgo;

-- Documentación de la vista dentro del propio motor (gobierno del dato)
COMMENT ON VIEW vw_riesgo_permanencia_matricula IS
'Grano: 1 fila por matrícula activa 2026-1. Corte: 2026-03-31 (semana 8). '
'Fuentes: matricula, estudiante, programa, curso, actividad, entrega, tutoria. '
'Riesgo: indice = 2*baja_entrega(<60%) + bajo_desempeno(<3.0) + sin_tutoria; '
'ALTO>=3, MEDIO=2. Sin datos personales (solo id técnicos). Responsable: Alex Gómez.';

-- -----------------------------------------------------------------------------
-- 5. CONSULTAS DE VALIDACIÓN Y ANÁLISIS SOBRE LA VISTA
-- -----------------------------------------------------------------------------

-- 5.1 Control de grano: filas = matrículas únicas (no hay multiplicación)
SELECT COUNT(*)                     AS filas_vista,
       COUNT(DISTINCT id_matricula) AS matriculas_unicas
FROM vw_riesgo_permanencia_matricula;

-- 5.2 Control de cobertura (subconsulta correlacionada con NOT EXISTS): ninguna
--     matrícula activa 2026-1 debe faltar en la vista. Resultado esperado: 0 filas.
SELECT m.id_matricula
FROM matricula AS m
WHERE m.periodo_academico = '2026-1'
  AND m.estado_matricula  = 'activa'
  AND NOT EXISTS (
        SELECT 1
        FROM vw_riesgo_permanencia_matricula AS v
        WHERE v.id_matricula = m.id_matricula
  );

-- 5.3 Control de nulos: cuántos NULL hay y qué significan
SELECT COUNT(*) FILTER (WHERE promedio_calificacion IS NULL) AS sin_promedio,
       COUNT(*) FILTER (WHERE ultima_entrega IS NULL)        AS sin_entregas_al_corte,
       COUNT(*) FILTER (WHERE tasa_entrega IS NULL)          AS tasa_nula
FROM vw_riesgo_permanencia_matricula;

-- 5.4 Respuesta a la pregunta: distribución por nivel de riesgo
SELECT nivel_riesgo,
       COUNT(*)                                           AS matriculas,
       ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS porcentaje,
       ROUND(AVG(tasa_entrega), 2)                        AS tasa_entrega_media,
       ROUND(AVG(promedio_calificacion), 2)               AS promedio_medio,
       COUNT(*) FILTER (WHERE tutorias_asistidas = 0)     AS sin_tutoria
FROM vw_riesgo_permanencia_matricula
GROUP BY nivel_riesgo
ORDER BY MIN(indice_riesgo) DESC;

-- 5.5 Lista accionable: matrículas en riesgo ALTO, primero las que no tienen tutoría
SELECT id_matricula, id_estudiante,
       codigo_curso                                     AS curso,
       entregas_al_corte || '/' || actividades_vencidas AS entregas,
       tasa_entrega                                     AS tasa,
       promedio_calificacion                            AS promedio,
       dias_sin_entregar,
       tutorias_asistidas                               AS tutorias
FROM vw_riesgo_permanencia_matricula
WHERE nivel_riesgo = 'ALTO'
ORDER BY prioridad_tutoria DESC, tasa_entrega, promedio_calificacion NULLS FIRST;

-- 5.6 Riesgo por curso: ¿dónde se concentra?
SELECT codigo_curso,
       COUNT(*)                                       AS matriculas,
       COUNT(*) FILTER (WHERE nivel_riesgo = 'ALTO')  AS alto,
       COUNT(*) FILTER (WHERE nivel_riesgo = 'MEDIO') AS medio,
       COUNT(*) FILTER (WHERE nivel_riesgo = 'BAJO')  AS bajo,
       ROUND(AVG(tasa_entrega), 2)                    AS tasa_entrega_media
FROM vw_riesgo_permanencia_matricula
GROUP BY codigo_curso
ORDER BY alto DESC, medio DESC, codigo_curso;

-- 5.7 Subconsulta correlacionada: matrículas con tasa de entrega inferior
--     al promedio de SU PROPIO curso (la comparación se ajusta fila por fila)
SELECT v.id_matricula, v.codigo_curso, v.tasa_entrega,
       (SELECT ROUND(AVG(v2.tasa_entrega), 2)
        FROM vw_riesgo_permanencia_matricula AS v2
        WHERE v2.codigo_curso = v.codigo_curso)  AS tasa_media_curso
FROM vw_riesgo_permanencia_matricula AS v
WHERE v.tasa_entrega < (SELECT AVG(v2.tasa_entrega)
                        FROM vw_riesgo_permanencia_matricula AS v2
                        WHERE v2.codigo_curso = v.codigo_curso)
ORDER BY v.codigo_curso, v.tasa_entrega;

-- 5.8 Subconsulta simple con IN: estudiantes con riesgo MEDIO/ALTO en 2 o más cursos
--     (cambia el grano a estudiante de forma explícita, para intervenir por persona)
SELECT v.id_estudiante,
       COUNT(*)                                         AS cursos_matriculados,
       COUNT(*) FILTER (WHERE v.nivel_riesgo <> 'BAJO') AS cursos_en_riesgo,
       STRING_AGG(v.codigo_curso || ':' || v.nivel_riesgo, ', '
                  ORDER BY v.codigo_curso)              AS detalle
FROM vw_riesgo_permanencia_matricula AS v
WHERE v.id_estudiante IN (
        SELECT id_estudiante
        FROM vw_riesgo_permanencia_matricula
        WHERE nivel_riesgo IN ('ALTO', 'MEDIO')
        GROUP BY id_estudiante
        HAVING COUNT(*) >= 2
)
GROUP BY v.id_estudiante
ORDER BY cursos_en_riesgo DESC, v.id_estudiante;

-- 5.9 Vista lista para ciencia de datos: dos perfiles contrastantes
--     (estudiante 1 = participación constante; estudiante 4 = desconexión)
SELECT id_estudiante AS id_est, id_matricula AS id_mat, codigo_curso AS curso,
       tasa_entrega AS tasa, entregas_tardias AS tardias,
       promedio_calificacion AS promedio, dias_sin_entregar AS dias_sin_ent,
       tutorias_asistidas AS tutorias, indice_riesgo AS indice, nivel_riesgo AS nivel
FROM vw_riesgo_permanencia_matricula
WHERE id_estudiante IN (1, 4)
ORDER BY id_estudiante, codigo_curso;

-- Fin del script
