const PAISES = [
    { nombre: 'Alemania', codigo: 'de' },
    { nombre: 'Argelia', codigo: 'dz' },
    { nombre: 'Argentina', codigo: 'ar' },
    { nombre: 'Australia', codigo: 'au' },
    { nombre: 'Bélgica', codigo: 'be' },
    { nombre: 'Bolivia', codigo: 'bo' },
    { nombre: 'Brasil', codigo: 'br' },
    { nombre: 'Canadá', codigo: 'ca' },
    { nombre: 'Chile', codigo: 'cl' },
    { nombre: 'China', codigo: 'cn' },
    { nombre: 'Colombia', codigo: 'co' },
    { nombre: 'Corea del Sur', codigo: 'kr' },
    { nombre: 'Costa Rica', codigo: 'cr' },
    { nombre: 'Cuba', codigo: 'cu' },
    { nombre: 'Dinamarca', codigo: 'dk' },
    { nombre: 'Ecuador', codigo: 'ec' },
    { nombre: 'Egipto', codigo: 'eg' },
    { nombre: 'El Salvador', codigo: 'sv' },
    { nombre: 'España', codigo: 'es' },
    { nombre: 'Estados Unidos', codigo: 'us' },
    { nombre: 'Filipinas', codigo: 'ph' },
    { nombre: 'Finlandia', codigo: 'fi' },
    { nombre: 'Francia', codigo: 'fr' },
    { nombre: 'Guatemala', codigo: 'gt' },
    { nombre: 'Honduras', codigo: 'hn' },
    { nombre: 'India', codigo: 'in' },
    { nombre: 'Irlanda', codigo: 'ie' },
    { nombre: 'Italia', codigo: 'it' },
    { nombre: 'Japón', codigo: 'jp' },
    { nombre: 'Marruecos', codigo: 'ma' },
    { nombre: 'México', codigo: 'mx' },
    { nombre: 'Nicaragua', codigo: 'ni' },
    { nombre: 'Noruega', codigo: 'no' },
    { nombre: 'Nueva Zelanda', codigo: 'nz' },
    { nombre: 'Países Bajos', codigo: 'nl' },
    { nombre: 'Panamá', codigo: 'pa' },
    { nombre: 'Paraguay', codigo: 'py' },
    { nombre: 'Perú', codigo: 'pe' },
    { nombre: 'Polonia', codigo: 'pl' },
    { nombre: 'Portugal', codigo: 'pt' },
    { nombre: 'Puerto Rico', codigo: 'pr' },
    { nombre: 'Reino Unido', codigo: 'gb' },
    { nombre: 'República Dominicana', codigo: 'do' },
    { nombre: 'Rumanía', codigo: 'ro' },
    { nombre: 'Rusia', codigo: 'ru' },
    { nombre: 'Sudáfrica', codigo: 'za' },
    { nombre: 'Suecia', codigo: 'se' },
    { nombre: 'Suiza', codigo: 'ch' },
    { nombre: 'Tailandia', codigo: 'th' },
    { nombre: 'Turquía', codigo: 'tr' },
    { nombre: 'Ucrania', codigo: 'ua' },
    { nombre: 'Uruguay', codigo: 'uy' },
    { nombre: 'Venezuela', codigo: 've' },
    { nombre: 'Otro', codigo: 'otro' }
];

function rellenarSelectPaises(select) {
    select.innerHTML = '';

    const opcionInicial = document.createElement('option');
    opcionInicial.value = '';
    opcionInicial.textContent = 'Selecciona tu país';
    select.appendChild(opcionInicial);

    PAISES.forEach(function (pais) {
        const opcion = document.createElement('option');
        opcion.value = pais.nombre;
        opcion.textContent = pais.nombre;
        select.appendChild(opcion);
    });
}

function mostrarBandera(marco, nombrePais) {
    marco.innerHTML = '';

    const pais = PAISES.find(function (elemento) {
        return elemento.nombre === nombrePais;
    });

    if (!pais) {
        marco.classList.add('vacio');
        marco.removeAttribute('title');
        return;
    }

    const imagen = document.createElement('img');
    imagen.className = 'bandera';
    imagen.alt = '';
    imagen.width = 32;
    imagen.height = 32;
    imagen.src = 'img/banderas/' + pais.codigo + '.png';
    imagen.addEventListener('error', function () {
        imagen.src = 'img/banderas/otro.png';
    }, { once: true });

    marco.classList.remove('vacio');
    marco.title = pais.nombre;
    marco.appendChild(imagen);
}
