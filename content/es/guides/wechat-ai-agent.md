---
title: "Conectar WeChat con Codex, Claude Code, Hermes u OpenClaw"
description: "Dos formas de conectar WeChat con un agente de IA: escribirles a Codex, Claude Code, Hermes u OpenClaw desde WeChat, o dejar que el agente lea tus chats. Qué necesita cada una."
heading: "Cómo conectar WeChat con Codex, Claude Code, Hermes u OpenClaw"
lead: "Dos formas de conectar WeChat con un agente de IA: escribirles a Codex, Claude Code, Hermes u OpenClaw desde WeChat, o dejar que el agente lea tus chats. Qué necesita cada una."
source: "95421fec2f00"
anchors: ["pick-the-one-you-need","openclaw-message-it-from-wechat","hermes-message-it-from-wechat","codex-or-claude-code-add-a-bridge","let-codex-or-claude-code-read-your-wechat-history","need-it-in-a-group-use-feishu-or-lark","faq","can-i-message-connectonion-from-wechat","can-the-agent-join-a-wechat-group","can-my-wechat-account-be-banned","is-there-a-wechat-mcp-server-in-connectonion","can-doubao-read-my-wechat-chats-with-this","related"]
---

La gente se refiere con esto a dos cosas distintas. **Para escribirle a un agente desde WeChat**, usa el canal ClawBot de WeChat, también llamado iLink. OpenClaw y Hermes se conectan a él con un código QR. Codex y Claude Code necesitan un puente de código abierto como cc-connect. **Para que un agente lea tu historial de WeChat**, usa `co wechat` en un Mac. Es de solo lectura. Hoy ConnectOnion solo hace lo segundo: todavía no puedes hablar con él desde WeChat.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Elige la que necesitas

| Quieres | Usa | Conviene saber |
| --- | --- | --- |
| Escribirle a OpenClaw desde WeChat | El plugin de OpenClaw de Tencent | Solo chats directos, sin grupos |
| Escribirle a Hermes desde WeChat | La opción Weixin de `hermes gateway setup` | WeChat personal; WeCom se configura aparte |
| Encargarle trabajo a Codex o Claude Code desde WeChat | cc-connect o un puente similar | Solo chats directos; limita quién puede usarlo |
| [Dejar que WorkBuddy lea tu historial de WeChat](/guides/workbuddy-wechat) | `co wechat` en un Mac, si WorkBuddy puede ejecutar comandos locales (sin probar) | Solo lectura |
| Dejar que Codex o Claude Code lea tu historial de WeChat | `co wechat` | Solo Mac, solo lectura |
| Poner un agente en un chat de grupo | Un bot de Feishu o Lark | Funciona en grupos, sin dirección pública |

## 2. OpenClaw: escríbele desde WeChat

El plugin lo mantiene el equipo de Weixin de Tencent. Ejecuta esto en la máquina donde corre OpenClaw y escanea el código con WeChat. La [página de WeChat de OpenClaw](https://docs.openclaw.ai/channels/wechat) indica los límites de versión y explica quién puede llegar a tu bot.

```bash
npx -y @tencent-weixin/openclaw-weixin-cli install
openclaw channels login --channel openclaw-weixin
```

## 3. Hermes: escríbele desde WeChat

Elige **Weixin** en la configuración y escanea el código. Se trata del WeChat personal. Consulta la [página de Weixin de Hermes](https://hermesagent.com/docs/user-guide/messaging/weixin).

```bash
hermes gateway setup
```

## 4. Codex o Claude Code: añade un puente

Ninguno de los dos trae un canal de WeChat, así que un programa en tu equipo va pasando los mensajes. [cc-connect](https://github.com/chenhg5/cc-connect) es uno que admite ambos. Instálalo, configura un proyecto para tu agente y vincula WeChat con el comando de abajo. Pon en `allow_from` tu propio ID de usuario: su [guía de WeChat](https://github.com/chenhg5/cc-connect/blob/main/docs/weixin.md) dice que un valor vacío deja entrar a cualquiera.

```bash
cc-connect weixin setup --project my-project
```

## 5. Deja que Codex o Claude Code lea tu historial de WeChat

Los puentes de arriba solo ven los mensajes enviados al bot. Para buscar en tus propios chats o resumir un grupo, usa `co wechat` en un Mac. La primera ejecución pide Acceso total al disco y captura las claves de las bases de datos, lo que ejecuta una copia de WeChat firmada de nuevo. Lee antes [los riesgos y todos los pasos](/guides/claude-code-wechat).

```bash
pip install connectonion
co init
co skills link
co wechat
```

## 6. ¿Lo necesitas en un grupo? Usa Feishu o Lark

El canal de WeChat no permite añadir el bot a un grupo. `co feishu` crea en tu espacio de trabajo de Feishu un bot que sí puedes añadir a uno, y Codex o Claude Code contesta ahí. Consulta la [guía de Feishu](/guides/claude-code-feishu).

```bash
co auth feishu
co feishu consume --once -- codex exec -
```

## Preguntas frecuentes

### ¿Puedo escribirle a ConnectOnion desde WeChat?

Todavía no. `co wechat` solo lee. La petición es pública en el [issue #3266](https://github.com/openonion/connectonion/issues/3266), "talk to your ConnectOnion agent from WeChat through the ClawBot plugin".

### ¿Puede el agente unirse a un grupo de WeChat?

Por este canal, no. La documentación de OpenClaw y la de cc-connect dicen que solo admite chats directos.

### ¿Pueden bloquear mi cuenta de WeChat?

Nadie puede prometer que no ocurra. ClawBot es el canal propio de WeChat. Las herramientas que imitan la app de WeChat no lo son. `co wechat` nunca envía nada, pero el paso en el que obtiene las claves ejecuta una copia de WeChat firmada de nuevo, a la que Tencent no da soporte.

### ¿Hay un servidor MCP de WeChat en ConnectOnion?

No. `co wechat` es un comando, así que un agente con un shell puede usarlo sin configurar ningún servidor. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Puede Doubao leer mis chats de WeChat con esto?

No hemos probado Doubao. `co wechat` funciona con un agente que pueda ejecutar comandos en tu Mac, como Codex o Claude Code.

## Relacionado

- [Versión en chino: cómo conectar WeChat con Codex, Claude Code, Hermes y OpenClaw](/zh/guides/wechat-ai-agent)
- [Dejar que Claude Code o Codex lea tus chats de WeChat](/guides/claude-code-wechat)
- [Conectar Claude Code o Codex con Feishu o Lark](/guides/claude-code-feishu)
- [Conectar un agente de IA con WhatsApp](/guides/ai-agent-whatsapp)

Actualizado el 2026-12-23. Los comandos co se comprobaron con la ayuda de ConnectOnion 1.9.8. Los pasos de OpenClaw, Hermes y cc-connect vienen de su documentación pública, y no los hemos ejecutado nosotros.
