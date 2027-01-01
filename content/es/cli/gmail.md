---
title: "CLI de Gmail para Claude Code, Codex y scripts (co gmail) | ConnectOnion"
description: "Una CLI de Gmail sin proyecto de Google Cloud que configurar. Lee, busca, redacta, envía y responde desde la terminal, o deja que lo haga Claude Code o Codex."
heading: "CLI de Gmail (`co gmail`)"
source: "0defe3aa7781"
anchors: ["quick-start","setup","how-it-compares-with-other-gmail-command-line-tools","commands","co-gmail-show-the-inbox","co-gmail-read-ltgt-read-one-email","co-gmail-reply-ltgt-ltmessagegt-reply","co-gmail-draft-build-and-review-an-unsent-message","co-gmail-send-lttogt-ltsubjectgt-ltmessagegt-send-immediately","co-gmail-sent-recently-sent","co-gmail-search-ltquerygt-search","piping","structured-pages-and-mailbox-actions","human-output","using-it-from-an-agent","troubleshooting","see-also"]
---

Envía y lee correo de tu cuenta de Gmail directamente en la terminal: el mismo acceso a la API de Gmail que obtienen tus agentes con la [herramienta de Gmail](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gmail.md), en forma de comando.

## Inicio rápido

```bash
# Connect your Google account (one-time)
co auth google

# Check your inbox (the zero-arg default)
co gmail

# Read message #3 from the inbox list
co gmail read 3 --listing <listing-id>

# Create, review, and then explicitly send a draft
co gmail draft create alice@example.com "Hello" "Thanks for the meeting today!"
co gmail draft list               # choose the new draft's row from this listing
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

Usa la fila que corresponda a tu borrador; `create` imprime su ID completo, pero no le asigna la fila 1. Puedes usar ese ID directamente en lugar de volver a listar.

## Configuración

`co gmail` necesita una cuenta de Google conectada:

```bash
co auth google
```

Esto abre el flujo de OAuth de Google y guarda las credenciales `GOOGLE_*` (token de acceso, token de renovación, permisos y correo) en el archivo env seleccionado: por defecto, el global `~/.co/keys.env`. Usa `co --env-file /absolute/project/.env auth google` para elegir otro archivo de forma explícita. Los tokens se renuevan solos: el token de acceso se renueva al inicio de cada comando, así que solo autorizas una vez. Crear y editar borradores requiere el permiso `gmail.modify`; vuelve a conectar la cuenta si un token antiguo no lo tiene.

Consulta [Integración con Google](../integrations/google.md) para ver los permisos que se piden.

## Comparación con otras herramientas de Gmail para la línea de comandos

`co gmail` no necesita un proyecto de Google Cloud ni una contraseña de aplicación: inicias sesión en Google una vez, en el navegador. Las demás herramientas de la tabla necesitan un proyecto, una contraseña de aplicación o un token que aportas tú.

| Herramienta | Lee el correo | Qué preparas primero | Cuándo elegirla |
| --- | --- | --- | --- |
| `co gmail` | Sí | `co auth google`, en el navegador | Quieres Gmail en la terminal, o en Claude Code o Codex, y revisar cada borrador antes de enviarlo |
| [`gwscli`](https://developers.google.com/workspace/guides/workspace-cli), la CLI oficial de Google Workspace | Sí | Un proyecto de Google Cloud y un cliente de OAuth | Quieres la herramienta de la propia Google |
| [`gog`](https://github.com/openclaw/gogcli) | Sí | Un proyecto de Google Cloud y un cliente de OAuth de escritorio | Quieres un solo comando para casi todo Google Workspace, con un modo de solo lectura |
| [Himalaya](https://github.com/pimalaya/himalaya) | Sí | Una contraseña de aplicación, o un token de otro programa | También lees correo de otros proveedores, por IMAP, JMAP o Microsoft Graph |
| [`msmtp`](https://marlam.de/msmtp/) | No, solo envía | Una contraseña de aplicación, o un token de OAuth | Un servidor o un script solo tiene que enviar correo |

Una contraseña de aplicación solo funciona en una cuenta con la verificación en dos pasos, y Google dice que [no se recomienda usar contraseñas de aplicación](https://support.google.com/accounts/answer/185833).

Las demás herramientas se describen según su propia documentación, consultada el 1 de enero de 2027.

## Comandos

### `co gmail`: muestra la bandeja de entrada

Sin subcomando, imprime tus correos más recientes. Equivale a `co gmail inbox`.

```bash
co gmail                 # 10 most recent
co gmail inbox -n 25     # last 25
co gmail inbox -u        # unread only
```

Cada listado imprime un token `Listing:`. Un número necesita ese token, por ejemplo `co gmail read 3 --listing <listing-id>`. Los ID completos no necesitan token. Los listados quedan congelados durante 15 minutos y ligados a la cuenta que confirma el proveedor. Abrir otra bandeja de entrada, una búsqueda, los enviados o un listado vacío no puede cambiar una fila anterior. Se conservan hasta 128 listados; los caducados, descartados, dañados o que no coinciden fallan con el código de salida 1. Vuelve a listar o usa un ID completo. Las cachés antiguas del último listado se ignoran; un número sin token ahora falla en lugar de elegir un mensaje ambiguo.

Un ● verde marca los no leídos.

### `co gmail read <#>`: lee un correo

```bash
co gmail read 3 --listing <listing-id>                    # by listing number
co gmail read 18f2c9d0a1b2c3d4     # by full message id
co gmail read 3 --listing <listing-id> --mark-read         # explicitly consume it
```

Imprime las cabeceras en un panel y el cuerpo debajo. Por defecto se conserva el estado de no leído; `--mark-read` permite cambiarlo con `gmail.modify` o con el permiso de correo completo. Si se sabe que la autorización es de solo lectura, sale con 1; si faltan los metadatos locales de los permisos, decide el proveedor. El comando nunca informa de éxito cuando falló la acción de marcar como leído que pediste.

### `co gmail reply <#> <message>`: responde

```bash
co gmail reply 18f2c9d0a1b2c3d4 "Sounds good, see you then."
cat reply.txt | co gmail reply 18f2c9d0a1b2c3d4 -
```

En el mismo hilo: la respuesta vuelve a la conversación original. Si el mensaje es `-`, el cuerpo se lee de stdin.

```bash
co gmail reply 18f2c9d0a1b2c3d4 "Signed copy attached." --cc sam@example.com --attach signed.pdf
co gmail reply 18f2c9d0a1b2c3d4 "Thanks both" --all
co gmail reply 18f2c9d0a1b2c3d4 "Draft for review" --draft --attach signed.pdf
```

- `--cc`, `--bcc` y `--attach/-a` (se puede repetir) funcionan como en `co gmail send`, y la respuesta se queda en su hilo. Si falta un archivo, sale con `1` antes de enviar nada.
- `--all` conserva también los destinatarios originales de To y Cc. Se quitan tus propias direcciones y las que aparezcan dos veces.
- `--draft` guarda la respuesta sin enviarla, en el mismo hilo (threadId, `In-Reply-To`, `References`), e imprime el ID del borrador. Gmail guarda la respuesta con todos sus adjuntos en un solo borrador. Si un adjunto local no pasa la validación, el comando sale antes de crear el borrador. Después puedes trabajar con él con `co gmail draft attach`, `review` y `send`, y sigue en el hilo.
- No hay `--at`. La API de Gmail no tiene envío programado, así que hasta que exista la retención en el servidor (#934), `--draft` es la forma de retener una respuesta antes de que salga.

### `co gmail draft`: prepara y revisa un mensaje sin enviar

El flujo de borradores es la vía segura cuando hay adjuntos o archivos de Drive. Crear, adjuntar, quitar, reemplazar y ver una vista previa no envían correo. `draft review` es la revisión final de referencia; `preview` se mantiene como comando de inspección para quien ya lo usa. Para enviar hace falta un token de esa revisión exacta o la confirmación en una terminal real, cuya respuesta por defecto es No. Un `yes` enviado por una tubería no puede aprobarlo.

```bash
co gmail draft list
co gmail draft create alice@example.com "Report" "Please review."
co gmail draft list               # select the matching row before using a number
co gmail draft attach <draft-id> report.pdf
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

Los números de borrador usan `--listing <listing-id>` de `co gmail draft list`, con las mismas reglas de cuenta y caducidad que los mensajes. Los tokens de mensajes no sirven para los borradores. Un ID completo de borrador de Gmail funciona sin listado. Los números de adjunto vienen de `draft preview` y siguen refiriéndose al manifiesto de adjuntos actual de ese borrador. Crear un borrador imprime su ID y no cambia ningún listado congelado. La caché, que solo guarda ID, está en `gmail-listings/`, dentro del directorio de configuración global; almacena un resumen criptográfico de la cuenta, no su dirección ni el contenido de los mensajes. Contestar que no, terminar la entrada o interrumpir la confirmación conserva el borrador, sale con 1 e imprime de nuevo su comando de revisión.

Usa archivos locales o de Drive sin copiar antes a disco el contenido de Drive:

```bash
co gdrive list -n 20
co gmail draft attach <draft-id> 3 --drive --drive-listing <Drive-listing-id>          # attach Drive row 3 as bytes
co gmail draft attach <draft-id> 3 --drive --drive-listing <Drive-listing-id> --link   # append its Drive URL instead
co gmail draft remove <draft-id> 2
co gmail draft replace <draft-id> 1 corrected.pdf
co gmail draft replace <draft-id> 1 3 --drive --drive-listing <Drive-listing-id>
co gmail draft replace <draft-id> 1 <Drive-file-id> --drive --link
```

Google Docs, Sheets, Slides y Drawings se exportan con los mismos formatos que `co gdrive get`. Un enlace de Drive no cambia los permisos para compartir del archivo; el destinatario sigue necesitando acceso. El tamaño total de los adjuntos decodificados debe ser como máximo de 25 000 000 bytes; el MIME final debe caber en 35 000 000 bytes. Son MB decimales, lo que mantiene la constante existente del SDK. `review --json` incluye la cuenta, From, To/Cc/Bcc, el cuerpo y su resumen criptográfico, los ID de borrador e hilo, el manifiesto de orígenes, los tamaños por archivo y en total, los tamaños finales en MIME y en base64, los límites, las advertencias y el token de revisión. El campo `items` reúne primero los archivos y después los enlaces gestionados. El campo antiguo `attachments` conserva su formato, solo con archivos. Los tamaños de enlace desconocidos son `null`.

Los registros gestionados de Drive se conservan dentro del MIME del proveedor; las URL sueltas del cuerpo nunca se convierten en elementos gestionados. Los enlaces mantienen los permisos para compartir sin cambios y no se verifica el acceso del destinatario. Para editar por separado el texto de un enlace gestionado hay que quitar o reemplazar ese elemento. Las ediciones normales cambian el token de revisión. Los metadatos de origen se eliminan del mensaje saliente después de incluirse en el hash de la revisión.

El envío vuelve a obtener el borrador y lo rechaza si el token cambió; después entrega el MIME exacto que revisaste, con el ID del borrador, en una única solicitud `drafts.send` de Gmail. Una edición tardía en el proveedor no puede sustituir los bytes que salen, aunque al consumir el borrador esa edición puede perderse. Gmail no ofrece compare-and-swap para editar borradores; evita las ediciones simultáneas. Las comprobaciones previas al crear o actualizar rechazan los orígenes no válidos o un MIME demasiado grande antes de escribir en el proveedor. Si se pierde la respuesta del proveedor a una actualización, puede que la actualización sí se completara; inspecciona el borrador antes de reintentar.

Antes de enviar se guarda, en el directorio global `gmail-send-attempts/`, un marcador de envío privado ligado a la cuenta y al borrador. Almacena hashes e ID de comprobantes, nunca el contenido del mensaje. Ante una respuesta ambigua, otro comando de envío comprueba primero el Message-ID determinista. Gmail puede reescribir esa cabecera, así que los intentos nuevos llevan también `X-ConnectOnion-Send-Attempt` en el MIME revisado. Si falta el Message-ID, la recuperación examina como máximo 100 registros de metadatos de mensajes enviados desde cinco minutos antes del envío y exige exactamente una cabecera de intento que coincida. Si hay otra página de resultados, un marcador duplicado o ninguna coincidencia, el resultado queda como incierto y no se reenvía. Los registros de intentos antiguos sin esta cabecera siguen protegidos, pero no pueden usar esta alternativa. No elimines ese registro para forzar un reintento. Un comprobante confirmado se puede devolver incluso después de que Gmail haya eliminado el borrador. Los rechazos HTTP explícitos permiten un intento posterior deliberado. Esto es una protección local ante reintentos, no una garantía de Gmail de envío único entre otros clientes o equipos. El comportamiento existente de send y reply en un solo paso sigue siendo independiente.

El script de aceptación en vivo comprueba el contenido guardado por el proveedor e informa por separado de si se observó la etiqueta de la bandeja de entrada; el enrutamiento del buzón no cambia el comprobante de envío, y esto no es una prueba independiente de entrega por SMTP.

### `co gmail send <to> <subject> <message>`: envía de inmediato

```bash
co gmail send alice@example.com "Report" "See notes below."
co gmail send alice@example.com "Report" - < body.txt
co gmail send a@x.com,b@y.com "Update" "Shipping today" --cc lead@x.com
co gmail send alice@example.com "Report" "Attached" -a report.pdf -a chart.csv
```

Los destinatarios se separan con comas. `--cc` y `--bcc` tienen el mismo formato. Si el mensaje es `-`, el cuerpo se lee de stdin. Repite `-a`/`--attach` para adjuntar varios archivos; su tamaño total debe ser como máximo de 25 MB. Como es la persona que lo maneja quien elige estas rutas de forma explícita, la CLI puede adjuntar un archivo de fuera del proyecto actual. Las herramientas `Gmail()` que usan los agentes siguen limitadas a los archivos del proyecto.

Este comando envía de inmediato y existe por compatibilidad con versiones anteriores y para automatizar. Usa `co gmail draft` cuando una persona deba revisar los destinatarios, el cuerpo y el manifiesto de adjuntos antes de que salga.

### `co gmail sent`: enviados recientes

```bash
co gmail sent
co gmail sent -n 25
```

Listado de solo lectura con los ID completos de los mensajes y su propio token de listado congelado. Lee un mensaje enviado directamente por su ID, o usa su fila con ese token. Los listados anteriores de bandeja de entrada y de búsqueda conservan sus filas originales.

### `co gmail search <query>`: busca

Acepta toda la sintaxis de búsqueda de Gmail, no solo palabras sueltas:

```bash
co gmail search "invoice"
co gmail search "from:alice@example.com is:unread"
co gmail search "subject:meeting after:2026/07/01" -n 25
```

Los resultados de búsqueda siguen las mismas reglas de ID completo y `--listing` que la bandeja de entrada.

## Uso con tuberías

### Páginas estructuradas y acciones del buzón

```bash
co gmail inbox --json
co gmail search "in:sent" -n 25 --json
co gmail search "in:sent" -n 25 --cursor <next-cursor> --json
co gmail read <message-id> --json
co gmail draft list --json
co gmail draft preview <draft-id> --json
co gmail mark <message-id> --read
co gmail mark <message-id> --unread
co gmail archive <message-id>
co gmail star <message-id> --remove
co gmail label list --json
co gmail label add <message-id> <label-name-or-id>
co gmail label remove <message-id> <label-name-or-id>
co gmail attachments <message-id> --json
co gmail download <message-id> --all --to ~/Downloads --json
co gmail download <message-id> --attachment <attachment-id> --to ~/Downloads --json
co gmail unanswered --within-days 30 --last 20 --json
```

Todos los comandos nuevos del buzón admiten `--json`, igual que inbox, sent, search, read, draft list, preview, review y send. `co gmail --json` es la bandeja de entrada por defecto. El JSON usa una única envoltura de esquema 1: `provider`, `account`, `operation`, `status`, `complete`, `data`, `error`, `next_command`. No imprime preguntas ni texto adicional en stdout. Los comandos nuevos ponen en stderr las indicaciones para personas. Los fallos de operación o parciales salen con 1; las opciones no válidas y los argumentos que faltan, con 2. Una lectura con `--mark-read` falla cuando falla ese cambio. Si no se conocen los metadatos de los permisos, decide el proveedor.

`data.next_cursor` continúa la misma cuenta, consulta, filtro y límite durante 15 minutos. `data.truncated` indica que hay más páginas candidatas; `complete` significa que se completó la página u operación solicitada, no que se haya obtenido todo el buzón. Los mensajes y los borradores admiten de 1 a 500 elementos; unanswered recorre de 1 a 100 hilos por página y puede devolver menos coincidencias. Los recuentos del proveedor son estimaciones. La estimación de unanswered se refiere de forma explícita a los hilos candidatos. Las páginas en vivo pueden repetir u omitir filas si el correo cambia. Los listados para personas también indican si el proveedor tiene más resultados.

Unanswered elige el último mensaje que no es un borrador según la fecha del proveedor, comprueba que sea entrante y esté dentro de la ventana elegida, e incluye las conversaciones que empezaste tú. La identidad exacta y normalizada del buzón y la prueba SENT del proveedor evitan coincidencias parciales y alias supuestos. `--exclude-automated` es opcional y filtra las cabeceras Auto-Submitted y las de tipo bulk/list/junk. Los nombres de remitente como support, billing e invoice no se filtran automáticamente.

Los adjuntos entrantes incluyen los archivos con nombre anidados y las partes marcadas de forma explícita como inline. Los ID de adjunto del proveedor y los identificadores inline `part:<partId>` son estables dentro del mensaje. Los bytes de un mensaje adjunto se descargan como un solo archivo; sus elementos anidados también se listan cuando el proveedor los entrega como partes MIME. Las descargas necesitan un directorio de destino existente y exactamente un selector: `--all` o `--attachment ID`. Los nombres se limpian; si coinciden, se les añade un sufijo. Los archivos y enlaces simbólicos existentes nunca se sobrescriben. Los archivos temporales privados solo se hacen visibles cuando pasan las comprobaciones de base64 y tamaño. Límites: 25 MB por archivo, 100 MB por ejecución, 100 adjuntos, profundidad MIME de 30 y 1000 nodos, y 40 MB por respuesta de la API en streaming. Los sistemas de archivos que no permiten colocar enlaces duros de forma atómica informan de un fallo. Los resultados parciales conservan los archivos completados e incluyen la ruta, el hash o el error de cada uno; revísalos antes de reintentar.

Las acciones necesitan `gmail.modify` o el permiso de correo completo. Las operaciones de lectura, listado y descarga necesitan acceso de lectura a Gmail. No se añade creación de etiquetas, respuesta automática, uso compartido de Drive ni envío programado. [DD-068](https://github.com/openonion/connectonion/blob/main/docs/design-decisions/068-gmail-mailbox-pages-and-downloads.md) recoge las decisiones sobre transporte y paginación.

### Salida para personas

En una terminal ves una tabla Rich con columnas truncadas. Cuando la salida va por una tubería, recibes en su lugar el listado sin formato con los **ID completos de los mensajes**, así que los scripts y los agentes nunca reciben un valor truncado:

```bash
co gmail inbox -n 50 | grep "ID:"
co gmail draft list | cat
co gmail draft preview <draft-id> | cat
```

Las formas sin formato para tuberías conservan el consejo literal con el siguiente comando, también después de un fallo, así que los scripts y los agentes siguen viendo el paso de recuperación.

## Usarlo desde un agente

La CLI envuelve la misma herramienta `Gmail` que usan tus agentes:

```python
from connectonion import Agent, Gmail

agent = Agent("assistant", tools=[Gmail()])
agent.input("Any unread mail from Alice?")
```

O llámala directamente:

```python
gmail = Gmail()
gmail.list_inbox(last=10, unread=True)
gmail.list_search("from:alice@example.com")
gmail.send("alice@example.com", "Report", "See attached.")

draft = gmail.create_draft("alice@example.com", "Report", "Please review.")
gmail.add_draft_attachment(draft["id"], "report.pdf")
gmail.get_draft(draft["id"])
```

## Solución de problemas

| Salida / resultado | Comando de recuperación |
| --- | --- |
| 0, resultado de bandeja de entrada o de búsqueda | `co gmail read <full-message-id>` |
| 1, falta un permiso | `co auth google` |
| 1, número de mensaje desconocido o caché de numeración ilegible | `co gmail inbox` |
| 1, fallo de conexión al enviar o responder | `co gmail sent` |
| 1, confirmación de borrador rechazada o desactualizada | `co gmail draft review <draft-id> --json` |
| 1, envío de borrador incierto | `co gmail sent --json` |
| 2, falta un argumento de read | `co gmail read --help` |

Lee la causa y el siguiente comando que se imprimen, incluso cuando la salida va por una tubería. Los cuerpos de error del proveedor se omiten. Un fallo de conexión después de enviar puede significar que se perdió la respuesta tras la entrega: revisa los enviados antes de repetir el envío o la respuesta.

- **"Google account not connected"** → ejecuta `co auth google`.
- **Faltan permisos de Gmail** → ejecuta `co auth google` otra vez para volver a dar el consentimiento.
- **Listado de borradores no disponible** → ejecuta `co gmail draft list` y usa el ID completo o el número con `--listing`.
- **`Draft has no attachment #N`** → ejecuta `co gmail draft preview <draft>` y usa el número del manifiesto actual.
- **Al destinatario se le deniega el acceso al abrir un enlace de Drive** → cambia tú los permisos en Drive, o adjunta los bytes del archivo con `--drive` en lugar de `--link`.
- **Listado de mensajes no disponible** → vuelve a listar con `co gmail inbox` y usa un ID completo o el token nuevo. Si la cuenta no coincide, no se puede recurrir a otra lista.
- **Ya no se selecciona la cuenta de proyecto que querías usar** → usa `co --env-file /absolute/project/.env gmail inbox`. Por defecto se usan los ajustes globales; consulta la [migración del entorno](environment.md).

## Véase también

- [`co outlook`](outlook.md): lo mismo para un buzón de Outlook
- [`co email`](email.md): la dirección propia de tu agente, sin OAuth
- [Herramienta de Gmail](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gmail.md): la lista completa de métodos para agentes
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Drive CLI](/cli/gdrive)
- [Google Calendar CLI](/cli/gcalendar)
- [Google Sheets CLI](/cli/gsheet)
