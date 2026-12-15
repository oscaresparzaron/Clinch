const formularioLogin = document.getElementById('formulario-login');
const mensajeLogin = document.getElementById('mensaje-login');
const botonLogin = document.getElementById('boton-login');

async function redirigirSiHaySesion() {
    if (avisarSiFaltaConfiguracion(mensajeLogin)) {
        botonLogin.disabled = true;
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

formularioLogin.addEventListener('submit', async function (evento) {
    evento.preventDefault();
    ocultarMensaje(mensajeLogin);

    const correo = document.getElementById('correo').value.trim();
    const contrasena = document.getElementById('contrasena').value;

    botonLogin.disabled = true;
    const { error } = await clienteSupabase.auth.signInWithPassword({
        email: correo,
        password: contrasena
    });
    botonLogin.disabled = false;

    if (error) {
        mostrarMensaje(mensajeLogin, traducirError(error), 'error');
        return;
    }

    window.location.href = 'calendario.html';
});

redirigirSiHaySesion();
