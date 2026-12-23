---
title: "Muse y WeChat: leer chats en un Mac | ConnectOnion"
description: "Las páginas de Muse, de Meta, mencionan WhatsApp, no WeChat. En un Mac, co wechat puede listar, leer y buscar en tus propios chats. Solo lectura: no puede enviar, responder ni eliminar."
heading: "¿Se puede conectar Muse con WeChat?"
lead: "Las páginas de Muse, de Meta, mencionan WhatsApp, no WeChat. En un Mac, co wechat puede listar, leer y buscar en tus propios chats. Solo lectura: no puede enviar, responder ni eliminar."
source: "87372d48ecd8"
anchors: ["check-what-muse-documents","know-the-limit-of-co-wechat","install-co-on-that-mac","capture-keys-only-after-you-accept-the-risk","use-a-terminal-agent-if-muse-cannot-run-the-command","faq","can-muse-connect-to-wechat","what-is-a-muse-wechat-link-skill","can-muse-reply-on-wechat-with-co-wechat","does-this-work-without-a-mac","related"]
---

Las páginas públicas de Muse, de Meta, dicen que puedes chatear con Muse en su app o en WhatsApp. En esas páginas no encontramos un conector nativo de WeChat. Las skills “Muse WeChat link” de la comunidad no son un conector documentado por Meta, y esta página no instala ninguna. `co wechat` lee desde la terminal tus propios chats de WeChat para Mac: listar, leer, buscar y contactos. Es de solo lectura. No puede enviar, responder ni eliminar, y solo funciona en macOS. La ayuda de Muse para Mac describe archivos, apps locales, y hacer clic y escribir. No documenta una terminal. No hemos verificado que Muse pueda ejecutar `co wechat`. Si un agente puede ejecutar ese comando en el Mac donde WeChat para Mac tiene la sesión iniciada, sirve la misma CLI de solo lectura.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Comprueba qué documenta Muse

La [página de producto](https://ai.meta.com/muse/) de Muse dice que chateas en la app de Muse, en el móvil o el escritorio, o en WhatsApp. [How Muse works with your Mac](https://www.meta.com/help/superintelligence/1126304576638594/) menciona archivos, Mensajes de Apple, Notas, Recordatorios, Mail y Calendario, además de hacer clic y escribir. Ninguna de las dos páginas menciona WeChat. Si buscas “muse wechat link skill”, aparecen proyectos de la comunidad. No son un conector de Muse que hayamos verificado.

## 2. Conoce el límite de co wechat

`co wechat` lee desde la terminal tus propios chats de WeChat para Mac: listar, leer, buscar y contactos. Es de solo lectura. No puede enviar, responder ni eliminar, y solo funciona en macOS. No convierte a Muse en un contacto de WeChat, y no lee los chats de un iPhone.

## 3. Instala co en ese Mac

WeChat para Mac debe estar instalado y con la sesión iniciada.

```bash
pip install connectonion
co init
co wechat doctor
```

## 4. Captura las claves solo si aceptas el riesgo

La primera lectura necesita Acceso total al disco y `co wechat key capture`, que ejecuta una copia de WeChat firmada de nuevo. Tencent no da soporte a eso. Todos los pasos: [leer los chats de WeChat en un Mac](/guides/claude-code-wechat).

```bash
co wechat key capture
co wechat
co wechat read 1 --limit 50
co wechat search invoice
```

## 5. Usa un agente de terminal si Muse no puede ejecutar el comando

Claude Code, Codex u otro agente con un shell en ese Mac puede ejecutar los mismos comandos. Muse puede seguir siendo el agente con el que hablas para otras tareas. No des por hecho que la app de Muse para Mac escribirá `co wechat` en Terminal, a menos que ya la hayas visto hacerlo en tu equipo.

## Preguntas frecuentes

### ¿Se puede conectar Muse con WeChat?

Las páginas públicas de Muse que revisamos, de Meta, mencionan WhatsApp, no WeChat. `co wechat` puede leer tu historial de WeChat para Mac cuando se puede ejecutar un comando en ese Mac. No puede enviar.

### ¿Qué es una skill Muse WeChat link?

Hay skills y puentes de la comunidad que anuncian un enlace de WeChat para Muse. No figuran como conector nativo de Muse en las páginas de producto de Meta, y no los hemos probado.

### ¿Puede Muse responder en WeChat con co wechat?

No. `co wechat` no puede enviar, responder ni eliminar.

### ¿Funciona sin un Mac?

No. `co wechat` solo funciona en macOS.

## Relacionado

- [Integraciones de Muse](/guides/muse-integrations)
- [Muse y WhatsApp](/guides/muse-whatsapp)
- [Grok Bot vs Muse](/guides/grok-bot-vs-muse)
- [Grok Bot y WeChat](/guides/grok-bot-wechat)
- [Leer WeChat con Claude Code o Codex](/guides/claude-code-wechat)
- [Versión en chino: cómo conectar Muse con WeChat](/zh/guides/muse-wechat)

Actualizado el 2026-12-23. Los comandos de ConnectOnion se comprobaron con public/cli de este sitio (WeChat, Drive, Outlook) y con la ayuda de la versión estable 1.9.8. Grok Bot, Muse y Claude Duet se describen a partir de sus páginas públicas, enlazadas abajo. No hemos ejecutado esos agentes con co para esta página. Esta página no compara precio, velocidad ni calidad de las respuestas.
