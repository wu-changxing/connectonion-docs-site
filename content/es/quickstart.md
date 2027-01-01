---
title: "Instalar ConnectOnion y ejecutar tus primeros comandos co | ConnectOnion"
description: "Instala el paquete de Python, ejecuta co init y conecta tu agente de IA con Gmail, un navegador o apps de chat. Comprueba la configuración desde tu terminal."
heading: "Inicio rápido"
lead: "Revisa tu entorno, conecta Outlook y Gmail, y usa los mismos comandos co para el correo, el navegador, los archivos y el chat."
source: "af89a1b5b962"
anchors: ["install","give-your-agent-an-identity","inspect-and-choose-your-environment","send-and-read-email","connect-gmail","connect-outlook","the-aha-moment-work-across-environments","drive-a-browser","chat-apps","use-it-from-claude-code-and-codex","chat-with-your-agent","find-other-commands","next"]
---

Cada paso de esta página es un comando `co` que ejecutas en tu terminal. Primero verás el entorno que usa tu agente; después conectarás Outlook, Gmail, un navegador u otro servicio y ejecutarás su comando. No escribirás Python ni necesitarás una clave de API. La salida que se muestra es la que imprime la CLI, con las direcciones acortadas.

## 1. Instala

```bash
pip install connectonion
```

Python 3.11 o posterior. Esto instala el comando `co`.

## 2. Dale una identidad a tu agente

```bash
co init
```

```text
🚀 Welcome to ConnectOnion!
✨ Setting up global configuration...
  ✓ Generated master keypair
  ✓ Your address: 0xcbef...3318
  ✓ Created ~/.co/keys.env
✓ Saved to ~/.co/keys.env
✓ Authenticated (Balance: $5.00)
✓ Global configuration: ~/.co/keys.env
```

Ese único comando le da a tu agente tres cosas:

- un par de claves y una dirección `0x`, que es su identidad en todas partes
- una cuenta de OpenOnion con **$5 de crédito** para modelos gestionados, así que no necesitas una clave de OpenAI, Anthropic o Google para empezar
- su propio buzón en `0x…@mail.openonion.ai`

Míralo todo con `co status`:

```text
│ Agent Address:
│ 0xcbef…3318
│ Email: 0xcbef…@mail.openonion.ai
│ Balance: $5.0000
```

`co status` también lista todas las credenciales que puede ver (OpenAI, Anthropic, Gemini, Telegram, Discord…) y mantiene ocultos los valores.

## 3. Revisa y elige tu entorno

```bash
co env                      # values hidden, with their source
co env path                 # the selected settings file
```

Por defecto, los comandos usan el archivo global `~/.co/keys.env`, incluso cuando estás en la carpeta de un proyecto. `co init ./` añade ConnectOnion de forma explícita al proyecto actual; **no** selecciona automáticamente el `.env` de ese proyecto para los comandos posteriores de la CLI. Para usar ese archivo, pon `--env-file` antes de cada comando:

```bash
co init ./
co --env-file ./.env env
co --env-file ./.env outlook
```

El archivo seleccionado sustituye al global; los valores que falten no se toman de los ajustes globales. `co env` oculta los valores por defecto. Usa `co env set KEY VALUE` para los ajustes normales, pero conecta Google y Microsoft con `co auth` para que los datos de sus tokens se mantengan juntos. No pongas en logs compartidos valores revelados ni la salida de `co env get`. → [co env](/cli/env) · [Selección del entorno](/cli/environment)

## 4. Envía y lee correo

```bash
co email inbox
```

```text
Inbox: no emails
Send one: co email send <to> "<subject>" "<body>"
```

```bash
co email send you@example.com "Hello" "Sent by my agent."
```

El buzón lo aloja OpenOnion, así que no necesitas un proveedor de correo ni registros DNS. → [co email](/cli/email)

## 5. Conecta Gmail

```bash
co auth google
```

```text
Opening Google consent. Credentials will be saved only on this computer.
Google connected. Actual granted scopes saved locally. Next: co status
```

La autorización pasa por la app de Google de OpenOnion, así que no creas un proyecto de Google Cloud ni una pantalla de consentimiento. Las credenciales vuelven cifradas con una clave de un solo uso que generó tu CLI. Después:

```bash
co gmail inbox                 # recent mail, numbered, with a listing ID
co gmail read 1 --listing <id> # one email's full body
co gmail reply 1 "Thanks, on it." --listing <id>
co gcalendar today             # today's events
co gdrive list                 # recent Drive files
```

→ [co gmail](/cli/gmail) · [co gcalendar](/cli/gcalendar) · [co gdrive](/cli/gdrive)

## 6. Conecta Outlook

```bash
co auth microsoft                  # once, opens Microsoft consent
co outlook                         # recent inbox, numbered with a listing ID
co outlook read 1 --listing <id>   # use the ID printed by your own inbox
co outlook calendar today          # today's calendar
```

Leer un mensaje no lo marca como leído, salvo que añadas `--mark-read`. Outlook también tiene comandos explícitos para enviar, responder y gestionar contactos. Para usar una cuenta aparte en un proyecto, usa el mismo selector en la autorización y en cada operación:

```bash
co --env-file ./.env auth microsoft
co --env-file ./.env outlook
```

→ [co outlook](/cli/outlook)

## El momento en que todo encaja: trabajar entre entornos

Cuando hayas conectado los servicios que necesitas, imagina que le pides a tu agente de programación: "Lee el contexto de mi bot de Telegram, consulta la documentación oficial, pídele al agente de alguien de mi equipo que ejecute una comprobación permitida y luego envíame un resumen por correo". Los comandos visibles serían `co telegram receive`, `co search` y `co fetch`, `co call` y, por último, `co email send` con un destinatario explícito. Para el paso de búsqueda, consulta la [CLI de búsqueda web para agentes de IA](/cli/search).

![Una vista previa verificada de co search contesta qué es ConnectOnion con fuentes de GitHub y del sitio web](https://www.connectonion.com/aha-search.gif)

Este GIF muestra **solo una respuesta verificada y de solo lectura de `co search ConnectOnion`**, no el flujo completo. El motor de búsqueda configurado puede gastar créditos de la cuenta; `co search` está en la **preview 1.8.9**. `receive` en Telegram es experimental y solo lee los mensajes que llegan a un bot que controlas. Un agente remoto debe estar accesible y permitir el comando solicitado; para usar el Codex de ese agente, además, Codex debe estar instalado, autenticado y permitido allí. Enviar correo es una acción aparte que requiere autorización. Para el GIF no se usó ningún mensaje de Telegram, agente remoto ni correo.

## 7. Controla un navegador

```bash
co browser go_to https://example.com
co browser get_text
co browser "find the pricing page and summarise the plans"
```

`co browser` mantiene abierto un navegador real, así que una sesión que inicias a mano, 2FA incluida, sigue siendo válida para todos los comandos posteriores. `co browser help` lista todas las funciones. → [co browser](/cli/browser-command)

## 8. Apps de chat

```bash
co whatsapp listen             # scan the QR once; every message becomes a file
co whatsapp receive            # the next message, as one JSON line
co telegram send <chat> "Deploy finished."
```

Feishu, Lark y Discord usan los mismos verbos (`listen`, `receive`, `send`, `reply`). Para SMS es `co sms pair`. → [co whatsapp](/cli/whatsapp) · [co telegram](/cli/telegram) · [co discord](/cli/discord) · [co feishu](/cli/feishu) · [co sms](/cli/sms)

## 9. Úsalo desde Claude Code y Codex

```bash
co skills link
```

```text
            Linking 30 bundled skill(s)
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳━━━━━━━━┓
┃ Skill                          ┃ claude ┃ codex  ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇━━━━━━━━┩
│ agent-identity                 │ linked │ linked │
│ co-browser                     │ linked │ linked │
│ co-google                      │ linked │ linked │
│ co-inbox                       │ linked │ linked │
│ …                              │        │        │
Next: What is linked now:  co skills list
```

Todo lo anterior son comandos de shell, así que un agente de programación solo necesita su shell y estas skills. Pídele a Claude Code o Codex "revisa mi Gmail" y podrá ejecutar `co gmail inbox` por sí mismo. → [co skills](/cli/skills)

## 10. Chatea con tu agente

```bash
co ai
```

`co ai` inicia el agente de programación con IA de ConnectOnion e imprime un enlace de `chat.openonion.ai`. Ábrelo en un navegador o envíaselo a alguien: no tiene que instalar nada. `co ai "summarise my unread mail"` ejecuta un solo prompt y termina. → [co ai](/cli/ai)

## 11. Descubre otros comandos

```bash
co commands                    # every command and subcommand, one per line
co <command> --help            # the reference for any of them
co doctor                      # if something is off
```

Encontrarás la memoria (`co wiki`), tus propios servidores (`co deploy --to`, `co server ssh`), las tareas programadas (`co schedule`), los agentes remotos (`co call`) y más. → [Todos los comandos co](/cli)

## Siguientes pasos

- **Usa otro modelo.** Guarda tu propia clave de OpenAI, Anthropic o Google en `~/.co/keys.env` con `co env set`; los modelos gestionados `co/` siguen funcionando.
- **Crea tu propio agente en Python.** Las mismas capacidades son herramientas de Python: ejecuta `co create my-agent` y luego lee el [SDK de Python](/agent).
