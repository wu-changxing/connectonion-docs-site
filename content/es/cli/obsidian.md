---
title: "CLI de Obsidian: listar, leer y buscar notas (co obsidian) | ConnectOnion"
description: "Una CLI de Obsidian que funciona sin conexión. Lista bóvedas, lee y busca notas, y crea o añade texto con vista previa. Útil para Claude Code y Codex."
heading: "CLI de Obsidian (`co obsidian`)"
source: "ddb0e7655b2a"
anchors: ["choose-what-may-be-read","changed-notes-and-live-source-reads","create-or-append-a-note"]
---

`co obsidian` descubre las bóvedas de tu equipo y lista, lee y busca notas Markdown en las carpetas seleccionadas. `create` y `append` añaden escrituras explícitas ligadas a una vista previa. Los comandos funcionan sin conexión y sin modelo. Ejecútalo sin subcomando para listar todas las bóvedas registradas en Obsidian, incluidas las que no están disponibles. `co obsidian --help` muestra el resumen de comandos sin leer el registro ni ninguna nota.

Ejecuta `co copy co-obsidian` desde un proyecto de agente para instalar la skill de uso opcional, que explica cómo elegir el comando y cómo recuperarse de un fallo. Ejecuta `co obsidian <command> --help` para ver opciones y ejemplos.

## Elige qué se puede leer

Todos los ejemplos usan nombres de relleno y texto sintético. Sustitúyelos por una bóveda que hayas autorizado y una carpeta relativa a ella. Descubrir una bóveda no da permiso para leerla entera. Los nombres deben ser únicos; las rutas evitan la ambigüedad.

```sh
co obsidian
co obsidian vaults
co obsidian vaults --json
co obsidian ls --vault 1
co obsidian ls --vault Personal --folder 1
co obsidian read 1
co obsidian ls --vault "<vault-path>" --folder "<folder>" --ids
co obsidian read "<folder>/<note>.md" --vault "<vault-path>" --folder "<folder>"
co obsidian search "<terms>" --vault "<vault-path>" --folder "<folder>" --json
```

Tanto `co obsidian` como `co obsidian vaults` listan todas las bóvedas registradas con su nombre, su ruta, su disponibilidad y si están abiertas. Leen el registro de bóvedas sin abrir ni cambiar notas. La salida numerada guarda las referencias a las bóvedas fuera de ellas durante 15 minutos; `co obsidian vaults --json` no las guarda. `Next` sugiere un comando para la primera bóveda disponible, con su número de fila si se guardó y, si no, con su ruta. Un nombre único o la ruta de una bóveda también sirven en `--vault`. `available` significa que la ruta registrada existe como directorio; los comandos de notas comprueban los permisos de lectura. `open` / `not open` es el estado de la app que registró Obsidian; la CLI puede leer una bóveda aunque esté cerrada. Una lista vacía es un resultado correcto. Abre una bóveda en Obsidian para registrarla, o usa directamente una ruta autorizada con `--vault`. Si falla la lectura del registro, se informa del error con un comando de recuperación en lugar de fingir que la lista está vacía.

Sin `--folder`, `ls` muestra las carpetas inmediatas y los nombres de los archivos Markdown de la raíz de la bóveda sin abrir notas. `Next` sugiere un comando para la primera carpeta listada. Las carpetas que empiezan por punto aparecen después de las demás. Si la carpeta seleccionada está vacía, `Next` vuelve a la lista de carpetas de la bóveda. `ls` usa la última lista de bóvedas y la última lista de carpetas de la bóveda elegida. Las filas duran 15 minutos. Vuelve a listar cuando una fila caduque. Usa `./1` para una carpeta que se llame literalmente `1`. Las primeras 500 entradas de una lista de bóvedas o carpetas tienen atajo de fila. Todas las entradas se pueden seleccionar por su ruta.

Repite `--folder` para seleccionar varias carpetas. `.` selecciona de forma deliberada la bóveda entera. `.obsidian`, `.trash`, `.git`, los enlaces simbólicos y las rutas que salen de la bóveda siguen excluidos. No amplíes la selección de un usuario para esquivar un fallo. Los comandos de notas con carpetas indexan y resuelven enlaces solo dentro de las carpetas seleccionadas. Cuando un enlace no tiene destino en esas carpetas, `read --json` deja su `resolved_path` en `null`.

La navegación, la lectura de notas y las filas guardadas mantienen las mismas rutas validadas de bóveda y carpeta. Si un directorio superior se redirige después de la selección, el comando rechaza la ubicación cambiada en lugar de leer las notas de otra bóveda. Vuelve a listar después de mover una bóveda a propósito.

Con una carpeta seleccionada, `ls` muestra por defecto las 20 notas modificadas más recientemente. Usa `-n` para mostrar hasta 250. Las filas numeradas muestran los nombres de archivo y añaden una ruta superior que los distingue cuando se repiten. Usa `--ids` para ver las rutas completas relativas a la bóveda. `search` exige todos los términos y los busca en el título, el cuerpo, las etiquetas, las propiedades y los enlaces; las frases entre comillas dentro de la consulta se mantienen juntas. No tiene opciones `--tag` ni `--property`. Busca candidatas y luego usa `read --json` para examinar el front matter, las etiquetas y los enlaces resueltos antes de afirmar que un campo coincide. En la terminal, cada resultado agrupa su título, su ruta relativa, la hora de modificación en UTC, los campos coincidentes y un extracto.

En una terminal, `read` muestra el título y la ruta relativa a la bóveda, y luego las propiedades y el Markdown con formato. Usa `--raw` para ver el Markdown original. Cuando stdout va a una tubería o a un archivo, recibe por defecto el Markdown original. `--json` devuelve el registro completo de la nota. `Next` muestra en stderr, en una línea propia, un comando de búsqueda con las mismas carpetas y, si es posible, un nombre único de bóveda registrada. Leer el archivo directamente basta para el texto sin formato de un archivo ya autorizado. Usa la lectura de metadatos de la CLI para preguntas estructuradas sobre Obsidian. Ninguno de los dos métodos permite ampliar el alcance.

Las listas de notas guardan sus números de fila durante 15 minutos fuera de la bóveda. `co obsidian read 1` usa la lista de notas más reciente y el alcance guardado con ella. Obtén los números de nota con `ls --folder` o `search`. Copia el comando de lectura sugerido o pasa `--listing <id>` para usar una lista concreta. Si indicas `--vault` con un número de nota, incluye también `--folder`. Las opciones de alcance explícitas deben coincidir con la bóveda y las carpetas originales. Las filas de bóvedas y carpetas se aplican a `ls`. En los scripts, usa rutas explícitas. JSON no cambia la caché de filas e imprime `Next` en stderr. Sin carpeta, `ls --json` devuelve `vault`, `folders` y los nombres de archivo de `notes`. Los ejemplos de la ayuda usan `Personal` como nombre de bóveda y `Course` como nombre de carpeta. Sustituye esos nombres por tu selección. Los ejemplos sin `--vault` suponen que hay una sola bóveda disponible o una lista de notas guardada. Si un ejemplo con carpeta encuentra varias bóvedas, añade `--vault` con el nombre o la ruta que elegiste.

## Notas modificadas y lecturas en vivo de la fuente

Otros dos comandos de solo lectura exponen los mismos campos de primer nivel que la CLI de la fuente de Asana. Funcionan sin conexión y no escriben archivos: ni textos guardados, ni copias, ni cursor, ni caché de listados, ni registro de fuentes.

```sh
co obsidian changes --since 2026-11-20T00:00:00Z --vault Personal --folder Course --json
co obsidian show "<id-from-changes>" --vault Personal --folder Course --json
co obsidian show Course/Note.md --vault Personal --folder Course --json
```

Usa en las dos llamadas las **rutas** autorizadas de la bóveda y la carpeta; repite `--folder` para varias carpetas de esa bóveda. La carpeta es obligatoria aunque solo haya una bóveda disponible. `.` es una selección deliberada de la bóveda entera, nunca un recurso ante un error. Estos comandos no usan números de fila temporales.

Como referencia manual más corta, `show` también acepta el `path` relativo a la bóveda que imprime `changes`, como `Course/Note.md`. Pon entre comillas las rutas con espacios. Antepón `./` a una ruta si empieza por un guion o se parece a un ID o a una cita. El comando siguiente impreso usa `./` más esta ruta en la salida para personas, y el ID estable en la salida JSON. Las dos formas leen un solo archivo con las mismas comprobaciones de carpeta y devuelven el mismo `id` estable; no hace falta caché de filas. Las citas guardadas siguen usando ese ID, ligado a su bóveda, y no una ruta ni un número de fila.

`changes` devuelve `{"since": "…", "until": "…", "items": […]}`. Cada elemento tiene `id`, `title`, `time`, `path`, `folder` y `link`. Solo examina los nombres de archivo y las horas de modificación; no abre el cuerpo de ningún Markdown. Los elementos van del más antiguo al más reciente, y la ruta relativa desempata. Las carpetas que se solapan no duplican elementos. Una exploración fallida devuelve un error, nunca un JSON parcial.

`--since` debe incluir una zona horaria y no puede estar en el futuro. `until` se toma antes de explorar la fuente. Ambos límites son inclusivos, así que quien llama puede repetir sin riesgo un elemento del límite. Después de procesar correctamente todo el resultado, puede guardar `until` para la siguiente lectura y deduplicar por `id` y `time`. Estos comandos no guardan ese cursor. Los archivos editados después de `until` esperan a una llamada posterior. Los que tienen marcas de tiempo futuras esperan a que el reloj las alcance. Las ediciones que no cambian mtime, como algunas importaciones o restauraciones, no se pueden detectar de forma fiable; repite una exploración más amplia cuando haya que volver a considerar esos archivos. Es una exploración del sistema de archivos, no un registro completo de eventos. Los archivos eliminados no aparecen, y no queda ningún registro que los señale.

`show --json` devuelve `id`, `title`, `text`, `author`, `time` y `link`, además de `path`, `folder`, `properties`, `tags` y `links`. `text` es el Markdown actual completo, con el front matter y los saltos de línea originales. `title` es el nombre del archivo sin `.md`. `author` es la propiedad de texto `author` si no está vacía y, si no, null; cualquier otra forma de autor se queda en `properties`. No demuestra la identidad del dueño de la cuenta. Las etiquetas incluyen las del front matter y las del texto. Los enlaces conservan sus destinos y alias, pero sin resolver: nunca se leen las notas enlazadas, las incrustaciones ni los adjuntos. `show` lee solo la nota seleccionada, así que otra nota con YAML incorrecto no impide esa lectura.

El ID es un SHA-256 de la ruta canónica de la bóveda, dos puntos y la ruta de la nota relativa a la bóveda con codificación porcentual (las barras se dejan tal cual). Se mantiene estable aunque se edite el contenido. No es un hash del contenido ni un token de acceso. Mover la bóveda o renombrar una nota cambia el ID; sustituir un archivo en la misma ruta lo conserva. No deduzcas de este ID un historial de cambios de nombre. Una cita en vivo es `obsidian:<id>`: quita ese prefijo inicial de la fuente antes de llamar a `show` y pasa por separado el alcance aprobado que guardaste. Una cita antigua lee el archivo actual. Un archivo que falta, se movió, no es accesible o está fuera del alcance falla con un mensaje claro; no se recurre a ninguna copia histórica. Comparar la hora devuelta con la que se citó originalmente puede señalar un cambio, con las limitaciones de mtime ya descritas.

`link` usa la [URI de Obsidian para abrir por ruta](https://help.obsidian.md/Extending+Obsidian/Obsidian+URI) con la ruta absoluta codificada. Devolverla no abre Obsidian ni da acceso a otro alcance. El JSON va a stdout; los comandos siguientes y los errores van a stderr. El código 0 significa que todo fue bien (también con una lista de cambios vacía), el 1 que la fuente no se pudo leer por completo y el 2 que la entrada o el alcance no son válidos.

Estos comandos son la CLI de la fuente de Obsidian para REM. Quien llama desde REM pasa el alcance aprobado por el usuario, lleva su cursor y gestiona las fuentes no disponibles. La recopilación nocturna, el encaminamiento de citas en vivo y la auditoría de extremo a extremo forman parte de la integración con REM.

## Crear una nota o añadirle texto

Usa una carpeta seleccionada que ya exista y una ruta `.md` relativa a la bóveda. Mira primero la vista previa:

```sh
co obsidian create Course/Plan.md --vault Personal --folder Course --content 'Draft plan'
co obsidian append Course/Plan.md --vault Personal --folder Course --content 'Review complete'
```

Cada comando imprime la ruta seleccionada, el número de bytes, el texto propuesto y un comando `Next` que contiene `--yes --expect <hash>`. Revisa la vista previa y copia ese comando sin cambios para escribir. `--yes` solo se rechaza. El hash vincula la operación, la bóveda canónica, las carpetas seleccionadas, la identidad del directorio superior, la ruta de destino, el texto de entrada y la versión original del archivo. Si cambia cualquiera de ellos, hace falta una vista previa nueva. El token de append no se puede reutilizar después de añadir texto con éxito.

`create` nunca sobrescribe un archivo existente ni crea directorios superiores. Con contenido vacío puede crear una nota vacía. `append` requiere una nota UTF-8 existente, normal y con permiso de escritura; conserva sus bytes originales y su front matter. Si hace falta, inserta un salto de línea antes del texto añadido (CRLF si la nota los usa; si no, LF). Si el contenido de append está vacío, no hace nada. Se rechazan los enlaces simbólicos, los destinos de append con enlaces duros, los directorios excluidos y las rutas fuera de la selección.

Después de `ls --folder` o `search`, `co obsidian append 1 --content 'Review complete'` puede mostrar la vista previa sobre una fila de nota dentro de su alcance guardado. El comando de confirmación usa una bóveda, una carpeta y una ruta de nota explícitas. Un número de fila con `--yes` se rechaza; actualiza las filas caducadas en lugar de adivinar a qué apuntan.

Cada vista previa o escritura confirmada usa la bóveda y las carpetas validadas para ese comando. Si la validación detecta una ruta redirigida, elige la ruta de nuevo y genera otra vista previa.

Para contenido de varias líneas, envía UTF-8 por una tubería. Una terminal con `--content -` pero sin tubería se rechaza en lugar de esperar a que escribas:

```sh
printf '# Plan\n\nReview complete.\n' | co obsidian create Course/Plan.md --vault Personal --folder Course --content -
```

Envía exactamente los mismos bytes por la tubería al comando de confirmación impreso. `--json` devuelve una vista previa o un resultado estructurado en stdout y pone los comandos de recuperación y siguientes en stderr. La vista previa no crea ningún archivo, directorio, recibo ni caché de escritura. El contenido propuesto va incluido en la vista previa; revísalo antes de compartir la salida.

Guardar notas solo funciona en macOS y Linux. Las plataformas no compatibles rechazan la escritura; en Windows, escribir no está implementado. El archivo se prepara aparte y se vuelca a disco antes de publicarse. Create publica sin reemplazar un nombre existente. Append sustituye el destino por el archivo nuevo completo y conserva sus bits de permisos; esa sustitución no conserva la identidad del inodo, la propiedad, los atributos extendidos ni las ACL. No uses append cuando haya que conservar esos metadatos. Un bloqueo de directorio que no hace esperar ordena a los procesos de esta CLI que escriben, y el contenido y el alcance originales se comprueban de nuevo antes de publicar. Pausa los demás editores y herramientas de sincronización mientras confirmas, porque todavía pueden escribir en el archivo y provocar la pérdida de cambios. No es una transacción del sistema de archivos frente a cualquier programa externo que escriba. Después de una escritura interrumpida o fallida, lee el destino antes de reintentar.

El código 0 significa que la vista previa, la escritura o la operación sin efecto terminó. El 1 cubre archivos no disponibles, fallos de escritura y vistas previas caducadas. El 2 cubre argumentos no válidos, falta de confirmación o rutas inseguras. La recuperación se mantiene dentro del alcance seleccionado.
