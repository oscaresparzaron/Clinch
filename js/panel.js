const nombreUsuario = document.getElementById('nombre-usuario');
const banderaUsuario = document.getElementById('bandera-usuario');
const botonCerrarSesion = document.getElementById('boton-cerrar-sesion');
const botonMesAnterior = document.getElementById('boton-mes-anterior');
const botonMesSiguiente = document.getElementById('boton-mes-siguiente');
const botonHoy = document.getElementById('boton-hoy');
const botonNuevaSesion = document.getElementById('boton-nueva-sesion');
const avisoPendientes = document.getElementById('aviso-pendientes');
const textoAvisoPendientes = document.getElementById('texto-aviso-pendientes');
const botonRevisarPendientes = document.getElementById('boton-revisar-pendientes');
const mensajeListado = document.getElementById('mensaje-listado');
const zonaDetalle = document.querySelector('.zona-detalle');
const dialogoConfirmacion = document.getElementById('dialogo-confirmacion');
const tituloConfirmacion = document.getElementById('titulo-confirmacion');
const textoConfirmacion = document.getElementById('texto-confirmacion');
const botonAceptarConfirmacion = document.getElementById('boton-aceptar-confirmacion');
const botonCancelarConfirmacion = document.getElementById('boton-cancelar-confirmacion');

const estado = {
    usuario: null,
    perfil: null,
    deportes: [],
    tiposPorDeporte: {},
    mesVisible: null,
    diaSeleccionado: null,
    sesiones: [],
    pendientes: []
};

function primerDiaDelMes(fecha) {
    return new Date(fecha.getFullYear(), fecha.getMonth(), 1);
}

function esPantallaEstrecha() {
    return window.matchMedia('(max-width: 960px)').matches;
}

async function cargarPerfil() {
    const { data, error } = await clienteSupabase
        .from('usuarios')
        .select('nombre_usuario, apellido_usuario, pais_usuario, id_deporte_usuario')
        .eq('id_usuario', estado.usuario.id)
        .maybeSingle();

    if (error || !data) {
        nombreUsuario.textContent = estado.usuario.email;
        return;
    }

    estado.perfil = data;
    nombreUsuario.textContent = data.nombre_usuario + ' ' + data.apellido_usuario.trim().charAt(0).toUpperCase() + '.';
    nombreUsuario.title = data.nombre_usuario + ' ' + data.apellido_usuario;
    mostrarBandera(banderaUsuario, data.pais_usuario);
}

function renderizarAviso() {
    const total = estado.pendientes.length;
    avisoPendientes.hidden = total === 0;

    if (total === 1) {
        textoAvisoPendientes.textContent = 'Tienes 1 sesión planificada que ya pasó. ¿La hiciste?';
    } else if (total > 1) {
        textoAvisoPendientes.textContent = 'Tienes ' + total + ' sesiones planificadas que ya pasaron. ¿Las hiciste?';
    }
}

function renderizarTodo() {
    renderizarAviso();
    renderizarCalendario();
    renderizarDetalle();
}

async function recargarDatos() {
    const rango = obtenerRangoCuadricula(estado.mesVisible);
    ocultarMensaje(mensajeListado);

    try {
        const resultados = await Promise.all([
            obtenerSesionesRango(aFechaIso(rango.inicio), aFechaIso(rango.fin)),
            obtenerPendientes()
        ]);
        estado.sesiones = resultados[0];
        estado.pendientes = resultados[1];
    } catch (error) {
        console.error(error);
        mostrarMensaje(mensajeListado, 'No se han podido cargar tus sesiones.', 'error');
    }

    renderizarTodo();
}

async function irAFecha(fechaIso) {
    estado.diaSeleccionado = fechaIso;
    estado.mesVisible = primerDiaDelMes(desdeFechaIso(fechaIso));
    await recargarDatos();
}

async function alPulsarDia(fechaIso) {
    const fecha = desdeFechaIso(fechaIso);
    const mismoMes = fecha.getMonth() === estado.mesVisible.getMonth()
        && fecha.getFullYear() === estado.mesVisible.getFullYear();

    if (mismoMes) {
        estado.diaSeleccionado = fechaIso;
        renderizarTodo();
    } else {
        await irAFecha(fechaIso);
    }

    if (esPantallaEstrecha()) {
        zonaDetalle.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

async function cambiarMes(desplazamiento) {
    const nuevoMes = new Date(estado.mesVisible.getFullYear(), estado.mesVisible.getMonth() + desplazamiento, 1);
    const hoy = new Date();
    const esMesActual = nuevoMes.getFullYear() === hoy.getFullYear() && nuevoMes.getMonth() === hoy.getMonth();

    estado.mesVisible = nuevoMes;
    estado.diaSeleccionado = esMesActual ? fechaHoyIso() : aFechaIso(nuevoMes);
    await recargarDatos();
}

function pedirConfirmacion(titulo, texto, textoBoton) {
    return new Promise(function (resolver) {
        let aceptado = false;

        tituloConfirmacion.textContent = titulo;
        textoConfirmacion.textContent = texto;
        botonAceptarConfirmacion.textContent = textoBoton;

        function alAceptar() {
            aceptado = true;
            dialogoConfirmacion.close();
        }

        function alCancelar() {
            dialogoConfirmacion.close();
        }

        function alCerrar() {
            botonAceptarConfirmacion.removeEventListener('click', alAceptar);
            botonCancelarConfirmacion.removeEventListener('click', alCancelar);
            dialogoConfirmacion.removeEventListener('close', alCerrar);
            resolver(aceptado);
        }

        botonAceptarConfirmacion.addEventListener('click', alAceptar);
        botonCancelarConfirmacion.addEventListener('click', alCancelar);
        dialogoConfirmacion.addEventListener('close', alCerrar);
        dialogoConfirmacion.showModal();
    });
}

async function alMarcarHecha(sesion) {
    try {
        await marcarSesionHecha(sesion.id_sesion);
    } catch (error) {
        console.error(error);
        mostrarAviso('No se ha podido marcar la sesión como hecha.', 'error');
        return;
    }
    await recargarDatos();
    mostrarAviso('Marcada como hecha.', 'exito');
}

function alEditar(sesion) {
    abrirFormularioSesion({ sesion: sesion });
}

async function alBorrar(sesion, clase) {
    const nombre = sesion.titulo_sesion || sesion.deportes.nombre_deporte;
    const texto = clase === 'vencida'
        ? 'Se borrará "' + nombre + '" porque no llegaste a hacerla. No se puede deshacer.'
        : 'Se borrará "' + nombre + '". No se puede deshacer.';

    const confirmado = await pedirConfirmacion('Borrar sesión', texto, 'Borrar');
    if (!confirmado) {
        return;
    }

    try {
        await borrarSesion(sesion.id_sesion);
    } catch (error) {
        console.error(error);
        mostrarAviso('No se ha podido borrar la sesión.', 'error');
        return;
    }
    await recargarDatos();
    mostrarAviso('Sesión borrada.', 'exito');
}

botonMesAnterior.addEventListener('click', function () {
    cambiarMes(-1);
});

botonMesSiguiente.addEventListener('click', function () {
    cambiarMes(1);
});

botonHoy.addEventListener('click', function () {
    irAFecha(fechaHoyIso());
});

botonNuevaSesion.addEventListener('click', function () {
    abrirFormularioSesion({ fecha: estado.diaSeleccionado });
});

botonRevisarPendientes.addEventListener('click', function () {
    if (estado.pendientes.length > 0) {
        irAFecha(estado.pendientes[0].fecha_sesion);
    }
});

botonCerrarSesion.addEventListener('click', async function () {
    await clienteSupabase.auth.signOut();
    window.location.href = 'index.html';
});

async function iniciarPanel() {
    if (SUPABASE_SIN_CONFIGURAR) {
        window.location.href = 'index.html';
        return;
    }

    const { data } = await clienteSupabase.auth.getSession();

    if (!data.session) {
        window.location.href = 'index.html';
        return;
    }

    estado.usuario = data.session.user;
    estado.diaSeleccionado = fechaHoyIso();
    estado.mesVisible = primerDiaDelMes(new Date());

    await cargarPerfil();

    try {
        const resultados = await Promise.all([obtenerDeportes(), obtenerTiposActividad()]);
        estado.deportes = resultados[0];
        estado.tiposPorDeporte = resultados[1];
    } catch (error) {
        console.error(error);
        mostrarMensaje(mensajeListado, 'No se han podido cargar los deportes. Ejecuta el SQL del Sprint 1 en Supabase y recarga la página.', 'error');
    }

    await recargarDatos();
}

iniciarPanel();
