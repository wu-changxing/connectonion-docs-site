---
title: "Claude Duet y WeChat: leer chats en un Mac | ConnectOnion"
description: "Las páginas públicas de Claude Duet mencionan apps conectadas como correo, calendario y archivos, no WeChat. En un Mac, co wechat puede leer tus chats. Solo lectura."
heading: "¿Se puede conectar Claude Duet con WeChat?"
lead: "Las páginas públicas de Claude Duet mencionan apps conectadas como correo, calendario y archivos, no WeChat. En un Mac, co wechat puede leer tus chats. Solo lectura."
source: "4853af29aa29"
anchors: ["read-duets-own-description","do-not-treat-duet-as-claude-code","install-co-on-the-mac-with-wechat","read-only-after-key-capture","if-duet-cannot-run-the-command","faq","can-claude-duet-connect-to-wechat","can-duet-send-a-wechat-message-with-this","is-this-the-same-as-claude-code-and-wechat","does-it-work-on-windows","related"]
---

Las páginas públicas de Claude Duet describen un agente de trabajo proactivo con apps conectadas, un equipo en la nube y una app para Mac que puede usar las apps y carpetas que permitas. En esas páginas no encontramos un conector nativo de WeChat. `co wechat` lee desde la terminal tus propios chats de WeChat para Mac: listar, leer, buscar y contactos. Es de solo lectura. No puede enviar, responder ni eliminar, y solo funciona en macOS. La ayuda de Claude Duet dice que la app para Mac puede usar apps y leer las carpetas que permitas. No documenta una terminal para `co wechat`. No hemos verificado que Duet pueda ejecutar ese comando. Claude Code es otra app: puede ejecutar comandos en tu equipo, y ese es el camino de la [guía de WeChat para Claude Code](/guides/claude-code-wechat).

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Lee cómo se describe Duet

La [página de producto de Claude Duet](https://claude.com/product/claude-duet) dice que Duet trabaja en las apps que conectes, como correo, calendario, chat y archivos, y que puede navegar por la web. [Get started with Claude Duet](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet) menciona Gmail, Google Calendar, Google Drive, Slack y otros conectores, y dice que Duet se ejecuta en su propio equipo en la nube. WeChat no está en esas listas.

## 2. No confundas Duet con Claude Code

Claude Code se ejecuta en una terminal y puede ejecutar `co wechat` en un Mac. Duet es una app aparte. Su ayuda dice que puede iniciar una sesión de Claude Code. Eso no equivale a que Duet traiga su propio conector de WeChat.

## 3. Instala co en el Mac que tiene WeChat

`co wechat` lee desde la terminal tus propios chats de WeChat para Mac: listar, leer, buscar y contactos. Es de solo lectura. No puede enviar, responder ni eliminar, y solo funciona en macOS.

```bash
pip install connectonion
co init
co wechat doctor
```

## 4. Lee solo después de capturar las claves

Sigue las notas sobre los riesgos de la [guía de la CLI de WeChat](/guides/claude-code-wechat) antes de ejecutar `co wechat key capture`. Después, lista, lee y busca.

```bash
co wechat key capture
co wechat
co wechat read 1 --limit 50
co wechat search invoice
co wechat contacts
```

## 5. Si Duet no puede ejecutar el comando

Ejecuta tú los comandos o pídeselo a un agente que ya tenga un shell en ese Mac. No esperes que el equipo en la nube de Duet vea los archivos de WeChat para Mac.

## Preguntas frecuentes

### ¿Se puede conectar Claude Duet con WeChat?

No como conector nativo de WeChat, según las páginas de Claude Duet que revisamos. Leer tus propios chats es otra tarea, y para eso hace falta `co wechat` en un Mac.

### ¿Puede Duet enviar un mensaje de WeChat con esto?

No. `co wechat` no puede enviar, responder ni eliminar.

### ¿Es lo mismo que usar Claude Code con WeChat?

La CLI es la misma. El agente no. Claude Code puede ejecutar comandos de terminal. No hemos verificado que Claude Duet pueda.

### ¿Funciona en Windows?

No. `co wechat` solo funciona en macOS.

## Relacionado

- [Leer WeChat con Claude Code o Codex](/guides/claude-code-wechat)
- [Grok Bot y WeChat](/guides/grok-bot-wechat)
- [Muse y WeChat](/guides/muse-wechat)
- [Versión en chino: cómo conectar Claude Duet con WeChat](/zh/guides/claude-duet-wechat)

Actualizado el 2026-12-23. Los comandos de ConnectOnion se comprobaron con public/cli de este sitio (WeChat, Drive, Outlook) y con la ayuda de la versión estable 1.9.8. Grok Bot, Muse y Claude Duet se describen a partir de sus páginas públicas, enlazadas abajo. No hemos ejecutado esos agentes con co para esta página. Esta página no compara precio, velocidad ni calidad de las respuestas.
