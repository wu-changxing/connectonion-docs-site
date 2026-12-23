---
title: "Conectar Grok Bot con Feishu y Lark | ConnectOnion"
description: "No encontramos una app de Feishu ni de Lark en la documentación pública de Grok Bot. co feishu y co lark crean un bot, reciben mensajes y responden. El proceso de escucha se ejecuta en el equipo que mantiene la conexión."
heading: "Cómo puede Grok Bot conectarse con Feishu o Lark"
lead: "No encontramos una app de Feishu ni de Lark en la documentación pública de Grok Bot. co feishu y co lark crean un bot, reciben mensajes y responden. El proceso de escucha se ejecuta en el equipo que mantiene la conexión."
source: "caa9cf6097ad"
anchors: ["check-what-grok-bot-documents","create-the-bot","listen-receive-reply","let-a-command-answer-one-message","use-co-lark-for-lark","faq","does-grok-bot-have-a-native-feishu-connector","do-i-need-a-public-url","can-it-edit-feishu-docs","can-the-bot-run-this-on-its-cloud-computer","related"]
---

No encontramos Feishu ni Lark en la documentación de apps de Grok Bot que revisamos. Esa documentación menciona apps como Gmail, Slack, Notion, Google Drive y Teams. `co feishu` es la CLI de ConnectOnion para un bot de Feishu: `co auth feishu` imprime un código QR, `co feishu listen` mantiene la conexión, `receive` imprime el siguiente mensaje y `reply` lo contesta. `co lark` es la misma herramienta para Lark, con sus propias credenciales. Un agente puede usar estos comandos solo si puede ejecutarlos en el equipo donde el bot tiene la sesión iniciada y el proceso de escucha puede seguir en marcha. Esto no lee documentos, calendarios ni aprobaciones de Feishu.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Comprueba qué documenta Grok Bot

Las páginas [overview](https://docs.grok.com/grok-bot/overview) y [computer and apps](https://docs.grok.com/grok-bot/computer-and-apps) de Grok Bot describen apps conectadas y un equipo en la nube. Ahí no se nombran Feishu ni Lark. Esta página no añade un conector personalizado. Muestra la CLI, que necesita un shell en el equipo donde se ejecuta `co`.

## 2. Crea el bot

Escanea el código QR con Feishu o Lark. La app se crea en tu organización. Para reutilizar un bot que ya tienes, añade `--app-id cli_…`. Para Lark, fuera de China, la misma autorización puede pasar a Lark, y los comandos posteriores usan `co lark`.

```bash
pip install connectonion
co init
co auth feishu
co feishu check
```

## 3. Escucha, recibe y responde

Añade el bot a un grupo y menciónalo, o envíale un mensaje directo. `listen` mantiene la conexión. El equipo debe seguir encendido y sin entrar en reposo. `receive` imprime una línea JSON. Responde con el `id` del mensaje.

```bash
co feishu listen
co feishu receive
co feishu reply <message-id> "On it."
```

## 4. Deja que un comando conteste un mensaje

`consume --once` recibe un mensaje, ejecuta el comando y devuelve lo que este imprime. Cualquiera que pueda escribirle al bot puede activar ese comando, así que dale solo el acceso que esas personas deberían tener.

```bash
co feishu consume --once -- ./answer.sh
```

## 5. Usa co lark para Lark

`co lark` usa los mismos verbos y sus propias variables `LARK_APP_ID` y `LARK_APP_SECRET`. Editar, eliminar y reaccionar no están implementados para Feishu ni Lark.

```bash
co lark check
co lark receive
```

## Preguntas frecuentes

### ¿Tiene Grok Bot un conector nativo de Feishu?

No encontramos ninguno en la documentación pública de Grok Bot que revisamos para esta página. `co feishu` es una CLI aparte.

### ¿Necesito una URL pública?

No. Es el proceso de escucha el que abre la conexión hacia fuera. Se detiene cuando ese equipo está apagado o en reposo.

### ¿Puede editar documentos de Feishu?

No. `co feishu` es para los mensajes del bot. Para documentos, hojas de cálculo y calendarios, usa las herramientas de la propia Lark.

### ¿Puede el Bot ejecutar esto en su equipo en la nube?

Solo si ConnectOnion está instalado ahí, el bot está autorizado ahí y el proceso de escucha puede seguir en marcha ahí. Una sesión iniciada en tu portátil no se traslada con el Bot.

## Relacionado

- [Conectar Claude Code o Codex con Feishu o Lark](/guides/claude-code-feishu)
- [Referencia de co feishu y co lark](/cli/feishu)
- [Conectar Grok Bot con Gmail](/guides/grok-bot-gmail)
- [Versión en chino: conectar Grok Bot con Feishu y Lark](/zh/guides/grok-bot-feishu)

Actualizado el 2026-12-23. Los comandos de Feishu y Lark se comprobaron con public/cli/feishu.md. No hemos ejecutado Grok Bot con co feishu para esta página.
