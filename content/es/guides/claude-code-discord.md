---
title: "Bot de Discord para Claude Code y Codex: lee, publica y gestiona | ConnectOnion"
description: "Configura un bot de Discord con co discord setup y deja que Claude Code o Codex lea canales, publique mensajes y gestione un servidor. Los cambios en el servidor se muestran en vista previa hasta que confirmas."
heading: "Bot de Discord para Claude Code y Codex: lee canales, publica y gestiona un servidor"
lead: "Configura un bot de Discord con co discord setup y deja que Claude Code o Codex lea canales, publique mensajes y gestione un servidor. Los cambios en el servidor se muestran en vista previa hasta que confirmas."
source: "63261e8384ca"
anchors: ["install-connectonion","save-the-bot-token","add-the-bot-to-your-server","read-a-channel","post-a-message-preview-first","give-the-skill-to-claude-code-and-codex","faq","which-commands-send-immediately","can-i-use-my-own-discord-account-instead-of-a-bot","can-the-agent-moderate-a-server","does-it-need-a-public-address","do-i-need-a-discord-mcp-server","is-there-a-skill-for-discord","related"]
---

Crea un bot en el Discord Developer Portal, ejecuta `co discord setup --yes`, pega su token y abre el enlace de instalación para añadir el bot a tu servidor. Claude Code o Codex puede leer canales y, con tu confirmación, publicar mensajes y gestionar canales, roles y miembros. Los cambios en el servidor muestran una vista previa hasta que añades `--yes`. `co discord` es experimental.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala ConnectOnion

El token del bot no sale de tu equipo.

```bash
pip install connectonion
```

## 2. Guarda el token del bot

En el [Discord Developer Portal](https://discord.com/developers/applications), crea una aplicación y copia el token de su página Bot. El primer comando muestra dónde se guardará el token; el segundo lo pide sin mostrarlo en pantalla y lo comprueba.

```bash
co discord setup
co discord setup --yes
```

## 3. Añade el bot a tu servidor

Abre el enlace de instalación que imprime este comando. No pide permisos adicionales, así que concede solo los que necesites en los ajustes del servidor.

```bash
co discord bot
co discord server list
```

## 4. Lee un canal

Sustituye estos ID por los de tus propios resultados.

```bash
co discord channel list <server-id>
co discord channel history <channel-id>
```

## 5. Publica un mensaje, con vista previa

Sin `--yes` no se envía nada. Eso es lo que debes pedirle a tu agente: una vista previa que tú apruebes.

```bash
co discord channel send <channel-id> "Release 2.1 is out"
co discord channel send <channel-id> "Release 2.1 is out" --yes
```

## 6. Dales la skill a Claude Code y Codex

Después pídele algo como "resume los mensajes de hoy en el canal de soporte".

```bash
co skills link --only co-discord
```

## Preguntas frecuentes

### ¿Qué comandos envían de inmediato?

`co discord send` y `co discord reply`. No tienen vista previa. Los comandos de servidores, canales, roles, miembros e invitaciones sí la muestran, hasta que añades `--yes`.

### ¿Puedo usar mi propia cuenta de Discord en lugar de un bot?

Discord prohíbe automatizar una cuenta personal y puede cerrarla. Usa un bot.

### ¿Puede el agente moderar un servidor?

Sí, dentro de los permisos que concedas. Puede listar miembros, cambiar roles, aplicar aislamientos temporales y expulsar o banear. Para cambiar un rol, el rol del propio bot debe estar por encima.

### ¿Necesita una dirección pública?

No. El bot se conecta a Discord desde tu equipo.

### ¿Necesito un servidor MCP de Discord?

No. `co discord` es un comando normal. `co discord --help` lo explica, y puede ejecutarlo cualquier agente con un shell. Si ya usas un servidor MCP, puedes conservarlo. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para Discord?

Sí, `co-discord`. Ejecuta `co skills link` para añadirla a Claude Code y Codex, así sabrán cuándo usar `co discord`. Es opcional: un agente también puede ejecutar el comando cuando se lo pidas.

## Relacionado

- [CLI de Discord](/cli/discord)
- [Conectar Claude Code o Codex con Slack sin servidor MCP](/guides/claude-code-slack)
- [Conectar un agente de IA con Telegram, Discord, Feishu o SMS](/guides/ai-agent-chat-apps)

Actualizado el 2026-12-22. Comandos comprobados con el texto de ayuda de ConnectOnion 1.9.8.
