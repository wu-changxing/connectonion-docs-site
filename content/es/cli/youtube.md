---
title: "CLI de YouTube: subir y editar vídeos (co youtube) | ConnectOnion"
description: "Una CLI de YouTube para subir vídeos y editar títulos y descripciones. Inicia sesión con Google una vez, revisa la vista previa y confirma. Funciona con Claude Code y Codex."
heading: "CLI de YouTube (`co youtube`)"
source: "ab3bd16d5e71"
anchors: ["read-results","confirmed-writes","limits"]
---

Usa la API oficial de datos de YouTube con tu sesión de Google guardada, igual que `co gmail`. Lista las subidas recientes, lee canales y vídeos, y mira la vista previa de una subida o de un cambio de metadatos. Las escrituras requieren el código exacto (digest) de la vista previa actual.

```bash
co auth google
co youtube
co youtube --help
co youtube channel @YouTube --json
co youtube list @YouTube -n 20
co youtube video 1 --json
co youtube put clip.mp4 --title "Demo #Shorts" --channel UCxxxxxxxxxxxxxxxxxxxxxx --dry-run --json
co youtube update 1 --title "A clearer title" --dry-run --json
```

Conéctate una vez con `co auth google`. Eso amplía el flujo OAuth normal de Google con el permiso de YouTube; los comandos siguientes usan la sesión guardada y renuevan los tokens con el mismo backend que Gmail. Los tokens nunca se pasan como argumentos ni se pegan en cada comando. Las operaciones de YouTube llaman directamente a la API.

Requiere la versión correspondiente del intermediario de credenciales locales de oo-api. El inicio de sesión predeterminado de Google solicita YouTube junto con Gmail, Calendar y Drive; usa `--scopes` para limitar la petición. Los permisos que realmente se conceden se guardan en tu equipo, no en una columna de una base de datos. Si el permiso se deniega, caduca o falta, vuelve a conectarte con el comando impreso. La CLI acepta permisos de solo lectura para leer, pero comprueba el permiso de subida y de gestión antes de una escritura confirmada.

El operador debe activar la YouTube Data API en el proyecto OAuth de Google existente y cumplir los requisitos de verificación de apps de Google. La autorización usa la página de consentimiento normal de Google; no automatiza ninguna página web de YouTube. La aceptación local de este PR usa solo credenciales sintéticas y HTTP simulado.

## Leer resultados

`co youtube` a secas lista las subidas recientes del canal autorizado. `list` también acepta un ID de canal, un @handle o la URL de un canal. Recorre la lista de reproducción de subidas, conserva el orden, agrupa las lecturas de metadatos y limita las peticiones a 200 elementos y diez páginas de la lista. No gasta cuota de búsqueda.

`video` lee metadatos y recuentos; no descarga vídeo ni audio. Acepta un ID de 11 caracteres, una URL de watch, Shorts o youtu.be, o un número de la última lista de la API. Ese número se resuelve solo mediante `~/.co/youtube_last_list.json`, un archivo atómico que contiene únicamente la correspondencia entre números e ID, con modo 0600. Las listas vacías conservan la correspondencia anterior. Si falta un número o está dañado, falla sin pedir otra lista. Usa mejor el ID completo del vídeo después de cambiar los permisos; una actualización vuelve a comprobar quién es el dueño real.

En una terminal, la salida es una tabla. En una tubería, las listas usan número de fila, ID completo, título, visibilidad y visualizaciones separados por tabuladores. Cada ejecución termina con un comando siguiente literal. `--json` emite un solo objeto, que incluye `ok` y `next_command`. Los recuentos son enteros o null, así que un valor que falta no puede convertirse en un cero inventado. Los vídeos que faltan son "no devueltos"; no se da por hecho que estén eliminados o sean privados. El número de suscriptores es el valor de la API, que puede estar redondeado.

## Escrituras confirmadas

La vista previa de una subida se hace sin conexión: comprueba que el archivo es normal, no está vacío y tiene nombre de vídeo, calcula el hash de sus bytes e incluye el canal previsto, el título, la descripción, la categoría, la privacidad y el ajuste de notificaciones. Validar la extensión no es validar el códec ni el contenido. `--privacy` es `private` por defecto; las notificaciones a los suscriptores están desactivadas. No se sube ningún archivo mientras se prepara el plan.

La vista previa de una actualización lee el vídeo seleccionado y verifica que pertenece al canal del token. Incluye el snippet anterior, el snippet propuesto y el ETag. Solo se pueden cambiar el título y la descripción; los campos del snippet que no indiques se conservan y la parte de estado nunca se envía.

Cuando el usuario haya revisado y aprobado el plan concreto, vuelve a ejecutar el mismo comando con `--confirm <plan.confirmation>`. No hay una opción general `--yes`. Si cambian los bytes del archivo, los metadatos, el canal o el ETag, el código deja de valer. Una subida confirmada crea una copia temporal y privada de los bytes exactos y envía una única petición reanudable, con el progreso por fragmentos en stderr. Necesita espacio en disco para esa copia. Una actualización confirmada envía If-Match para no sobrescribir cambios simultáneos.

Antes de una escritura, un recibo local exclusivo en `~/.co/youtube_operations/<digest>.json` consume el plan. Solo se conservan su código y el estado del intento, nunca el contenido ni los tokens. Un fallo, un tiempo de espera agotado o una respuesta ambigua no liberan ese recibo. Revisa la cuenta antes de una acción nueva; a propósito, no hay reintento automático ni un comando para reiniciar recibos. Que el servidor acepte una subida no demuestra que se haya procesado ni que sea pública. Informa de la visibilidad devuelta y de que el procesamiento no está verificado ("processing not verified").

La antigua estimación de #261, 1600 unidades de cuota por subida, está obsoleta. La página oficial actual documenta un cupo predeterminado propio de las subidas de 100 llamadas al día; actualizar metadatos cuesta 50 unidades. La vista previa local no puede consultar la cuota que le queda al proyecto. Las subidas desde proyectos no verificados pueden quedar limitadas a privadas. Consulta [videos.insert](https://developers.google.com/youtube/v3/docs/videos/insert), [videos.update](https://developers.google.com/youtube/v3/docs/videos/update) y [protección de actualizaciones con ETag](https://developers.google.com/youtube/v3/getting-started#using-etags).

## Límites

No incluye búsqueda, analíticas, subtítulos, comentarios, edición de listas de reproducción, eliminación, programación ni descarga de contenido. TikTok queda fuera de esta versión, que es solo para Google, y sigue aplazado; consulta #1426 y la preview de #1439.

El código 0 significa que hay un resultado de lectura, vista previa o escritura; el 1, un fallo de funcionamiento con una causa depurada y un comando siguiente; el 2, un error de uso de Typer. La salida siempre indica de forma explícita cuándo es una vista previa. Nunca se imprimen los cuerpos de los errores del proveedor, las URL ni las variables locales con tokens.

Cada vista previa de escritura imprime un `next_command` completo con los argumentos exactos y el código de confirmación. Después de aprobar ese plan, usa el comando impreso. El comando sigue visible cuando la salida va a una tubería.
