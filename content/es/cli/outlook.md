---
title: "CLI de Outlook: correo, calendario y Teams (co outlook) | ConnectOnion"
description: "Una CLI de Outlook sin registrar ninguna app en Azure. Lee, busca, redacta, programa y envía correo, y gestiona tu calendario y tus reuniones de Teams."
heading: "CLI de Outlook (co outlook)"
source: "28e7ff50cf52"
anchors: ["quick-start","poll-a-shared-mailbox-without-writing-to-it","listen-for-new-mail","more-than-one-microsoft-account","setup","commands","co-outlook-contact-manage-contacts","co-outlook-show-the-inbox","co-outlook-inbox-list-received-email","co-outlook-read-ltgt-read-one-message","co-outlook-reply-ltgt-ltmessagegt-reply","co-outlook-send-lttogt-ltsubjectgt-ltmessagegt-send","co-outlook-sent-list-sent-email","co-outlook-search-ltquerygt-search","co-outlook-scheduled-co-outlook-cancel-ltgt-manage-scheduled-sends","co-outlook-calendar-your-calendar","same-functions-in-your-agent","troubleshooting"]
---

Gestiona desde la terminal el correo, los contactos y el calendario de tu cuenta de Outlook: el mismo acceso a Microsoft Graph que tus agentes obtienen con la [herramienta Outlook](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/outlook.md) y la [herramienta Microsoft Calendar](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/microsoft_calendar.md), en forma de comandos.

Outlook es un producto con tres paneles (Correo, Calendario y Contactos), y `co outlook --help` se agrupa del mismo modo: **Mail**, **Send**, **Scheduled sends**, **Contacts** y **Calendar**.

## Inicio rápido

```bash
# Connect your Microsoft account (one-time)
co auth microsoft

# Check your inbox (the zero-arg default)
co outlook

# Read message #3 from that list (the listing prints its token)
co outlook read 3 --listing <listing-id>
co outlook read 3 --listing <listing-id> --mark-read

# Send a message
co outlook send alice@example.com "Hello" "Thanks for the meeting today!"

# Save and find contacts
co outlook contact add "Nadia Marsh" marsh@example.com
co outlook contact search nadia

# Your calendar
co outlook calendar today
co outlook calendar teams "Design review" 2026-09-10T10:00:00Z 2026-09-10T11:00:00Z --attendees a@x.com --yes
```

Eso es todo lo que hay. Lo que sigue son detalles. Cada comando termina indicando el siguiente, también cuando su salida va a una tubería, así que un agente que maneja `co outlook` nunca tiene que adivinar el nombre de un comando.

## Consulta un buzón compartido sin escribir en él

Primero, pide al dueño del buzón que conceda en Exchange acceso de lectura al usuario con sesión iniciada. Usa un archivo env aparte si también usas una cuenta completa para enviar.

```bash
co auth microsoft --read-only
co outlook folders --mailbox quotes@example.com --json
co outlook inbox --mailbox quotes@example.com --folder "Inbox/Quotes" --since 2026-12-10T10:00:00Z --until 2026-12-10T10:10:00Z --json
co outlook read MESSAGE_ID --mailbox quotes@example.com --json
co outlook download MESSAGE_ID --mailbox quotes@example.com --dir ./samples
```

El perfil de solo lectura solicita `User.Read Mail.Read Mail.Read.Shared offline_access`. Rechaza un consentimiento más amplio. El servicio de inicio de sesión de OpenOnion debe admitir el perfil `read-only`. Si tu organización tiene su propio cliente público de Microsoft Entra, activa los flujos de cliente público, concede los mismos permisos delegados y usa en su lugar el comando siguiente. El inicio de sesión y la renovación del token van directamente a Microsoft.

```bash
co auth microsoft --read-only --app-id APPLICATION_UUID --tenant DIRECTORY_UUID
```

Introduce el código mostrado solo si fuiste tú quien inició la sesión. No hace falta un secreto de cliente. Usa `co auth microsoft` para sustituir el acceso de lectura por el completo. La opción `--core` existente incluye permisos de escritura y envío.

Para tu propia cuenta, usa solo `--folder`. Si seleccionas una carpeta o un buzón con `--since`, se recorren todas las páginas, salvo que `-n` limite los mensajes más recientes. El intervalo incluye el inicio y excluye el final. Después de procesar correctamente el array JSON completo, usa la hora final anterior como nuevo inicio. Solapa un pequeño intervalo y deduplica por buzón e `id` inmutable para tolerar las llegadas con retraso. El listado JSON incluye `folderPath`, `internetMessageId`, `parentFolderId`, `webLink` y `hasAttachments` cuando están disponibles. Pasa el mismo buzón en cada lectura y descarga. Los mensajes adjuntos se guardan como archivos MIME `.eml`. Ni las lecturas compartidas ni las lecturas JSON permiten `--mark-read`.

Consulta en Microsoft la [guía de correo delegado](https://learn.microsoft.com/en-us/graph/outlook-share-messages-folders), los [ID inmutables](https://learn.microsoft.com/en-us/graph/outlook-immutable-id) y el [inicio de sesión con código de dispositivo](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-device-code).

## Escucha el correo nuevo

`co outlook listen` trata un buzón como la bandeja de entrada de un chat, igual que `co telegram listen`. Sigue la consulta delta de Microsoft Graph y escribe cada correo nuevo en `~/.co/inbox/outlook`, de donde `co outlook receive` lo entrega como una línea JSON. Solo lee: nunca marca, mueve ni elimina correo, así que basta con un inicio de sesión `--read-only`.

```bash
co outlook listen                         # runs in the background; one listener per computer
co outlook receive -t 60                  # the next email as JSON; exit 124 if none came
co outlook reply ID "Thanks, quote attached"   # replies and marks the listened email done
co outlook done ID                        # handled without a reply
co outlook ls                             # queued, not yet taken
co outlook log --since 7d                 # everything the listener has seen
co outlook check                          # sign-in, mailbox, folders and queue
```

Cada correo llega con el asunto y el cuerpo en texto plano en `text`, la dirección del remitente en `sender` y la conversación en `chat`. Los ID son inmutables, así que `co outlook read ID` y `co outlook reply ID` siguen funcionando después de que una regla mueva el correo. Un correo con archivos indica el comando `co outlook download` para descargarlos.

Los ajustes son variables de entorno, por ejemplo en el `.env` del proyecto:

| Variable | Por defecto | Qué hace |
| --- | --- | --- |
| `CO_OUTLOOK_MAILBOX` | tu propio buzón | Un buzón compartido, como `quotes@example.com`. Necesita `Mail.Read.Shared`, que `co auth microsoft --read-only` solicita |
| `CO_OUTLOOK_FOLDERS` | `Inbox` | Rutas de carpeta separadas por comas, tal como las imprime `co outlook folders` |
| `CO_OUTLOOK_FROM` | todos | Solo estos remitentes, separados por comas. Si lo defines, también se lee el correo no deseado |
| `CO_OUTLOOK_EVERY` | `60s` | Cada cuánto se mira: `90`, `90s`, `5m`. Nunca menos de 15 segundos |
| `CO_OUTLOOK_SINCE` | ahora | Desde cuándo empieza la primera escucha: `7d`, `12h` o una fecha |

El correo no deseado solo se lee con `CO_OUTLOOK_FROM`. La petición de presupuesto de un cliente nuevo suele acabar ahí, pero sin una lista de remitentes el proceso de escucha pondría en cola todo el spam para que lo contestara tu agente.

El proceso de escucha no responde por su cuenta. Un manejador de `host.yaml` que contesta correo responde en el hilo solo desde tu propio buzón; una respuesta en nombre de un buzón compartido te corresponde enviarla a ti con `co outlook reply`.

## Más de una cuenta de Microsoft

Conecta una segunda cuenta sin cerrar la sesión de la tuya; por ejemplo, un buzón que te dio una empresa colaboradora en su propia organización de Microsoft 365:

```bash
co auth microsoft --add                         # sign in to the second account; your default stays
co outlook accounts                             # list them; * marks the default
co outlook --account sam@partner.example inbox  # one command as the second account
co outlook accounts default sam@partner.example # make it the default from now on
co outlook accounts remove sam@partner.example  # forget it on this computer
```

`--account` va antes del comando y funciona con todos los comandos `co outlook`, incluidos el calendario y los contactos. Sin esa opción, los comandos usan la cuenta predeterminada.

La cuenta predeterminada es el registro `MICROSOFT_*` de `~/.co/keys.env`, como antes, así que con una sola cuenta no cambia nada. Cada cuenta adicional es un archivo propio en `~/.co/microsoft-accounts/` que contiene solo la sesión de esa cuenta, así que renovar una cuenta nunca toca otra. `co outlook accounts default` intercambia los registros de los dos archivos; no se pierde ninguna de las dos sesiones. La cuenta predeterminada no se puede quitar hasta que otra ocupe su lugar.

Para una cuenta que pertenece a otro proyecto, `co --env-file PATH auth microsoft` y `co --env-file PATH outlook inbox` la guardan en el archivo env de ese proyecto.

## Configuración

`co outlook` necesita una cuenta de Microsoft conectada:

```bash
co auth microsoft
```

Esto abre el flujo OAuth de Microsoft y guarda las credenciales `MICROSOFT_*` (token de acceso, token de renovación, permisos, correo, caducidad) en el archivo global `~/.co/keys.env`, o en el que indique `co --env-file PATH auth microsoft`. El directorio de un proyecto nunca selecciona credenciales por sí solo.

El token de acceso guardado se usa mientras es válido; solo se renueva en los cinco minutos previos a su caducidad o después de que Microsoft Graph responda 401. Antes de la 1.8.4, cada comando descartaba el token guardado y pasaba primero por el intermediario de renovación, así que una caída de oo-api hacía que un buzón perfectamente accesible pareciera caducado (#1312).

Las credenciales de Microsoft se quedan en la CLI de tu equipo. oo-api hace el intercambio y la renovación de OAuth como un proxy sin estado, y Outlook guarda los tokens rotados en el archivo env seleccionado; el backend no conserva el par de tokens.

Los comandos de contactos necesitan `Contacts.ReadWrite` y los de calendario, `Calendars`. Si te autenticaste antes de que se solicitaran, ejecuta `co auth microsoft` una vez más para concederlos: una renovación no puede ampliar los permisos. Consulta [Integración con Microsoft](../integrations/microsoft.md) para ver todos los permisos solicitados.

## Comandos

### `co outlook contact`: gestionar contactos

De momento, los contactos son mínimos a propósito: un nombre visible y una dirección de correo.

```bash
# Create
co outlook contact add "Nadia Marsh" marsh@example.com

# List (25 by default)
co outlook contact list
co outlook contact list -n 50

# Find by a case-insensitive name or email substring
co outlook contact search nadia
co outlook contact search gmail.com -n 10
```

`list` y `search` imprimen una tabla de Rich en la terminal. Cuando la salida va a una tubería, cada contacto es `name`, `email` y el ID completo de Microsoft Graph separados por tabuladores, así que los scripts no reciben valores recortados.

### `co outlook`: mostrar la bandeja de entrada

Sin subcomando, imprime tus correos más recientes. Es lo mismo que `co outlook inbox`.

```bash
co outlook
```

### `co outlook inbox`: listar el correo recibido

```bash
co outlook inbox                 # last 10
co outlook inbox -n 25           # last 25  (alias: --last)
co outlook inbox -u              # only unread  (alias: --unread)
```

Los mensajes sin leer se marcan con un `●` verde. El `#` de la izquierda es el número del correo. Cada listado de la bandeja o de una búsqueda imprime también una línea `Listing: <listing-id> (expires in 15 minutes ...)`; un número se refiere solo a una fila de *ese* listado, así que pasa ambos: `co outlook read 3 --listing <listing-id>`. El token está ligado a la cuenta conectada y caduca a los 15 minutos, y un listado posterior (aunque esté vacío) nunca cambia a qué apuntan las filas de un token anterior. Un número suelto sin `--listing` se rechaza en lugar de adivinar: antes de la 1.8.9, una única numeración guardada sobrevivía a `inbox --json` y a las búsquedas vacías, y `reply 1` podía contestar a una persona distinta de la que se veía en pantalla (#1754). La salida de `--json` lleva los ID completos de los mensajes y no fija ningún listado; los ID completos funcionan en todas partes sin token.

**Opciones**

- `--last, -n`: cuántos mostrar (por defecto: 10)
- `--unread, -u`: solo los mensajes sin leer

### `co outlook read <#>`: leer un mensaje

```bash
co outlook read 3 --listing <listing-id>
co outlook read 3 --listing <listing-id> --mark-read
co outlook read <message-id>
```

Imprime el mensaje completo (remitente, asunto, fecha y contenido). Acepta un `#` con el token `--listing` del listado de la bandeja o de la búsqueda que lo mostró, o el ID completo de un mensaje de Graph. Por defecto, el mensaje queda sin leer. Usa `--mark-read` cuando abrirlo deba darlo por leído; esa opción necesita el permiso `Mail.ReadWrite`.

### `co outlook reply <#> <message>`: responder

```bash
co outlook reply 3 "Sounds good, see you then." --listing <listing-id>
co outlook reply <message-id> "Sounds good, see you then."
```

Envía una respuesta dentro del hilo a un correo de ese listado (o a un ID completo de mensaje). Usa `-` como mensaje para leer el cuerpo de la respuesta desde stdin, y `--at +2h` (o una hora ISO en UTC) para programarla como cualquier envío programado. Una respuesta programada es un borrador de respuesta que Exchange retiene hasta ese momento, así que necesita el permiso `Mail.ReadWrite` y aparece en `co outlook scheduled` como cualquier otro envío programado.

**Opciones**

- `--listing`: ID de listado que se imprime con la tabla; obligatorio con un `#`
- `--all`: responde a todas las personas del correo (Para y CC originales), no solo al remitente
- `--cc`: destinatarios en CC (separados por comas); la respuesta sigue en su hilo
- `--bcc`: destinatarios en CCO (separados por comas)
- `--attach, -a FILE`: adjunta un archivo local; repítelo para varios
- `--at`: programa la entrega: `+30m`, `+2h` o una hora ISO en UTC

**Poner en copia a una tercera persona**: `--cc` y `--bcc` se definen en la acción de respuesta de Graph (o en el borrador de respuesta diferida cuando usas `--at`), así que el mensaje conserva sus cabeceras `In-Reply-To` / `References` y llega a la conversación existente. Antes de la 1.8.4b1, la única forma de poner a alguien en copia era un `co outlook send` nuevo con "RE:" en el asunto, que el destinatario veía como un hilo nuevo y sin historial (#1247):

```bash
co outlook reply 3 "Looping in Sam so he has the context." --listing <listing-id> --cc sam@example.com
```

**Contestar un hilo de grupo**: una respuesta normal llega solo al remitente. `--all` usa el `replyAll` de Graph (o crea el borrador con `createReplyAll` cuando usas `--at`), así que todas las personas del Para y el CC originales reciben la respuesta en el mismo hilo. Antes de la 1.8.9b19, la única forma de llegar a todas era un `co outlook send` nuevo con "Re:" en el asunto, un hilo nuevo para cada destinatario (#1834):

```bash
co outlook reply 3 "Thanks both, Thursday works." --listing <listing-id> --all
```

`--all` se combina con `--cc`, `--bcc`, `--attach` y `--at`. Con `--cc`, las personas indicadas se añaden al CC original en lugar de sustituirlo, y tú no apareces en tu propio CC.

**Adjuntos**: los mismos archivos, el mismo límite y la misma opción que en `send`, y sigue siendo una respuesta de verdad:

```bash
co outlook reply 3 "Signed copy attached." --listing <listing-id> \
    --attach signed.pdf --attach cover.png
```

Los archivos viajan en la acción de respuesta de Graph, así que el mensaje se queda en la conversación original en lugar de salir como un correo nuevo. Los adjuntos y `--at` se combinan: una respuesta programada conserva sus archivos (se añaden al borrador de respuesta antes de programarlo).

### `co outlook send <to> <subject> <message>`: enviar

```bash
co outlook send bob@example.com "Subject line" "Body text"
```

Los tres argumentos son posicionales y obligatorios. `to`, `--cc` y `--bcc` aceptan varias direcciones separadas por comas.

**Opciones**

- `--cc`: destinatarios en CC (separados por comas)
- `--bcc`: destinatarios en CCO (separados por comas)
- `--attach, -a FILE`: adjunta un archivo local; repítelo para varios
- `--at`: programa la entrega: `+30m`, `+2h` o una hora ISO en UTC

**Adjuntos**: capturas de pantalla, PDF, imágenes, lo que sea:

```bash
co outlook send bob@example.com "Report" "See attached." \
    --attach report.pdf --attach screenshot.png
```

> El límite de `sendMail` de Graph es de ~3MB en total entre todos los adjuntos. Una persona que ejecuta la CLI puede indicar de forma explícita un archivo de fuera del proyecto; las herramientas `Outlook()` para agentes siguen limitadas a los archivos del proyecto.

**Programar**: el mensaje se crea como borrador con una hora de envío diferido, y Exchange lo retiene hasta entonces. Crear el borrador necesita el permiso `Mail.ReadWrite`, que `co auth microsoft` concede por defecto; un token emitido antes de que se añadiera ese permiso necesita un `co auth microsoft` más:

```bash
co outlook send bob@example.com "Reminder" "Standup in 30." --at +30m
co outlook send bob@example.com "Launch" "We're live!" --at 2026-07-06T15:30:00Z
```

`+30m` / `+2h` son relativos al momento actual; cualquier otra cosa se toma como hora ISO en UTC. La confirmación indica cómo dar marcha atrás, porque un envío programado es el que con más probabilidad querrás retirar (#1314):

```
✓ Scheduled for 2026-09-09T22:30:00Z to bob@example.com
  From: you@example.com
  Cancel before it goes out: co outlook scheduled, then co outlook cancel <#>
Next: co outlook scheduled
```

**Guardar como borrador**: `--draft` deja el mensaje en los Borradores de Outlook en lugar de enviarlo, para que tú lo termines y lo envíes. Acepta `--cc`, `--bcc` y `--attach`, necesita el mismo permiso `Mail.ReadWrite` e imprime un enlace que abre el borrador. `reply --draft` mantiene la respuesta en su hilo con Para y CC ya rellenos. Un borrador nunca se envía, así que `--draft` junto con `--at` se rechaza (#2729):

```bash
co outlook send bob@example.com "Intro" "Draft for me to edit" --draft
co outlook reply 3 "Draft reply" --listing <listing-id> --draft
co outlook drafts          # unsent drafts, newest first, numbered, with links; scheduled sends are left out
co outlook send-draft 1               # send draft 1 as it now reads in Outlook
co outlook send-draft 1 --at +2h      # or schedule it: it moves to co outlook scheduled
co outlook delete-draft 2             # delete draft 2
```

`send-draft` y `delete-draft` aceptan números solo del último listado de `co outlook drafts`, y leen antes el mensaje: todo lo que no sea un borrador (un correo recibido o enviado) se rechaza en lugar de enviarse o eliminarse.

**Mensajes largos**: usa `-` como mensaje para leer el cuerpo desde stdin:

```bash
co outlook send alice@example.com "Weekly update" - < body.txt
```

### `co outlook sent`: listar el correo enviado

```bash
co outlook sent            # last 10
co outlook sent -n 25      # last 25
```

### `co outlook search <query>`: buscar

```bash
co outlook search "quarterly report"
co outlook search invoice -n 25
```

Busca en el asunto y el cuerpo mediante la búsqueda de Microsoft Graph.

### `co outlook scheduled` / `co outlook cancel <#>`: gestionar envíos programados

```bash
co outlook scheduled      # what's queued, and when it sends
co outlook cancel 1       # cancel it before Exchange sends it
```

Muestra todos los correos que esperan una entrega programada (borradores de envío diferido), numerados para poder cancelarlos, con destinatario, asunto y hora de envío local:

```
                     ⏰ Outlook — scheduled sends
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━┓
┃ To                          ┃ Subject                ┃ Sends at     ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━┩
│ greta.holloway@unsw.edu.au │ RE: Access to the MCIC │ Jul 07 08:00 │
└─────────────────────────────┴────────────────────────┴──────────────┘
```

Los correos programados están en Borradores hasta la hora de entrega; `cancel` elimina el mensaje pendiente para que nunca salga. (Algunas organizaciones profesionales o educativas de Exchange rechazan la eliminación con 403; en ese caso, usa "Cancel Send" en el propio Outlook.)

### `co outlook calendar`: tu calendario

La mitad de Microsoft de lo que `co gcalendar` hace con Google, comando por comando (`teams` donde Google tiene `meet`). Los ID de evento son ID estables de Graph, nunca números de fila. Las lecturas se ejecutan al momento; todas las escrituras muestran por defecto una vista previa e imprimen el comando `--yes` exacto que las realiza.

| Comando | Método de Python en `MicrosoftCalendar` |
| --- | --- |
| `list --days 7 -n 20` | `list_events` |
| `today` | `get_today_events` |
| `read EVENT_ID` | `get_event` |
| `meetings --days 7` | `get_upcoming_meetings` |
| `free 2026-09-10 --minutes 30` | `find_free_slots` |
| `create TITLE START END [--attendees … --location … --description …]` | `create_event` |
| `teams TITLE START END --attendees EMAILS` | `create_teams_meeting` |
| `update EVENT_ID --title … --start … --end …` | `update_event` |
| `delete EVENT_ID` | `delete_event` |

```bash
co outlook calendar                                 # bare = upcoming events
co outlook calendar today
co outlook calendar free 2026-09-10 --minutes 30
co outlook calendar create "Standup" 2026-09-10T09:00:00+10:00 2026-09-10T09:15:00+10:00
# {"mode": "preview", "operation": "create", ...}
# No changes made.
# Next: co outlook calendar create Standup 2026-09-10T09:00:00+10:00 2026-09-10T09:15:00+10:00 --yes
```

Horas: una hora ISO con desfase se convierte a UTC, y una hora sin zona se toma como UTC; Graph recibe todos los eventos con `timeZone: UTC`. Cada hora impresa indica su zona: los listados dicen `UTC`, y un evento creado con un desfase se confirma en ese mismo desfase (`Start: 2026-09-10 09:00 AM +10:00`), para que puedas compararlo con lo que escribiste. Antes de la 1.8.9 las horas se imprimían sin zona, y una reunión de las 4 de la tarde en Sídney se leía como `06:00 AM` (#1755). `update` conserva los campos omitidos; una cadena vacía no borra un campo. `free` cubre de 09:00 a 17:00 UTC y solo en este calendario, no en el de los asistentes. Necesita el permiso `Calendars`.

El código 0 es una lectura, una vista previa o una escritura correcta; el 1 es un fallo de funcionamiento con un comando de recuperación; el 2 son argumentos no válidos. Un error de Graph imprime su estado HTTP y el comando siguiente, nunca el cuerpo de la respuesta.

## Las mismas funciones, en tu agente

La CLI es una capa fina sobre la [herramienta Outlook](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/outlook.md), así que tu agente puede hacer todo lo que hace `co outlook`:

```python
from connectonion import Agent, Outlook

outlook = Outlook()
agent = Agent("assistant", tools=[outlook])

agent.input("Check my inbox and send the report to alice@example.com")
```

O llámala directamente:

```python
outlook = Outlook()
outlook.list_inbox(last=10, unread=True)
outlook.add_contact("Nadia Marsh", "marsh@example.com")
outlook.list_contacts(max_results=25)
outlook.search_contacts("nadia")
outlook.send(
    "alice@example.com", "Report", "See attached.",
    attachments=["report.pdf"],
    send_at="2026-07-06T15:30:00Z",
)
```

## Solución de problemas

Cada fallo indica la capa que se rompió de verdad, así que la línea `Next:` impresa es la solución (#1313). Pueden fallar tres capas, y cada una tiene su propio comando:

| Causa impresa | Capa | Comando siguiente |
| --- | --- | --- |
| `Microsoft account not connected` | no hay registro local | `co auth microsoft` |
| `Microsoft <scope> permission missing` (Mail, `Contacts.ReadWrite`, `Calendars`) | el registro es anterior al permiso | `co auth microsoft`: una renovación no puede ampliar los permisos |
| `No OpenOnion API key …` / `OpenOnion authentication failed while refreshing provider access.` | tu clave de OpenOnion falta o ya no vale; la autorización de Microsoft está bien | `co auth` |
| `Microsoft authorization expired or was revoked.` | Microsoft rechazó el token de renovación | `co auth microsoft` |
| `Microsoft access token is expiring and the saved record has no refresh token.` | registro local incompleto | `co auth microsoft` |
| `Microsoft Graph API error (HTTP nnn).` | Graph rechazó la llamada; el cuerpo nunca se imprime | el paso siguiente del propio comando (`co outlook inbox`, `co outlook calendar list`) |

Otros casos:

- **`No email #N in your inbox`** → el número está fuera de rango; ejecuta `co outlook inbox` para actualizar el listado.
- **`co outlook cancel` rechazado con 403** → algunas organizaciones profesionales o educativas de Exchange no dejan eliminar por API los mensajes diferidos; usa Cancel Send en Outlook. En las cuentas personales de outlook.com, cancel funciona con normalidad.

Las reuniones de Teams necesitan una cuenta de Microsoft profesional o educativa. Antes de crear nada, `co outlook calendar teams` lee el `allowedOnlineMeetingProviders` del calendario; si `teamsForBusiness` no está entre ellos (una cuenta personal de outlook.com indica `unknown`), termina con código 1 y "This Microsoft account can't create Teams meetings", sin crear ningún evento ni enviar ninguna invitación. Sin esta comprobación, Graph ignoraría la petición de Teams, crearía el evento de todos modos y enviaría a todos los asistentes una invitación sin enlace.

Si, en una cuenta que permite Teams, la creación devuelve aun así un evento sin un enlace de reunión utilizable, el comando termina con código 1 y conserva el ID del evento. Usa `co outlook calendar read EVENT_ID` para examinarlo; no repitas la creación. Si falta el ID del evento, lista el calendario antes de otra escritura.
