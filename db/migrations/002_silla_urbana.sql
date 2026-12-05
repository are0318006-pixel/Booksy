-- Migracion 002: Modelo relacional de Silla Urbana (Historia H10.2)

CREATE TABLE IF NOT EXISTS clientes (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    telefono VARCHAR(30) NOT NULL UNIQUE,
    correo VARCHAR(160),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS barberos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    especialidad VARCHAR(120) NOT NULL,
    numero_silla INTEGER NOT NULL UNIQUE CHECK (numero_silla > 0),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS servicios (
    id SERIAL PRIMARY KEY,
    slug VARCHAR(80) NOT NULL UNIQUE,
    nombre VARCHAR(120) NOT NULL,
    duracion_min INTEGER NOT NULL CHECK (duracion_min > 0 AND duracion_min <= 480),
    precio NUMERIC(10, 2) NOT NULL CHECK (precio >= 0),
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reservas (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE RESTRICT,
    barbero_id INTEGER NOT NULL REFERENCES barberos(id) ON DELETE RESTRICT,
    fecha DATE NOT NULL,
    inicio_min INTEGER NOT NULL CHECK (inicio_min >= 0 AND inicio_min < 1440),
    fin_min INTEGER NOT NULL CHECK (fin_min > inicio_min AND fin_min <= 1440),
    estado VARCHAR(24) NOT NULL DEFAULT 'confirmada' CHECK (estado IN ('pendiente', 'confirmada', 'en_atencion', 'completada', 'cancelada')),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reserva_servicios (
    reserva_id INTEGER NOT NULL REFERENCES reservas(id) ON DELETE CASCADE,
    servicio_id INTEGER NOT NULL REFERENCES servicios(id) ON DELETE RESTRICT,
    duracion_aplicada_min INTEGER NOT NULL CHECK (duracion_aplicada_min > 0),
    precio_aplicado NUMERIC(10, 2) NOT NULL CHECK (precio_aplicado >= 0),
    PRIMARY KEY (reserva_id, servicio_id)
);

CREATE TABLE IF NOT EXISTS cola_turnos (
    id SERIAL PRIMARY KEY,
    reserva_id INTEGER UNIQUE REFERENCES reservas(id) ON DELETE CASCADE,
    fecha DATE NOT NULL,
    posicion INTEGER NOT NULL CHECK (posicion > 0),
    estado_turno VARCHAR(24) NOT NULL DEFAULT 'en_espera' CHECK (estado_turno IN ('en_espera', 'llamado', 'atendido', 'cancelado')),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (fecha, posicion)
);

CREATE INDEX IF NOT EXISTS idx_reservas_barbero_fecha_inicio ON reservas (barbero_id, fecha, inicio_min);
CREATE INDEX IF NOT EXISTS idx_reservas_cliente_fecha ON reservas (cliente_id, fecha);
CREATE INDEX IF NOT EXISTS idx_cola_turnos_fecha_posicion ON cola_turnos (fecha, posicion);
