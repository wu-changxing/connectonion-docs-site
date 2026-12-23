---
title: "CLI de WeChat para Codex y Claude Code: leer chats en Mac"
description: "Busca en tu propio historial de WeChat para Mac y resúmelo con Claude Code, Codex, OpenCode o Hermes. Solo lectura, en local y con los riesgos claros."
heading: "Cómo dejar que Claude Code o Codex lea tus chats de WeChat en un Mac"
lead: "Busca en tu propio historial de WeChat para Mac y resúmelo con Claude Code, Codex, OpenCode o Hermes. Solo lectura, en local y con los riesgos claros."
source: "aecc4860add7"
anchors: ["install-co","give-your-terminal-access","capture-the-database-keys","read-and-search-yourself-first","ask-your-agent","faq","can-i-control-codex-or-claude-code-from-wechat-with-this","can-my-account-be-banned-for-this","does-it-work-on-windows-iphone-or-android","why-are-some-messages-missing","do-my-chats-go-to-openonion","related"]
---

En un Mac, `co wechat` lee tu propio historial de WeChat a partir de los archivos que WeChat guarda en tu equipo. Claude Code, Codex y otros agentes pueden entonces buscar en él, leer un chat y resumirlo. Es de solo lectura: no puede enviar mensajes ni contestar por ti. La configuración necesita Acceso total al disco y una captura de claves, que ejecuta una copia de WeChat firmada de nuevo, así que lee ese paso antes de empezar.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co

WeChat para Mac debe estar instalado y con la sesión iniciada.

```bash
pip install connectonion
co init
co skills link
```

![co wechat --help lista read, search y contacts, e indica que no se envía nada](/guides-img/wechat.png)

## 2. Dale acceso a tu terminal

macOS protege la carpeta de WeChat. En Ajustes del Sistema, abre Privacidad y seguridad, luego Acceso total al disco, y activa tu app de terminal. `doctor` te dice qué falta todavía.

```bash
co wechat doctor
```

## 3. Captura las claves de las bases de datos

WeChat cifra cada base de datos de chats. Este comando pregunta primero; después cierra WeChat y abre una copia temporal, firmada de nuevo, bajo el depurador de Apple. Inicias sesión en esa copia con tu teléfono, las claves se guardan en `~/.co/wechat/keys.json` y la copia se elimina. **Tencent no da soporte a esto, y puede que sus condiciones no lo permitan.** Decide si aceptas ese riesgo para tu cuenta.

```bash
co wechat key capture
```

## 4. Primero lee y busca tú

El primer comando lista los chats recientes con números. El número sirve durante 15 minutos; también puedes usar el nombre del chat.

```bash
co wechat
co wechat read 1 --limit 50
co wechat search invoice
```

## 5. Pídeselo a tu agente

Por ejemplo: "Usa co wechat para leer los últimos 100 mensajes del grupo llamado Proyecto Farol y lista las tareas pendientes". Lo que lee el agente se envía al modelo de IA que uses, así que elige chats que puedas compartir.

## Preguntas frecuentes

### ¿Puedo controlar Codex o Claude Code desde WeChat con esto?

No. `co wechat` solo lee y nunca responde. Para escribirle a un agente desde WeChat, consulta [cómo conectar WeChat con Codex, Claude Code, Hermes u OpenClaw](/guides/wechat-ai-agent).

### ¿Pueden bloquear mi cuenta por esto?

No podemos prometer que no ocurra. `co wechat` lee archivos de tu Mac y no envía nada. El riesgo está en la captura de claves, que ejecuta una copia de WeChat firmada de nuevo a la que Tencent no da soporte.

### ¿Funciona en Windows, iPhone o Android?

No. Lee los archivos de WeChat para Mac.

### ¿Por qué faltan algunos mensajes?

`co wechat` solo lee las bases de datos de las que tiene clave, así que una búsqueda puede quedar incompleta. WeChat añade bases de datos nuevas, por ejemplo cuando pasas el historial desde tu teléfono. La última línea de la lista dice cuántas pudo abrir. Ejecuta `co wechat key capture` de nuevo si alguna no tiene clave.

### ¿Van mis chats a OpenOnion?

Los archivos se leen en tu Mac. El texto que lee tu agente va al modelo de IA de ese agente, que es el servicio de OpenOnion solo si usas un modelo `co/`.

## Relacionado

- [Versión en chino: dejar que Codex y Claude Code lean el historial de WeChat](/zh/guides/claude-code-wechat)
- [Conectar WeChat con Codex, Claude Code, Hermes u OpenClaw](/guides/wechat-ai-agent)
- [Conectar un agente de IA con WhatsApp](/guides/ai-agent-whatsapp)
- [Conectar Codex con tus apps](/guides/connect-codex-to-apps)

Actualizado el 2026-12-22. Los comandos y sus efectos se comprobaron con el texto de ayuda de ConnectOnion 1.9.8 y 1.9.9a5. No hemos repetido la captura de claves para esta página.
