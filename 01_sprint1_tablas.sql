CREATE TABLE IF NOT EXISTS deportes (
    id_deporte UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre_deporte VARCHAR(40) NOT NULL UNIQUE,
    codigo_deporte VARCHAR(30) NOT NULL UNIQUE,
    abreviatura_deporte VARCHAR(5),
    activo_deporte BOOLEAN NOT NULL DEFAULT TRUE
);

ALTER TABLE deportes ADD COLUMN IF NOT EXISTS abreviatura_deporte VARCHAR(5);
ALTER TABLE deportes ADD COLUMN IF NOT EXISTS activo_deporte BOOLEAN NOT NULL DEFAULT TRUE;

INSERT INTO deportes (nombre_deporte, codigo_deporte, abreviatura_deporte, activo_deporte) VALUES
    ('Boxeo', 'boxeo', 'BOX', TRUE),
    ('Muay Thai', 'muay-thai', 'MT', TRUE),
    ('Kickboxing', 'kickboxing', 'KB', FALSE),
    ('Jiu-jitsu (BJJ)', 'bjj', 'BJJ', TRUE),
    ('Judo', 'judo', 'JUD', TRUE),
    ('Wrestling', 'wrestling', 'WR', FALSE),
    ('Karate', 'karate', 'KAR', FALSE)
ON CONFLICT (codigo_deporte) DO UPDATE SET
    nombre_deporte = EXCLUDED.nombre_deporte,
    abreviatura_deporte = EXCLUDED.abreviatura_deporte,
    activo_deporte = EXCLUDED.activo_deporte;

ALTER TABLE deportes ALTER COLUMN abreviatura_deporte SET NOT NULL;

CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nombre_usuario VARCHAR(50) NOT NULL,
    apellido_usuario VARCHAR(80) NOT NULL,
    correo_usuario VARCHAR(150) NOT NULL UNIQUE,
    pais_usuario VARCHAR(60) NOT NULL,
    id_deporte_usuario UUID NOT NULL REFERENCES deportes(id_deporte),
    fecha_registro_usuario TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sesiones (
    id_sesion UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_usuario_sesion UUID NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    id_deporte_sesion UUID NOT NULL REFERENCES deportes(id_deporte),
    fecha_sesion DATE NOT NULL,
    duracion_sesion INTEGER NOT NULL CHECK (duracion_sesion BETWEEN 1 AND 600),
    titulo_sesion VARCHAR(80),
    notas_sesion VARCHAR(500),
    estado_sesion VARCHAR(12) NOT NULL DEFAULT 'HECHA' CHECK (estado_sesion IN ('PLANIFICADA', 'HECHA')),
    modalidad_sesion VARCHAR(5) CHECK (modalidad_sesion IN ('GI', 'NOGI')),
    fecha_creacion_sesion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE sesiones ADD COLUMN IF NOT EXISTS estado_sesion VARCHAR(12) NOT NULL DEFAULT 'HECHA' CHECK (estado_sesion IN ('PLANIFICADA', 'HECHA'));
ALTER TABLE sesiones ADD COLUMN IF NOT EXISTS modalidad_sesion VARCHAR(5) CHECK (modalidad_sesion IN ('GI', 'NOGI'));

CREATE INDEX IF NOT EXISTS idx_sesiones_usuario_fecha ON sesiones (id_usuario_sesion, fecha_sesion DESC);

CREATE TABLE IF NOT EXISTS tipos_actividad (
    id_tipo_actividad UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_deporte_tipo_actividad UUID NOT NULL REFERENCES deportes(id_deporte) ON DELETE CASCADE,
    nombre_tipo_actividad VARCHAR(40) NOT NULL,
    orden_tipo_actividad SMALLINT NOT NULL DEFAULT 0,
    UNIQUE (id_deporte_tipo_actividad, nombre_tipo_actividad)
);

ALTER TABLE tipos_actividad ADD COLUMN IF NOT EXISTS orden_tipo_actividad SMALLINT NOT NULL DEFAULT 0;

INSERT INTO tipos_actividad (id_deporte_tipo_actividad, nombre_tipo_actividad, orden_tipo_actividad)
SELECT d.id_deporte, a.nombre, a.orden
FROM deportes d
JOIN (VALUES
    ('boxeo', 1, 'Calentamiento'), ('boxeo', 2, 'Pads'), ('boxeo', 3, 'Sombra'), ('boxeo', 4, 'Saco'),
    ('boxeo', 5, 'Sparring'), ('boxeo', 6, 'Comba'), ('boxeo', 7, 'Técnica'), ('boxeo', 8, 'Físico'),
    ('boxeo', 9, 'Otro'),
    ('muay-thai', 1, 'Calentamiento'), ('muay-thai', 2, 'Paos'), ('muay-thai', 3, 'Escudos'),
    ('muay-thai', 4, 'Sombra'), ('muay-thai', 5, 'Saco'), ('muay-thai', 6, 'Clinch'),
    ('muay-thai', 7, 'Sparring'), ('muay-thai', 8, 'Comba'), ('muay-thai', 9, 'Técnica'),
    ('muay-thai', 10, 'Físico'), ('muay-thai', 11, 'Otro'),
    ('kickboxing', 1, 'Calentamiento'), ('kickboxing', 2, 'Pads'), ('kickboxing', 3, 'Sombra'),
    ('kickboxing', 4, 'Saco'), ('kickboxing', 5, 'Sparring'), ('kickboxing', 6, 'Comba'),
    ('kickboxing', 7, 'Técnica'), ('kickboxing', 8, 'Físico'), ('kickboxing', 9, 'Otro'),
    ('bjj', 1, 'Calentamiento'), ('bjj', 2, 'Técnica'), ('bjj', 3, 'Drilling'), ('bjj', 4, 'Posicional'),
    ('bjj', 5, 'Rolling'), ('bjj', 6, 'Físico'), ('bjj', 7, 'Otro'),
    ('judo', 1, 'Calentamiento'), ('judo', 2, 'Uchikomi'), ('judo', 3, 'Nage-komi'), ('judo', 4, 'Randori'),
    ('judo', 5, 'Suelo'), ('judo', 6, 'Técnica'), ('judo', 7, 'Físico'), ('judo', 8, 'Otro'),
    ('wrestling', 1, 'Calentamiento'), ('wrestling', 2, 'Técnica'), ('wrestling', 3, 'Drilling'),
    ('wrestling', 4, 'Sparring'), ('wrestling', 5, 'Físico'), ('wrestling', 6, 'Otro'),
    ('karate', 1, 'Calentamiento'), ('karate', 2, 'Kihon'), ('karate', 3, 'Kata'), ('karate', 4, 'Kumite'),
    ('karate', 5, 'Técnica'), ('karate', 6, 'Físico'), ('karate', 7, 'Otro')
) AS a (codigo, orden, nombre) ON a.codigo = d.codigo_deporte
ON CONFLICT (id_deporte_tipo_actividad, nombre_tipo_actividad) DO UPDATE SET
    orden_tipo_actividad = EXCLUDED.orden_tipo_actividad;

CREATE TABLE IF NOT EXISTS bloques_sesion (
    id_bloque UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_sesion_bloque UUID NOT NULL REFERENCES sesiones(id_sesion) ON DELETE CASCADE,
    id_tipo_actividad_bloque UUID NOT NULL REFERENCES tipos_actividad(id_tipo_actividad),
    minutos_bloque INTEGER NOT NULL CHECK (minutos_bloque BETWEEN 1 AND 600),
    orden_bloque SMALLINT NOT NULL DEFAULT 0
);

ALTER TABLE bloques_sesion ADD COLUMN IF NOT EXISTS orden_bloque SMALLINT NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_bloques_sesion ON bloques_sesion (id_sesion_bloque);

CREATE OR REPLACE FUNCTION crear_perfil_usuario()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO usuarios (
        id_usuario,
        nombre_usuario,
        apellido_usuario,
        correo_usuario,
        pais_usuario,
        id_deporte_usuario
    )
    VALUES (
        NEW.id,
        NEW.raw_user_meta_data ->> 'nombre',
        NEW.raw_user_meta_data ->> 'apellido',
        NEW.email,
        NEW.raw_user_meta_data ->> 'pais',
        COALESCE(
            (SELECT id_deporte FROM deportes WHERE codigo_deporte = NEW.raw_user_meta_data ->> 'codigo_deporte'),
            NULLIF(NEW.raw_user_meta_data ->> 'id_deporte', '')::UUID
        )
    );
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_crear_perfil_usuario ON auth.users;

CREATE TRIGGER trigger_crear_perfil_usuario
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION crear_perfil_usuario();

ALTER TABLE deportes ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE sesiones ENABLE ROW LEVEL SECURITY;
ALTER TABLE tipos_actividad ENABLE ROW LEVEL SECURITY;
ALTER TABLE bloques_sesion ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS politica_deportes_lectura ON deportes;
CREATE POLICY politica_deportes_lectura ON deportes
    FOR SELECT TO anon, authenticated
    USING (TRUE);

DROP POLICY IF EXISTS politica_tipos_actividad_lectura ON tipos_actividad;
CREATE POLICY politica_tipos_actividad_lectura ON tipos_actividad
    FOR SELECT TO authenticated
    USING (TRUE);

DROP POLICY IF EXISTS politica_usuarios_lectura ON usuarios;
CREATE POLICY politica_usuarios_lectura ON usuarios
    FOR SELECT TO authenticated
    USING (auth.uid() = id_usuario);

DROP POLICY IF EXISTS politica_usuarios_actualizacion ON usuarios;
CREATE POLICY politica_usuarios_actualizacion ON usuarios
    FOR UPDATE TO authenticated
    USING (auth.uid() = id_usuario)
    WITH CHECK (auth.uid() = id_usuario);

DROP POLICY IF EXISTS politica_sesiones_lectura ON sesiones;
CREATE POLICY politica_sesiones_lectura ON sesiones
    FOR SELECT TO authenticated
    USING (auth.uid() = id_usuario_sesion);

DROP POLICY IF EXISTS politica_sesiones_insercion ON sesiones;
CREATE POLICY politica_sesiones_insercion ON sesiones
    FOR INSERT TO authenticated
    WITH CHECK (auth.uid() = id_usuario_sesion);

DROP POLICY IF EXISTS politica_sesiones_actualizacion ON sesiones;
CREATE POLICY politica_sesiones_actualizacion ON sesiones
    FOR UPDATE TO authenticated
    USING (auth.uid() = id_usuario_sesion)
    WITH CHECK (auth.uid() = id_usuario_sesion);

DROP POLICY IF EXISTS politica_sesiones_borrado ON sesiones;
CREATE POLICY politica_sesiones_borrado ON sesiones
    FOR DELETE TO authenticated
    USING (auth.uid() = id_usuario_sesion);

DROP POLICY IF EXISTS politica_bloques_lectura ON bloques_sesion;
CREATE POLICY politica_bloques_lectura ON bloques_sesion
    FOR SELECT TO authenticated
    USING (EXISTS (
        SELECT 1 FROM sesiones
        WHERE sesiones.id_sesion = bloques_sesion.id_sesion_bloque
        AND sesiones.id_usuario_sesion = auth.uid()
    ));

DROP POLICY IF EXISTS politica_bloques_insercion ON bloques_sesion;
CREATE POLICY politica_bloques_insercion ON bloques_sesion
    FOR INSERT TO authenticated
    WITH CHECK (EXISTS (
        SELECT 1 FROM sesiones
        WHERE sesiones.id_sesion = bloques_sesion.id_sesion_bloque
        AND sesiones.id_usuario_sesion = auth.uid()
    ));

DROP POLICY IF EXISTS politica_bloques_actualizacion ON bloques_sesion;
CREATE POLICY politica_bloques_actualizacion ON bloques_sesion
    FOR UPDATE TO authenticated
    USING (EXISTS (
        SELECT 1 FROM sesiones
        WHERE sesiones.id_sesion = bloques_sesion.id_sesion_bloque
        AND sesiones.id_usuario_sesion = auth.uid()
    ))
    WITH CHECK (EXISTS (
        SELECT 1 FROM sesiones
        WHERE sesiones.id_sesion = bloques_sesion.id_sesion_bloque
        AND sesiones.id_usuario_sesion = auth.uid()
    ));

DROP POLICY IF EXISTS politica_bloques_borrado ON bloques_sesion;
CREATE POLICY politica_bloques_borrado ON bloques_sesion
    FOR DELETE TO authenticated
    USING (EXISTS (
        SELECT 1 FROM sesiones
        WHERE sesiones.id_sesion = bloques_sesion.id_sesion_bloque
        AND sesiones.id_usuario_sesion = auth.uid()
    ));

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON deportes TO anon, authenticated;
GRANT SELECT ON tipos_actividad TO authenticated;
GRANT SELECT, UPDATE ON usuarios TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON sesiones TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON bloques_sesion TO authenticated;

NOTIFY pgrst, 'reload schema';

-- RELACIONES
-- usuarios.id_usuario -> auth.users.id (1:1)
-- usuarios.id_deporte_usuario -> deportes.id_deporte (N:1)
-- sesiones.id_usuario_sesion -> usuarios.id_usuario (N:1)
-- sesiones.id_deporte_sesion -> deportes.id_deporte (N:1)
-- tipos_actividad.id_deporte_tipo_actividad -> deportes.id_deporte (N:1)
-- bloques_sesion.id_sesion_bloque -> sesiones.id_sesion (N:1)
-- bloques_sesion.id_tipo_actividad_bloque -> tipos_actividad.id_tipo_actividad (N:1)
