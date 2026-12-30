---
title: "CLI de Slack: lee, busca y responde (co slack) | ConnectOnion"
description: "Una CLI de Slack experimental para leer el historial de los canales, buscar mensajes y responder en hilos con una app tuya. Sin URL pública."
heading: "CLI de Slack (`co slack`)"
source: "d7d68ccdec9c"
anchors: ["setup","by-hand","what-lands","what-a-message-looks-like","sending","reading-the-workspace","when-the-connection-drops","upgrades-reach-the-listener"]
---

> **Experimental.** `co slack` se probó con simulaciones, todavía no en un espacio de trabajo real. Editar, eliminar y reaccionar no están implementados, y así lo indican los comandos. Está en la 1.8.9 para que puedas probar a escuchar y responder en un espacio de trabajo propio; cuéntanos qué falla. Los verbos de lectura (`channels`, `history`, `thread`, `search`) y `co auth slack` son aún más nuevos y tampoco se han probado en un espacio de trabajo real.

Convierte una app de Slack tuya en un directorio de archivos. Cada mensaje que tu bot puede ver se convierte en una línea de un registro y un archivo de una cola; cualquier cosa que sepa leer un archivo puede contestarlo. Son los mismos verbos que en [`co discord`](discord.md), en otra plataforma.

```bash
co slack check                          # both tokens, listener, connection, unread count
co slack listen                         # hold the Socket Mode connection; every message → ~/.co/inbox/slack/
co slack receive                        # block for the next message, take it, print one JSON line
echo "on it" | co slack reply C0123456789:1727500000.123456   # a reply, in that message's thread
co slack send C0123456789 "deployment finished"
co slack done C0123456789:1727500000.123456   # took it, decided not to answer
co slack consume -- claude -p           # one command per message, stdout is the reply
co slack ls                             # what is waiting
co slack chats                          # which channels have spoken
co slack log -f                         # everything, as it arrives

co slack channels                       # the channels and DMs the bot is in, from Slack
co slack history ops -n 20              # what #ops said lately, oldest first
co slack thread C0123456789:1727500000.123456   # a message and its replies
co slack search "deploy failed" --in ops       # needs SLACK_USER_TOKEN
```

El proceso de escucha usa el **Socket Mode** de Slack: se conecta hacia fuera, a Slack, por un WebSocket, así que no hay URL pública, ni puertos abiertos, ni interviene ninguna credencial de OpenOnion.

## Configuración

```bash
co auth slack
```

Imprime un enlace que crea la app a partir de un manifiesto ya rellenado: Socket Mode activado, los eventos suscritos, la pestaña Messages activada y todos los permisos que necesitan la bandeja de entrada y los verbos de lectura. Después son unos clics y pegar tres tokens:

1. Abre el enlace. Slack muestra **Create from a manifest** con el manifiesto ya dentro (comprobado en un espacio de trabajo real). Elige tu espacio de trabajo, haz clic en **Next** y después en **Create**. Los dos avisos de Slack, "This manifest was created by a 3rd party" y "Socket Mode … requires additional setup", son normales; el paso 3 es esa configuración. (Si el formulario se abre vacío, elige **From a manifest** → JSON y pega el manifiesto que se imprimió).
2. **Install App** → **Install to Workspace** → **Allow**. Copia el **Bot User OAuth Token** (`xoxb-…`) y, para `co slack search`, el **User OAuth Token** (`xoxp-…`).
3. **Basic Information** → **App-Level Tokens** → **Generate Token and Scopes**, añade `connections:write` y copia el token `xapp-…`. Un manifiesto no puede crear este token.

Cada token se pide sin mostrar lo que escribes, nunca como argumento (se quedaría en el historial de tu shell). Sin terminal, pásalos por una tubería en cualquier orden; los prefijos los distinguen:

```bash
printf '%s\n' "$BOT" "$APP" "$USER" | co auth slack
```

Todos los tokens se comprueban con Slack antes de escribir nada: `auth.test` para los tokens de bot y de usuario, `apps.connections.open` para el token de nivel de app. Si Slack rechaza uno, se sale con 1 y no se guarda nada. Los permisos que le faltan a un token (leídos de la cabecera `x-oauth-scopes` de Slack) se listan con el paso que los añade, y los tokens que funcionan se guardan de todos modos. Van al archivo env seleccionado (`~/.co/keys.env`, salvo que `co --env-file` diga otra cosa):

```dotenv
SLACK_BOT_TOKEN=xoxb-...     # reads channels, posts replies
SLACK_APP_TOKEN=xapp-...     # opens the Socket Mode connection
SLACK_USER_TOKEN=xoxp-...    # optional: co slack search runs as you
```

Cuando se te pida un token, pulsa Enter sin escribir nada para conservar el token ya definido; así, volver a ejecutarlo más tarde para añadir el token de usuario no cambia nada más.

Después invita al bot a cada canal que deba escuchar o leer: `/invite @YourBot` en ese canal. `co slack check` prueba ambos tokens e indica los permisos de lectura que le falten al token del bot.

Solo el proceso local lee los tokens. Nunca se envían a OpenOnion, nunca se escriben en la bandeja de entrada y nunca aparecen en un error. `co status` y `co keys` muestran si se encontraron y ocultan sus valores.

### A mano

El manifiesto es la misma app que crearías a mano:

| dónde, en los ajustes de la app | qué |
| --- | --- |
| Socket Mode | activado, con un token de nivel de app que tenga `connections:write` |
| OAuth & Permissions → Bot Token Scopes | `chat:write`, `app_mentions:read`, `im:history`, `channels:history` y, para los verbos de lectura, `channels:read`, `groups:read`, `im:read`, `groups:history`, `users:read` |
| OAuth & Permissions → User Token Scopes | `search:read` (solo para `co slack search`) |
| Event Subscriptions → bot events | `message.im`, `app_mention` y, de forma opcional, `message.channels` |
| App Home | Messages Tab activada, con "Allow users to send … messages" marcado |

Cada vez que cambias los permisos, Slack te pide que reinstales la app; hazlo, o el permiso nuevo no estará en el token.

## Qué llega

- **Un mensaje directo al bot**: siempre, con `mentioned: true`.
- **Un mensaje de canal que menciona al bot con @**: siempre, con `mentioned: true`.
- **Un mensaje en un hilo que el bot empezó o en el que ha respondido**: cuando está suscrito `message.channels`, con `mentioned: true`, para que una conversación pueda seguir sin una mención con @ en cada turno.
- **Cualquier otro mensaje de canal** que el bot pueda ver (con `message.channels`): se escribe con `mentioned: false`, como en Discord, así que `log` y `chats` siguen mostrando el canal; `co ai` y `consume` contestan solo lo que va dirigido al bot.
- **Nunca**: mensajes de bots (incluido este), ediciones, eliminaciones, incorporaciones y otros subtipos del sistema.

Con `message.channels` y `app_mention` activados a la vez, Slack envía dos veces una mención con @, una por cada evento. Las dos tienen el mismo ID, así que la bandeja de entrada conserva una.

## Cómo es un mensaje

```json
{"id":"C0123456789:1727500000.123456","chat":"C0123456789","thread":"1727499000.000100",
 "sender":"U0123456789","sender_name":"","text":"<@U0BOT00000> check the failed deployment",
 "kind":"text","quoted":null,"mentioned":true,"at":"2024-09-28T05:06:40Z"}
```

- **`id`** es `<channel>:<ts>`. El `ts` de Slack solo es único dentro de un canal, así que el canal forma parte del ID.
- **`chat`** es el ID del canal: `D…` para un mensaje directo, `C…` para un canal, `G…` para uno privado.
- **`thread`** es el `ts` raíz del hilo cuando el mensaje está en un hilo; si no, `null`.
- **`sender_name`** solo se rellena cuando Slack incluye un perfil en el evento; buscar los nombres necesitaría otro permiso, así que no se hace.
- **`kind`** es `text`, o `image` / `audio` / `video` / `document` para un archivo compartido sin texto; el texto es entonces `[image]`, etc. El archivo no se descarga (para eso haría falta `files:read`).

## Enviar

`co slack reply <id>` contesta **en el hilo** del mensaje: en el hilo del que vino, o en uno nuevo debajo si era un mensaje de nivel superior. Es lo que aconseja el propio Slack (responder a la raíz del hilo, nunca a una respuesta). `co slack send <channel> "text"` publica en el nivel superior del canal; añade `--reply-to <id>` para publicar en el hilo de ese mensaje.

El texto llega a Slack tal como lo escribes: Slack interpreta su propio *mrkdwn* (`*bold*`, `<https://x|link>`, `<@U123>` para mencionar a alguien), no Markdown.

Slack aconseja no pasar de 4000 caracteres por mensaje y trunca los de más de 40 000 en lugar de rechazarlos. `co slack` rechaza todo lo que pase de 40 000 antes de enviar nada, porque una respuesta cortada sin avisar es peor que un error; por debajo de ese límite, un mensaje largo aparece con el "Show more" de Slack. Ante un primer límite de frecuencia (HTTP 429) se espera el tiempo que diga el `Retry-After` de Slack (30 segundos como máximo) y se reintenta; de un segundo se informa.

Slack no tiene una clave de idempotencia para publicar (el nonce de Discord no tiene equivalente en Slack). Si se agota el tiempo de una respuesta después de que Slack la aceptara, reintentarla la publica otra vez; mira antes el hilo.

`co slack edit`, `delete` y `react` existen para que los verbos coincidan con los de los demás proveedores; comprueban si hay soporte antes de pedir credenciales y salen con `1` y `co slack <verb> is not implemented. WhatsApp is the only provider with it so far; ... Next: co slack send`.

## Leer el espacio de trabajo

La bandeja de entrada solo tiene lo que llegó mientras había un proceso de escucha en marcha, y solo lo que iba dirigido al bot o se dijo donde escucha. `channels`, `history`, `thread` y `search` le preguntan directamente a Slack, a través de su Web API, así que un agente puede contestar "¿qué se dijo hoy en #ops sobre el despliegue?" sin haber estado allí.

```bash
co slack channels                        # id, #name or @person, kind, member count
co slack history ops -n 50               # latest 50, oldest first
co slack thread C0123456789:1727500000.123456
co slack search "deploy failed" --in ops --from alice -n 10
```

Cada mensaje se imprime con su hora local, autor, ID y número de respuestas, y debajo su texto con sangría:

```text
2024-09-28 15:10  Alice  C0123456789:1727500200.000200  (2 replies)
  @Bob deploy failed on staging
```

`--json` imprime lo mismo como un objeto por línea, con los nombres de campo de la bandeja de entrada:

```json
{"id":"C0123456789:1727500200.000200","chat":"C0123456789","thread":null,"at":"2024-09-28T05:10:00Z",
 "sender":"U0ALICE001","sender_name":"Alice","text":"@Bob deploy failed on staging","replies":2}
```

- **Nombres, no ID.** Los autores y las menciones `<@U…>` se muestran por su nombre visible, que se busca una vez por persona y ejecución con el token del bot (`users.info`, por eso `users:read` está entre los permisos del bot). La búsqueda resuelve los nombres del mismo modo, así que necesita el token del bot además del token de usuario.
- **Los tokens guardados como secretos cuentan.** Cada token se lee igual que lo lee `co env get`: el proceso, el archivo env y después el almacén en el que escribe `co env set NAME value --secret`.
- **El siguiente paso va al final.** Cada verbo de lectura termina con una línea `Next:` que nombra un ID real de lo que imprimió (un hilo que abrir, o el `send --reply-to` para contestar en uno). Con `--json` esa línea va a stderr, así que stdout sigue siendo un objeto JSON por línea.
- **Canales por nombre.** `history` y `thread` aceptan un ID o un nombre: `ops`, o `'#ops'` entre comillas, porque un `#` sin comillas empieza un comentario en bash.
- **Contestar a lo que lees.** Los ID son los `<channel>:<ts>` de la propia bandeja de entrada. `co slack send <channel> "text" --reply-to <id>` contesta en el hilo de ese mensaje. `co slack reply` es para los mensajes que recibió la bandeja de entrada, porque los marca allí como contestados.
- **Hilos.** Si a `thread` le das el ID de una respuesta, lee el hilo completo desde su raíz. `history` muestra el primer mensaje de un hilo con su número de respuestas; las respuestas en sí están en `thread`.
- **La búsqueda se ejecuta con tu usuario.** `search.messages` de Slack rechaza los tokens de bot, así que `search` usa `SLACK_USER_TOKEN` (`xoxp-`, permiso `search:read`) para esa única llamada y ve lo que ves tú, no solo los canales del bot. Sin ese token sale con 1 e indica cómo añadirlo. `--in` y `--from` se convierten en los `in:#ops` y `from:@alice` propios de Slack; otros modificadores (`before:`, `has:link`) pueden ir en el texto.

La [skill co-slack](https://github.com/openonion/connectonion/blob/main/connectonion/useful_skills/co-slack/SKILL.md) guía a un agente en las dos peticiones habituales: "qué se dijo hoy en #ops" y "busca el mensaje sobre X y responde en su hilo".

Todo lo de esta sección es de solo lectura. Cuando Slack rechaza una petición, el error dice por qué y qué ejecutar después, y el comando sale con 1:

| Slack dice | significa | siguiente |
| --- | --- | --- |
| `missing_scope` | al token le falta el permiso que nombra Slack | añádelo en OAuth & Permissions, Reinstall to Workspace, `co slack check` |
| `not_in_channel` | nunca se invitó al bot | `/invite @YourBot` en ese canal |
| `channel_not_found` | ese canal no existe para este token | `co slack channels` |
| `invalid_auth`, `token_revoked` | el token ya no funciona | `co auth slack` |

Ante un primer límite de frecuencia (HTTP 429) se espera el tiempo que diga el `Retry-After` de Slack, 30 segundos como máximo; de un segundo se informa.

## Cuando se cae la conexión

Cada evento que envía Slack se confirma con el ID de su sobre **después** de escribirlo en la bandeja de entrada. Si la escritura falla (disco lleno), no se le confirma a Slack, así que vuelve a enviar el evento; un mensaje que ya está en la bandeja de entrada se registra como duplicado y no se pone en cola dos veces.

Slack renueva una conexión de Socket Mode cada pocas horas: envía un mensaje `disconnect`, y el proceso de escucha pide una URL nueva y se reconecta. Si se cae la red ocurre lo mismo, con esperas crecientes de hasta 30 segundos. Tras un reinicio completo del proceso de escucha no se reproduce nada más allá de lo que el propio Slack reintenta.

Hay fallos que ninguna reconexión puede arreglar; esos terminan `listen` con el código de salida 3 y lo que hay que hacer: un token que Slack rechaza (`invalid_auth`, `token_revoked`), un token `xoxb-` donde va el `xapp-` (`not_allowed_token_type`) y Socket Mode desactivado en los ajustes de la app (`link_disabled`).

## Las actualizaciones llegan al proceso de escucha

Un proceso de escucha en marcha conserva el código con el que arrancó, así que después de una actualización se reinicia solo, en el mismo sitio, cuando no hay ningún envío en curso, y `check` nombra las dos versiones mientras sean distintas. Uno arrancado antes de que existiera el seguimiento de versiones no puede hacerlo; sustitúyelo con un comando:

```bash
co slack listen --restart     # stop the running listener, start a background one on the installed code
```

Los detalles son los mismos para todos los proveedores; consulta [WhatsApp: las actualizaciones llegan al proceso de escucha](whatsapp.md#upgrades-reach-the-listener).

Para que conteste tu propio agente, incluye el canal en `~/.co/host.yaml`, en `listen:`, como `slack` y ejecuta `co ai`, exactamente igual que con Feishu.
