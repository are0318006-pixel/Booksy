import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const TOTAL_RESERVAS = 10_000;
const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query('BEGIN');
  await client.query(
    'TRUNCATE TABLE cola_turnos, reserva_servicios, reservas, servicios, barberos, clientes RESTART IDENTITY CASCADE',
  );

  await client.query(`
    INSERT INTO clientes (nombre, telefono, correo)
    SELECT
      'Cliente ' || n,
      '+58412' || LPAD((1000000 + n)::text, 7, '0'),
      'cliente' || n || '@sillaurbana.local'
    FROM generate_series(1, 2000) AS n
  `);

  await client.query(`
    INSERT INTO barberos (nombre, especialidad, numero_silla, activo)
    VALUES
      ('Carlos Mendoza', 'Fade y clasico', 1, true),
      ('Luis Rangel', 'Barba y perfilado', 2, true),
      ('Andres Silva', 'Diseno urbano', 3, true),
      ('Javier Torres', 'Corte tijera', 4, true),
      ('Diego Paredes', 'Color y estilismo', 5, true)
  `);

  await client.query(`
    INSERT INTO servicios (slug, nombre, duracion_min, precio, activo)
    VALUES
      ('corte-clasico', 'Corte Clasico', 30, 10.00, true),
      ('fade-urbano', 'Fade Urbano', 45, 14.00, true),
      ('perfilado-barba', 'Perfilado de Barba', 20, 7.00, true),
      ('combo-corte-barba', 'Combo Corte + Barba', 50, 15.00, true),
      ('cejas-limpieza', 'Limpieza de Cejas', 15, 5.00, true)
  `);

  await client.query(
    `
    WITH base AS (
      SELECT
        n,
        ((n - 1) % 2000) + 1 AS cliente_id,
        ((n - 1) % 5) + 1 AS barbero_id,
        (CURRENT_DATE - ((n - 1) / 250)::int)::date AS fecha,
        480 + (((n - 1) % 250) * 2) AS inicio_min,
        CASE ((n - 1) % 5) + 1
          WHEN 1 THEN 30
          WHEN 2 THEN 45
          WHEN 3 THEN 20
          WHEN 4 THEN 50
          ELSE 15
        END AS duracion_min,
        CASE (n % 5)
          WHEN 0 THEN 'completada'
          WHEN 1 THEN 'confirmada'
          WHEN 2 THEN 'pendiente'
          WHEN 3 THEN 'en_atencion'
          ELSE 'cancelada'
        END AS estado
      FROM generate_series(1, $1::int) AS n
    )
    INSERT INTO reservas (cliente_id, barbero_id, fecha, inicio_min, fin_min, estado)
    SELECT
      cliente_id,
      barbero_id,
      fecha,
      inicio_min,
      inicio_min + duracion_min,
      estado
    FROM base
  `,
    [TOTAL_RESERVAS],
  );

  await client.query(`
    INSERT INTO reserva_servicios (reserva_id, servicio_id, duracion_aplicada_min, precio_aplicado)
    SELECT
      r.id,
      (((r.id - 1) % 5) + 1),
      s.duracion_min,
      s.precio
    FROM reservas r
    JOIN servicios s ON s.id = (((r.id - 1) % 5) + 1)
  `);

  await client.query(`
    INSERT INTO cola_turnos (reserva_id, fecha, posicion, estado_turno)
    SELECT
      r.id,
      r.fecha,
      ROW_NUMBER() OVER (PARTITION BY r.fecha ORDER BY r.inicio_min, r.id)::int AS posicion,
      CASE r.estado
        WHEN 'completada' THEN 'atendido'
        WHEN 'en_atencion' THEN 'llamado'
        WHEN 'cancelada' THEN 'cancelado'
        ELSE 'en_espera'
      END AS estado_turno
    FROM reservas r
  `);

  await client.query('COMMIT');
  console.log('Listo: ' + TOTAL_RESERVAS.toLocaleString('es-VE') + ' reservas de prueba insertadas en Silla Urbana.');
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}