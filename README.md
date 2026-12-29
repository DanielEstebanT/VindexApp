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
| 4 (interactiva) | Plantillas 3 y 4 | Pregunta de sí/no con 10 segundos para responder |

- Tras pulsar **Comenzar lección**, todo avanza solo: cada oración espera 3 segundos antes de pasar a la siguiente y, al cambiar de etapa, aparece un anuncio con el número.
- Controles: **Regresar** (un toque reinicia el audio actual, dos toques vuelven al anterior), **Pausar / Continuar** y **Avanzar** (con un contador de los 3 segundos).
- Los textos de los botones salen en el idioma nativo del alumno (español, inglés, alemán o francés).

## Páginas

- `index.html`: vista del alumno, sin inicio de sesión.
- `admin.html`: panel del profesor, con correo y contraseña.

### Sección interactiva (etapa 4)

Es una por lección y es opcional. Al terminar las etapas 1 a 3, la plataforma elige **10 oraciones al azar** (y en orden aleatorio) entre las que tengan pregunta. Para cada una:

1. Repite la etapa 3 de esa oración (imagen, subtítulo y audio).
2. Muestra la pregunta en ambos idiomas, con los botones Sí / No en el idioma que se aprende y 10 segundos para responder, con sonido de reloj. Si la oración tiene audio de la pregunta, suena primero y la cuenta regresiva empieza cuando termina.
3. Muestra la respuesta en el idioma que se aprende y suma el punto.

Al final aparece el puntaje. En el panel del profesor, cada oración tiene un bloque **Sección interactiva** con la pregunta en ambos idiomas, un audio opcional de la pregunta en el idioma que se aprende, la respuesta correcta (Sí o No) y un texto de respuesta opcional. Las oraciones sin pregunta no entran en la sección, y una lección sin preguntas termina en la etapa 3. No hace falta cambiar nada en Supabase.

### Ejercicios (micro-ejercicios)

Al abrir la lección, el alumno elige entre **Lección** y **Ejercicios**. Los ejercicios son 15 micro-ejercicios al azar, repartidos parejo entre cuatro tipos y en orden aleatorio, cada uno con su contador:

- **Conectar palabras:** une cada palabra del idioma que se aprende con su significado.
- **Completar la oración:** se oculta una palabra de color de la oración y se elige la correcta.
- **Traducir:** del idioma que se aprende al nativo, tocando las palabras en orden (sin escribir).
- **Escuchar la palabra:** suena una palabra y se elige entre varias opciones.

El contador de cada micro-ejercicio depende de su dificultad: más parejas, más palabras o palabras más largas dan más tiempo. Se ajusta con `EX_TIME_SCALE` en `shared.js`.

El vocabulario se toma **solo de las palabras de color**: se une cada palabra coloreada del texto que se aprende con la del texto nativo, por tipo y orden (verbo con verbo, sustantivo con sustantivo...), siempre que haya la misma cantidad de cada tipo. En el panel se ve la lista de parejas automáticas y se puede desactivar por oración. Además se puede escribir vocabulario extra (una pareja por línea, `palabra = significado`), que tiene prioridad. Si la lección tiene pocas palabras, se completa con un banco de palabras comunes del nivel A1 (alemán → español, definido en `COMMON_WORDS` de `shared.js`). Para escuchar la palabra se usa la voz del propio navegador (Web Speech API), que es gratis y no necesita claves; las voces dependen del dispositivo, y si no hay una voz en el idioma que se aprende ese tipo de ejercicio se omite.

### Escribir las oraciones

En el panel del profesor, selecciona una palabra y pulsa **Verbo**, **Sustantivo**, **Adjetivo** o **Pronombre** para colorearla. Por dentro se guarda así:

```
Ich [v|laufe] im [n|Park]
```

Las letras son `v` (verbo, rojo), `n` (sustantivo, azul), `a` (adjetivo, verde) y `p` (pronombre, morado), por ejemplo `[p|ich]`.

Para fijar el segundo exacto en que aparece una línea, empieza la línea con `@4.5 `. Los colores de verbos, sustantivos, adjetivos y pronombres se cambian desde el panel y valen para todas las lecciones.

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

En `shared.js`: `WAIT_MS` (espera entre oraciones, en milisegundos), `ANNOUNCE_MS` (anuncio de etapa), `LEAVE_MS` (transición entre oraciones) y, para la sección interactiva, `QUESTIONS`, `ANSWER_SECONDS`, `FEEDBACK_MS`, `ANSWER_MS` y `HOLD_MS`; para los ejercicios, `EX_COUNT`, `EX_TIME_SCALE`, `EX_OK_MS` y `EX_BAD_MS`.
