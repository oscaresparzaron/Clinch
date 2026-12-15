const CONSULTA_SESIONES = 'id_sesion, estado_sesion, fecha_sesion, duracion_sesion, titulo_sesion, notas_sesion, modalidad_sesion, id_deporte_sesion, '
    + 'deportes(nombre_deporte, codigo_deporte, abreviatura_deporte), '
    + 'bloques_sesion(id_bloque, id_tipo_actividad_bloque, minutos_bloque, orden_bloque, tipos_actividad(nombre_tipo_actividad))';

function ordenarBloquesSesion(sesion) {
    sesion.bloques_sesion.sort(function (a, b) {
        return a.orden_bloque - b.orden_bloque;
    });
    return sesion;
}

async function obtenerTiposActividad() {
    const { data, error } = await clienteSupabase
        .from('tipos_actividad')
        .select('id_tipo_actividad, id_deporte_tipo_actividad, nombre_tipo_actividad, orden_tipo_actividad')
        .order('orden_tipo_actividad', { ascending: true });

    if (error) {
        throw error;
    }

    const tiposPorDeporte = {};
    data.forEach(function (tipo) {
        if (!tiposPorDeporte[tipo.id_deporte_tipo_actividad]) {
            tiposPorDeporte[tipo.id_deporte_tipo_actividad] = [];
        }
        tiposPorDeporte[tipo.id_deporte_tipo_actividad].push(tipo);
    });
    return tiposPorDeporte;
}

async function obtenerSesionesRango(fechaInicio, fechaFin) {
    const { data, error } = await clienteSupabase
        .from('sesiones')
        .select(CONSULTA_SESIONES)
        .gte('fecha_sesion', fechaInicio)
        .lte('fecha_sesion', fechaFin)
        .order('fecha_sesion', { ascending: true })
        .order('fecha_creacion_sesion', { ascending: true });

    if (error) {
        throw error;
    }
    return data.map(ordenarBloquesSesion);
}

async function obtenerPendientes() {
    const { data, error } = await clienteSupabase
        .from('sesiones')
        .select('id_sesion, fecha_sesion')
        .eq('estado_sesion', 'PLANIFICADA')
        .lt('fecha_sesion', fechaHoyIso())
        .order('fecha_sesion', { ascending: true });

    if (error) {
        throw error;
    }
    return data;
}

async function guardarBloques(idSesion, bloques) {
    if (bloques.length === 0) {
        return;
    }

    const filas = bloques.map(function (bloque, indice) {
        return {
            id_sesion_bloque: idSesion,
            id_tipo_actividad_bloque: bloque.idTipo,
            minutos_bloque: bloque.minutos,
            orden_bloque: indice
        };
    });

    const { error } = await clienteSupabase.from('bloques_sesion').insert(filas);
    if (error) {
        throw error;
    }
}

async function crearSesion(datosSesion, bloques) {
    const { data, error } = await clienteSupabase
        .from('sesiones')
        .insert(datosSesion)
        .select('id_sesion')
        .single();

    if (error) {
        throw error;
    }

    try {
        await guardarBloques(data.id_sesion, bloques);
    } catch (errorBloques) {
        await clienteSupabase.from('sesiones').delete().eq('id_sesion', data.id_sesion);
        throw errorBloques;
    }
}

async function actualizarSesion(idSesion, datosSesion, bloques) {
    const { error } = await clienteSupabase
        .from('sesiones')
        .update(datosSesion)
        .eq('id_sesion', idSesion);

    if (error) {
        throw error;
    }

    const { error: errorBorrado } = await clienteSupabase
        .from('bloques_sesion')
        .delete()
        .eq('id_sesion_bloque', idSesion);

    if (errorBorrado) {
        throw errorBorrado;
    }
    await guardarBloques(idSesion, bloques);
}

async function marcarSesionHecha(idSesion) {
    const { error } = await clienteSupabase
        .from('sesiones')
        .update({ estado_sesion: 'HECHA' })
        .eq('id_sesion', idSesion);

    if (error) {
        throw error;
    }
}

async function borrarSesion(idSesion) {
    const { error } = await clienteSupabase
        .from('sesiones')
        .delete()
        .eq('id_sesion', idSesion);

    if (error) {
        throw error;
    }
}
