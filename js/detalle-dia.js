const tituloDia = document.getElementById('titulo-dia');
const resumenDia = document.getElementById('resumen-dia');
const botonAnadirDia = document.getElementById('boton-anadir-dia');
const mensajeDiaVacio = document.getElementById('mensaje-dia-vacio');
const listaDia = document.getElementById('lista-dia');

const ETIQUETAS_ESTADO = {
    hecha: 'Hecha',
    planificada: 'Planificada',
    vencida: 'Por revisar'
};

function crearBotonAccion(texto, clasesExtra, alPulsar) {
    const boton = crearElemento('button', 'boton boton-pequeno ' + clasesExtra, texto);
    boton.type = 'button';
    boton.addEventListener('click', alPulsar);
    return boton;
}

function crearDesgloseSesion(sesion) {
    const bloques = sesion.bloques_sesion || [];
    if (bloques.length === 0) {
        return null;
    }

    const lista = crearElemento('ul', 'sesion-desglose');

    bloques.forEach(function (bloque) {
        const fila = document.createElement('li');
        fila.appendChild(crearElemento('span', '', bloque.tipos_actividad.nombre_tipo_actividad));
        fila.appendChild(crearElemento('span', '', formatearDuracion(bloque.minutos_bloque)));
        lista.appendChild(fila);
    });

    return lista;
}

function crearAccionesSesion(sesion, clase) {
    const acciones = crearElemento('div', 'sesion-acciones');
    const hoy = fechaHoyIso();

    if (clase === 'vencida') {
        acciones.appendChild(crearBotonAccion('Sí, lo hice', 'boton-primario', function () {
            alMarcarHecha(sesion);
        }));
    } else if (clase === 'planificada' && sesion.fecha_sesion <= hoy) {
        acciones.appendChild(crearBotonAccion('Marcar como hecha', 'boton-primario', function () {
            alMarcarHecha(sesion);
        }));
    }

    acciones.appendChild(crearBotonAccion('Editar', '', function () {
        alEditar(sesion);
    }));
    acciones.appendChild(crearBotonAccion(clase === 'vencida' ? 'No lo hice' : 'Borrar', '', function () {
        alBorrar(sesion, clase);
    }));

    return acciones;
}

function crearTarjetaSesion(sesion) {
    const clase = obtenerClaseEstado(sesion);
    const tarjeta = crearElemento('article', 'tarjeta-sesion tarjeta-' + clase);

    const cabecera = crearElemento('div', 'sesion-cabecera');
    const titulos = crearElemento('div', 'sesion-titulos');
    titulos.appendChild(crearElemento('h3', 'sesion-titulo', sesion.titulo_sesion || sesion.deportes.nombre_deporte));
    titulos.appendChild(crearElemento('p', 'sesion-meta', textoDeporteSesion(sesion)));

    cabecera.appendChild(crearIconoDeporte(sesion.deportes.codigo_deporte));
    cabecera.appendChild(titulos);
    cabecera.appendChild(crearElemento('span', 'etiqueta etiqueta-' + clase, ETIQUETAS_ESTADO[clase]));
    tarjeta.appendChild(cabecera);

    tarjeta.appendChild(crearElemento('p', 'sesion-duracion', formatearDuracion(sesion.duracion_sesion)));

    const desglose = crearDesgloseSesion(sesion);
    if (desglose) {
        tarjeta.appendChild(desglose);
    }

    if (sesion.notas_sesion) {
        tarjeta.appendChild(crearElemento('p', 'sesion-notas', sesion.notas_sesion));
    }

    if (clase === 'vencida') {
        tarjeta.appendChild(crearElemento('p', 'sesion-pregunta', 'Este día ya pasó. ¿Lo hiciste?'));
    }

    tarjeta.appendChild(crearAccionesSesion(sesion, clase));
    return tarjeta;
}

function textoDiaVacio(fechaIso, hoy) {
    if (fechaIso > hoy) {
        return 'Nada planificado para este día.';
    }
    if (fechaIso === hoy) {
        return 'Todavía no has apuntado nada hoy.';
    }
    return 'No apuntaste nada este día.';
}

function crearResumenDia(sesionesDia) {
    let minutosHechos = 0;
    let planificadas = 0;

    sesionesDia.forEach(function (sesion) {
        if (sesion.estado_sesion === 'HECHA') {
            minutosHechos += sesion.duracion_sesion;
        } else {
            planificadas += 1;
        }
    });

    const partes = [];
    if (minutosHechos > 0) {
        partes.push('Entrenado: ' + formatearDuracion(minutosHechos));
    }
    if (planificadas > 0) {
        partes.push(planificadas === 1 ? '1 planificada' : planificadas + ' planificadas');
    }
    return partes.join(' - ');
}

function renderizarDetalle() {
    const hoy = fechaHoyIso();
    const fechaIso = estado.diaSeleccionado;
    const sesionesDia = estado.sesiones.filter(function (sesion) {
        return sesion.fecha_sesion === fechaIso;
    });

    tituloDia.textContent = formatearFechaLarga(fechaIso) + (fechaIso === hoy ? ' (hoy)' : '');
    resumenDia.textContent = crearResumenDia(sesionesDia);
    resumenDia.hidden = resumenDia.textContent === '';
    botonAnadirDia.textContent = fechaIso > hoy ? '+ Planificar entreno' : '+ Apuntar entreno';

    listaDia.innerHTML = '';
    mensajeDiaVacio.hidden = sesionesDia.length > 0;
    mensajeDiaVacio.textContent = textoDiaVacio(fechaIso, hoy);

    sesionesDia.forEach(function (sesion) {
        listaDia.appendChild(crearTarjetaSesion(sesion));
    });
}

botonAnadirDia.addEventListener('click', function () {
    abrirFormularioSesion({ fecha: estado.diaSeleccionado });
});
