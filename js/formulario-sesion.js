const ATAJOS_DURACION = [30, 45, 60, 90, 120];
const MINUTOS_BLOQUE_INICIAL = 15;

const dialogoSesion = document.getElementById('dialogo-sesion');
const tituloDialogoSesion = document.getElementById('titulo-dialogo-sesion');
const formularioSesion = document.getElementById('formulario-sesion');
const radioHecha = document.getElementById('estado-hecha');
const radioPlanificada = document.getElementById('estado-planificada');
const ayudaEstado = document.getElementById('ayuda-estado');
const selectorDeporteSesion = document.getElementById('selector-deporte-sesion');
const grupoModalidad = document.getElementById('grupo-modalidad');
const radioGi = document.getElementById('modalidad-gi');
const radioNoGi = document.getElementById('modalidad-nogi');
const campoFecha = document.getElementById('fecha-sesion');
const campoTitulo = document.getElementById('titulo-sesion');
const casillaDesglose = document.getElementById('activar-desglose');
const zonaTotal = document.getElementById('zona-total');
const campoDuracion = document.getElementById('duracion-sesion');
const contenedorAtajos = document.getElementById('atajos-duracion');
const zonaDesglose = document.getElementById('zona-desglose');
const chipsActividad = document.getElementById('chips-actividad');
const listaBloques = document.getElementById('lista-bloques');
const totalDesglose = document.getElementById('total-desglose');
const campoNotas = document.getElementById('notas-sesion');
const mensajeSesion = document.getElementById('mensaje-sesion');
const botonGuardarSesion = document.getElementById('boton-guardar-sesion');
const botonCancelarSesion = document.getElementById('boton-cancelar-sesion');

let sesionEnEdicion = null;
let estadoElegidoPorUsuario = false;
let deporteActual = '';
let bloques = [];

function crearAtajosDuracion() {
    ATAJOS_DURACION.forEach(function (minutos) {
        const boton = crearElemento('button', 'boton boton-mini', minutos + ' min');
        boton.type = 'button';
        boton.addEventListener('click', function () {
            campoDuracion.value = minutos;
        });
        contenedorAtajos.appendChild(boton);
    });
}

function esDeporteBjj(idDeporte) {
    const deporte = estado.deportes.find(function (elemento) {
        return elemento.id_deporte === idDeporte;
    });
    return Boolean(deporte) && deporte.codigo_deporte === 'bjj';
}

function modalidadSeleccionada() {
    if (radioGi.checked) {
        return 'GI';
    }
    if (radioNoGi.checked) {
        return 'NOGI';
    }
    return null;
}

function actualizarModalidad() {
    const visible = esDeporteBjj(deporteActual);
    grupoModalidad.hidden = !visible;
    if (!visible) {
        radioGi.checked = false;
        radioNoGi.checked = false;
    }
}

function estadoSeleccionado() {
    return radioPlanificada.checked ? 'PLANIFICADA' : 'HECHA';
}

function elegirEstado(valor) {
    radioHecha.checked = valor === 'HECHA';
    radioPlanificada.checked = valor === 'PLANIFICADA';
}

function sugerirEstadoSegunFecha() {
    if (estadoElegidoPorUsuario) {
        return;
    }
    elegirEstado(campoFecha.value && campoFecha.value > fechaHoyIso() ? 'PLANIFICADA' : 'HECHA');
}

function actualizarAyudaEstado() {
    const fecha = campoFecha.value;
    const hoy = fechaHoyIso();
    const planificada = estadoSeleccionado() === 'PLANIFICADA';
    let texto = '';

    if (planificada && fecha && fecha < hoy) {
        texto = 'Esa fecha ya pasó: quedará "por revisar" en el calendario.';
    } else if (planificada) {
        texto = 'Cuando pase el día te avisaremos para que marques si lo hiciste.';
    } else if (fecha && fecha > hoy) {
        texto = 'Esa fecha todavía no ha llegado. Elige "Lo planifico".';
    }

    ayudaEstado.textContent = texto;
    ayudaEstado.hidden = texto === '';
}

function sumarBloques() {
    return bloques.reduce(function (total, bloque) {
        return total + (Number.isInteger(bloque.minutos) ? bloque.minutos : 0);
    }, 0);
}

function nombreTipoActividad(idTipo) {
    const tipos = estado.tiposPorDeporte[deporteActual] || [];
    const tipo = tipos.find(function (elemento) {
        return elemento.id_tipo_actividad === idTipo;
    });
    return tipo ? tipo.nombre_tipo_actividad : 'Actividad';
}

function actualizarZonas() {
    zonaTotal.hidden = casillaDesglose.checked;
    zonaDesglose.hidden = !casillaDesglose.checked;
}

function actualizarTotalDesglose() {
    if (bloques.length === 0) {
        totalDesglose.textContent = 'Todavía no has añadido ninguna actividad.';
        return;
    }
    totalDesglose.textContent = 'Total de la sesión: ' + formatearDuracion(sumarBloques());
}

function renderizarChips() {
    chipsActividad.innerHTML = '';

    if (!deporteActual) {
        chipsActividad.appendChild(crearElemento('p', 'texto-suave', 'Elige primero un deporte.'));
        return;
    }

    const tipos = estado.tiposPorDeporte[deporteActual] || [];
    tipos.forEach(function (tipo) {
        const chip = crearElemento('button', 'chip-actividad', '+ ' + tipo.nombre_tipo_actividad);
        chip.type = 'button';
        chip.dataset.idTipo = tipo.id_tipo_actividad;
        chipsActividad.appendChild(chip);
    });
}

function renderizarBloques() {
    listaBloques.innerHTML = '';

    bloques.forEach(function (bloque, indice) {
        const nombre = nombreTipoActividad(bloque.idTipo);
        const fila = crearElemento('div', 'fila-bloque');

        const campoMinutos = crearElemento('input', 'control');
        campoMinutos.type = 'number';
        campoMinutos.min = '1';
        campoMinutos.max = '600';
        campoMinutos.step = '1';
        campoMinutos.value = Number.isInteger(bloque.minutos) ? bloque.minutos : '';
        campoMinutos.dataset.indice = String(indice);
        campoMinutos.setAttribute('aria-label', 'Minutos de ' + nombre);

        const botonQuitar = crearElemento('button', 'boton boton-pequeno', 'Quitar');
        botonQuitar.type = 'button';
        botonQuitar.dataset.indice = String(indice);

        fila.appendChild(crearElemento('span', 'nombre-bloque', nombre));
        fila.appendChild(campoMinutos);
        fila.appendChild(crearElemento('span', '', 'min'));
        fila.appendChild(botonQuitar);
        listaBloques.appendChild(fila);
    });

    actualizarTotalDesglose();
}

function abrirFormularioSesion(opciones) {
    const sesion = opciones.sesion || null;
    sesionEnEdicion = sesion;

    formularioSesion.reset();
    ocultarMensaje(mensajeSesion);

    if (sesion) {
        tituloDialogoSesion.textContent = 'Editar sesión';
        estadoElegidoPorUsuario = true;
        elegirEstado(sesion.estado_sesion);
        deporteActual = sesion.id_deporte_sesion;
        campoFecha.value = sesion.fecha_sesion;
        campoTitulo.value = sesion.titulo_sesion || '';
        campoNotas.value = sesion.notas_sesion || '';
        bloques = sesion.bloques_sesion.map(function (bloque) {
            return { idTipo: bloque.id_tipo_actividad_bloque, minutos: bloque.minutos_bloque };
        });
        casillaDesglose.checked = bloques.length > 0;
        campoDuracion.value = bloques.length === 0 ? sesion.duracion_sesion : '';
        radioGi.checked = sesion.modalidad_sesion === 'GI';
        radioNoGi.checked = sesion.modalidad_sesion === 'NOGI';
    } else {
        tituloDialogoSesion.textContent = 'Nueva sesión';
        estadoElegidoPorUsuario = false;
        deporteActual = estado.perfil ? estado.perfil.id_deporte_usuario : '';
        campoFecha.value = opciones.fecha || estado.diaSeleccionado;
        bloques = [];
        sugerirEstadoSegunFecha();
    }

    crearSelectorDeporte(selectorDeporteSesion, estado.deportes, 'deporte-sesion', deporteActual);
    actualizarModalidad();
    actualizarZonas();
    renderizarChips();
    renderizarBloques();
    actualizarAyudaEstado();

    if (estado.deportes.length === 0) {
        mostrarMensaje(mensajeSesion, 'No se han podido cargar los deportes. Recarga la página y, si sigue igual, ejecuta el SQL del Sprint 1 en Supabase.', 'error');
    }

    dialogoSesion.showModal();
}

function leerFormulario() {
    const idDeporte = valorSelectorDeporte(selectorDeporteSesion);
    const fecha = campoFecha.value;
    const estadoSesion = estadoSeleccionado();
    let duracion;

    if (!idDeporte) {
        return { error: 'Elige un deporte.' };
    }
    if (!fecha) {
        return { error: 'Elige una fecha.' };
    }
    if (estadoSesion === 'HECHA' && fecha > fechaHoyIso()) {
        return { error: 'Ese día aún no ha llegado, no puede estar hecha. Elige "Lo planifico".' };
    }

    if (casillaDesglose.checked) {
        if (bloques.length === 0) {
            return { error: 'Añade al menos una actividad o desactiva el desglose.' };
        }
        const bloqueInvalido = bloques.some(function (bloque) {
            return !Number.isInteger(bloque.minutos) || bloque.minutos < 1 || bloque.minutos > 600;
        });
        if (bloqueInvalido) {
            return { error: 'Cada actividad debe durar entre 1 y 600 minutos.' };
        }
        duracion = sumarBloques();
    } else {
        duracion = parseInt(campoDuracion.value, 10);
    }

    if (!Number.isInteger(duracion) || duracion < 1 || duracion > 600) {
        return { error: 'La duración total debe estar entre 1 y 600 minutos.' };
    }

    return {
        sesion: {
            id_usuario_sesion: estado.usuario.id,
            id_deporte_sesion: idDeporte,
            fecha_sesion: fecha,
            duracion_sesion: duracion,
            titulo_sesion: campoTitulo.value.trim() || null,
            notas_sesion: campoNotas.value.trim() || null,
            modalidad_sesion: esDeporteBjj(idDeporte) ? modalidadSeleccionada() : null,
            estado_sesion: estadoSesion
        },
        bloques: casillaDesglose.checked ? bloques : []
    };
}

selectorDeporteSesion.addEventListener('change', function () {
    const nuevoDeporte = valorSelectorDeporte(selectorDeporteSesion);
    if (nuevoDeporte === deporteActual) {
        return;
    }

    const habiaBloques = bloques.length > 0;
    deporteActual = nuevoDeporte;
    bloques = [];
    actualizarModalidad();
    renderizarChips();
    renderizarBloques();

    if (habiaBloques) {
        mostrarMensaje(mensajeSesion, 'Has cambiado de deporte: se han vaciado las actividades.', 'exito');
    }
});

radioHecha.addEventListener('change', function () {
    estadoElegidoPorUsuario = true;
    actualizarAyudaEstado();
});

radioPlanificada.addEventListener('change', function () {
    estadoElegidoPorUsuario = true;
    actualizarAyudaEstado();
});

campoFecha.addEventListener('change', function () {
    sugerirEstadoSegunFecha();
    actualizarAyudaEstado();
});

casillaDesglose.addEventListener('change', function () {
    if (!casillaDesglose.checked && bloques.length > 0 && campoDuracion.value === '') {
        campoDuracion.value = sumarBloques();
    }
    actualizarZonas();
});

chipsActividad.addEventListener('click', function (evento) {
    const chip = evento.target.closest('.chip-actividad');
    if (!chip) {
        return;
    }

    bloques.push({ idTipo: chip.dataset.idTipo, minutos: MINUTOS_BLOQUE_INICIAL });
    renderizarBloques();

    const campos = listaBloques.querySelectorAll('input');
    const ultimo = campos[campos.length - 1];
    ultimo.focus();
    ultimo.select();
});

listaBloques.addEventListener('input', function (evento) {
    const campo = evento.target.closest('input');
    if (!campo) {
        return;
    }
    bloques[Number(campo.dataset.indice)].minutos = parseInt(campo.value, 10);
    actualizarTotalDesglose();
});

listaBloques.addEventListener('click', function (evento) {
    const boton = evento.target.closest('button');
    if (!boton) {
        return;
    }
    bloques.splice(Number(boton.dataset.indice), 1);
    renderizarBloques();
});

botonCancelarSesion.addEventListener('click', function () {
    dialogoSesion.close();
});

formularioSesion.addEventListener('submit', async function (evento) {
    evento.preventDefault();
    ocultarMensaje(mensajeSesion);

    const lectura = leerFormulario();
    if (lectura.error) {
        mostrarMensaje(mensajeSesion, lectura.error, 'error');
        return;
    }

    const eraEdicion = sesionEnEdicion !== null;
    botonGuardarSesion.disabled = true;

    try {
        if (eraEdicion) {
            await actualizarSesion(sesionEnEdicion.id_sesion, lectura.sesion, lectura.bloques);
        } else {
            await crearSesion(lectura.sesion, lectura.bloques);
        }
    } catch (error) {
        console.error(error);
        botonGuardarSesion.disabled = false;
        mostrarMensaje(mensajeSesion, 'No se ha podido guardar. Inténtalo de nuevo.', 'error');
        return;
    }

    botonGuardarSesion.disabled = false;
    dialogoSesion.close();
    await irAFecha(lectura.sesion.fecha_sesion);
    mostrarAviso(eraEdicion ? 'Entreno actualizado.' : 'Entreno guardado.', 'exito');
});

crearAtajosDuracion();
