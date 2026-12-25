---
title: "Integraciones de Muse por app y comando de CLI | ConnectOnion"
description: "Encuentra el comando de ConnectOnion para WeChat, WhatsApp, Gmail, Outlook, Slack, Telegram, Feishu o Lark, y Google Drive. Comprueba dónde se puede ejecutar cada uno."
heading: "¿Qué apps puedo usar con Muse y ConnectOnion?"
lead: "Encuentra el comando de ConnectOnion para WeChat, WhatsApp, Gmail, Outlook, Slack, Telegram, Feishu o Lark, y Google Drive. Comprueba dónde se puede ejecutar cada uno."
source: "3e937684db7a"
anchors: ["check-where-the-command-will-run","choose-a-chat-account","find-mail-or-files","check-a-team-inbox","do-i-need-a-muse-mcp-server-or-skill","choose-an-app","linux-and-muse-skills","faq","does-installing-co-give-muse-access-to-my-accounts","can-a-cloud-agent-read-my-macs-wechat-history","related"]
---

Para las integraciones de Muse, comprueba primero si tu agente puede ejecutar un comando de terminal en el equipo que tiene acceso a la app. No hemos verificado que Muse tenga acceso a un shell. Los comandos de abajo se ejecutan en ConnectOnion y no añaden conectores nativos a Muse.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Comprueba dónde se ejecutará el comando

Haz la instalación en el equipo que controlas. Ejecuta tú `co commands` y después prueba la misma petición en tu agente. Si no puede devolver la lista de comandos, usa la terminal o un agente con acceso a un shell. Sigue la guía de configuración de cada app antes de acceder a una cuenta.

```bash
pip install connectonion
co init
co commands
```

## 2. Elige una cuenta de chat

[Muse y WeChat](/guides/muse-wechat) trata de [`co wechat`](/cli/wechat), solo en macOS. Puede listar, leer y buscar en los chats locales y consultar contactos. No puede enviar, responder ni eliminar.

[Muse y WhatsApp](/guides/muse-whatsapp) explica cómo `co whatsapp` vincula un dispositivo adicional. Usa un número dedicado, nunca un número personal ni el número principal de un empleado. El dispositivo vinculado puede ver todos los chats de la cuenta. Automatizar la app de consumo infringe la Business Messaging Policy de WhatsApp, y Meta puede bloquear el número. Lee la [advertencia de la CLI de WhatsApp](/cli/whatsapp) antes de vincularlo.

## 3. Busca correos o archivos

Para encontrar un recibo, lista los mensajes recientes con [Gmail](/cli/gmail) (`co gmail inbox`) o [Outlook](/cli/outlook) (`co outlook inbox`). Si el recibo es un archivo compartido, lista los archivos recientes de [Google Drive](/cli/gdrive) con `co gdrive`.

## 4. Revisa la bandeja de un equipo

Después de configurar el bot, lista los mensajes sin leer con [Slack](/cli/slack) (`co slack ls`), [Telegram](/cli/telegram) (`co telegram ls`) o [Feishu](/cli/feishu) (`co feishu ls`). Para Lark, usa `co lark ls`.

## 5. ¿Necesito un servidor MCP o una skill para Muse?

Empieza por la CLI de la app que necesites. Un agente con acceso a un shell puede ejecutarla directamente. `co skills link` enlaza en Claude Code y Codex las skills incluidas en ConnectOnion. No configura Muse. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

## 6. Guías por aplicación

[Feishu/Lark](/guides/muse-feishu) · [Google Drive](/guides/muse-google-drive) · [Gmail](/guides/muse-gmail) · [Navegador](/guides/muse-browser) · [Google Calendar](/guides/muse-google-calendar) · [Outlook](/guides/muse-outlook) · [Telegram](/guides/muse-telegram) · [Slack](/guides/muse-slack) · [Notion](/guides/muse-notion)

## 7. Linux y las habilidades de Muse

En Linux instala co en la máquina donde se ejecutan los comandos. Para Muse y Muse Code, copia la carpeta como se indica abajo o pega el enlace a la carpeta en el chat de Muse y pide que instale la habilidad. Esto no habilita la terminal.

```bash
git clone https://github.com/openonion/connectonion.git
mkdir -p ~/.muse/skills
cp -R connectonion/skills/connectonion-cli ~/.muse/skills/
```

## Preguntas frecuentes

### ¿Instalar co le da a Muse acceso a mis cuentas?

No. Aún tienes que autorizar la app y permitir que el agente ejecute el comando en ese equipo.

### ¿Puede un agente en la nube leer el historial de WeChat de mi Mac?

Solo si puede ejecutar el comando en el Mac que tiene la sesión iniciada. Instalar co en un equipo en la nube no basta para darle esos archivos.

## Relacionado

- [Muse y WhatsApp](/guides/muse-whatsapp)
- [Muse y WeChat](/guides/muse-wechat)
- [Grok Bot vs Muse](/guides/grok-bot-vs-muse)

Actualizado el 2026-12-24. Los comandos se comprobaron con la ayuda de la CLI de ConnectOnion y las guías de cada app. No hemos probado ejecutar co desde Muse.
