## Modelo de datos inicial (Sprint 1)

### 1. Servicio
- `id` (string): identificador único del servicio (ej. `"corte-estilo"`).
- `nombre` (string): nombre visible en la carta y selector.
- `duracionMin` (number): duración en minutos usada para calcular el fin del intervalo.
- `precio` (number): tarifa referencial del servicio.

### 2. Reserva
- `id` (string): identificador único de la cita.
- `cliente` (string): nombre del cliente.
- `servicioId` (string): referencia al servicio elegido.
- `inicioMin` (number): hora de inicio expresada en minutos desde las `00:00`.
- `finMin` (number): hora de fin (`inicioMin + duracionMin`) usada para detectar choques.

### 3. TurnoCola
- `posicion` (number): orden consecutivo (`1..n`) tras ordenar por `inicioMin`.
- `cliente` (string): nombre del cliente en espera/turno.
- `servicioNombre` (string): nombre del servicio asignado.
- `rangoHorario` (string): intervalo legible en formato `HH:MM - HH:MM`.
