const SERVICIOS = [
    {
        id: "corte-estilo",
        nombre: "Corte y Estilo de Autor",
        duracionMin: 30,
        precio: 16,
        detalle: "Diseño de corte con tijera y acabado natural.",
        imagen: "assets/corte-1.webp",
        alt: "Estilo de cabello con movimiento natural y barba ligera"
    },
    {
        id: "peinado-barba",
        nombre: "Corte Clásico + Perfilado",
        duracionMin: 45,
        precio: 22,
        detalle: "Estructura limpia en laterales y perfilado sutil de barba.",
        imagen: "assets/corte-2.webp",
        alt: "Peinado con volumen superior y contornos definidos"
    },
    {
        id: "fade-definicion",
        nombre: "Degradado y Barba Marcada",
        duracionMin: 30,
        precio: 18,
        detalle: "Degradado pulido con contornos nítidos y barba recortada.",
        imagen: "assets/corte-3.jpg",
        alt: "Degradado lateral limpio con barba perfilada"
    }
];

let agenda = [
    { id: "res-1", cliente: "Diego Salazar", servicioId: "corte-estilo", servicioNombre: "Corte y Estilo de Autor", inicioMin: 540, finMin: 570 }, // 09:00 - 09:30
    { id: "res-2", cliente: "Mateo Herrera", servicioId: "fade-definicion", servicioNombre: "Degradado y Barba Marcada", inicioMin: 600, finMin: 630 } // 10:00 - 10:30
];

function horaAMinutos(hhmm) {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
}

function minutosAHora(totalMin) {
    const h = String(Math.floor(totalMin / 60)).padStart(2, "0");
    const m = String(totalMin % 60).padStart(2, "0");
    return `${h}:${m}`;
}

function ordenarIntervalos(lista) {
    return [...lista].sort((a, b) => a.inicioMin - b.inicioMin || a.finMin - b.finMin);
}

function detectarChoque(nuevoInicio, nuevoFin, reservasActuales) {
    const ordenadas = ordenarIntervalos(reservasActuales);
    return ordenadas.find((item) => nuevoInicio < item.finMin && nuevoFin > item.inicioMin) || null;
}

function renderServicios() {
    const grid = document.getElementById("lista-servicios");
    const select = document.getElementById("servicio");
    if (!grid || !select) return;

    grid.innerHTML = SERVICIOS.map(
        (s) => `
			<article class="card service-card">
				<img
					src="${s.imagen}"
					alt="${s.alt}"
					width="800"
					height="600"
					class="service-card__img"
				/>
				<div class="service-card__body">
					<div class="service-card__top">
						<h3>${s.nombre}</h3>
						<span class="service-card__price">$${s.precio}</span>
					</div>
					<p class="service-card__meta">${s.detalle}</p>
					<p class="service-card__duration">Duración: ${s.duracionMin} min</p>
				</div>
			</article>
		`
    ).join("");

    select.innerHTML = SERVICIOS.map(
        (s, idx) => `<option value="${idx}">${s.nombre} (${s.duracionMin} min)</option>`
    ).join("");
}

function renderCola() {
    const contenedor = document.getElementById("lista-turnos");
    const contador = document.getElementById("contador-turnos");
    if (!contenedor) return;

    const ordenadas = ordenarIntervalos(agenda);
    if (contador) {
        contador.textContent = `${ordenadas.length} ${ordenadas.length === 1 ? "turno" : "turnos"}`;
    }

    if (ordenadas.length === 0) {
        contenedor.innerHTML = `<p class="muted">No hay turnos programados en la cola.</p>`;
        return;
    }

    contenedor.innerHTML = ordenadas
        .map(
            (item, index) => `
				<div class="turno-item">
					<div>
						<strong>#${index + 1} · ${item.cliente}</strong>
						<div class="turno-item__sub">${item.servicioNombre}</div>
					</div>
					<span class="turno-item__time">${minutosAHora(item.inicioMin)} – ${minutosAHora(item.finMin)}</span>
				</div>
			`
        )
        .join("");
}

function setEstado(texto, tipo) {
    const el = document.getElementById("mensaje-estado");
    if (!el) return;
    el.textContent = texto;
    el.className = tipo ? `status-msg status-msg--${tipo}` : "status-msg";
}

function manejarEnvioReserva(event) {
    event.preventDefault();
    const inputCliente = document.getElementById("cliente");
    const selectServicio = document.getElementById("servicio");
    const inputHora = document.getElementById("hora-inicio");
    if (!inputCliente || !selectServicio || !inputHora) return;

    const cliente = inputCliente.value.trim();
    const servicio = SERVICIOS[Number(selectServicio.value)];
    const horaStr = inputHora.value;

    if (!cliente || !servicio || !horaStr) {
        setEstado("Completa todos los campos para validar la reserva.", "err");
        return;
    }

    const inicioMin = horaAMinutos(horaStr);
    const finMin = inicioMin + servicio.duracionMin;
    const choque = detectarChoque(inicioMin, finMin, agenda);

    if (choque) {
        setEstado(
            `Choque detectado con ${choque.cliente} (${minutosAHora(choque.inicioMin)} – ${minutosAHora(choque.finMin)}). Elige otro tramo.`,
            "err"
        );
        return;
    }

    agenda.push({
        id: `res-${Date.now()}`,
        cliente,
        servicioId: servicio.id,
        servicioNombre: servicio.nombre,
        inicioMin,
        finMin
    });

    renderCola();
    setEstado(
        `Turno confirmado para ${cliente} de ${minutosAHora(inicioMin)} a ${minutosAHora(finMin)}.`,
        "ok"
    );
    inputCliente.value = "";
}

function iniciarSillaUrbana() {
    renderServicios();
    renderCola();
    const form = document.getElementById("form-reserva");
    if (form) {
        form.addEventListener("submit", manejarEnvioReserva);
    }
}

document.addEventListener("DOMContentLoaded", iniciarSillaUrbana);
