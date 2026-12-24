---
title: "CLI de Telegram: envía y contesta mensajes (co telegram) | ConnectOnion"
description: "Una CLI de Telegram para un bot tuyo. Envía mensajes desde un script o deja que Claude Code o Codex los reciba y los conteste. Sin webhook."
heading: "CLI de Telegram (`co telegram`)"
source: "d0be9b5c17ea"
anchors: ["setup","send-from-the-terminal","use-it-as-an-agent-tool","listen-the-bot-as-a-directory-of-files","upgrades-reach-the-listener"]
---

> **`send` es estable; `listen`, `receive`, `reply`, `done` y `consume` son experimentales**: se probaron con simulaciones, todavía no con un bot real. Editar, eliminar y reaccionar no están implementados, y así lo indican los comandos.

Envía un mensaje de Telegram en texto plano desde la terminal o desde un agente con un bot tuyo, y recibe lo que la gente le escribe como un directorio de archivos. Llama directamente a Telegram: no usa créditos ni credenciales de OpenOnion.

## Configuración

1. Escríbele a [@BotFather](https://t.me/BotFather) en Telegram y crea un bot.
2. Pon el token del bot en tu archivo global de credenciales:

   ```dotenv
   # ~/.co/keys.env
   TELEGRAM_BOT_TOKEN=123456789:your-token
   ```
3. Inicia un chat con el bot, añádelo al grupo de destino o hazlo administrador del canal de destino. Telegram rechaza un mensaje cuando el bot no puede escribir ahí.

El token es un secreto. `co status` y `co keys` muestran si se encontró, pero ocultan su valor por defecto. Usa su opción explícita `--reveal` solo en una terminal privada, cuando de verdad necesites la credencial completa.

## Enviar desde la terminal

```bash
co telegram send 123456789 "The deployment needs attention"
co telegram send @my_channel "Version 1.7 is ready for review"
```

El primer argumento es un ID de chat numérico o el nombre de usuario de un canal. Los ID de grupos y canales empiezan por `-` (`-100123`) y se interpretan como ID, no como opciones. El comando sale con 3 cuando no hay token definido, y con 1, el motivo de Telegram y `Next: co telegram check` cuando Telegram se niega, así que un script puede saber si el mensaje se aceptó.

## Usarlo como herramienta de un agente

```python
from connectonion import Agent, send_telegram

agent = Agent("operator", tools=[send_telegram])
agent.input("Tell @my_channel that the deployment needs review")
```

O llámalo directamente:

```python
from connectonion import send_telegram

result = send_telegram("@my_channel", "Deployment complete")
if not result["success"]:
    print(result["error"])
```

Los mensajes se envían como texto plano; no se activa ningún modo de análisis de HTML ni Markdown.

## Escuchar: el bot como un directorio de archivos

El mismo bot puede recibir. `co telegram listen` consulta `getUpdates` de Telegram con long polling y el mismo token, y escribe cada mensaje en `~/.co/inbox/telegram/`: una línea en `received.jsonl` (el registro, que nunca se elimina) y un archivo en `new/` (la cola). Cualquier cosa que sepa leer un archivo puede contestar. Los verbos son los mismos que en [`co feishu`](feishu.md), y el `send` de arriba sigue exactamente igual:

```bash
co telegram check                  # token, listener, connection, unread count
co telegram listen                 # hold the long poll, write the directory; Ctrl-C stops
co telegram receive                # block for the next message, take it, print one JSON line
echo "on it" | co telegram reply -100123.55   # quotes the message it answers, in its chat
co telegram done -100123.55        # took it, decided not to answer
co telegram consume -- claude -p   # one command per message, stdout is the reply
co telegram ls                     # what is waiting
co telegram chats                  # which conversations exist
co telegram log -f                 # everything, as it arrives
```

```json
{"id":"-100123.55","chat":"-100123","thread":null,"sender":"4242","sender_name":"Ellis Yew",
 "text":"@OpsBot look at the deploy","kind":"text","quoted":null,"mentioned":true,
 "at":"2026-09-02T10:31:07Z"}
```

- **El ID es `<chat>.<message_id>`.** Telegram numera los mensajes por chat, así que un simple `55` de un segundo grupo se habría descartado como duplicado del primero. `reply` vuelve a convertir el ID en la cita que quiere Telegram.
- **`thread`** es el tema del foro cuando el grupo tiene temas; si no, `null`.
- **`mentioned`** es true en un chat privado y, en un grupo, cuando el mensaje menciona con @ el nombre de usuario del bot, es un `/command@YourBot` o responde a uno de los mensajes del propio bot. Con el modo de privacidad activado (lo predeterminado en BotFather), un grupo de todos modos solo entrega al bot comandos, menciones con @ y respuestas a él; desactívalo con `/setprivacy` y vuelve a añadir el bot si quieres que lo vea todo.
- **`kind`** es `text` o el nombre que da Telegram a lo que llegó: `photo`, `voice`, `document`, `sticker`… El texto es la descripción, o `[photo]` si no hay. El archivo en sí todavía no se descarga.

`receive` y `consume` arrancan un proceso de escucha si no hay ninguno en marcha. Con un token revocado o mal escrito, ese proceso se rechaza en menos de un segundo; ellos lo indican y salen con 3 en lugar de esperar mensajes que no pueden llegar. El offset de la consulta vive en memoria a propósito: Telegram guarda durante un día las actualizaciones sin confirmar, así que un proceso de escucha que estuvo parado una hora se pone al día, y la bandeja de entrada descarta lo que ya había registrado. Uno que estuvo parado más de un día se pierde lo que llegó entretanto: Telegram ya no lo tiene.

Dos fallos terminan el proceso de escucha con el código de salida 3 en lugar de reintentar, porque ningún reinicio los arregla: el token se revocó (Telegram contesta 401) o alguien más está leyendo las actualizaciones de este bot (409: otro `co telegram listen` con el mismo token, o un webhook definido en el bot). Telegram entrega cada actualización a un solo lector, así que dos procesos de escucha verían cada uno una mitad aleatoria de la conversación.

`co telegram edit`, `delete` y `react` existen para que los verbos coincidan con los de los demás proveedores; comprueban si hay soporte antes de pedir credenciales y salen con `1` y `co telegram <verb> is not implemented. WhatsApp is the only provider with it so far; ... Next: co telegram send`.

## Las actualizaciones llegan al proceso de escucha

Un proceso de escucha en marcha conserva el código con el que arrancó, así que después de una actualización se reinicia solo, en el mismo sitio, cuando no hay ningún envío en curso, y `check` nombra las dos versiones mientras sean distintas. Uno arrancado antes de que existiera el seguimiento de versiones no puede hacerlo; sustitúyelo con un comando:

```bash
co telegram listen --restart     # stop the running listener, start a background one on the installed code
```

Los detalles son los mismos para todos los proveedores; consulta [WhatsApp: las actualizaciones llegan al proceso de escucha](whatsapp.md#upgrades-reach-the-listener).

Para que conteste tu propio agente, incluye el canal en `~/.co/host.yaml`, en `listen:`, como `telegram` y ejecuta `co ai`, exactamente igual que con Feishu.
