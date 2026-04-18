-- =====================================================
-- Áridos Solís - Schema operacional
-- SQLite
-- =====================================================

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS usuarios (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  username    TEXT NOT NULL UNIQUE,
  password    TEXT NOT NULL,          -- hash o plano en MVP
  nombre      TEXT NOT NULL,
  rol         TEXT NOT NULL CHECK(rol IN ('admin','operaciones','mantencion')),
  activo      INTEGER NOT NULL DEFAULT 1,
  creado_en   TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS produccion (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha           TEXT NOT NULL,                -- YYYY-MM-DD
  turno           TEXT NOT NULL CHECK(turno IN ('Día','Noche','A','B','C')),
  jefe_turno      TEXT NOT NULL,
  m3_producidos   REAL NOT NULL DEFAULT 0,
  meta_m3         REAL NOT NULL DEFAULT 0,
  horas_operacion REAL NOT NULL DEFAULT 0,
  horas_detencion REAL NOT NULL DEFAULT 0,
  combustible_lt  REAL NOT NULL DEFAULT 0,
  observaciones   TEXT,
  creado_en       TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE INDEX IF NOT EXISTS idx_produccion_fecha ON produccion(fecha);

CREATE TABLE IF NOT EXISTS equipos (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre              TEXT NOT NULL,
  tipo                TEXT NOT NULL,  -- chancador, cono, harnero, correa, cargador, excavadora
  modelo              TEXT,
  estado              TEXT NOT NULL DEFAULT 'Operativo'
                        CHECK(estado IN ('Operativo','Observación','Detenido')),
  horas_uso           REAL NOT NULL DEFAULT 0,
  ultima_mantencion   TEXT,        -- YYYY-MM-DD
  proxima_mantencion  TEXT,        -- YYYY-MM-DD
  observacion         TEXT,
  actualizado_en      TEXT NOT NULL DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS problemas (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha        TEXT NOT NULL,                   -- YYYY-MM-DD
  hora         TEXT NOT NULL,                   -- HH:MM
  area         TEXT NOT NULL,                   -- chancado, patio, correa, stock, etc.
  equipo_id    INTEGER,
  problema     TEXT NOT NULL,
  accion       TEXT,
  responsable  TEXT NOT NULL,
  estado       TEXT NOT NULL DEFAULT 'Abierto'
                 CHECK(estado IN ('Abierto','En proceso','Cerrado')),
  creado_en    TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  FOREIGN KEY(equipo_id) REFERENCES equipos(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_problemas_fecha ON problemas(fecha);

CREATE TABLE IF NOT EXISTS mantenciones (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  equipo_id      INTEGER NOT NULL,
  tipo           TEXT NOT NULL CHECK(tipo IN ('Preventiva','Correctiva')),
  prioridad      TEXT NOT NULL CHECK(prioridad IN ('Alta','Media','Baja')),
  fecha_prog     TEXT NOT NULL,  -- YYYY-MM-DD (programada)
  fecha_real     TEXT,           -- YYYY-MM-DD (ejecución real)
  responsable    TEXT NOT NULL,
  descripcion    TEXT NOT NULL,
  estado         TEXT NOT NULL DEFAULT 'Pendiente'
                   CHECK(estado IN ('Pendiente','En curso','Completada','Vencida')),
  creado_en      TEXT NOT NULL DEFAULT (datetime('now','localtime')),
  FOREIGN KEY(equipo_id) REFERENCES equipos(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_mantenciones_fecha ON mantenciones(fecha_prog);
CREATE INDEX IF NOT EXISTS idx_mantenciones_equipo ON mantenciones(equipo_id);
