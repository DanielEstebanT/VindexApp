# VINDEX

Plataforma web para aprender idiomas con un método propio: cada lección es una lista de **oraciones** que se reproducen solas, con audio, subtítulos con colores por tipo de palabra e imágenes.

Está hecha con HTML, CSS y JavaScript puros (sin compilar nada) y usa [Supabase](https://supabase.com) para guardar las lecciones, los audios, las imágenes y las cuentas de los profesores.

## Cómo funciona

El profesor escribe cada oración **una sola vez** y la plataforma la adapta a cada etapa:

| Etapa | Plantilla | Qué se ve y se oye |
|-------|-----------|--------------------|
| 1 | Plantilla 1 | Subtítulos y audio en el idioma que se aprende y en el nativo |
| 2 | Plantilla 1 | Subtítulos en ambos idiomas, audio solo del idioma que se aprende |
| 3 | Plantilla 2 | Imagen propia, subtítulo y audio del idioma que se aprende |
| 4 | — | Pendiente |

- Tras pulsar **Comenzar lección**, todo avanza solo: cada oración espera 8 segundos antes de pasar a la siguiente y, al cambiar de etapa, aparece un anuncio con el número.
- Controles: **Regresar** (un toque reinicia el audio actual, dos toques vuelven al anterior), **Pausar / Continuar** y **Avanzar** (con un contador de los 8 segundos).
- Los textos de los botones salen en el idioma nativo del alumno (español, inglés, alemán o francés).

## Páginas

- `index.html`: vista del alumno, sin inicio de sesión.
- `admin.html`: panel del profesor, con correo y contraseña.

### Escribir las oraciones

En el panel del profesor, selecciona una palabra y pulsa **Verbo**, **Sustantivo** o **Adjetivo** para colorearla. Por dentro se guarda así:

```
Ich [v|laufe] im [n|Park]
```

Para fijar el segundo exacto en que aparece una línea, empieza la línea con `@4.5 `. Los colores de verbos, sustantivos y adjetivos se cambian desde el panel y valen para todas las lecciones.

## Puesta en marcha

### 1. Supabase

1. Crea un proyecto en Supabase.
2. En **Authentication → Users**, crea una cuenta por cada profesor.
3. Abre `supabase-setup.sql`, cambia al final los correos de ejemplo por los de tus profesores y ejecútalo completo en **SQL Editor**. Crea las tablas, el bucket `vindex-media` y las reglas de seguridad.
4. En **Authentication**, desactiva *Allow new users to sign up*.
5. Copia la **Project URL** y la clave **publishable** (Project Settings → API) en `config.js`.

> En `config.js` pega solo la clave publishable. Nunca la `secret` ni la `service_role`.

### 2. Probar en tu computador

```bash
python -m http.server 8000
```

Abre `http://localhost:8000/admin.html` para el panel y `http://localhost:8000/` para la vista del alumno. Si `config.js` está vacío, funciona en modo local: los datos se guardan solo en ese navegador.

### 3. Publicar

Es un sitio estático: sirve cualquier hosting de archivos, como Netlify, Cloudflare Pages, GitHub Pages o Vercel. No hay comando de build; la carpeta raíz es la que se publica.

## Respaldo

En el panel del profesor, la sección **Respaldo** permite:

- **Respaldo completo (.zip):** textos, imágenes y audios de todas las lecciones.
- **Solo textos (.json):** copia liviana con las oraciones.
- **Restaurar:** carga un `.zip` y vuelve a subir todo al servicio que esté configurado.

## Seguridad

- Cualquiera puede **leer** las lecciones; solo los correos de la tabla `teachers` pueden **crear, editar o borrar** (reglas RLS de Supabase).
- La clave publishable es pública por diseño. La protección real está en esas reglas.
- Si el repositorio es público, no dejes en `supabase-setup.sql` los correos reales de los profesores.

## Archivos

| Archivo | Para qué sirve |
|---------|----------------|
| `index.html` | Vista del alumno |
| `admin.html` | Panel del profesor |
| `shared.js` | Datos, plantillas y reproductor |
| `style.css` | Estilos |
| `config.js` | URL y clave de Supabase |
| `supabase-setup.sql` | Tablas, almacenamiento y permisos |
| `supabase.js` | Librería supabase-js 2.45.4 |
| `jszip.min.js` | Librería JSZip 3.10.1, para los respaldos |

## Ajustes rápidos

En `shared.js`: `WAIT_MS` (espera entre oraciones, en milisegundos), `ANNOUNCE_MS` (duración del anuncio de etapa) y `LEAVE_MS` (transición entre oraciones).
