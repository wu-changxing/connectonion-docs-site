---
title: "CLI de Microsoft Teams: leer y enviar chats (co teams) | ConnectOnion"
description: "Una CLI de Microsoft Teams para cuentas profesionales y educativas. Lee chats, lista equipos y canales, y envía un mensaje después de una vista previa."
heading: "CLI de Microsoft Teams (`co teams`)"
source: "56bb0ec049a3"
anchors: ["setup","terminal-usage","row-numbers-ids-and-safety","for-agents","what-it-does-not-do","when-it-refuses"]
---

Lee desde la terminal tus chats individuales, de grupo y de reuniones de Microsoft Teams, envía mensajes de chat en texto plano con un paso de vista previa, y lista los equipos a los que perteneces y sus canales, todo con la misma sesión profesional o educativa de `co auth microsoft` (#1907). Los agentes obtienen el mismo acceso con `Teams()`.

`check`, `chats`, `ls`, `read`, `teams` y `channels` son de solo lectura. `send` imprime por defecto una vista previa y no envía nada hasta que pasas `--yes`.

## Configuración

Conecta una cuenta de Microsoft **profesional o educativa** (Entra ID):

```bash
co auth microsoft
co teams check
```

`co teams check` examina el token guardado, indica el tipo de organización (`work_or_school` o `personal`) y muestra cuáles de los cuatro permisos delegados de Teams se concedieron (`Chat.Read`, `ChatMessage.Send`, `Team.ReadBasic.All`, `Channel.ReadBasic.All`). Si tu organización bloquea el conjunto completo de permisos e iniciaste sesión con `co auth microsoft --core`, `Chat.Read` mostrará `✗` hasta que tu organización permita el inicio de sesión completo.

## Uso en la terminal

```bash
co teams                                       # recent chats, numbered 1, 2, ...
co teams chats --unread --since 7d             # unread chats active in the last 7 days
co teams ls --ids                              # alias for chats, with full chat IDs
co teams read 1                                # read chat 1 as plain text, oldest first
co teams send 1 "RC27 is green"                # preview target chat ID and message text
co teams send 1 "RC27 is green" --yes          # actually post the message
co teams teams                                 # joined Teams, numbered 1, 2, ...
co teams channels 1                            # channels in team 1
```

Todos los subcomandos admiten `--json` para obtener una salida estructurada (incluye los ID y envía `Next:` a `stderr` para que `stdout` siga siendo un JSON válido):

```bash
co teams check --json
co teams chats --limit 20 --json
co teams read 19:abc@thread.v2 --json
co teams send 19:abc@thread.v2 "On my way" --json
co teams teams --json
co teams channels <team-id> --json
```

## Números de fila, ID y seguridad

- `chats` (`ls`), `teams` y `channels` numeran sus filas `1, 2, …` y ocultan los ID largos de Graph salvo que pases `--ids`.
- Los números de fila se guardan 15 minutos en `~/.co/teams-listings` (solo los ID, nunca el texto de los mensajes ni los temas) y están ligados a la cuenta de Microsoft seleccionada. Cambiar de cuenta o volver a listar con resultado vacío invalida los números anteriores. Pasa el `--listing <id>` de la línea `Listing:` para fijar una lista concreta entre comandos, o pasa directamente el ID completo de Graph del chat o del equipo.
- `chats` solicita `GET /me/chats?$expand=lastMessagePreview&$orderby=lastMessagePreview/createdDateTime desc` y marca `[UNREAD]` siempre que `lastMessagePreview.createdDateTime` sea posterior a `viewpoint.lastMessageReadDateTime` (o cuando un chat con algún mensaje aún no se ha abierto).
- `read` obtiene `GET /chats/{id}/messages?$top={limit}`, quita las etiquetas HTML, convierte las `@mentions` y los nombres de los adjuntos en texto plano limpio e imprime los mensajes en orden cronológico (del más antiguo al más reciente).
- `send` requiere `ChatMessage.Send`. Sin `--yes` imprime el chat de destino y el texto del mensaje, y termina con código `0` sin llamar a `POST /chats/{id}/messages`. Pasa `-` (o usa una tubería hacia la entrada estándar) para leer el cuerpo del mensaje desde `stdin`.
- Si `send --yes` agota el tiempo de espera del transporte o de la puerta de enlace después de enviar la petición, `co teams` nunca sugiere reintentar a ciegas: puede que el mensaje ya se haya entregado, así que primero te remite a `co teams read`.

## Para agentes

```python
from connectonion import Agent, Teams

agent = Agent("teams-assistant", tools=[Teams()])
agent.input("Check my unread Teams chats from today and summarize them.")
```

`Teams()` reutiliza de `Outlook` el registro de credenciales, la renovación del token y los reintentos por límite de peticiones, sin exponer los métodos de correo de `Outlook`. Sus métodos públicos son `check`, `list_chats`, `chat_items`, `read_chat`, `message_items`, `send_message`, `list_teams`, `team_items`, `list_channels` y `channel_items`.

En la política de aprobación de herramientas, `Teams.send_message` (y `co teams send` en `bash`) se clasifica como un efecto externo que requiere aprobación humana (`ask`) y como una acción `as_owner`: un turno de chat desatendido de alguien que no es el dueño no puede publicar mensajes en tu nombre.

## Qué no hace

- **Cuentas personales de Microsoft (`outlook.com`, `hotmail.com`, `live.com`):** las API de chats y equipos de Teams en Microsoft Graph solo funcionan en organizaciones de Entra ID profesionales o educativas. Las cuentas personales llevan el tenant MSA de consumo `9188040d-6c67-4c5b-b112-36a304b66dad` (o un ticket compacto de MSA) y se rechazan de inmediato, antes de llamar a Graph, en lugar de hacerte dar vueltas en un bucle de reautenticación que no puede funcionar.
- **Leer mensajes de canales sin el consentimiento del administrador de la organización:** `co teams channels` lista los canales de un equipo con `Channel.ReadBasic.All`, que un usuario puede conceder por sí mismo. Leer las publicaciones y respuestas de un canal (`GET /teams/{id}/channels/{id}/messages`) requiere `ChannelMessage.Read.All`, que Microsoft reserva al consentimiento del administrador de la organización, así que `co teams` no finge leer hilos de canales con un inicio de sesión de usuario normal.
- **No hay un bucle de sondeo `co teams listen`:** los términos de uso de las API de Microsoft y la política de sondeo de Teams en Graph prohíben consultar los recursos de Teams más de **una vez al día** para comprobar si hay cambios; los bucles de sondeo continuo se arriesgan a que se limite o suspenda el acceso a la API, y las notificaciones de cambios de Graph requieren un endpoint público de webhook. Usa `co teams chats` y `co teams read` cuando los necesites.

## Cuando se niega

| Mensaje | Qué hacer |
| --- | --- |
| `Microsoft Teams Graph APIs require a work or school Microsoft account … (tenant 9188040d-6c67-4c5b-b112-36a304b66dad)` | Inicia sesión con una cuenta profesional o educativa de tu organización con `co auth microsoft`; las API de Teams en Graph no admiten cuentas personales de `outlook.com` |
| `Missing Microsoft Chat.Read scope` / `Missing Microsoft ChatMessage.Send scope` | Ejecuta `co auth microsoft` sin `--core` para que se incluyan los permisos de Teams |
| `No recent Teams chats list` / `Listing unavailable, expired, or for another account` | Ejecuta `co teams chats` (o `co teams teams`) para obtener números de fila nuevos, o pasa el ID completo de Graph |
| `Microsoft Teams did not confirm whether the message was sent` | Ejecuta `co teams read <chat>` antes de volver a enviar: puede que el mensaje ya esté en el chat |
