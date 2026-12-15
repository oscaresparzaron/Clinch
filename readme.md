# Clinch

Clinch es una aplicación web para planificar y registrar entrenamientos de deportes de combate (boxeo, muay thai, jiu-jitsu brasileño y judo). La idea es ser una especie de Garmin Connect para estos deportes: un calendario donde apuntar lo que quieres entrenar, revisarlo cuando pasa el día y llevar un registro de todo lo que haces.

Lema: Entrena. Registra. Evoluciona.

Proyecto de primero de DAM (Desarrollo de Aplicaciones Multiplataforma), desarrollado en 4 sprints.

## Estado actual: Sprint 1

- Registro de usuarios (nombre, apellido, correo, contraseña, país con su bandera y deporte principal).
- Inicio y cierre de sesión.
- Calendario mensual para planificar entrenos futuros y registrar los pasados.
- Revisión de entrenos planificados cuya fecha ya pasó (marcarlos como hechos, editarlos o borrarlos).
- Desglose opcional de un entreno en actividades (pads, sombra, comba, randori...).
- Modalidad Gi o No-gi (grappling) para el BJJ.
- Datos guardados en la nube: se conservan al cerrar sesión y se ven desde cualquier dispositivo.

## Próximos sprints

- Sprint 2: plantillas de entrenos frecuentes y perfil.
- Sprint 3: base de técnicas de BJJ y judo con autocompletado.
- Sprint 4: cardio y pesas, y resúmenes semanales, mensuales y anuales.

## Tecnologías

- HTML, CSS y JavaScript puros (sin frameworks), cada uno en su propio archivo.
- Supabase: autenticación (Supabase Auth) y base de datos PostgreSQL.
- GitHub Pages para publicar la web.

## Estructura del proyecto

```
index.html          Inicio de sesión
registro.html       Registro de usuarios
calendario.html     Página principal (calendario)
css/                Estilos (base, auth, panel y calendario)
js/                 Lógica de la aplicación (un archivo por responsabilidad)
sql/                Script de la base de datos
img/                Logo, iconos de deportes y banderas
fonts/              Tipografías pixel en local
EXPLICACION.md      Guía de la arquitectura y preguntas frecuentes
```

## Seguridad

- Las contraseñas las gestiona Supabase Auth y se guardan cifradas (hash); nunca están en las tablas del proyecto.
- La clave anon es pública por diseño. Los datos se protegen con Row Level Security: cada usuario solo puede ver y modificar sus propias filas.
- La clave service_role no debe aparecer nunca en el código ni en el repositorio.

## Autor

Óscar Esparza, DAM 1.
