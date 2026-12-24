---
title: "Conectar Claude Code o Codex con Outlook | ConnectOnion"
description: "Inicia sesión con co auth microsoft y deja que Claude Code o Codex lea, busque, redacte y envíe correo de Outlook y consulte tu calendario desde la línea de comandos."
heading: "Cómo conectar Claude Code o Codex con Outlook"
lead: "Inicia sesión con co auth microsoft y deja que Claude Code o Codex lea, busque, redacte y envíe correo de Outlook y consulte tu calendario desde la línea de comandos."
source: "9becb00c3a7b"
anchors: ["install-connectonion-and-sign-in","connect-your-microsoft-account","read-one-message-yourself","link-the-skills-then-ask-your-agent","let-it-draft-and-send-it-yourself","schedule-a-message-or-cancel-it","use-the-calendar","faq","does-it-work-with-a-personal-outlookcom-account","my-company-blocks-new-apps-what-happens","can-i-stop-the-agent-from-sending-mail","where-is-the-sign-in-stored","how-is-this-different-from-outlook39s-mcp-server","is-there-a-skill-for-outlook","related"]
---

Ejecuta `co auth microsoft` una vez e inicia sesión en tu cuenta de Microsoft en el navegador. Claude Code o Codex puede entonces ejecutar `co outlook` para leer y buscar correo, guardar borradores que tú terminas, enviar o programar mensajes y trabajar con tu calendario. No tienes que registrar una app en Azure. Empieza por los borradores: `co outlook send --draft` guarda el mensaje en Outlook y no envía nada.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala ConnectOnion e inicia sesión

Omite `co init` si ya lo has ejecutado antes en este equipo.

```bash
pip install connectonion
co init
```

## 2. Conecta tu cuenta de Microsoft

El inicio de sesión predeterminado pide también acceso a OneNote, OneDrive, Teams y To Do. Añade `--core` si solo quieres correo, calendario, contactos y personas.

```bash
co auth microsoft --core
```

## 3. Lee tú un mensaje

La bandeja de entrada imprime filas numeradas y un ID de listado. Pasa ambos a `read`. Al leerlo, el mensaje sigue sin leer, salvo que añadas `--mark-read`.

```bash
co outlook inbox
co outlook read 1 --listing <listing-id>
```

## 4. Enlaza las skills y pídeselo a tu agente

`co skills link` añade a Claude Code y Codex las skills incluidas en ConnectOnion. Después pide algo que puedas comprobar, como "busca en Outlook el último correo con factura de Example Pty Ltd y resúmelo".

```bash
co skills link
```

## 5. Deja que redacte y envía tú

Con `--draft`, el mensaje va a la carpeta Borradores de Outlook y el comando imprime un enlace que lo abre. Sin `--draft`, se envía en tu nombre.

```bash
co outlook send sam@example.com "Quote for June" "Hi Sam, here is the quote." --draft
co outlook drafts
```

## 6. Programa un mensaje o cancélalo

`--at` acepta un plazo de espera o una hora en UTC. Un mensaje programado se puede cancelar hasta que sale.

```bash
co outlook send sam@example.com "Reminder" "See you tomorrow." --at +2h
co outlook scheduled
co outlook cancel <number>
```

## 7. Usa el calendario

Crear una reunión de Teams muestra una vista previa hasta que añades `--yes`. Las reuniones de Teams necesitan una cuenta profesional o educativa.

```bash
co outlook calendar
co outlook calendar teams "Design review" 2027-01-12T00:00:00Z 2027-01-12T01:00:00Z --attendees sam@example.com
```

## Preguntas frecuentes

### ¿Funciona con una cuenta personal de Outlook.com?

Sí, para el correo y el calendario. La excepción son las reuniones de Teams: Microsoft solo las permite en cuentas profesionales o educativas, y el comando se detiene antes de crear nada.

### Mi empresa bloquea las apps nuevas. ¿Qué pasa?

Algunas organizaciones de Microsoft 365 exigen que un administrador apruebe una app antes de que alguien pueda iniciar sesión. Si ves una pantalla de aprobación, tu administrador tiene que permitirla primero.

### ¿Puedo impedir que el agente envíe correo?

Pídele que use `--draft` y deja activada la aprobación de comandos en Claude Code o Codex, para ver cada `co outlook send` antes de que se ejecute.

### ¿Dónde se guarda la sesión?

En tu archivo env, en tu propio equipo: `~/.co/keys.env`, salvo que elijas otro con `--env-file`.

### ¿En qué se diferencia del servidor MCP de Outlook?

Un servidor MCP se configura en cada cliente. `co outlook` es un solo comando que puede ejecutar cualquier agente con un shell. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para Outlook?

Sí, `co-mail-and-drive`. Ejecuta `co skills link` para añadirla a Claude Code y Codex, así sabrán cuándo usar `co outlook`. Es opcional: un agente también puede ejecutar el comando cuando se lo pidas.

## Relacionado

- [CLI de Outlook](/cli/outlook)
- [Conectar Claude Code o Codex con Gmail](/guides/claude-code-gmail)
- [Referencia de co auth](/cli/auth)

Actualizado el 2026-12-22. Comandos comprobados con el texto de ayuda de ConnectOnion 1.9.8.
