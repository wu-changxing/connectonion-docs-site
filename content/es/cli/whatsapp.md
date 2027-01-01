---
title: "CLI de WhatsApp (WhatsApp CLI): enviar y recibir mensajes"
description: "WhatsApp CLI no oficial: envía y lee mensajes con co whatsapp desde la terminal. Vincula un número dedicado desde tu teléfono y recibe mensajes en JSON."
heading: "CLI de WhatsApp para agentes de IA (`co whatsapp`)"
source: "297eff162af1"
anchors: ["stable-commands-198post1", "linked-device-cli-compared-with-the-whatsapp-cloud-api", "why-not-the-official-api", "setup", "the-directory", "which-message-a-reply-answers", "photos-documents-and-voice-notes", "joining-a-group-its-earlier-messages", "groups-find-the-chat-id", "groups-when-the-bot-answers", "sending-needs-the-listener-running", "upgrades-reach-the-listener", "a-new-person-check-the-number-save-a-name-then-send", "reading-a-chat-back-your-own-side-included", "sending-photos-and-files", "answer-every-message-with-a-program", "the-protocol-snapshot", "environment", "preview-199a12", "sending-to-a-group-by-its-name", "mentioning-someone-in-a-group", "voice-notes-as-text", "large-file-downloads", "process-messages-without-replying", "frequently-asked-questions", "is-there-a-whatsapp-cli", "can-claude-code-or-codex-use-a-whatsapp-cli", "can-i-send-a-whatsapp-message-from-the-command-line-on-linux-or-mac", "is-there-a-ban-risk", "can-it-work-in-groups", "what-was-checked"]
---

Con la WhatsApp CLI de ConnectOnion, `co whatsapp`, envías texto, imágenes y archivos y lees los mensajes nuevos de chats individuales y grupos. Puedes usarla tú desde la terminal o llamarla desde un script o un agente de IA. Cada mensaje recibido queda guardado como una línea en un registro y como un archivo en una cola.

`co whatsapp` es un cliente no oficial basado en neonize y whatsmeow. Funciona como WhatsApp Web: necesitas un teléfono para vincular el equipo, que después se conecta directamente a WhatsApp. No usa la Cloud API de Meta y los mensajes no pasan por OpenOnion.

Antes de vincular un número, lee el [riesgo de bloqueo](#linked-device-cli-compared-with-the-whatsapp-cloud-api). Meta bloquea los números que automatizan el uso de una cuenta personal, así que vincula únicamente un número dedicado.

```bash
pip install 'connectonion[whatsapp]'
co whatsapp listen                               # after installing libmagic; scan the QR code
co whatsapp send +61412345678 "The backup finished"   # run this and the next line in a second terminal
co whatsapp receive -t 60
```

`send` y `reply` envían el mensaje al instante, sin pedir confirmación. Para archivos adjuntos y scripts, consulta [cómo enviar un mensaje de WhatsApp desde la línea de comandos](/es/guides/send-whatsapp-message-command-line). Para que un agente lea y conteste los mensajes, consulta [Claude Code y WhatsApp](/guides/claude-code-whatsapp) (en inglés).

## Comandos de la versión estable (1.9.8.post1)

| Comando | Qué hace |
|---|---|
| `co whatsapp listen` | Vincula el número con un código QR o con un código de emparejamiento mediante `--phone`, y mantiene la conexión. |
| `co whatsapp check` | Comprueba el dispositivo vinculado, la conexión y el proceso de escucha sin enviar nada. |
| `co whatsapp ls` | Muestra los mensajes sin leer y los deja en la cola. |
| `co whatsapp receive` | Saca el siguiente mensaje de la cola y lo muestra como una línea JSON. |
| `co whatsapp send` | [Envía texto, una foto o un archivo](/es/guides/send-whatsapp-message-command-line) a un ID de chat, a un contacto guardado o a un número de teléfono. |
| `co whatsapp reply` | Responde a un mensaje recibido en el mismo chat. |
| `co whatsapp edit` | Cambia el texto de un mensaje que envió esta cuenta. |
| `co whatsapp delete` | Elimina un mensaje para todos los participantes del chat. |
| `co whatsapp react` | Añade una reacción a un mensaje. |
| `co whatsapp done` | Marca un mensaje recibido como gestionado, sin responder. |
| `co whatsapp chats` | Muestra los chats que ha registrado esta bandeja de entrada, con sus ID. |
| `co whatsapp log` | Muestra los mensajes recibidos en JSON; usa `--chat` para leer una sola conversación. |
| `co whatsapp lookup` | Comprueba si un número tiene WhatsApp, sin avisar a la persona. |
| `co whatsapp download` | Descarga la foto, el vídeo, la nota de voz o el documento de un mensaje recibido. |
| `co whatsapp group create`, `group add` | Crea un grupo o añade personas a un grupo que administra esta cuenta. |
| `co whatsapp contacts add`, `ls`, `rm` | Guarda, muestra o elimina nombres locales para números de teléfono. |
| `co whatsapp consume` | Ejecuta tu programa por cada mensaje recibido y envía su salida como respuesta. |

Ejecuta `co whatsapp <command> --help` para ver las opciones de un comando. Las funciones exclusivas de la versión preliminar están en [Versión preliminar (1.9.9a12)](#preview-199a12).

## Lee esto antes de vincular un número

**Riesgo de bloqueo.** `co whatsapp` es un cliente no oficial. Vincula un **dispositivo adicional** mediante neonize y whatsmeow, con el mismo mecanismo que WhatsApp Web: la cuenta sigue en el teléfono, y este pasa a ser uno de los cuatro dispositivos adicionales que permite. Antes de escanear nada, conviene conocer dos consecuencias.

**Usa un número dedicado a esto.** Nunca un número personal, nunca el número principal de un empleado. Un dispositivo vinculado ve todos los chats en los que está el número, así que apuntarlo a un número personal hace pasar por tu cola las conversaciones privadas de esa persona y, si le conectas un agente, por un modelo. Compra una SIM o usa un teléfono que te sobre.

**Las condiciones de WhatsApp no lo contemplan.** El uso automatizado del cliente de consumo va contra la Business Messaging Policy, y Meta bloquea números por ello. Nadie puede prometerte que un número sobreviva. Es el precio de lo único que la API oficial no puede hacer, y por eso es un extra que eliges instalar y no algo que venga por defecto.

## Por qué no la API oficial

La WhatsApp Cloud API es la vía admitida y es realmente mejor, hasta que necesitas grupos. No puede unirse a un grupo que creó una persona; no existe ningún endpoint para unirse. Solo puede crear grupos ella misma, con un tope de 8 participantes, y para crearlos hace falta una Official Business Account, que se concede por méritos y se solicita a través de un proveedor de soluciones. Si lo que quieres es "un bot que está en el grupo de clientes que ya tenemos y contesta cuando lo mencionamos con @", la Cloud API no tiene forma de hacerlo. Esto sí.

Siempre que puedas, usa la Cloud API: mensajes individuales con clientes, notificaciones y cualquier cosa que ofrecerías a tus propios usuarios.

## Configuración

```bash
pip install 'connectonion[whatsapp]'

# …and libmagic, which the extra cannot install for you:
brew install libmagic        # macOS
apt install libmagic1        # Debian/Ubuntu
dnf install file-libs        # Fedora/RHEL
pip install python-magic-bin # Windows (this one does bundle the library)

co whatsapp listen
```

El extra instala neonize, que importa `python-magic`, un *binding* de la biblioteca del sistema `libmagic`. pip instala el binding; la biblioteca a la que se enlaza viene del sistema operativo. Por eso `pip install 'connectonion[whatsapp]'` termina bien y el primer `co whatsapp listen` se detiene igualmente, nombra libmagic e indica el comando para tu plataforma. Instálala una vez y no volverá a pasar.

En la terminal aparece un código QR. En el teléfono, **Ajustes → Dispositivos vinculados → Vincular un dispositivo**, y escanéalo. La vinculación se guarda en `~/.co/inbox/whatsapp/session.db` (o donde apunte `WHATSAPP_SESSION`), y ese archivo *es* el dispositivo vinculado: si lo copias, has copiado el dispositivo; si lo eliminas, el dispositivo queda desvinculado. Se crea con modo 0700, como el resto de la bandeja de entrada.

**¿No estás delante de esa pantalla?** El código QR cambia cada 20 segundos más o menos y hay que verlo. En su lugar, pide un código con el número del teléfono que lo va a vincular:

```bash
co whatsapp listen --phone +61412345678
```

```text
Pairing code: H7J4-6CTZ
On the phone with +61412345678: WhatsApp > Settings > Linked devices > Link a device > Link with phone number instead, then type the code. It lasts a few minutes.
```

El código se puede enviar como texto plano a quien tenga el teléfono. Si WhatsApp se niega a emitirlo, por ejemplo porque el número no tiene cuenta, `listen` se detiene con el código de salida 3 y el motivo de WhatsApp. `--phone` no se puede combinar con `--restart`, porque el código se muestra en primer plano.

```bash
co whatsapp check                # says what is missing, if anything
```

`check` sale con 3 y nombra lo que falta: el extra, un dispositivo sin vincular o una implementación del protocolo incluida tan antigua que puede empezar a fallar.

## El directorio

```
~/.co/inbox/whatsapp/
├── received.jsonl      every message ever received
├── sent.jsonl          every reply
├── own.jsonl           what the account owner typed on their phone (a record, never queued)
├── new/                unread, one file each
├── cur/                taken by a consumer
├── outbox/             replies waiting for the listener (see below)
├── media/              photos, documents and voice notes, as they arrived
├── session.db          the linked device
├── contacts.json       names you saved with `contacts add`
└── log
```

Todos los demás proveedores usan la misma estructura de directorio. La [referencia de la CLI de Feishu](/es/cli/feishu) documenta los comandos en detalle, y aquí se comportan igual.

`chat` es el JID del grupo (`1203630000000@g.us`) en un mensaje de grupo y el JID de la otra persona (`447700900123@s.whatsapp.net`) en uno directo, así que en ambos casos `reply` llega adonde se hizo la pregunta.

### A qué mensaje contesta una respuesta

Una respuesta recibida lleva `quoted` (ID, remitente, texto, tipo, `from_me`) y, justo después de su `text`, un `reply_to` de una línea:

```json
{"text":"Yes please","reply_to":"↩ replying to you: \"Cover for the launch video, v2\" (id 3EB0COVER)", …}
```

Una reacción dice `↩ reacting to …` con el texto del mensaje al que reacciona, tomado de tu propio registro. `co whatsapp log` añade la línea a las respuestas guardadas antes de que existiera. Lee juntos `text` y `reply_to` antes de actuar a partir de una respuesta corta.

## Fotos, documentos y notas de voz

Un mensaje multimedia llega con `kind` definido según lo que es (`image`, `video`, `audio`, `document`, `sticker`), y los bytes se descargan al llegar en `media/`. El registro nombra el archivo:

```json
{"id":"3EB0…","chat":"447700900123@s.whatsapp.net","kind":"image","text":"",
 "media":{"path":"/Users/you/.co/inbox/whatsapp/media/3EB0….jpg",
          "mime":"image/jpeg","size":184320}}
```

Así, un consumidor que recibe esto puede abrir el archivo, y uno que no sabe leer imágenes puede al menos decir qué archivo no va a leer.

Un documento conserva su propia extensión (`3EB0….pdf`, no `.bin`) y el registro lleva como `media.name` el nombre con el que se envió (#2853).

**Al llegar, y también más tarde.** El archivo se descarga cuando llega el mensaje, porque WhatsApp elimina los archivos multimedia de sus servidores pasado un tiempo. El registro guarda además lo que necesita una descarga posterior (`attachments`: la ruta del archivo en los servidores de WhatsApp, su clave y sus hashes), así que uno que se le escapó al proceso de escucha se puede descargar después:

```bash
co whatsapp download 3EB0C127D8F1A2B4E5F6             # → ~/.co/inbox/whatsapp/media/3EB0….pdf
co whatsapp download 3EB0C127D8F1A2B4E5F6 --to ./files
```

No necesita el proceso de escucha: es una única solicitud HTTPS al servidor multimedia de WhatsApp y un descifrado local, con todos los hashes comprobados. Sale con 4 cuando WhatsApp ya no tiene el archivo, y con 1 y otra frase cuando el mensaje no tiene multimedia o se recibió antes de que co guardara las claves (#2853). La clave está en `received.jsonl`, que tiene modo 0700 como el resto de la bandeja de entrada; quien pueda leerlo puede abrir ese archivo.

**Si la descarga falla.** Un archivo caducado o inaccesible deja `{"media":{"error":"…"}}` en el registro y una línea en `log`, y no escribe ningún archivo: un documento de cero bytes es peor que un error, porque un consumidor lo lee como un documento vacío.

En la versión estable 1.9.8.post1, los archivos de más de 64 MB se rechazan del mismo modo, para que la bandeja de entrada no llene el disco. Para descargar archivos más grandes, consulta [Versión preliminar (1.9.9a12)](#preview-199a12).

**Qué significa `kind`.** Nombra lo que envió una persona: `text`, `image`, `audio`, etc. WhatsApp también adjunta a los mensajes metadatos de entrega (`messageContextInfo` en casi todos los mensajes de grupo, y un `senderKeyDistributionMessage` la primera vez que alguien escribe en un grupo). Esos metadatos nunca dan nombre al tipo. Hasta #1858 sí lo hacían, y el 46% de los mensajes de grupo de un usuario llegaron como `kind: "messagecontextinfo"`, así que un consumidor que solo contestaba a `text` los omitía. Una trama que no lleva nada más que esos metadatos no es un mensaje y no se registra. Antes de #1837 sí se registraba y, como el primer mensaje real del remitente comparte su ID, el mensaje real se descartaba después como duplicado.

En la versión estable, una nota de voz se guarda como archivo de audio con `kind: "audio"`. La transcripción de las notas de voz al recibirlas está disponible en la [versión preliminar](#preview-199a12).

## Al unirse a un grupo: los mensajes anteriores

Cuando alguien añade este número a un grupo con la opción de WhatsApp para compartir los mensajes recientes activada, su teléfono envía, más o menos un segundo después, un paquete cifrado con esos mensajes. El proceso de escucha lo descarga, lo abre y escribe cada mensaje en `received.jsonl` con su propio remitente, hora y tipo, y `"history": true`. Ninguno se pone en cola, así que nada contesta a una pregunta hecha antes de que la cuenta estuviera ahí; `co whatsapp log --chat <id>` los muestra. Las fotos y los documentos que contienen conservan lo que necesita `download`. También se registra el propio paquete (`kind: "history"`), que indica cuántos mensajes contenía o por qué no se pudieron leer. Solo se aceptan las entradas de ese grupo (#2853).

neonize (y whatsmeow) no puede abrir estos paquetes, así que lo hace el propio co. La derivación de la clave ("Group History") y el contenido comprimido con zlib vienen de un cliente de código abierto que implementa el lado que envía; todavía no se han comprobado con un paquete de un teléfono real. Si la clave es incorrecta, falla la comprobación MAC y el registro del paquete lo dice: no se supone nada.

## Grupos: cómo encontrar el ID del chat

Ejecuta `co whatsapp chats` para ver los chats que ha registrado esta bandeja de entrada. El ID de un grupo termina en `@g.us`. Pasa ese ID a `send`. El número vinculado debe ser miembro del grupo.

```bash
co whatsapp chats
co whatsapp send 1203630000000@g.us "Files attached below"
```

## Grupos: cuándo contesta el bot

En un grupo, `mentioned` es true cuando el mensaje menciona con @ el número vinculado, responde a algo que dijo o escribe su número en el texto. En un mensaje directo siempre es true. Activa `mention_only` en el canal y el agente contestará solo a esos; si lo dejas desactivado, contesta a todo lo que se escriba en el grupo.

Hasta que se establece la conexión todavía no se conoce el número, así que nada en un grupo cuenta como dirigido a él. Durante ese momento, un canal con `mention_only` se queda en silencio en lugar de contestar a todo el mundo.

## Para enviar hace falta el proceso de escucha

WhatsApp permite una conexión por dispositivo vinculado. No hay ningún endpoint REST al que enviar: todos los bytes van por el socket que mantiene abierto `co whatsapp listen`, y un segundo proceso que abriera la misma sesión presentaría la misma identidad de dispositivo y le quitaría la conexión al de escucha.

Por eso `co whatsapp send` y `co whatsapp reply` no se conectan. Escriben el texto en `outbox/`, el proceso de escucha lo recoge y lo envía, y la respuesta vuelve por el mismo camino. Si no hay ninguno en marcha, primero arrancan uno en segundo plano, igual que hace `receive` (#1860). Antes de eso, 5 de los 7 envíos fallidos de un usuario fueron una espera de 30 segundos a un proceso de escucha que nadie había arrancado. Si no puede arrancar, o arranca y nunca contesta, `send` lo dice:

```
No listener answered in 30s, so nothing was sent. WhatsApp allows one connection
per linked device, so sending goes through the listener rather than opening a
second one. Next: co whatsapp listen
```

"Nothing was sent" (no se envió nada) es una promesa, y se cumple. Antes de imprimir el fallo, la solicitud se retira de `outbox/` en un solo paso atómico; el proceso de escucha reclama una solicitud con el mismo tipo de paso, así que solo uno de los dos la tiene. Si el proceso de escucha llegó antes, `send` espera su respuesta en lugar de informar de un fallo. Una solicitud cuyo emisor ya no existe, porque se terminó o porque hace tiempo que se le dijo que falló, la descarta el siguiente proceso de escucha con una línea en `log`; nunca se envía tarde.

Así, `send` y `reply` funcionan sin el extra instalado mientras haya un proceso de escucha en marcha. Sin él y sin el extra, nada podría enviarse nunca, así que salen con 3 al momento e imprimen el comando de pip, igual que `check`.

## Las actualizaciones llegan al proceso de escucha

El de escucha es un proceso de larga duración, y actualizar `co` no cambia el código que ya cargó un proceso en marcha. El de un usuario estuvo funcionando desde el 21 de septiembre a lo largo de seis versiones. La descarga de multimedia, añadida el día 22, nunca se ejecutó en él, así que todas las fotos que le enviaron llegaron sin archivo, mientras `check` decía que todo iba bien (#1859). Esto se aplica al `listen` de todos los proveedores, no solo al de WhatsApp.

- El proceso de escucha registra en `listener.json` la versión con la que arrancó.
- Una vez por minuto la compara con la versión instalada. Después de una actualización se reinicia en el mismo sitio (mismo pid, mismo archivo de sesión, sin volver a vincular), tras esperar a que no haya ningún envío en curso. El registro dice `installed 1.8.9b15, running 1.8.9b13: restarting`. WhatsApp retiene los mensajes para un dispositivo desconectado y los entrega al reconectar, así que no se pierde nada en ese intervalo.
- `check` nombra las dos versiones mientras sean distintas.
- Un proceso reiniciado o arrancado automáticamente conserva las opciones con las que se arrancó el último (`--raw`), registradas en `listener.json` (#1882). Antes, el sustituto volvía sin opciones, y el archivo en bruto y los nombres reales dejaban de guardarse sin avisar.
- Cada vez que un proceso de escucha termina, deja una línea en `log`: `stopped by SIGTERM`, `stopped by listen --restart (pid N)` o la excepción. `--restart` detiene uno que se ejecuta en primer plano (en un panel de tmux, por ejemplo) y arranca el nuevo en segundo plano, y así lo indica.
- El proceso de escucha en segundo plano arranca en el directorio de la bandeja de entrada, así que nunca carga un checkout de connectonion que haya en el directorio desde el que ejecutaste el comando (#1878). El reinicio se intenta una vez por versión instalada: si después las versiones siguen siendo distintas, el registro lo dice y no se reintenta.
- Un proceso de escucha arrancado antes de que esto existiera no puede reiniciarse solo. `check` dice `listener started before version tracking`, y un comando lo sustituye:

```bash
co whatsapp listen --restart     # stop the running listener, start a background one
```

El nuevo proceso de escucha usa el Python del `co` que escribiste, sea cual sea la instalación desde la que se ejecutaba el anterior (un venv aparte se deja como está y simplemente deja de usarse). Por eso ese `co` necesita el extra de whatsapp. Sin él, `--restart` sale con 3 y el comando de instalación, y deja en marcha el proceso anterior en lugar de detenerlo y no arrancar nada (#3001).

## Una persona nueva: comprueba el número, guarda un nombre y después envía

Con el móvil de un cliente nuevo, un agente puede averiguar si tiene WhatsApp y de quién es, y guardarlo con un nombre, antes de que a esa persona le llegue nada (#2964).

```bash
co whatsapp lookup +61412345678                     # or: 0412345678 --country AU
{"phone": "+61412345678", "on_whatsapp": true, "jid": "61412345678@s.whatsapp.net",
 "name": "Alex E.", "business": "", "about": "Building things", "has_photo": true, "saved_as": ""}

co whatsapp contacts add 61412345678@s.whatsapp.net --name "Alex Example" --note "Acme, new client"
co whatsapp send "Alex Example" "Hi Alex, it's the Acme team"
```

**`lookup PHONE...`** imprime una línea JSON por número. Pregunta a los servidores de WhatsApp, con las mismas consultas que hace la sincronización de contactos de un teléfono, y no le envía nada a la persona, así que se puede ejecutar sin supervisión. Igual que `send`, pasa por el proceso de escucha y arranca uno si no hay ninguno en marcha.

- `on_whatsapp: false` es una respuesta, no un error: la línea lo dice, y el comando sale con **4** cuando algún número no tiene cuenta. El código de salida 2 indica una entrada que no es un número de teléfono, y el 1, que el proceso de escucha no respondió.
- `name` viene de los contactos sincronizados de este dispositivo: está vacío si esa persona nunca ha escrito a este número. `business` es un nombre de empresa verificado, `about` es el texto de Info del perfil y `has_photo` indica si esta cuenta puede ver una foto de perfil (una foto oculta por los ajustes de privacidad aparece como false).
- Los números llevan su código de país (`+61412345678`, `0061…`). Un número que empieza por 0 se rechaza salvo que `--country AU` diga cómo leerlo, porque `0412345678` enviado tal cual corresponde a otra cuenta o a ninguna, y eso parecería exactamente "no está en WhatsApp". `--country` sigue las reglas de marcación propias de ese país (Italia conserva el 0). Es la única parte que necesita el extra `whatsapp`; sin él, `--country` indica cómo instalarlo, y los números escritos con su código de país funcionan tal cual.

**`contacts add WHO --name NAME [--note TEXT]`** guarda un nombre, en local, en `~/.co/inbox/whatsapp/contacts.json`. WHO es el `jid` que imprimió `lookup` o un número de teléfono. `contacts ls` los lista (jid, nombre, nota) y `contacts rm NAME|JID|NUMBER` olvida uno. Un nombre corresponde a una sola persona, así que se rechaza un nombre que ya está en uso.

El nombre guardado es el que muestran `chats`, `ls` y `log` para esa persona, y el que el proceso de escucha escribe como `sender_name` en los mensajes nuevos. También se aplica cuando escribe desde un grupo que la identifica por LID, que no comparte ningún dígito con su número: el mapa de LID de la sesión une ambos. `log --sender "Alex Example"` la encuentra por ese nombre.

**`send` acepta un nombre guardado o un número de teléfono**, además de un ID de chat. Un número de teléfono, o un contacto guardado por número y no por jid, se comprueba antes: el proceso de escucha le pide la cuenta a WhatsApp y envía al jid que este le da, o se niega con `+61498765432 is not on WhatsApp, so nothing was sent` y sale con 1. `sent.jsonl` registra el jid.

## Releer un chat, incluida tu parte

`co whatsapp log --chat <id> --since 2d` imprime los mensajes de ese chat de los dos últimos días, del más antiguo al más reciente, y entre ellos lo que dijo esta cuenta: las respuestas que envió `co` (de `sent.jsonl`) y lo que el dueño escribió en el teléfono (de `own.jsonl`), cada uno marcado con `"from_me": true` y listado una sola vez. Un envío fallido no aparece. `--sender` limita a los mensajes de otra persona, así que deja fuera los nuestros (#3001).

## Enviar fotos y archivos

```bash
co whatsapp send 447700900123@s.whatsapp.net --image ./shortlist.png "Tonight's three options"
co whatsapp send 447700900123@s.whatsapp.net --file ./itinerary.pdf
co whatsapp send 120363…@g.us --image ./map.png --reply-to 3EB0C127D8F1A2B4E5F6
co whatsapp reply 3EB0C127D8F1A2B4E5F6 --image ./map.png "Here it is"
```

Una tarjeta de valoración, la captura de un mapa o un itinerario ya maquetado acababan antes aplastados en un muro de texto, y el texto cargado de datos es justo lo que la gente se salta en un chat de grupo (#1856).

- `--image PATH` envía una foto: JPEG, PNG o WebP, hasta 16 MB, que se muestra en el propio chat. Cualquier otro tipo, o una imagen más grande, va como `--file`.
- `--file PATH` envía cualquier archivo de hasta 100 MB como documento, con su nombre y tipo, para que el teléfono ofrezca abrirlo.
- El texto es la descripción. Es opcional y se interpreta como Markdown, igual que en cualquier envío, salvo con `--plain`. Con `--image` o `--file`, omitir la descripción significa que no hay descripción: no se lee stdin, así que un script no puede quedarse colgado esperándola.
- `reply MESSAGE_ID --image PATH` / `--file PATH` contesta a un mensaje recibido con un adjunto, en su chat y citándolo, igual que un agente contesta con texto.
- `--reply-to` cita un mensaje, igual que con texto. `react` y `delete` funcionan con el ID que imprime. `edit` solo cambia texto, así que no se aplica.
- Pasa por el mismo `outbox/` que el texto y, como el texto, arranca un proceso de escucha si no hay ninguno en marcha. La solicitud lleva la ruta absoluta del archivo y el proceso de escucha lo lee desde ahí; el archivo solo tiene que seguir en su sitio hasta que se imprima el ID.
- El proceso de escucha que envía puede ser de una instalación más antigua que el `co` que escribiste (su propio venv, arrancado hace semanas). Uno anterior a que existieran las imágenes leía la solicitud como texto y contestaba solo `'text'` (#3001). Ahora `send` comprueba antes la versión del que está en marcha y, si es demasiado antigua, sale con 1 y nombra esa versión y `co whatsapp listen --restart`. No se pone nada en cola.
- Se comprueba antes de poner nada en cola: un archivo que falta o está vacío, las dos opciones a la vez, una imagen que WhatsApp no mostrará en el chat o un archivo que supera el límite salen con 1 y una frase que indica la solución. No se envía nada.
- `sent.jsonl` registra la descripción como `text` y el adjunto como `media: {kind, path, size}`, así que `log` muestra lo que salió.

`co feishu send`, `co lark send`, `co discord send` y `co slack send` aceptan las mismas dos opciones y las rechazan sin enviar nada; por ahora solo las implementa WhatsApp.

## Responder a todos los mensajes con un programa

```bash
echo "on it" | co whatsapp reply 3EB0A1
co whatsapp consume -- claude -p       # one command per message; its output is sent as the reply
```

Deja `consume` en ejecución solo si has aprobado las respuestas automáticas. Todo lo que el programa escriba en la salida estándar se envía al remitente.

En un proyecto con `.co/host.yaml`, `consume` solo contesta a los remitentes que admite su `trust:` e indica al comando quién es el remitente (`CO_CALLER_ADDRESS`, `CO_CALLER_TRUST`). Añade personas con `co trust add whatsapp:+<phone>`; consulta los ajustes de confianza en `co trust --help`.

## La instantánea del protocolo

El extra fija `neonize` a una versión exacta y no con `>=`. El wheel lleva una instantánea compilada de la implementación del protocolo de WhatsApp de whatsmeow, así que subir de versión es un cambio de protocolo y merece ser deliberado.

La otra cara es que la instantánea se queda anticuada, y cuando WhatsApp cambia algo debajo de una antigua, los fallos no dicen cuál es la causa. `check` lee la fecha de la instantánea en la biblioteca compartida y avisa cuando tiene más de seis meses.

También puede quedarse anticuada antes. En noviembre de 2026 WhatsApp empezó a rechazar neonize 0.4.3 al conectar, `Client outdated (405)`, así que ahora está fijada la 0.10.0. Un proceso de escucha rechazado así se detiene con `WhatsApp rejected this client as outdated (405)` y el comando de actualización, salida 3, en lugar de reintentar una conexión que no puede funcionar. `check` indica si hay instalado un neonize más antiguo que el fijado, que es lo que conserva un proceso de escucha en su propio venv después de actualizar co. El archivo de sesión se mantiene: un proceso de escucha con la 0.10.0 abre una sesión vinculada con la 0.4.3 sin escanear otro código QR.

## Entorno

| Variable | Valor por defecto | Qué hace |
| --- | --- | --- |
| `WHATSAPP_SESSION` | `~/.co/inbox/whatsapp/session.db` | Dónde se guarda el dispositivo vinculado |
| `CO_INBOX_HOME` | `~/.co/inbox` | Mueve la raíz completa de las bandejas de entrada, con todos los proveedores |

## Versión preliminar (1.9.9a12)

Estas funciones solo están disponibles en la versión preliminar, comprobada en la **1.9.9a12**. La versión estable 1.9.8.post1 no las incluye. Para probarlas, instala la versión preliminar en un entorno de Python aparte:

```bash
pip install --pre 'connectonion[whatsapp]'
co --version
```

### Enviar a un grupo por su nombre

`co whatsapp group ls` le pregunta a WhatsApp, a través del proceso de escucha, en qué grupos está esta cuenta, e imprime el ID de chat, el número de miembros y el nombre de cada uno. Si un grupo no aparece, la cuenta no está en él y no puede enviar ahí: la cuenta envía como dispositivo vinculado, así que debe ser miembro.

```bash
co whatsapp group ls --search acme
co whatsapp group ls --json
co whatsapp send "Acme onboarding" "Files attached below"
```

`send` prueba primero con un contacto guardado, un ID de chat y un número de teléfono, y después con el nombre de un grupo. Gana el nombre exacto, sin distinguir mayúsculas; si no lo hay, el único grupo cuyo nombre contiene el texto. Si coincide más de un grupo, no se envía nada y se listan los candidatos, porque un mensaje enviado al grupo equivocado no se puede recuperar. En ese caso, usa el ID de chat.

### Mencionar a alguien en un grupo

`--mention` hace que WhatsApp avise a una persona, igual que cuando tocas su nombre después de `@` en el teléfono. Indica un número de teléfono con su código de país, un ID de chat o el nombre de un contacto guardado, una vez por persona:

```bash
co whatsapp send "Acme onboarding" "Can you check the invoice?" --mention 61411111111
co whatsapp reply 3EB0C4A1 "Done" --mention Priya --mention 61422222222
```

WhatsApp solo avisa a las personas que figuran en las menciones del mensaje. Un número de teléfono escrito como `@61411111111` en el texto se incluye por ti, pero un nombre guardado o un LID escritos ahí no; `--mention` incluye los tres. Para cada persona que el texto no muestre ya, se añade `@<number>` al principio, así que los demás del grupo ven para quién es el mensaje. Por ahora, una mención va con texto, no con una imagen o un archivo, y no se pueden mencionar en el mismo mensaje un número y un LID. Las demás bandejas de entrada rechazan `--mention` y no envían nada. El proceso de escucha tiene que ejecutar la 1.9.9a1 o posterior; uno más antiguo se rechaza antes de enviar nada.

### Notas de voz como texto

Una nota de voz llega como `kind: "audio"` sin palabras, así que un agente no tiene nada que contestar. Arranca el proceso de escucha con `--transcribe` y cada nota de voz se convierte en texto al llegar: la transcripción va en `text`, con `transcribed: true`, antes de poner el mensaje en cola, así que un consumidor la lee igual que un texto escrito. Está desactivado salvo que lo pidas, porque cada nota de voz llama a un modelo y cuesta créditos. Si la transcripción falla, el registro se queda como estaba, con `media.transcript_error`, y el archivo `.ogg` sigue ahí. La opción se conserva con `listen --restart` y en las actualizaciones automáticas.

```bash
co whatsapp listen --transcribe
```

### Descarga de archivos grandes

**Archivos grandes.** El proceso de escucha no descarga al llegar nada que pase de 64 MB, así que una bandeja de entrada no puede llenar el disco en el que está. Un registro así dice `{"media":{"skipped":"too large to fetch on arrival","size":…,"next":"co whatsapp download <id>"}}` y conserva sus claves. `co whatsapp download` escribe en disco en streaming en lugar de tener el archivo en memoria, así que se puede descargar un documento de hasta el tope de 2 GB de WhatsApp (como la gente envía un video sin comprimir); `--max-size 500M` fija un tope menor. Los archivos de más de 100 MB imprimen el progreso cada 100 MB, y no queda ningún archivo parcial si falla alguna comprobación (#3079).

```bash
co whatsapp download 3EB0C127D8F1A2B4E5F6 --to ./video --max-size 2G
```

### Procesar mensajes sin responder

`co whatsapp consume --no-reply` muestra la salida de tu programa en la terminal en lugar de enviarla al chat:

```bash
co whatsapp consume --once --no-reply -- cat
```

Sin `--no-reply`, y siempre en la versión estable, `consume` envía la salida del programa como respuesta de WhatsApp.

## Preguntas frecuentes

### ¿Existe una CLI de WhatsApp?

Sí. Instala `connectonion[whatsapp]` y usa `co whatsapp` para enviar, recibir y responder mensajes desde la terminal. Se vincula a tu cuenta como dispositivo adicional. Meta también ofrece la WhatsApp Cloud API oficial, que es la vía admitida para escribir a clientes.

### ¿Pueden Claude Code o Codex usar una CLI de WhatsApp?

Sí, ambos pueden ejecutar `co whatsapp` en una terminal. Consulta [Claude Code y WhatsApp](/guides/claude-code-whatsapp) (en inglés), [Codex y WhatsApp](/es/guides/codex-whatsapp) o [cómo conectar cualquier agente de IA a WhatsApp](/es/guides/ai-agent-whatsapp). No hace falta un servidor MCP; [CLI vs MCP](/es/guides/cli-vs-mcp) explica cuándo conviene cada interfaz.

### ¿Puedo enviar un mensaje de WhatsApp desde la línea de comandos en Linux o Mac?

Sí. Instala el extra de WhatsApp y libmagic, vincula el número una vez y ejecuta `co whatsapp send +61412345678 "The backup finished"` con el número completo del destinatario. La [guía de envío](/es/guides/send-whatsapp-message-command-line) también explica cómo enviar archivos y usar scripts de shell.

### ¿Hay riesgo de que bloqueen mi número?

Sí. Los términos de WhatsApp no cubren este cliente no oficial, y Meta bloquea los números que automatizan el uso de una cuenta personal. Usa únicamente un número dedicado.

### ¿Funciona en grupos?

Sí. Añade el número vinculado al grupo, busca el ID del grupo, que termina en `@g.us`, con `co whatsapp chats` y envía el mensaje a ese ID. El proceso de escucha registra los mensajes enviados a esos grupos. Para enviar a un grupo por su nombre hace falta la [versión preliminar (1.9.9a12)](#preview-199a12).

## Qué se comprobó

Los comandos de esta página se comprobaron con `--help` en Linux, tanto en la versión estable 1.9.8.post1 como en la versión preliminar 1.9.9a12. Para esta revisión no se vinculó ninguna cuenta de WhatsApp ni se envió ningún mensaje.
