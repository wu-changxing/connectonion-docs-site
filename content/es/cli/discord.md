---
title: "CLI de Discord: lee canales y gestiona un servidor (co discord) | ConnectOnion"
description: "Una CLI de Discord experimental para un bot tuyo: lee canales, publica mensajes y gestiona roles y miembros. Los cambios en el servidor muestran antes una vista previa."
heading: "CLI de Discord (`co discord`)"
source: "f54074982278"
anchors: ["read-messages-already-on-this-computer","preview-a-history-import","connect-a-server","preview-apply-and-verify","inbox","bot-inbox-setup","as-your-own-account-experimental","what-a-message-looks-like","sending","when-the-connection-drops","upgrades-reach-the-listener"]
---

**Experimental.** Usa un bot para administrar servidores. Vincular una cuenta personal solo cambia la identidad de la bandeja de entrada. Ejecuta `co discord bot` para comprobar la identidad de gestión y `co discord check` para comprobar la bandeja de entrada.

## Leer mensajes que ya están en este equipo

```bash
co discord inbox --dm --since 7d --json
co discord search "agenda" --dm -n 10
co discord read 345 --json
co discord chats
co discord inbox --chat 234 --sender Ellis
```

Estas consultas leen los mensajes recibidos en local, incluidos los ya atendidos. No tocan la cola y nunca arrancan un proceso de escucha. Usa los ID de mensaje y de canal de tus propios resultados. Las listas muestran primero las fechas más recientes. El almacén local puede incluir registros de conexiones anteriores en este equipo.

`--dm` incluye solo mensajes directos personales, de uno a uno y confirmados. Quedan fuera los mensajes directos de grupo, los canales de servidor, los mensajes directos con bots y los mensajes antiguos de tipo desconocido. Si la escucha se detiene, queda un hueco. Busca en la app de Discord los mensajes más antiguos, incluidos los que enviaste tú. Un resultado local vacío no dice nada sobre los mensajes que no están en el registro. Usa `co discord check` para comprobar la conexión actual.

La skill incluida **co-discord** orienta a Codex y Claude Code. Ejecuta `co skills link --only co-discord` para enlazar solo esa, o `co skills link` para enlazar todas las skills incluidas. Verifica ambos orígenes con `co skills discover --no-save`.

## Vista previa de una importación del historial

Discord [prohíbe las cuentas personales automatizadas](https://support.discord.com/hc/en-us/articles/115002192352-Automated-User-Accounts-Self-Bots) y puede cancelar una que lo sea. Usa la app de Discord para revisar los huecos sin ese riesgo. Los comandos siguientes son vistas previas sin conexión.

```bash
co discord backfill --limit 20
co discord backfill --chat 234 --before 345 --limit 20
```

Si añades `--yes`, se contacta con Discord usando la cuenta personal vinculada y se guarda texto plano en este equipo. Por defecto se recorren los últimos 50 registros de una conversación directa reciente de uno a uno. Elige hasta diez conversaciones con `--chats` o el ID de un canal de mensajes directos con `--chat`. Cada recorrido abarca hasta `--limit` registros (1–1000), de ambas partes y también los que no tienen texto legible. Usa los ID de chat y de before devueltos para seguir hacia atrás. Una página completa puede ser la última. Un rechazo o un límite de frecuencia detiene la importación sin reintento automático.

```bash
co discord inbox --dm --include-sent
co discord search "agenda" --dm --include-sent --json
```

El archivo conserva el texto de los mensajes y marcadores de los adjuntos. Omite bots, webhooks y eventos vacíos. No descarga adjuntos ni actualiza el texto antiguo cuando se edita. Repetir una importación omite los ID que coinciden, no toca las entradas activas de la cola y no envía confirmaciones de lectura. El historial se queda en disco después de desvincular. El proceso de escucha sigue atendiendo solo el tráfico en vivo.

## Conectar un servidor

1. Crea un bot en el [Discord Developer Portal](https://discord.com/developers/applications).
2. Ejecuta `co discord setup` para comprobar el destino. Después ejecuta `co discord setup --yes` y pega el token del bot cuando se te pida (no se muestra en pantalla). Tras verificarlo, reemplaza `DISCORD_BOT_TOKEN` en el archivo env seleccionado (normalmente `~/.co/keys.env`). Si el shell define ese valor, tienes que quitarlo antes.
3. Abre el enlace de instalación que da setup o `co discord bot`, elige el servidor y concede los permisos que necesites en Ajustes del servidor. El enlace no pide ningún permiso adicional. Para cambiar roles, coloca el rol del bot por encima de los que gestiona. Para listar miembros hace falta Server Members Intent.
4. Ejecuta `co discord server list`. Sustituye los ID de los ejemplos de abajo por los de tus resultados. Los comandos de servidor funcionan sin el proceso de escucha de la bandeja de entrada.

| Objetivo | Empieza aquí |
| --- | --- |
| Consultar un servidor, el registro de auditoría, los eventos, los hilos activos o los emojis | `co discord server --help` |
| Gestionar canales y categorías, leer el historial, fijar o enviar mensajes | `co discord channel --help` |
| Crear, editar o eliminar roles | `co discord role --help` |
| Asignar roles, poner apodos y aislamientos temporales, expulsar, banear o quitar el baneo | `co discord member --help` |
| Listar, crear o revocar invitaciones | `co discord invite --help` |

## Vista previa, aplicación y verificación

Todos los cambios de gestión con el bot muestran una vista previa sin conexión, salvo que añadas `--yes`. La vista previa solo comprueba los argumentos locales. Discord comprueba el acceso cuando aplicas el cambio. Revisa el ID de destino antes de confirmar. **En la bandeja de entrada, `send` y `reply` envían de inmediato.**

```bash
co discord server list
co discord channel list 123
co discord channel create 123 notes --reason "Weekly meeting notes"
co discord channel create 123 notes --reason "Weekly meeting notes" --yes
co discord channel list 123 --json
```

```bash
co discord member list 123 --limit 50
co discord role list 123
co discord member grant 123 345 456
co discord member show 123 345
co discord member timeout 123 345 10
co discord member timeout 123 345 0
co discord invite create 234 --uses 1 --hours 24
```

Editar un rol con `--permissions` reemplaza el campo de bits decimal completo de los permisos. Conceder y revocar cambian una pertenencia cada vez. Un aislamiento de cero minutos lo elimina. Banear a un usuario conserva el historial de mensajes. Trata los códigos de invitación como privados.

```bash
co discord channel history 234 --limit 20
co discord channel send 234 "New release"
co discord edit 345 "Updated release" --channel 234
co discord react 345 "👍" --channel 234
co discord react 345 "👍" --channel 234 --remove
co discord channel pin 234 345
co discord delete 345 --channel 234
```

Usa `--channel` con un ID de mensaje del historial en vivo. Sin él, la CLI busca el canal en los registros locales de la bandeja de entrada. Solo el autor puede editar un mensaje. Eliminar el mensaje de otra persona requiere Manage Messages. El historial de canales y las listas de servidores devuelven una sola página. El cursor se explica en la ayuda del comando.

Todos los comandos de gestión aceptan `--json`, con un único resultado en stdout y las indicaciones en stderr. La salida 0 incluye las vistas previas. La salida 1 significa que falló una solicitud o un guardado, 2 que la entrada no es válida y 3 que falta el token del bot. Si se agota el tiempo, revisa el servidor antes de repetir una escritura. Ante un HTTP 429, espera el tiempo indicado. La CLI nunca reintenta automáticamente una escritura de gestión.

## Bandeja de entrada

Convierte un bot de Discord tuyo o (experimental y contra las condiciones de Discord) tu propia cuenta en un directorio de archivos. Cada mensaje que el bot puede ver se convierte en una línea de un registro y un archivo de una cola; cualquier cosa que sepa leer un archivo puede contestarlo. Son los mismos verbos que en [`co feishu`](feishu.md), en otra plataforma.

```bash
co discord check                        # token, listener, connection, unread count
co discord listen                       # hold the Gateway connection; every message → ~/.co/inbox/discord/
co discord receive                      # block for the next message, take it, print one JSON line
echo "on it" | co discord reply 123456789012345678   # a reply to that message, in its channel
co discord send 234567890123456789 "deployment finished"
co discord done 123456789012345678      # took it, decided not to answer
co discord consume -- claude -p         # one command per message, stdout is the reply
co discord ls                           # what is waiting
co discord chats                        # which channels have spoken
co discord log -f                        # everything, as it arrives
```

El proceso de escucha se conecta hacia fuera, al Gateway de Discord, así que no hay que abrir ningún endpoint público ni interviene ninguna credencial de OpenOnion.

### Configurar la bandeja de entrada del bot

1. Crea una aplicación en [https://discord.com/developers/applications](https://discord.com/developers/applications) y añádele un bot en la página **Bot**.
2. En esa misma página, en **Privileged Gateway Intents**, activa **Message Content Intent**. Sin él, Discord cierra la conexión con el código 4014, y `co discord listen` se detiene y lo indica.
3. Invita al bot a tu servidor (OAuth2 → URL Generator, scope `bot`) con permiso para View Channels, Read Message History y Send Messages.
4. Pon el token en tu archivo global de credenciales:

   ```dotenv
   # ~/.co/keys.env
   DISCORD_BOT_TOKEN=...
   ```

Solo el proceso local lee el token. Nunca se envía a OpenOnion, nunca se escribe en la bandeja de entrada y nunca aparece en un error. `co status` y `co keys` muestran si se encontró y ocultan su valor.

## Con tu propia cuenta (experimental)

> **Advertencia.** Esto automatiza una cuenta de usuario normal (un "self-bot"). Las condiciones de Discord lo prohíben ([artículo de soporte 115002192352](https://support.discord.com/hc/articles/115002192352)), y Discord puede limitar o cancelar la cuenta por ello. **Vincula primero una cuenta desechable** y úsala una o dos semanas antes de vincular la que te importa.

```bash
co discord link --yes                 # shows a QR; scan it with the Discord phone app
co discord link --token --yes         # or paste a token (hidden input, or piped on stdin)
co discord check                      # says "acting as your own Discord account @you"
co discord listen                     # DMs and group DMs → ~/.co/inbox/discord/
co discord reply 123456789012345678 "yes, after lunch"
```

`link` imprime la advertencia anterior y necesita `--yes` o una `y` cuando lo pregunta. El código QR es el de Discord, "Log in with QR code": el teléfono muestra en qué cuenta está a punto de iniciar sesión, lo confirmas allí y co recibe un token para una sesión nueva que solo usa co. Si Discord pide un captcha, co lo indica y no vincula nada; en ese caso usa `--token`. También puedes poner `DISCORD_USER_TOKEN=...` en `~/.co/keys.env`. Usa un token que no use ningún otro cliente: una sesión compartida por dos clientes es lo que hace que marquen las cuentas.

El token se guarda en `~/.co/inbox/discord/user-session.json`, que solo puedes leer tú (modo 0600). Da acceso completo a la cuenta. Elimina el archivo para desvincularla. Mientras exista, las operaciones de la bandeja de entrada usan la cuenta vinculada. La gestión de servidores y `channel send`, `edit`, `delete` y `react` usan siempre el bot.

Qué hace y qué no hace:

- **Recibe** mensajes directos y mensajes directos de grupo. Los mensajes en servidores se ignoran, salvo que el ID del canal esté en `DISCORD_USER_CHANNELS=<id>,<id>` en `~/.co/keys.env`. Los mensajes de la propia cuenta nunca se ponen en cola.
- **Responde y envía** solo en los mensajes directos, individuales o de grupo, que la cuenta ya tiene (el proceso de escucha los va aprendiendo) y en los canales de la lista de permitidos. Antes de cada mensaje muestra "typing…" y espera un momento que crece con la longitud.
- **Limita** los envíos a 3 por minuto y canal y a 10 por minuto en total. Un envío que supera el límite se rechaza, no se pone en cola.
- **Se niega** a abrir un mensaje directo nuevo, enviar una solicitud de amistad, unirse a un servidor o publicar en cualquier otro canal. Son las acciones por las que cancelan cuentas.
- **Se detiene del todo** cuando Discord pone objeciones: un 401, una respuesta de "account disabled" o "verify your account", un captcha o un cierre 4004 del Gateway. co detiene el proceso de escucha, escribe el motivo en `user-stopped.json` y no vuelve a iniciar sesión por su cuenta. Arregla la cuenta en la app oficial y después ejecuta otra vez `co discord link --yes`.
- Se identifica ante el Gateway como el cliente web (Chrome, invisible). La build de cliente que presenta es una constante en `connectonion/inbox/discord_user.py` y se queda anticuada a medida que Discord publica builds nuevas.

## Cómo es un mensaje

```json
{"id":"123456789012345678","chat":"234567890123456789","thread":null,
 "sender":"456789012345678901","sender_name":"Ellis","text":"@OpsBot check the failed deployment",
 "kind":"text","quoted":null,"mentioned":true,"at":"2026-09-05T05:00:00.000000+00:00"}
```

- **`id`** es el ID de mensaje de Discord, único en toda la plataforma.
- **`chat`** es el ID del canal. En Discord un hilo es un canal propio, así que un mensaje de un hilo tiene como `chat` el ID del hilo, y al responder ahí contestas en el hilo.
- **`mentioned`** es true en un mensaje directo y, en un servidor, cuando el mensaje menciona al bot o responde a uno de sus mensajes. Las menciones a roles y `@everyone` no cuentan.
- **`kind`** es `text`, o `image` / `audio` / `video` / `document` para un adjunto sin texto; el texto es entonces `[image]`, etc. El archivo todavía no se descarga.
- Los mensajes de bots (incluido este) y de webhooks nunca se escriben.

## Enviar

Una respuesta hace referencia al mensaje que contesta y no notifica a nadie: ni a la persona a la que contestas, ni a un rol, ni a `@everyone`, diga lo que diga el texto. Discord limita un mensaje a 2000 caracteres; uno más largo se rechaza antes de enviar nada. Ante un primer límite de frecuencia (HTTP 429) se espera y se reintenta; de un segundo se informa.

Una respuesta lleva un nonce derivado del mensaje y del texto, así que si se reintenta tras agotarse el tiempo devuelve el mensaje que Discord ya publicó en lugar de publicarlo dos veces. `co discord reply --again` es una segunda publicación deliberada y recibe un nonce nuevo.

## Cuando se cae la conexión

El proceso de escucha envía heartbeats con el intervalo que pide Discord. Si uno queda sin confirmar, cierra él mismo el socket en lugar de esperar en una conexión que ya no entrega nada; después se reconecta y **reanuda** la sesión, y Discord reproduce lo que se perdió. Un mensaje reproducido que ya está en la bandeja de entrada se registra como duplicado y no se pone en cola dos veces. El estado de la sesión vive en memoria, así que un reinicio completo del proceso de escucha se identifica desde cero: lo que llegó mientras no había nada en marcha no se reproduce.

Hay cierres que ninguna reconexión puede arreglar; esos terminan `listen` con el código de salida 3 y lo que hay que hacer: 4004 (el token se rechazó), 4014 (Message Content intent está desactivado) y los errores de sharding y de intents 4010–4013.

## Las actualizaciones llegan al proceso de escucha

Un proceso de escucha en marcha conserva el código con el que arrancó, así que después de una actualización se reinicia solo, en el mismo sitio, cuando no hay ningún envío en curso, y `check` nombra las dos versiones mientras sean distintas. Uno arrancado antes de que existiera el seguimiento de versiones no puede hacerlo; sustitúyelo con un comando:

```bash
co discord listen --restart     # stop the running listener, start a background one on the installed code
```

Los detalles son los mismos para todos los proveedores; consulta [WhatsApp: las actualizaciones llegan al proceso de escucha](whatsapp.md#upgrades-reach-the-listener).

Para que conteste tu propio agente, incluye el canal en `~/.co/host.yaml`, en `listen:`, como `discord` y ejecuta `co ai`, exactamente igual que con Feishu.
