---
title: "Conectar Claude Code o Codex con Microsoft Teams | ConnectOnion"
description: "Deja que Claude Code o Codex lea tus chats de Teams y redacte respuestas desde la terminal. Solo cuentas profesionales o educativas; no incluye los mensajes de canales."
heading: "Cómo conectar Claude Code o Codex con Microsoft Teams"
lead: "Deja que Claude Code o Codex lea tus chats de Teams y redacte respuestas desde la terminal. Solo cuentas profesionales o educativas; no incluye los mensajes de los canales."
source: "308e5b0883b0"
anchors: ["install-co-and-sign-in","check-your-account","read-a-chat","reply-after-a-preview","ask-your-agent","faq","why-does-my-personal-account-fail","can-it-read-channel-posts","is-this-a-teams-bot","can-it-create-a-teams-meeting","do-i-need-a-microsoft-teams-mcp-server","is-there-a-skill-for-microsoft-teams","related"]
---

Inicia sesión con una cuenta profesional o educativa mediante `co auth microsoft` y ejecuta `co teams check`. Claude Code o Codex puede leer tus chats individuales, de grupo y de reuniones, y enviar un mensaje en tu nombre después de una vista previa. Hay dos límites importantes: las cuentas personales de Microsoft no funcionan, y los mensajes de los canales de equipo no se pueden leer, solo los nombres de los canales.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co e inicia sesión

Usa el inicio de sesión completo. `--core` deja fuera Teams.

```bash
pip install connectonion
co init
co skills link
co auth microsoft
```

## 2. Comprueba tu cuenta

Este comando indica el tipo de cuenta y qué permisos de Teams tienes. Si falta alguno, puede que tu administrador tenga que aprobarlo.

```bash
co teams check
```

## 3. Lee un chat

El primer comando lista los chats con números. Los mensajes se imprimen del más antiguo al más reciente.

```bash
co teams chats --unread --since 7d
co teams read 1 --limit 50
```

![co teams --help lista chats, read, send, teams y channels, e indica que send muestra una vista previa por defecto](/guides-img/microsoft-teams.png)

## 4. Responde después de una vista previa

Sin `--yes` no se envía nada. Comprueba el nombre del chat en la vista previa.

```bash
co teams send 1 "The build is green."
co teams send 1 "The build is green." --yes
```

## 5. Pídeselo a tu agente

Por ejemplo: "Lee mis chats de Teams sin leer de esta semana, lista las preguntas que no he contestado y redacta un borrador de respuesta para cada una".

## Preguntas frecuentes

### ¿Por qué falla mi cuenta personal?

Microsoft ofrece la API de Teams solo a cuentas profesionales y educativas. `co teams check` lo indica y se detiene.

### ¿Puede leer las publicaciones de los canales?

No. Microsoft exige que un administrador de la organización apruebe ese permiso, así que `co teams channels` solo lista los nombres.

### ¿Es un bot de Teams?

No. Actúa como si fueras tú, y la gente ve tu nombre en el mensaje. No se queda a la escucha de mensajes nuevos.

### ¿Puede crear una reunión de Teams?

Sí, con `co outlook calendar teams`. Consulta la [guía de Outlook](/guides/claude-code-outlook).

### ¿Necesito un servidor MCP de Microsoft Teams?

No. `co teams` es un comando normal. `co teams --help` lo explica, y puede ejecutarlo cualquier agente con un shell. Si ya usas un servidor MCP, puedes conservarlo. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para Microsoft Teams?

Todavía no. Pídele a tu agente que lea `co teams --help`, que explica todas las opciones.

## Relacionado

- [Referencia de co teams](/cli/teams)
- [Conectar Claude Code o Codex con Outlook](/guides/claude-code-outlook)
- [Conectar Claude Code o Codex con OneDrive](/guides/claude-code-onedrive)

Actualizado el 2026-12-23. Hicimos la comprobación de cuenta con ConnectOnion 1.9.9a5 y rechazó una cuenta personal, tal como se describe. Los demás comandos se comprobaron con el texto de ayuda.
