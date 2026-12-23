---
title: "Grok Bot y WeChat: leer chats en un Mac | ConnectOnion"
description: "Grok Bot no tiene un conector de WeChat en su documentación pública. En un Mac, co wechat puede listar, leer y buscar en tus propios chats de WeChat. Solo lectura: no puede enviar, responder ni eliminar."
heading: "¿Se puede conectar Grok Bot con WeChat?"
lead: "Grok Bot no tiene un conector de WeChat en su documentación pública. En un Mac, co wechat puede listar, leer y buscar en tus propios chats de WeChat. Solo lectura: no puede enviar, responder ni eliminar."
source: "20550e31c1f5"
anchors: ["separate-the-two-wechat-jobs","install-co-on-the-mac-that-has-wechat","allow-the-bot-to-run-a-command-on-this-mac","prepare-wechat-for-reading","list-read-and-search","faq","can-grok-bot-connect-to-wechat","can-grok-bot-reply-on-wechat-with-this","does-it-work-on-windows-or-a-phone","can-the-cloud-computer-read-my-wechat","related"]
---

La documentación pública de Grok Bot no incluye un conector de WeChat. Lo que puedes hacer hoy es más limitado. `co wechat` lee desde la terminal tus propios chats de WeChat para Mac: listar, leer, buscar y contactos. Es de solo lectura. No puede enviar, responder ni eliminar, y solo funciona en macOS. Las preguntas frecuentes de Grok Bot dicen que un Bot ejecuta un comando en tu equipo de escritorio solo si permites Execution on this computer. El equipo en la nube del Bot es otra máquina, así que no puede ver los archivos de WeChat para Mac. Esto no sirve para escribirle a Grok Bot desde WeChat, y no es un bot de WeChat.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Separa las dos tareas de WeChat

“Grok Bot 接入微信” (conectar Grok Bot con WeChat) puede significar escribirle al Bot desde WeChat o dejar que el Bot lea los chats que ya tienes. La página [overview](https://docs.grok.com/grok-bot/overview) de Grok Bot menciona Slack, Notion, Google Drive, Teams y herramientas a medida. Ahí no encontramos WeChat. Los puentes de WeChat de terceros no son el conector documentado de Grok Bot, y esta página no configura ninguno. Para leer tu propio historial en un Mac, usa `co wechat`.

## 2. Instala co en el Mac que tiene WeChat

WeChat para Mac debe estar instalado y con la sesión iniciada. Python 3.11 o posterior.

```bash
pip install connectonion
co init
```

## 3. Permite que el Bot ejecute un comando en este Mac

Las [preguntas frecuentes](https://docs.grok.com/grok-bot/faq) de Grok Bot dicen que los Bots trabajan en su equipo en la nube, y que un Bot ejecuta un comando en tu equipo de escritorio solo si lo permites en Settings → Computer → Your computer. Por defecto pregunta cada vez. Deja activada esa aprobación. No pegues texto de tus chats en un equipo en la nube esperando que el `co wechat` de ahí vea tu Mac.

## 4. Prepara WeChat para la lectura

macOS protege la carpeta de WeChat. Dale a la terminal Acceso total al disco y captura las claves de las bases de datos. La captura de claves cierra WeChat y abre una copia temporal firmada de nuevo. Tencent no da soporte a ese paso. Lee [los riesgos de la CLI de WeChat](/guides/claude-code-wechat) antes de ejecutarla.

```bash
co wechat doctor
co wechat key capture
```

## 5. Lista, lee y busca

Un número de fila sirve durante 15 minutos. También funciona el nombre de un chat. Pídele al Bot que ejecute estos comandos y resuma el texto que imprimen. El texto va al modelo que usa ese Bot.

```bash
co wechat
co wechat read 1 --limit 50
co wechat search invoice
co wechat contacts --search Ada
```

## Preguntas frecuentes

### ¿Se puede conectar Grok Bot con WeChat?

No como conector nativo de WeChat, según la documentación pública de Grok Bot que revisamos. Si permites que el Bot ejecute comandos en tu Mac, puede ejecutar `co wechat` y leer chats. Aun así, no puede enviar, responder ni eliminar.

### ¿Puede Grok Bot responder en WeChat con esto?

No. `co wechat` no puede enviar, responder ni eliminar.

### ¿Funciona en Windows o en un teléfono?

No. `co wechat` solo funciona en macOS, con WeChat para Mac.

### ¿Puede el equipo en la nube leer mi WeChat?

No. Esos chats están en WeChat para Mac, en tu Mac. El equipo en la nube no tiene esa carpeta.

## Relacionado

- [Grok Bot vs Muse](/guides/grok-bot-vs-muse)
- [Leer WeChat con Claude Code o Codex](/guides/claude-code-wechat)
- [Referencia de co wechat](/cli/wechat)
- [Versión en chino: cómo conectar Grok Bot con WeChat](/zh/guides/grok-bot-wechat)

Actualizado el 2026-12-23. Los comandos de ConnectOnion se comprobaron con public/cli de este sitio (WeChat, Drive, Outlook) y con la ayuda de la versión estable 1.9.8. Grok Bot, Muse y Claude Duet se describen a partir de sus páginas públicas, enlazadas abajo. No hemos ejecutado esos agentes con co para esta página. Esta página no compara precio, velocidad ni calidad de las respuestas.
