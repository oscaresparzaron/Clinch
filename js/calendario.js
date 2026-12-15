const MAX_CHIPS_POR_DIA = 3;

const cuadricula = document.getElementById('cuadricula');
const tituloMes = document.getElementById('titulo-mes');

function obtenerRangoCuadricula(mes) {
    const primero = new Date(mes.getFullYear(), mes.getMonth(), 1);
    const desfase = (primero.getDay() + 6) % 7;
    const inicio = new Date(primero.getFullYear(), primero.getMonth(), 1 - desfase);
    const fin = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + 41);
    return { inicio: inicio, fin: fin };
}

function agruparSesionesPorDia(sesiones) {
    const grupos = {};
    sesiones.forEach(function (sesion) {
        if (!grupos[sesion.fecha_sesion]) {
            grupos[sesion.fecha_sesion] = [];
        }
        grupos[sesion.fecha_sesion].push(sesion);
    });
    return grupos;
}

function crearChipSesion(sesion) {
    const clase = obtenerClaseEstado(sesion);
    const texto = sesion.deportes.abreviatura_deporte + ' ' + formatearDuracionCorta(sesion.duracion_sesion);
    const chip = crearElemento('span', 'chip chip-' + clase, texto);
    chip.title = textoDeporteSesion(sesion) + ' - ' + formatearDuracion(sesion.duracion_sesion);
    return chip;
}

function crearCeldaDia(fecha, fechaIso, sesionesDia, hoy) {
    const celda = crearElemento('button', 'dia');
    celda.type = 'button';

    if (fecha.getMonth() !== estado.mesVisible.getMonth()) {
        celda.classList.add('dia-otro-mes');
    }
    if (fechaIso === hoy) {
        celda.classList.add('dia-hoy');
    }
    if (fechaIso === estado.diaSeleccionado) {
        celda.classList.add('dia-seleccionado');
    }

    const total = sesionesDia.length;
    const descripcion = total === 0 ? 'sin sesiones' : total === 1 ? '1 sesión' : total + ' sesiones';
    celda.setAttribute('aria-label', formatearFechaLarga(fechaIso) + ', ' + descripcion);
    celda.setAttribute('aria-pressed', fechaIso === estado.diaSeleccionado ? 'true' : 'false');

    celda.appendChild(crearElemento('span', 'dia-numero', String(fecha.getDate())));

    const chips = crearElemento('div', 'dia-chips');
    sesionesDia.slice(0, MAX_CHIPS_POR_DIA).forEach(function (sesion) {
        chips.appendChild(crearChipSesion(sesion));
    });
    if (total > MAX_CHIPS_POR_DIA) {
        chips.appendChild(crearElemento('span', 'chip chip-mas', '+' + (total - MAX_CHIPS_POR_DIA) + ' más'));
    }
    celda.appendChild(chips);

    celda.addEventListener('click', function () {
        alPulsarDia(fechaIso);
    });

    return celda;
}

function renderizarCalendario() {
    const rango = obtenerRangoCuadricula(estado.mesVisible);
    const hoy = fechaHoyIso();
    const sesionesPorDia = agruparSesionesPorDia(estado.sesiones);

    tituloMes.textContent = NOMBRES_MESES[estado.mesVisible.getMonth()] + ' ' + estado.mesVisible.getFullYear();
    cuadricula.innerHTML = '';

    for (let i = 0; i < 42; i++) {
        const fecha = new Date(rango.inicio.getFullYear(), rango.inicio.getMonth(), rango.inicio.getDate() + i);
        const fechaIso = aFechaIso(fecha);
        cuadricula.appendChild(crearCeldaDia(fecha, fechaIso, sesionesPorDia[fechaIso] || [], hoy));
    }
}
