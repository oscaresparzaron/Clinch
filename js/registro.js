const formularioRegistro = document.getElementById('formulario-registro');
const mensajeRegistro = document.getElementById('mensaje-registro');
const botonRegistro = document.getElementById('boton-registro');
const selectPais = document.getElementById('pais');
const selectorDeporte = document.getElementById('selector-deporte');

const marcoBanderaPais = document.getElementById('bandera-pais');

async function iniciarRegistro() {
    rellenarSelectPaises(selectPais);
    mostrarBandera(marcoBanderaPais, '');
    crearSelectorDeporte(selectorDeporte, DEPORTES_BASE, 'deporte', '', 'codigo_deporte');

    if (avisarSiFaltaConfiguracion(mensajeRegistro)) {
        botonRegistro.disabled = true;
        return;
    }

    try {
        const { data } = await clienteSupabase.auth.getSession();
        if (data.session) {
            window.location.href = 'calendario.html';
        }
    } catch (error) {
        console.error(error);
    }
}

selectPais.addEventListener('change', function () {
    mostrarBandera(marcoBanderaPais, selectPais.value);
});

formularioRegistro.addEventListener('submit', async function (evento) {
    evento.preventDefault();
    ocultarMensaje(mensajeRegistro);

    const nombre = document.getElementById('nombre').value.trim();
    const apellido = document.getElementById('apellido').value.trim();
    const correo = document.getElementById('correo').value.trim();
    const contrasena = document.getElementById('contrasena').value;
    const repetirContrasena = document.getElementById('repetir-contrasena').value;
    const pais = selectPais.value;
    const codigoDeporte = valorSelectorDeporte(selectorDeporte);

    if (!nombre || !apellido || !correo || !pais) {
        mostrarMensaje(mensajeRegistro, 'Rellena todos los campos.', 'error');
        return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        mostrarMensaje(mensajeRegistro, 'El correo no tiene un formato válido.', 'error');
        return;
    }
    if (!codigoDeporte) {
        mostrarMensaje(mensajeRegistro, 'Elige tu deporte principal.', 'error');
        return;
    }
    if (contrasena.length < 8) {
        mostrarMensaje(mensajeRegistro, 'La contraseña debe tener al menos 8 caracteres.', 'error');
        return;
    }
    if (contrasena !== repetirContrasena) {
        mostrarMensaje(mensajeRegistro, 'Las contraseñas no coinciden.', 'error');
        return;
    }

    botonRegistro.disabled = true;
    const { data, error } = await clienteSupabase.auth.signUp({
        email: correo,
        password: contrasena,
        options: {
            data: {
                nombre: nombre,
                apellido: apellido,
                pais: pais,
                codigo_deporte: codigoDeporte
            }
        }
    });
    botonRegistro.disabled = false;

    if (error) {
        mostrarMensaje(mensajeRegistro, traducirError(error), 'error');
        return;
    }

    if (data.user && data.user.identities && data.user.identities.length === 0) {
        mostrarMensaje(mensajeRegistro, 'Ya existe una cuenta con ese correo.', 'error');
        return;
    }

    if (data.session) {
        window.location.href = 'calendario.html';
        return;
    }

    formularioRegistro.reset();
    mostrarBandera(marcoBanderaPais, '');
    mostrarMensaje(
        mensajeRegistro,
        'Cuenta creada. Revisa tu correo para confirmarla y después inicia sesión.',
        'exito'
    );
});

iniciarRegistro();
