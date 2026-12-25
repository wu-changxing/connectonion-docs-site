---
title: "Synology CLI: gestiona archivos del NAS sin SSH | ConnectOnion"
description: "Busca, transfiere y comparte archivos con enlaces temporales mediante HTTPS o QuickConnect sin instalar paquetes en el NAS."
heading: "CLI para NAS de Synology (`co syno`)"
source: "cebea9b193f1"
anchors: ["quickconnect-connection","connection-and-monitoring","command-inventory","listings-and-search","transfers-and-ordinary-directories","copy-move-and-pending-operations","sharing","output-and-exits"]
---

Entra con una cuenta de DSM que pueda abrir File Station y ejecuta `co syno ls --json` para ver las carpetas compartidas disponibles.

- [¿Servidor MCP de Synology o CLI?](/guides/synology-mcp)
- [Cómo transferir archivos de Synology NAS sin SSH](/guides/synology-without-ssh)
- [Synology QuickConnect CLI: acceso y diagnóstico](/guides/synology-quickconnect-cli)
- [Codex y Synology NAS: revisa un PDF antes de subirlo](/guides/codex-synology)
- [Claude Code y Synology NAS](/guides/claude-code-synology)

ConnectOnion 1.8.4 ofrece veinte comandos para el día a día con un NAS: perfiles de conexión, inspecciones de solo lectura, archivos normales y enlaces para compartir. Las pruebas de regresión y unos recorridos concretos en un NAS físico cubren las operaciones con archivos y el uso compartido. También se comprobó en un navegador el comportamiento de la contraseña, de un enlace ya caducado y de la revocación. Esto no implica que se haya probado una matriz de equipos ni el cambio de día a medianoche. Consulta las [notas de la versión](../releases/1.8.4.md) para ver las pruebas y los límites pendientes.

```bash
co syno login --name home --url https://nas.example:5001 --username alice
co syno status --json
co syno ls /home/docs --json
co syno search invoice --in /home/docs --type file --json
co syno download /home/docs/invoice.pdf --to ./Downloads/
```

El directorio de destino de este ejemplo debe existir de antemano. Las rutas son de carpetas compartidas del NAS, como `/home/docs`, nunca un directorio de trabajo remoto implícito. `/` lista las carpetas compartidas accesibles, no la raíz del sistema de DSM.

## Conexión con QuickConnect

`co syno login` acepta un QuickConnect ID o una URL HTTPS en su primera pregunta. Para indicarlo de forma explícita, usa `co syno login --quickconnect YOUR_ID --username YOUR_USER`. Si las direcciones directas no contestan, el descubrimiento solicita el relay HTTPS temporal de Synology y verifica el endpoint regional de DSM dentro del tiempo límite del comando. La página web pública de QuickConnect no es por sí sola un endpoint de la API de DSM. Los certificados se verifican siempre; el descubrimiento nunca envía tu contraseña del NAS.

## Conexión y supervisión

Instala los adaptadores opcionales con `pip install 'connectonion[synology]'`. File Station por HTTPS funciona con el paquete principal. El inicio de sesión verifica el acceso autenticado a File Station antes de publicar un perfil. Si falla un reemplazo, sigue seleccionado el último perfil guardado. El primer perfil pasa a ser el predeterminado; añadir otro no lo cambia.

La verificación TLS está siempre activada. Para una CA privada, pasa `--ca-cert FILE`. `--quickconnect ID` descubre y prueba candidatos HTTPS con un presupuesto acotado; un certificado que no coincide no activa ninguna alternativa insegura. Un endpoint de LAN verificado puede dejar de funcionar al cambiar de red; inicia sesión de forma explícita con una URL verificada a la que puedas llegar.

Las contraseñas solo se piden en una terminal real. `--password-stdin` lee una línea con la contraseña; nunca sirve también para introducir el código OTP. El OTP, si hace falta, se pide solo en un inicio de sesión interactivo y nunca se guarda. Los comandos JSON y no interactivos no pueden hacer el primer inicio de sesión con OTP.

Los perfiles están en el subdirectorio `synology/` del directorio de configuración global seleccionado (normalmente `~/.co/synology`). Contienen ajustes y referencias opacas a las credenciales. Por defecto, los secretos usan el llavero del sistema operativo. La alternativa explícita `--credential-store file` usa archivos privados en POSIX y no es compatible con Windows. Al cerrar la sesión se conservan los ajustes, se borra la autenticación local y se indica si se confirmó la invalidación de la sesión remota.

Los valores `SYNOLOGY_*` de un `keys.env` antiguo no se importan sin avisar. Vuelve a ejecutar el inicio de sesión verificado para migrar. No se escribe ninguna sesión ni contraseña en ese archivo. La migración no elimina ni reescribe el archivo existente.

La supervisión opcional se configura al iniciar sesión, sin activar servicios en el NAS. `--monitoring FILE` acepta un archivo JSON que contiene solo ajustes no secretos de `snmp` y/o `ssh`:

```json
{
  "snmp": {
    "host": "nas.example", "port": 161, "username": "nas-reader",
    "auth_protocol": "SHA256", "priv_protocol": "AES128", "context": ""
  },
  "ssh": {
    "host": "nas.example", "port": 22, "username": "nas-reader",
    "key_file": "~/.ssh/nas-reader", "known_hosts": "~/.ssh/known_hosts"
  }
}
```

Las claves de autenticación y privacidad de SNMP se piden en la terminal o se leen de un archivo JSON privado, elegido de forma explícita con `--snmp-secrets-file FILE`. Ese archivo contiene solo los campos no vacíos `snmp_auth` y `snmp_priv`. Es independiente de la configuración de supervisión no secreta. Los secretos nunca van en argv. Al reemplazar un perfil hay que volver a indicar su configuración de supervisión; no toma prestadas las credenciales de adaptador del NAS o de la cuenta anteriores.

SSH usa la clave y el archivo known-host indicados, rechaza las claves de host desconocidas y ejecuta solo los dos comandos `synoservice --list` documentados. No registra claves de host, no activa SSH ni SNMP, no recurre a una contraseña ni invoca controles de servicios.

| Inspección | Origen de los campos y límites |
| --- | --- |
| `status` | Identidad y acceso verificados de File Station más cada supervisión configurada. Los orígenes que faltan siguen como no disponibles; una cobertura parcial sale con 1. |
| `network status` | El endpoint HTTPS, el TLS y los tiempos describen el cliente. IF-MIB por SNMPv3 describe las interfaces del NAS; IP-MIB añade las direcciones IPv4 disponibles. IPv6 no está disponible en este adaptador, y así se indica. |
| `storage status` | Filas RAID, estado y contadores de capacidad por SNMPv3. Se mantienen las unidades del proveedor; el porcentaje de uso utiliza contadores que coinciden. Las filas no se suman ni se etiquetan como una topología deducida de volúmenes o grupos. |
| `storage disks` | Identidad de los discos, asignación, temperatura e indicadores de salud disponibles por SNMPv3. Que la asignación sea normal no implica que la salud que falta lo sea. La cobertura completa de los OID de salud requiere DSM 7.1 o posterior. |
| `service list` | Enumeración real de servicios por SSH, con un conjunto aparte de los que están en marcha. Un comando o permiso no disponible es un error, no una lista de nombres de API. |

Los resultados incluyen `checked_at`. Todas las inspecciones actuales son en vivo, así que `--refresh` hace el mismo trabajo. Ningún modelo de NAS ni versión de DSM ha superado todavía la aceptación en vivo de esta tarea. Las API de File Station negocian las versiones necesarias; la implementación se orienta al comportamiento documentado de File Station en DSM 6.0+, y el OID adicional de salud de discos necesita DSM 7.1+. Consulta la [decisión sobre orígenes y puesta en marcha](https://github.com/openonion/connectonion/blob/main/docs/design-decisions/070-synology-inspections-and-durable-operations.md).

## Inventario de comandos

Cada comando final tiene un `--help` generado por el analizador, un ejemplo y las opciones comunes `--nas NAME`, `--json`, `--non-interactive` y `--timeout SECONDS`. Las opciones comunes funcionan antes de un grupo o después de un comando final. Repetir valores contradictorios es un error de uso. Por defecto se espera a la red un máximo de 60 segundos, ampliable hasta 3600. El tiempo que tardas en escribir en modo interactivo se cuenta aparte de la espera al proveedor.

| Comando después de `co syno` | Argumentos y opciones |
| --- | --- |
| `login` | `--name`, `--url` o `--quickconnect`, `--username`, `--password-stdin`, `--ca-cert`, `--credential-store`, `--monitoring`, `--snmp-secrets-file` |
| `logout` | Conserva los ajustes de conexión; borra la autenticación |
| `nas list` | Lista los perfiles guardados y el predeterminado |
| `nas use NAME` | Elige el predeterminado guardado |
| `status` | `--refresh`, o `--operation ID` con `--wait` opcional |
| `network status` | `--refresh` |
| `storage status` | `--refresh` |
| `storage disks` | `--refresh` |
| `service list` | `--running`, `--refresh` |
| `ls [PATH]` | `--limit`, `--cursor`, `--sort name\|modified\|size`, `--order asc\|desc` |
| `info PATH` | Ruta completa del NAS |
| `search QUERY --in PATH` | `--glob`, `--type file\|directory\|all`, `--limit`, `--cursor` |
| `download PATH` | `--to`, `--recursive`, `--overwrite` o `--skip-existing`, `--dry-run`, `--listing` de migración |
| `upload LOCAL REMOTE_DIR` | `--recursive`, `--overwrite` o `--skip-existing`, `--dry-run` |
| `mkdir PATH` | `--parents`, `--dry-run` |
| `copy SOURCE DEST` | `--recursive`, `--overwrite`, `--dry-run` |
| `move SOURCE DEST` | `--overwrite`, `--dry-run` |
| `share create PATH` | `--expires YYYY-MM-DD` o `--no-expiry`, `--password` o `--password-stdin`, `--yes`, `--dry-run`, `--listing` de migración |
| `share list` | `--limit`, `--cursor`, `--show-url` |
| `share revoke ID` | `--yes`, `--dry-run` |

`--last` y `-n` son alias de `--limit`, cuyo valor por defecto es 20 y cuyo rango es 1–1000. `get`, `put`, `shares` y `share PATH` se mantienen como alias de migración con las opciones canónicas. Los ejemplos nuevos de la ayuda y los comandos de recuperación usan los nombres canónicos.

## Listados y búsqueda

`ls` pide a DSM el orden ascendente por nombre, que sustituye al orden histórico por fecha de modificación. DSM puede agrupar los directorios antes que los archivos; la paginación conserva ese orden. Los directorios tienen `size: null`; un archivo vacío tiene `size: 0`. La salida para máquinas conserva las rutas completas. Las páginas en vivo de directorios y enlaces pueden cambiar entre solicitudes; no son instantáneas inmutables.

Los cursores quedan ligados a la identidad del perfil y a la ruta, consulta, tipo, criterio, orden y límite originales. Repite los mismos parámetros con `--cursor TOKEN` o usa el siguiente comando que se imprime. Se rechaza un cursor de otro perfil, de una consulta modificada, de un registro dañado o de un contexto de 15 minutos caducado. Reemplazar un perfil invalida sus contextos anteriores.

La búsqueda exige `--in` y busca nombres de forma recursiva, no el contenido de los archivos. Los patrones requieren `--glob` de forma explícita; las consultas normales buscan coincidencias parciales. El cliente espera a que termine, obtiene hasta 10 000 resultados y pide que se limpie la tarea del servidor antes de publicar una instantánea local. También se intenta la limpieza si se agota el tiempo, si falla o si se interrumpe. Un NAS desconectado puede impedir la confirmación; eso no se presenta como una salida vacía correcta.

Las filas numéricas antiguas siempre requieren el `--listing ID` exacto que se imprime en su listado. La antigua caché modificable de la última lista se ignora. Esto se aplica también en modo interactivo, que es a propósito más estricto que confirmar de forma implícita la última fila. Es preferible usar rutas completas:

```bash
co syno get 3 --listing LISTING_ID --to ./Downloads/
co syno download /home/docs/report.pdf --to ./Downloads/
```

## Transferencias y directorios normales

Por defecto no se sobrescribe. Elige `--overwrite` o `--skip-existing` de forma explícita; no se pueden combinar. Los conflictos de tipo siempre fallan. Los destinos que son directorios existentes requieren elegir la combinación de forma explícita. Las subidas y descargas recursivas conservan el directorio base de origen y los directorios vacíos; un directorio nunca se reconstruye a partir de una respuesta ZIP de DSM.

Un directorio local existente recibe el nombre del origen. Una ruta local que no es un directorio es un nombre de archivo exacto, cuyo directorio padre debe existir. Un directorio inexistente con barra final es un error. La subida requiere un directorio de destino existente en el NAS. `mkdir --parents` crea directorios normales dentro de una carpeta compartida existente, nunca raíces compartidas nuevas de DSM.

Las comprobaciones previas rechazan los enlaces simbólicos locales y las rutas remotas resueltas o los montajes virtuales que se salen del destino. En POSIX, las descargas fijan los directorios padre con descriptores que no siguen enlaces. En Windows se valida la cadena de la ruta existente, pero sin la misma protección que en POSIX frente a condiciones de carrera con descriptores de los directorios superiores. File Station no tiene una primitiva de transferencia compare-and-swap; una edición simultánea en el sistema de archivos remoto sigue siendo una condición de carrera.

Las descargas escriben un archivo temporal privado, validan la longitud en bytes con los datos disponibles y colocan el resultado de forma atómica. El SHA-256 de la salida describe los bytes descargados, no un hash del servidor inventado. Los fallos conservan el archivo local existente. Las subidas informan de la confirmación de DSM y del tamaño local. Sus respuestas ambiguas nunca se reintentan automáticamente; inspecciona antes el estado remoto.

La salida recursiva registra los elementos completados, omitidos, fallidos y sin empezar. Las transferencias parciales no son atómicas. `--dry-run` hace comprobaciones previas acotadas con una sesión ya guardada y puede leer el almacén de credenciales para cargarla. No renueva la autenticación, no hace preguntas, no guarda estado, no crea cachés, no escribe archivos ni envía cambios. Un dry-run no es una reserva ni una garantía de permisos. Las vistas previas de enlaces protegidos con contraseña dejan la validación del secreto para más tarde.

## Copiar, mover y operaciones pendientes

Un directorio de destino existente recibe el nombre del origen; si no, la ruta indicada es el destino exacto. No se combinan árboles de directorios existentes. Copiar un directorio requiere `--recursive`; mover incluye el contenido de los directorios. Se rechazan las operaciones de un directorio sobre su propio contenido y los conflictos de tipo.

Los destinos con el mismo nombre usan la tarea CopyMove de DSM. Los nombres nuevos exactos pueden necesitar un directorio de preparación propio y pasos para renombrar y colocar. Esto puede mover temporalmente un origen a la ruta de preparación indicada; no es un cambio de nombre atómico entre carpetas. Solo se limpia el directorio de preparación vacío de esa operación.

Cada paso que modifica algo se registra antes de enviarse. Los ID de tarea conocidos sobreviven a los reinicios de la CLI; los envíos desconocidos no se repiten. Si se agota el tiempo y hay un ID de tarea, se informa de `operation_pending` y de un `operation_id`:

```bash
co syno status --operation OPERATION_ID --wait --json
```

Status solo observa la tarea actual. Si un flujo con directorio de preparación necesita otro paso de escritura, informa de `continuation_required` y del comando copy o move original exacto para reanudarlo. Repetir ese comando reanuda el flujo registrado en lugar de volver a enviar la tarea anterior. Si no se recibió ningún ID de tarea, `submission_unknown` requiere una inspección remota. El historial de tareas puede desaparecer al reiniciar el NAS; eso no demuestra que la operación fallara. Los comprobantes no caducan automáticamente.

`--wait` requiere `--operation`; `--operation` y `--refresh` no se pueden combinar.

## Compartir

```bash
co syno share create /home/docs/report.pdf --expires 2026-09-30 --yes
co syno share list --json
co syno share list --show-url --json
co syno share revoke LINK_ID --yes
```

La creación interactiva pide una fecha o que elijas de forma explícita que no caduque, y después confirmación. La creación desatendida requiere elegir la caducidad y `--yes`. Las fechas son del calendario local del NAS; el resultado no se inventa una zona horaria del NAS desconocida. Las contraseñas se piden con `--password` o se leen de una línea con `--password-stdin`. El contrato v3 negociado acepta 16 caracteres como máximo; no se trunca ni se debilita nada sin avisar.

Al crear un enlace, se vuelve a leer desde DSM y se comprueban su identidad, la marca de protección con contraseña y la fecha de caducidad antes de devolver su URL con `settings_verified: true`. La caducidad incluye la hora que devuelve DSM, si la hay. Si los ajustes no coinciden, la CLI intenta revocar solo ese enlace recién identificado e informa de un fallo. Si la relectura o la revocación quedan en duda, hay que revisar `co syno share list` antes de reintentar; nunca se crea otro enlace sin avisar. Esta comprobación de los ajustes no sustituye a probar el acceso desde la página del enlace compartido.

El inventario oculta las URL de acceso directo salvo que uses `--show-url`, e incluye el ID, la ruta, la caducidad, la protección y el estado del proveedor. Revocar requiere confirmación o `--yes` y nunca elimina el origen. Esta base no tiene ningún comando público para eliminar archivos ni controlar servicios.

## Salida y códigos

Cada comando final admite una única envoltura JSON de esquema 1 con `provider`, `nas`, `command`, `ok`, `status`, `complete`, `data`, `error` y un `next_command` entre comillas. `--json` nunca pregunta ni imprime ANSI. Los resultados para personas son JSON legible en stdout; la única indicación de recuperación va a stderr. La salida para personas no es una API para scripts.

| Salida | Significado |
| --- | --- |
| 0 | Operación completada o una lista vacía correcta |
| 1 | Fallo de operación, cobertura o transferencia parcial, trabajo pendiente o desconocido, o confirmación rechazada |
| 2 | Error de uso o de entrada, o una opción solo interactiva en modo desatendido |
| 130 | Interrumpido; inspecciona el estado remoto antes de repetir una escritura |

Lee el resultado además del código de salida. La falta de autenticación, los orígenes no compatibles, los cursores obsoletos, los conflictos, las búsquedas incompletas y las escrituras inciertas tienen códigos de error distintos. Los resultados vacíos nunca sugieren descargar una primera fila que no existe.

Para la aceptación opcional de los comandos, ejecuta `scripts/acceptance/synology_release.py` con el Python de la versión candidata y con `--nas`, `--parent` y `--allow-fixture-writes` explícitos. Añade `--allow-test-share` solo cuando quieras enlaces compartidos sintéticos. El script crea un directorio de fixtures único, comprueba los resultados de los comandos y los bytes transferidos, y después elimina sus propios archivos y enlaces. Conserva la sesión del dueño. Los informes pueden contener rutas locales de prueba, así que revísalos antes de compartirlos. En este cambio no se incluye ningún informe de dispositivos reales.
