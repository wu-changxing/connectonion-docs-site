---
title: "CLI de Feishu y Lark para bots (co feishu, co lark) | ConnectOnion"
description: "Una CLI de Feishu y Lark: crea un bot con un código QR, recibe mensajes en JSON y responde desde la terminal. Funciona con Claude Code y Codex."
heading: "CLI de Feishu y Lark (`co feishu`, `co lark`)"
source: "7b02e36352f7"
anchors: ["setup","the-directory","the-verbs","sending-to-a-person-or-a-group-by-name","changing-a-message-after-it-has-gone-out","markdown-not-plain-text","your-own-agent-no-flags","any-other-agent-two-lines","what-the-tool-does-for-you","the-free-edition39s-api-quota","lark","keeping-it-running","upgrades-reach-the-listener","what-it-does-not-do","integration-acceptance","recovering-a-disconnected-listener"]
---

Convierte un bot de Feishu en un directorio de archivos. Cada mensaje que alguien envía al bot se convierte en una línea de un log y en un archivo de una cola; cualquier cosa que sepa leer un archivo puede contestarlo. `co lark` es la misma herramienta para Lark (Feishu fuera de China), con sus propias credenciales.

Llama a Feishu directamente mediante la conexión persistente del SDK oficial. La conexión es saliente, así que funciona en un portátil detrás de NAT, sin dirección pública, sin credencial de OpenOnion y sin que se cobre nada.

## Configuración

```bash
co auth feishu
```

El SDK de Feishu (`lark-oapi`) viene con connectonion, así que no hay que instalar nada más.

`co auth feishu` imprime un código QR y un enlace. Escanéalo con Feishu o Lark, apruébalo y la aplicación ya existe, en tu propia organización y a tu nombre, con sus credenciales escritas en `~/.co/keys.env`.

**¿Ya tienes un bot?** `co auth feishu --app-id cli_…` autoriza ese en lugar de crear uno nuevo, así que conserva los grupos en los que está y los permisos que ya tiene. Suele ser lo que quieres, porque una aplicación nueva no está en ningún grupo. Si `lark-cli` está instalado, `co auth feishu` lista los ID de aplicación que tiene configurados para que copies uno. Solo lee los ID: el secreto que los acompaña es una referencia al llavero, y copiarlo a un archivo en texto plano sería un paso atrás (#1497). No tienes que visitar ninguna consola para desarrolladores ni copiar nada. Empieza en Feishu y pasa a Lark por sí solo si tu organización está ahí, así que tampoco tienes que elegir nada antes.

Después añade el bot a un grupo y menciónalo con @, o envíale un mensaje directo.

```bash
co feishu check                  # says what is missing, if anything
```

`check` termina con código 3 y dice qué falta.

<details> <summary>Usar una aplicación que ya tienes</summary>

`co auth feishu` siempre crea una aplicación nueva, porque Feishu no tiene una API que liste las tuyas. Para usar una existente, configúrala a mano:

1. En [https://open.feishu.cn/app](https://open.feishu.cn/app) (Lark: [https://open.larksuite.com/app](https://open.larksuite.com/app)), activa la capacidad de **bot**.
2. En *Permissions*, añade `im:message.group_at_msg:readonly` (mensajes de grupo que mencionan al bot con @), `im:message:send_as_bot` (responder) y **`im:message.group_msg`**. Este último es el que permite al proceso de escucha leer lo que se perdió durante una desconexión; sin él, la recuperación no puede ejecutarse. Es un permiso sensible: deja que la aplicación lea todos los mensajes de los grupos en los que está. Añade `im:message.p2p_msg:readonly` si la gente va a escribirle directamente al bot.
3. En *Events*, elige **long connection** y suscríbete a `im.message.receive_v1`. No hace falta una URL de petición. Cada tipo de mensaje que trae se convierte en un registro de la bandeja de entrada con su propio `kind`: text, post, image, file, audio, media, sticker y los demás; los archivos y las imágenes conservan sus claves de recurso en `attachments`. Si quieres, suscríbete también a los eventos de chat que registra el proceso de escucha de WhatsApp, y llegarán igual:
   | Evento de Lark | `kind` en la bandeja | dirigido al bot |
   | --- | --- | --- |
   | `im.message.reaction.created_v1` | `reaction` (a un mensaje que esta bandeja conoce) | no |
   | `im.message.recalled_v1` | `recall` | no |
   | `im.chat.member.bot.added_v1` | `joined` | sí |
   | `im.chat.member.bot.deleted_v1`, `im.chat.member.user.added_v1` / `deleted_v1` / `withdrawn_v1`, `im.chat.updated_v1`, `im.chat.disbanded_v1` | `group-info` | no |
   `im.message.reaction.deleted_v1` e `im.message.message_read_v1` se confirman y se descartan. Cualquier otro evento deja en el log el `processor not found` del SDK, y Feishu lo reintenta; cancela esa suscripción. Lark no tiene un evento de edición de mensajes para bots, así que las ediciones no llegan.
4. Publícala en tu organización y escribe sus credenciales en `~/.co/keys.env`. `co env set` rechaza estos dos nombres por defecto, porque no puede comprobar de dónde salió un secreto de aplicación escrito a mano, así que indícale su origen:

   ```bash
   co env set FEISHU_APP_ID cli_xxx --from-console
   co env set FEISHU_APP_SECRET xxx --from-console --secret
   ```

   `--secret` cifra el valor en lugar de dejarlo en el archivo. O escríbelas con un editor:

   ```dotenv
   FEISHU_APP_ID=cli_xxx
   FEISHU_APP_SECRET=xxx
   # Lark uses its own pair
   LARK_APP_ID=cli_yyy
   LARK_APP_SECRET=yyy
   ```

</details>

## El directorio

```text
~/.co/inbox/feishu/
├── received.jsonl   every message received, one JSON line, appended, never deleted
├── sent.jsonl       every message sent, and every send that failed
├── done.jsonl       durable completion IDs, including messages handled without replying
├── queue.lock       short kernel lock for queue mutations (never delete lock files)
├── new/             messages nobody has taken yet, one file each
│   └── 1756808267-om_9f8e
├── cur/             taken but not yet replied; back to new/ after an hour
├── bad/             files that were in new/ but are not messages (a zero-byte file from a full disk); one log line each
├── log              the tool's own log: connected, reconnecting, send failed
├── listen.lock      held by the running listener (a kernel lock)
└── listen.pid       the running listener's pid, for you
```

La recepción, la finalización y la recuperación de mensajes caducados que vienen integradas se coordinan con el mismo bloqueo breve del kernel. La limpieza no puede colarse entre la marca de tiempo de la reserva y el cambio de nombre. La finalización se escribe en `done.jsonl` antes de sacar el mensaje de la cola, así que una reentrega no resucita un mensaje cuyo consumidor decidió callar a propósito. Eso registra la finalización sin fingir que se envió una respuesta. Los archivos de bloqueo se quedan en su sitio; el kernel libera la propiedad cuando un proceso termina.

Solo los archivos llamados `<arrival>-<id>` son de la herramienta. Cualquier otra cosa que caiga en `new/` (`.DS_Store`, el archivo de intercambio de un editor, una nota) se deja en paz: nunca se reserva, ni se limpia, ni se elimina.

El archivo de `new/` y la línea de `received.jsonl` son los mismos bytes:

```json
{"id":"om_9f8e","chat":"oc_a1b2","thread":null,"sender":"on_7c6d",
 "sender_name":"Eric Fu","text":"@OpsAgent look at today's failed deploys",
 "kind":"text","quoted":null,"mentioned":true,"at":"2026-09-02T10:31:07Z"}
```

`sender_name` es a quién pertenece ese ID, y queda vacío cuando la plataforma no tiene un nombre. La clave sigue siendo `sender`: un nombre no es único y puede cambiar.

`quoted` lleva el mensaje al que contesta una respuesta (`{"id", "sender", "text", "kind", "from_me"}`) y es `null` en los demás casos. `from_me` distingue una respuesta al bot de una respuesta a otra persona del mismo grupo, que son eventos distintos; `mentioned` lee el mismo valor.

El comportamiento descrito a continuación sobre tipos de mensaje, adjuntos y remitente con tipo requiere la preview opcional **1.9.3rc15**. Cuando esté publicada, instálala con `python -m pip install --upgrade 'connectonion==1.9.3rc15'`.

`kind` dice qué llegó: `text` para todo lo que se puede leer como palabras y, si no, el término de la propia plataforma: `image`, `sticker`, `audio` y los demás llegan con su tipo real. Feishu puede conservar un texto de relleno como `[file]`; para decidir cómo tratarlo usa `kind`, no ese texto. Una publicación enriquecida con archivos o imágenes tiene `kind: post`; una que solo lleva texto es `text`.

Los mensajes de Feishu y Lark incluyen además los campos opcionales `attachments` y `sender_ids` cuando la plataforma los envía. Se conservan en la cola, en `receive` y en `consume` sin necesidad de `listen --raw`:

```json
{
  "kind": "file",
  "attachments": [
    {
      "type": "file",
      "key": "file_v3_example",
      "name": "receipts.zip"
    }
  ],
  "sender_ids": {
    "union_id": "on_example",
    "open_id": "ou_example"
  }
}
```

`attachments` contiene las referencias a los recursos originales, incluidas la lista de archivos aparte y las imágenes incrustadas de las publicaciones enriquecidas. Cada elemento tiene `type` y `key`, además de `name` cuando está disponible. Los tipos son `file`, `image`, `audio`, `media` o `folder`; una referencia a una carpeta no es un archivo descargable. Las referencias repetidas al mismo tipo y clave aparecen una sola vez por mensaje. Solo se exponen estos campos de metadatos, no otros datos del proveedor. El proceso de escucha registra un ZIP como archivo; no descarga, extrae, sube ni ejecuta su contenido. De esos pasos, y de la validación correspondiente, se encarga el programa que lo consume.

El consumidor de bandeja integrado en el Host también pasa al agente el registro JSON normalizado cuando el mensaje no es de texto o lleva adjuntos. Los mensajes de solo texto mantienen su entrada de texto habitual. Así, las claves originales de los adjuntos siguen disponibles en el último paso, la entrada del agente, sin exponer `raw` ni cambiar los permisos del remitente.

`chat` es de dónde vino; responde ahí y la respuesta aparecerá junto a la pregunta. `sender` mantiene su preferencia por `union_id` y recurre a `open_id`; una respuesta del historial puede traer solo uno de los dos. `sender_ids` etiqueta los identificadores que realmente llegaron, así que una aplicación con vínculos propios de cada app puede comprobar `sender_ids.open_id` sin cambiar sus claves actuales. No trates el ID de otra app como si fuera el vínculo de la misma. `mentioned` indica si se mencionó al bot con @ (siempre es true en un mensaje directo). No se guarda nada más de Feishu salvo que arranques `listen --raw`, así que los títulos de grupo y las tarjetas de contacto nunca llegan a un prompt por accidente.

La recuperación del historial consulta las conversaciones que este proceso de escucha ya había registrado, incluida una recordada justo antes de que se interrumpiera la primera escritura del diario. Conserva el ID, la marca de tiempo, el tipo y las referencias a adjuntos del mensaje original, y usa la misma deduplicación de la bandeja. Una bandeja nueva no descubre ni importa chats antiguos automáticamente; una migración tiene que establecer de forma explícita sus conversaciones conocidas y el límite de recuperación.

No necesitas los comandos de más abajo para consumirla:

```bash
ls ~/.co/inbox/feishu/new/                # how many are waiting
tail -f ~/.co/inbox/feishu/received.jsonl # watch live
grep on_7c6d ~/.co/inbox/feishu/received.jsonl | jq -r .text
co feishu receive --no-start -t 0       # claim with a fresh visibility timestamp
co feishu done MESSAGE_ID              # finish durably without sending a reply
```

El directorio predeterminado sigue a `$AGENT_CONFIG_PATH`, normalmente `~/.co`. Un segundo conjunto de aplicaciones tiene su propia raíz: `CO_INBOX_HOME=~/.co/inbox-ops co feishu listen`. La variable mueve toda la raíz y no un solo canal, porque mover uno y dejar los demás solo producía equipos configurados a medias.

## Los verbos

```bash
co feishu listen                 # hold the connection, write the directory; Ctrl-C stops
co feishu receive                # block until a message arrives, take it, print it as one JSON line
co feishu receive -t 300         # give up after 5 minutes (exit 124, like timeout(1)); -t 0 looks once
co feishu send oc_a1b2 "all green"
echo "all green" | co feishu send oc_a1b2          # text from stdin, like mail
co feishu reply om_9f8e "fixed"                     # back to the chat and thread that message came from
co feishu done om_9f8e           # took it, decided not to answer; do not bring it back
co whatsapp edit om_9f8e "the corrected text"   # replace a message this account sent
co whatsapp delete om_9f8e       # delete a message for everyone
co feishu check                  # credentials, connectivity, listener, unread; exit 3 on a problem
co feishu ls                     # unread: id, chat, sender, text
co feishu log -f                 # the tool's log, following
co feishu listen --raw           # also keep Feishu's own payload on each received.jsonl line
co feishu receive --no-start     # wait for a message but never start a listener (a cron job, a test)
co feishu consume -- ./answer.sh   # the loop: receive, run the command, reply with its stdout
```

`receive` toma un mensaje que ya está en la cola sin necesitar un proceso de escucha; cuando la cola está vacía, arranca un `listen` en segundo plano si no hay ninguno, así que no tienes que acordarte de ningún daemon. Si ese proceso termina enseguida (falta el SDK, la plataforma rechazó las credenciales), `receive` y `consume` imprimen el motivo del log y terminan con su mismo código: 3 cuando tiene que actuar una persona, 1 en los demás casos. Si el proceso de escucha muere más tarde, mientras `receive` espera, se detecta en menos de un segundo y no al agotarse el tiempo. Usa `listen` en primer plano para verlo trabajar o con un gestor de servicios; hay un proceso de escucha por directorio. Un segundo `listen` en el mismo directorio dice `already listening (pid N)` y termina con código 1.

Los códigos de salida son los mismos en todos los verbos:

| código | significado | qué hacer |
| --- | --- | --- |
| 0 | hecho |  |
| 1 | la plataforma o el proceso de escucha lo rechazó; su propia frase está en stderr | léela; `log` tiene la misma línea |
| 2 | uso incorrecto: opción desconocida, nada que enviar | `co feishu <verb> --help` |
| 3 | sin configurar: falta una credencial, el SDK o la capacidad de bot | `check` dice qué falta |
| 124 | `receive -t N` no vio nada en N segundos | igual que `timeout(1)` |

`listen` nunca imprime un traceback. Cuando Feishu rechaza las credenciales, escribe una línea (`Feishu refused the credentials: 10003 invalid param`), remite a `log`, libera el bloqueo y termina con código 1, sin intentar la conexión persistente: un par que Feishu acaba de rechazar no puede conectarse, y los reintentos del propio SDK esconderían el rechazo tras líneas de `connect failed` cada dos minutos.

`reply ID` solo necesita el ID: el chat y el hilo se leen de `received.jsonl`. Se niega a contestar dos veces el mismo mensaje salvo que pases `--again`, así que un bucle que se repite no puede publicar por duplicado. Un mensaje tomado que ni se contesta ni se marca con `done` vuelve a `new/` al cabo de una hora, porque se supone que su consumidor murió; `done` es la forma en que un consumidor dice que eligió callar. `done` rechaza un ID que esta bandeja nunca recibió (código 1, `Next: co feishu ls`): de lo contrario, el ID quedaría registrado como terminado y el mensaje real con ese ID se descartaría el día que llegara. `send` y `reply` imprimen el ID que Feishu le dio al mensaje nuevo y, si se rechaza, terminan con código 1 y el motivo de la propia Feishu.

### Enviar a una persona o a un grupo por su nombre

`send` acepta a quien te hayan pedido que escribas, no solo un ID de chat (#3000):

```bash
co feishu send alex@example.com "Hello"        # an email
co feishu send +61412345678 "Hello"            # a phone; +country code outside mainland China
co feishu send "Ops Room" "Deploy done"        # a group the bot is in, by its exact name (any case)
co feishu send on_7c6d "Hello"                 # a person's id, the `sender` of a received message
co feishu send ou_4f2a "Hello"                 # an open id, as other tools print it
co feishu send oc_a1b2 "Hello"                 # a chat id, as before
co feishu send Alex "Hello"                    # a saved contact (below)
```

Este es el orden: un ID o un correo se usa tal cual; luego se prueba un contacto guardado; luego se busca lo que tenga forma de número de teléfono; cualquier otra cosa es un nombre de grupo. Si un nombre no coincide con nada, o hay dos grupos con el mismo nombre, lo rechaza con los ID entre los que elegir y no envía nada. `sent.jsonl` registra el ID al que llevó el nombre.

Para encontrar personas y grupos sin enviar nada:

```bash
co feishu lookup alex@example.com     # → on_… (the id send takes); exit 1 if the bot cannot see them
co feishu groups                      # every group the bot is in: chat id, name, "external" for a shared group
co feishu contacts add Alex alex@example.com
co feishu contacts add "Sam Lee" +61412345678   # the number is looked up once, now
co feishu contacts add Ops oc_a1b2
co feishu contacts ls
co feishu contacts rm Alex
```

`groups` le pregunta a Feishu, así que lista también los grupos en los que aún no ha escrito nadie; `chats` lista solo las conversaciones de las que esta bandeja ha recibido mensajes. Los contactos son nombres locales en `~/.co/inbox/feishu/contacts.json`; en Feishu no cambia nada, y `co lark` guarda los suyos.

Qué necesita cada uno aparte de los permisos que concede `co auth`:

| para | permiso | sin él |
| --- | --- | --- |
| enviar a un correo o a un ID | ninguno |  |
| buscar o enviar a un número de teléfono, guardar un teléfono como contacto | `contact:user.id:readonly` | se rechaza, con el permiso que falta y un enlace que lo concede |
| `groups`, enviar a un grupo por su nombre | `im:chat:readonly` | lo mismo |

El enlace es la misma página de un clic que `check` imprime para la recuperación del historial: apruébala y ejecuta el comando otra vez. Si Feishu dice que una persona existe pero el bot no puede verla, está fuera del alcance de contactos de la app (Developer Console > Permissions). Si el bot no puede escribirle (error 230013), está fuera de su disponibilidad (App Release > Version Management), y el rechazo lo dice.

### Cambiar un mensaje después de enviarlo

`edit` sustituye el texto de un mensaje que envió esta cuenta; `delete` elimina uno para todos. Ambos aceptan el ID que imprimieron `send` o `reply`.

```bash
ID=$(co whatsapp send 61400000000@s.whatsapp.net "deploy finished at **14:02**")
co whatsapp edit "$ID" "deploy finished at **14:20**"
co whatsapp delete "$ID"
```

WhatsApp marca una edición como tuya y lo comprueba, así que **solo puedes editar tus propios mensajes**; si intentas editar uno que recibiste, te lo dice en vez de informar de un ID incorrecto. `delete` también sirve para el mensaje de otra persona cuando esta cuenta es administradora de ese grupo; eso lo decide WhatsApp, que da su propio motivo cuando se niega.

**De momento, solo en WhatsApp.** `co feishu edit`, `delete` y `react` (y los mismos verbos en `co lark`) comprueban si el proveedor lo admite antes de pedir credenciales y terminan con código `1` y `co feishu <verb> is not implemented. WhatsApp is the only provider with it so far; Feishu and Lark have the endpoint for it (...) and nobody has wired it up. Next: co feishu send`, para que una función que falta nunca parezca un ID incorrecto o unas credenciales ausentes.

### Markdown, no texto plano

`send`, `reply` y `edit` leen su texto como Markdown y lo traducen a las marcas propias de WhatsApp, porque quien escribe el texto suele ser un modelo, y un modelo escribe Markdown. Sin traducir, `**ready**` llega con los asteriscos puestos.

| escribes | llega como |
| --- | --- |
| `**ready**` | *ready* en negrita |
| `*maybe*` | *maybe* en cursiva |
| `~~dropped~~` | dropped tachado |
| `# Deploy failed` | *Deploy failed* en negrita |
| `- one` | one |
| `[the run](https://…)` | the run: https://… |

No se convierte nada de lo que esté dentro de un bloque de código o entre `` `backticks` ``. `--plain` envía los caracteres exactamente como los escribiste.

Feishu y Lark muestran Markdown por sí mismos, así que ahí no se traduce nada: `send` y `reply` salen como un mensaje `post` con un único elemento `md`, y la negrita, la cursiva, las listas, los enlaces y los bloques de código llegan con formato. Las tablas no forman parte del elemento `md` de Feishu; una tabla `| a | b |` llega como sus líneas de texto. `--plain` envía un mensaje `text`, con los caracteres exactamente como los escribiste.

## Tu propio agente, sin opciones

Indica qué canales contesta el agente en `~/.co/host.yaml`, junto al nombre y el nivel de confianza que ya guarda ahí:

```yaml
name: oo
trust: open
listen:
  feishu:
    chats: [oc_a1b2]      # absent or empty = every group the bot is in
    mention_only: true    # a group needs an @; a direct message is already one
  lark: {}
```

Después arráncalo como siempre:

```bash
co ai                     # answers the channels in the file
co server                 # so does a deployed Host
```

La línea de comandos sirve para saltarse ese archivo en una ejecución, no para configurarlo: `co ai --listen lark` contesta esta vez solo a Lark, y `co ai --no-listen` no contesta a nada. Un canal indicado en la línea de comandos sigue tomando sus opciones del archivo. Un canal desconocido, o un `host.yaml` que no se puede interpretar, detiene el arranque y dice cuál es el problema, porque un agente al que nadie puede llegar parece, por lo demás, exactamente igual que uno que funciona.

Cada conversación mantiene su propia sesión, así que una pregunta posterior recuerda la anterior, y dos hilos de un mismo grupo no se mezclan entre sí. Un chat nunca ve los mensajes de otro: un chat nuevo empieza desde el prompt de sistema, no desde el último chat que habló. En un Host, el turno se registra en `.co/session_results.jsonl` junto a los interactivos, con `via: feishu` y el remitente.

En la 1.8.5, cualquiera que pueda dirigirse al bot puede darle órdenes. Una aplicación creada por ti está limitada a tu organización y a los grupos a los que se invitó al bot, así que se trata de tu empresa, no de internet. Las listas de remitentes permitidos llegan en la 1.9.

Ambos vigilan el proceso de escucha del que dependen, igual que `receive`. Si muere, se reinicia. Si termina con código 3 (falta un SDK, la plataforma rechazó un token), se informa una vez con su motivo, `feishu: the listener exited 3: …`, y ese canal deja de contestarse hasta que lo arregles y reinicies; la interfaz web, los demás canales y el propio Host siguen. Si termina de cualquier otra forma y no consigue reiniciarse, se informa una vez y se vuelve a intentar cada minuto; mientras tanto se siguen contestando los mensajes que ya están en la cola.

## Cualquier otro agente, dos líneas

```bash
m=$(co feishu receive)                       # {"id":"om_9f8e","chat":"oc_a1b2","text":"...",...}
echo "done, all green" | co feishu reply om_9f8e
```

O deja que la herramienta ejecute el bucle por ti:

```bash
co feishu consume -- claude -p                 # one claude per message; its stdout is the reply
co feishu consume -- codex exec -
co feishu consume -- ./answer.sh
```

`consume` ejecuta el comando con el JSON del mensaje en stdin y estas variables: `CO_PROVIDER`, `CO_CHAT`, `CO_THREAD`, `CO_SENDER`, `CO_MSG_ID` y `CO_CHAT_DIR` (un directorio por chat donde el comando puede guardar su propio estado). Si stdout no está vacío, se envía como respuesta y el mensaje queda terminado. Un stdout vacío con código 0 significa que el comando elige callar: también queda terminado y se anota en `log`. Un código distinto de cero, o una respuesta que Feishu rechazó, no envía nada, se informa en stderr con el ID del mensaje mientras el bucle continúa y deja el mensaje como tomado: vuelve a `new/` en una hora, igual que con un consumidor que murió, así que un fallo pasajero se reintenta y una pregunta nunca se consume en silencio. Un comando que no se puede ejecutar en absoluto (`./answer.sh` sin permiso de ejecución) se rechaza con código 2 antes de tomar ningún mensaje.

`consume` se llamaba `serve` en la 1.8.5b1 y el nombre antiguo ha desaparecido, sin alias: este proyecto no publica comandos ocultos, y `serve` fue público unas horas en una beta opcional. Se renombró porque aquí nada sirve nada: toma mensajes de una cola y entrega cada uno a un comando, que es lo que este diseño llama consumidor en todas partes, y también como lo llama `lark-cli event consume`. Un verbo que otro agente puede adivinar vale más que uno que hay que explicarle.

`consume` ejecuta los comandos de uno en uno, porque los comandos escritos para él siempre se han ejecutado solos y algunos no se pueden ejecutar dos veces a la vez con seguridad. `--workers N` contesta N conversaciones a la vez; los mensajes de una misma conversación mantienen el orden sea cual sea N.

Mientras un comando está en marcha, `consume` lo va indicando, así que la hora se cuenta desde la última señal de vida y no desde que se tomó el mensaje. Un comando que tarda noventa minutos no se interrumpe; si su proceso murió, el mensaje se ofrece al siguiente consumidor, como antes. Un mensaje que se ha entregado cuatro veces sin terminar nunca se da por terminado con una línea `gave up` en el log: algo en él hace fallar a quien lo toma, y volver a entregarlo solo haría fallar también al siguiente consumidor, cada hora, para siempre.

## Qué hace la herramienta por ti

- Confirma a Feishu dentro de su ventana de tres segundos, porque en el manejador solo escribe los dos archivos; el agente se ejecuta en otra parte.
- Escribe la línea del log y el archivo de la cola antes de confirmar, así que un fallo posterior a la confirmación no pierde nada.
- Descarta por su ID, comparándolo con el log, los mensajes que se vuelven a entregar, así que un duplicado se descarta también después de un reinicio.
- Devuelve a `new/` al cabo de una hora un mensaje tomado y sin contestar, así que un consumidor que murió a mitad de tarea no lo hace desaparecer.
- Se reconecta por su cuenta y escribe cada intento en `log`.
- Reintenta tres veces, con esperas crecientes, un envío frenado por el límite de peticiones. Feishu permite cinco mensajes por segundo y grupo, compartidos con todos los bots de ese grupo.
- Pide un token de organización nuevo cuando Feishu dice que el guardado ya no vale, así que cambiar el secreto de la app en la consola no hace que `consume` falle en todas las respuestas hasta que pasen las dos horas del token antiguo.
- Mantiene un solo proceso de escucha por directorio con un bloqueo que guarda el kernel: un proceso muerto con SIGKILL, o un reinicio, no retiene nada, así que el siguiente `receive` arranca uno nuevo en vez de esperar a un pid que ya no existe.
- Trata una reentrega como la recuperación que es. Si la línea del log se escribió pero el archivo de la cola no (un fallo entre ambos), el mensaje reentregado se pone en la cola y no se descarta como duplicado; solo es duplicado un mensaje que está en cola, tomado o contestado.
- Hace que `reply --again` sea una segunda publicación de verdad. Feishu limita cada clave de respuesta a una publicación por hora; un reintento del mismo texto la reutiliza y se descarta, mientras que `--again` usa una clave nueva y llega.

## La cuota de API de la edición gratuita

Desde noviembre de 2024, la edición gratuita de Feishu (基础免费版) limita **todas las apps propias de una organización, en conjunto, a 10 000 llamadas contabilizadas a la API al mes**, y rechaza las llamadas contabilizadas durante el resto del mes cuando se agotan (error `99991403`). Las ediciones de pago eliminan ese límite. Feishu subió el tope gratuito a 1 000 000 en junio de 2026 como cambio por tiempo limitado; la consola de administración (管理后台 > 费用中心 > 权益数据) muestra el número que se te aplica hoy.

Lo que gasta esta herramienta, según la lista de la propia Feishu sobre lo que cuenta:

| llamada | ¿cuenta? | cuándo |
| --- | --- | --- |
| recibir un mensaje por la conexión persistente | no (suscripción a eventos) | cada mensaje |
| `tenant_access_token` | no (autenticación) | cada proceso, como máximo una vez |
| `bot/v3/info` | sí | una vez por cada arranque de `listen` y por cada `check` |
| `messages/{id}/reply`, `messages` (envío) | sí | una vez por cada `reply` o `send` |
| `contact/v3/users/batch_get_id` | sí | una vez por cada `lookup`, por cada `send` a un teléfono y por cada `contacts add` de un teléfono |
| `im/v1/chats` | sí | una vez por cada 100 grupos, en cada `groups` y en cada `send` a un nombre de grupo |

Así que 10 000 al mes son 10 000 respuestas, y escuchar no cuesta nada. No ejecutes `check` cada cierto tiempo: así es como otros gastaron todo el mes en una semana, con un bot que se comprobaba a sí mismo cada minuto.

## Lark

`co lark` es la misma herramienta con tres diferencias: el dominio es `open.larksuite.com`, las credenciales son `LARK_APP_ID` y `LARK_APP_SECRET`, y el directorio es `~/.co/inbox/lark/`. Todos los verbos, opciones, archivos y códigos de salida anteriores son idénticos. Una organización en Feishu y otra en Lark son dos aplicaciones con dos directorios; no comparten nada. Los mensajes de error nombran la plataforma con la que hablas, así que a quien usa `co lark` nunca se le envía a la consola de Feishu.

## Mantenerlo en marcha

`receive`, `consume`, `co ai` y un Host reinician un proceso de escucha que murió, así que un bucle consumidor basta en la mayoría de los casos. Para mantener la conexión haya o no alguien consumiendo, ejecuta `listen` con el gestor de servicios que ya tengas. En macOS:

```xml
<!-- ~/Library/LaunchAgents/ai.openonion.co-feishu-listen.plist -->
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>ai.openonion.co-feishu-listen</string>
  <key>ProgramArguments</key><array><string>/usr/local/bin/co</string><string>feishu</string><string>listen</string></array>
  <key>KeepAlive</key><true/>
  <key>StandardErrorPath</key><string>/tmp/co-feishu-listen.err</string>
</dict></plist>
```

```bash
launchctl load ~/Library/LaunchAgents/ai.openonion.co-feishu-listen.plist
```

En Linux, el equivalente es una unidad de `systemd --user` con `Restart=always`. En ambos casos el proceso lee `~/.co/keys.env` por sí mismo, así que la unidad no lleva secretos. El proceso de escucha no escribe nada en stdout; su actividad está en `log`.

## Las actualizaciones llegan al proceso de escucha

Un proceso de escucha en marcha conserva el código con el que arrancó, así que después de una actualización se reinicia sin moverse de sitio en cuanto no hay ningún envío en curso, y `check` muestra las dos versiones mientras difieren. Un proceso arrancado antes de que se registraran las versiones no puede hacerlo; sustitúyelo con un comando:

```bash
co feishu listen --restart     # stop the running listener, start a background one on the installed code
```

Los detalles son los mismos para todos los proveedores; consulta [WhatsApp: las actualizaciones llegan al proceso de escucha](whatsapp.md#upgrades-reach-the-listener).

## Qué no hace

No decide quién puede darle órdenes a un agente. El permiso `group_at_msg` de Feishu ya limita lo que llega al bot a los mensajes que lo mencionan con @; cualquier control más fino, como una lista de remitentes permitidos, corresponde a lo que consuma el directorio. No transporta imágenes, archivos ni tarjetas (un mensaje que no es de texto llega como su tipo entre corchetes, `[image]`), y no transmite respuestas parciales.

Los mensajes son texto plano en disco, en un directorio que solo tú puedes leer. El log crece; rótalo con `logrotate` como cualquier otro.

## Aceptación de la integración en la 1.8.5

La implementación se está integrando sobre la versión estable 1.8.4. Las pruebas sintéticas cubren la finalización duradera después de callar, la reentrega tras una escritura parcial, los finales de JSONL cortados, las colisiones de ID inseguras y una limpieza que compite con la marca de tiempo de la reserva. Tanto receive como ls ponen en cuarentena un archivo sin leer mal formado; los mensajes válidos siguen disponibles. Las escrituras en la cola y el log se vuelcan a disco antes de que la entrega devuelva el control.

La entrega real por el canal y el comportamiento del proveedor durante un corte de red siguen siendo criterios de aceptación aparte. Las pruebas de concurrencia locales no demuestran que Feishu conserve los eventos durante una desconexión de duración arbitraria. No detengas ningún proceso de escucha ni automatización de sondeo existente solo para ejecutar una prueba sintética.

## Recuperar un proceso de escucha desconectado

La versión candidata concilia el historial al arrancar y después de una reconexión del SDK. Usa solo las conversaciones ya registradas en esta bandeja; no descubre ni importa todos los chats a los que puede acceder el bot. La primera ejecución fija un nuevo límite del historial en el momento en que arranca el proceso de escucha. Conserva `recovery.json` junto con la bandeja cuando reinicies: si lo eliminas, pierdes ese límite de recuperación.

Cada página del historial pasa por la misma deduplicación por ID de mensaje y los mismos registros duraderos de finalización que los eventos de WebSocket. Una pasada correcta hace avanzar el punto de control. Una página fallida, un permiso denegado o un fallo de almacenamiento lo deja igual, y se reintenta en la siguiente reconexión o reinicio, nunca con un temporizador, porque cada página del historial es una llamada a la API que gasta la cuota de la organización. Una ejecución hace como máximo 40 llamadas, empezando por las conversaciones más recientes, y como máximo 2 páginas (100 mensajes) por conversación. Una conversación que Lark rechaza (230001 contenedor no válido, 230002 el bot no está en el chat) se registra una vez y se omite; las demás se recuperan igualmente. Solo un ID de hilo real (`omt_…`) se lee como hilo. `co lark check` informa de un fallo de recuperación pendiente.

**Otro cliente con la misma app.** Lark entrega cada evento a una sola conexión persistente por app_id. Si un segundo proceso (otro equipo, un script antiguo) se conecta como el mismo bot, se lleva en silencio una parte de los mensajes. Cuando una recuperación encuentra un mensaje dirigido al bot que se envió mientras este proceso de escucha estaba conectado, registra `WARNING message <id> reached the bot but not this listener — another client may be connected with this app_id`, y `co lark check` lo muestra. El mensaje en sí lo entrega la recuperación; la solución es detener el otro cliente. Este trabajo se hace fuera del callback de WebSocket para que leer el historial no retrase las confirmaciones de los eventos en vivo.

La recuperación necesita el permiso de bot **`im:message.group_msg`** y acceso a cada conversación conocida. Sin él, cada pasada falla con `230027 … need scope: im:message.group_msg`, el punto de control se mantiene en lugar de avanzar, y `co <provider> check` imprime un enlace que lo concede: un clic, sin Developer Console. Una aplicación creada con `co auth` lo pide desde el principio.

La recuperación de grupos solo admite mensajes que mencionan a este bot; no convierte en trabajo para el agente las conversaciones de grupo que no le incumben. Los chats directos conocidos conservan su comportamiento de mensaje directo. Los hilos conocidos y los descubiertos en el historial se paginan por separado. No se puede prometer la recuperación de mensajes de conversaciones que la bandeja nunca ha visto, de mensajes eliminados ni del historial que el proveedor ya no ofrece. Estos límites también se aplican a `co feishu`.

Medido en una organización real de Lark el 15 de septiembre de 2026: se detuvo el proceso de escucha, se publicó un mensaje durante un corte de 90 segundos y se reinició el proceso. Resultado: `history recovery complete: 1 new message(s)`, el mensaje en la cola exactamente una vez y ninguna línea `received` de WebSocket para él, así que lo entregó la recuperación y no una reentrega de la plataforma. La pérdida del 8 de septiembre que dio origen a este criterio se explica por el permiso que faltaba, descrito arriba, que ninguna vía de configuración concedía entonces. Consulta [la ejecución](https://github.com/openonion/connectonion/blob/main/docs/acceptance/1.8.5/lark-live-2026-09-15.md).

Lo que no se afirma: esa ejecución reprodujo un proceso de escucha detenido y otro congelado, no un transporte interrumpido cuyas reconexiones se rechazan. Lo que demuestra es que, cuando la plataforma no vuelve a entregar, la recuperación sí lo hace.
