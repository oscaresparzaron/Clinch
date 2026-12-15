const RUTA_ICONOS_DEPORTES = 'img/deportes/';
const EXTENSION_ICONOS = '.png';
const CODIGO_ICONO_GENERICO = 'generico';

const NOMBRES_MESES = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
];

const NOMBRES_DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

function crearElemento(etiqueta, clase, texto) {
    const elemento = document.createElement(etiqueta);
    if (clase) {
        elemento.className = clase;
    }
    if (texto !== undefined) {
        elemento.textContent = texto;
    }
    return elemento;
}

function capitalizar(texto) {
    return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function rutaIconoDeporte(codigoDeporte) {
    return RUTA_ICONOS_DEPORTES + codigoDeporte + EXTENSION_ICONOS;
}

function crearIconoDeporte(codigoDeporte) {
    const imagen = document.createElement('img');
    imagen.className = 'icono-deporte';
    imagen.alt = '';
    imagen.src = rutaIconoDeporte(codigoDeporte);
    imagen.addEventListener('error', function () {
        imagen.src = rutaIconoDeporte(CODIGO_ICONO_GENERICO);
    }, { once: true });
    return imagen;
}

function mostrarMensaje(elemento, texto, tipo) {
    elemento.textContent = texto;
    elemento.className = 'mensaje mensaje-' + tipo;
    elemento.hidden = false;
}

function ocultarMensaje(elemento) {
    elemento.textContent = '';
    elemento.hidden = true;
}

function traducirError(error) {
    const mensaje = (error && error.message ? error.message : '').toLowerCase();

    if (mensaje.includes('invalid login credentials')) {
        return 'Correo o contraseña incorrectos.';
    }
    if (mensaje.includes('email not confirmed')) {
        return 'Debes confirmar tu correo antes de entrar. Revisa tu bandeja de entrada.';
    }
    if (mensaje.includes('already registered')) {
        return 'Ya existe una cuenta con ese correo.';
    }
    if (mensaje.includes('password should be at least')) {
        return 'La contraseña es demasiado corta.';
    }
    if (mensaje.includes('rate limit') || mensaje.includes('too many')) {
        return 'Demasiados intentos. Espera un momento y vuelve a probar.';
    }
    if (mensaje.includes('database error saving new user')) {
        return 'No se ha podido crear tu perfil. Ejecuta de nuevo el SQL del Sprint 1 en Supabase y revisa que todos los campos estén rellenos.';
    }
    if (mensaje.includes('invalid api key') || mensaje.includes('apikey')) {
        return 'La clave de Supabase no es correcta. Revisa js/supabase-cliente.js.';
    }
    if (mensaje.includes('failed to fetch') || mensaje.includes('network')) {
        return 'No hay conexión con el servidor. Inténtalo de nuevo.';
    }
    return 'Ha ocurrido un error. Inténtalo de nuevo.';
}

async function obtenerDeportes() {
    const campos = 'id_deporte, nombre_deporte, codigo_deporte, abreviatura_deporte';

    const consulta = await clienteSupabase
        .from('deportes')
        .select(campos)
        .eq('activo_deporte', true)
        .order('nombre_deporte');

    if (!consulta.error) {
        return consulta.data;
    }

    const respaldo = await clienteSupabase
        .from('deportes')
        .select(campos)
        .order('nombre_deporte');

    if (respaldo.error) {
        throw respaldo.error;
    }

    const codigosActivos = DEPORTES_BASE.map(function (deporte) {
        return deporte.codigo_deporte;
    });
    return respaldo.data.filter(function (deporte) {
        return codigosActivos.includes(deporte.codigo_deporte);
    });
}

function rellenarSelectDeportes(select, deportes, textoInicial) {
    select.innerHTML = '';

    const opcionInicial = document.createElement('option');
    opcionInicial.value = '';
    opcionInicial.textContent = textoInicial;
    select.appendChild(opcionInicial);

    deportes.forEach(function (deporte) {
        const opcion = document.createElement('option');
        opcion.value = deporte.id_deporte;
        opcion.textContent = deporte.nombre_deporte;
        select.appendChild(opcion);
    });
}

function crearSelectorDeporte(contenedor, deportes, nombreGrupo, valorInicial, campoValor) {
    const campo = campoValor || 'id_deporte';
    contenedor.innerHTML = '';
    contenedor.setAttribute('role', 'radiogroup');

    deportes.forEach(function (deporte) {
        const etiqueta = crearElemento('label', 'opcion-deporte');

        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = nombreGrupo;
        radio.value = deporte[campo];
        radio.checked = deporte[campo] === valorInicial;

        const caja = crearElemento('span', 'opcion-deporte-caja');
        caja.appendChild(crearIconoDeporte(deporte.codigo_deporte));
        caja.appendChild(crearElemento('span', 'opcion-deporte-nombre', deporte.nombre_deporte));

        etiqueta.appendChild(radio);
        etiqueta.appendChild(caja);
        contenedor.appendChild(etiqueta);
    });
}

function valorSelectorDeporte(contenedor) {
    const marcado = contenedor.querySelector('input[type="radio"]:checked');
    return marcado ? marcado.value : '';
}

function marcarSelectorDeporte(contenedor, idDeporte) {
    contenedor.querySelectorAll('input[type="radio"]').forEach(function (radio) {
        radio.checked = radio.value === idDeporte;
    });
}

let temporizadorAviso = null;

function mostrarAviso(texto, tipo) {
    const aviso = document.getElementById('aviso-flotante');
    if (!aviso) {
        return;
    }

    aviso.textContent = texto;
    aviso.className = 'aviso-flotante aviso-flotante-' + tipo;
    aviso.hidden = false;

    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(function () {
        aviso.hidden = true;
    }, 3500);
}

function aFechaIso(fecha) {
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return fecha.getFullYear() + '-' + mes + '-' + dia;
}

function desdeFechaIso(fechaIso) {
    const partes = fechaIso.split('-').map(Number);
    return new Date(partes[0], partes[1] - 1, partes[2]);
}

function fechaHoyIso() {
    return aFechaIso(new Date());
}

function formatearFechaLarga(fechaIso) {
    const fecha = desdeFechaIso(fechaIso);
    return capitalizar(NOMBRES_DIAS[fecha.getDay()]) + ' ' + fecha.getDate() + ' de ' + NOMBRES_MESES[fecha.getMonth()];
}

function formatearDuracion(minutos) {
    const horas = Math.floor(minutos / 60);
    const resto = minutos % 60;

    if (horas === 0) {
        return resto + ' min';
    }
    if (resto === 0) {
        return horas + ' h';
    }
    return horas + ' h ' + resto + ' min';
}

function formatearDuracionCorta(minutos) {
    const horas = Math.floor(minutos / 60);
    const resto = minutos % 60;

    if (horas === 0) {
        return resto + 'm';
    }
    if (resto === 0) {
        return horas + 'h';
    }
    return horas + 'h' + String(resto).padStart(2, '0');
}

function obtenerClaseEstado(sesion) {
    if (sesion.estado_sesion === 'HECHA') {
        return 'hecha';
    }
    if (sesion.fecha_sesion < fechaHoyIso()) {
        return 'vencida';
    }
    return 'planificada';
}

function avisarSiFaltaConfiguracion(elementoMensaje) {
    if (!SUPABASE_SIN_CONFIGURAR) {
        return false;
    }
    mostrarMensaje(
        elementoMensaje,
        'Falta configurar Supabase: pon tu URL y tu clave pública en js/supabase-cliente.js.',
        'error'
    );
    return true;
}

function etiquetaModalidad(modalidad) {
    if (modalidad === 'GI') {
        return 'Gi';
    }
    if (modalidad === 'NOGI') {
        return 'No-gi';
    }
    return '';
}

function textoDeporteSesion(sesion) {
    const modalidad = etiquetaModalidad(sesion.modalidad_sesion);
    return modalidad ? sesion.deportes.nombre_deporte + ' - ' + modalidad : sesion.deportes.nombre_deporte;
}
