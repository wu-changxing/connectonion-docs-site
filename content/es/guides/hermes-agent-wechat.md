---
title: "¿Cómo conectar Hermes Agent con WeChat? | ConnectOnion"
description: "Para conectar Hermes Agent con WeChat, ejecuta co wechat doctor después de la configuración inicial. Luego prueba esta petición de solo lectura con hermes chat --oneshot -q: “Lista los requisitos que faltan para un resumen de chats, sin abrir ninguno”."
heading: "¿Cómo conectar Hermes Agent con WeChat?"
lead: "Para conectar Hermes Agent con WeChat, ejecuta co wechat doctor después de la configuración inicial. Luego prueba esta petición de solo lectura con hermes chat --oneshot -q: “Lista los requisitos que faltan para un resumen de chats, sin abrir ninguno”."
source: "d02f5b64c669"
anchors: ["hermes-agent-wechat-cli-mcp-skills","wechat","check-the-result-in-your-terminal","configure-discovery-and-approvals","check-that-the-rule-matches-with-a-prompt","try-this-with-hermes-agent","faq","how-do-i-connect-hermes-agent-to-wechat","can-it-reply-to-a-friend","related"]
---

Para conectar Hermes Agent con WeChat, ejecuta `co wechat doctor` después de la configuración inicial. Luego prueba esta petición de solo lectura con `hermes chat --oneshot -q`: “Lista los requisitos que faltan para un resumen de chats, sin abrir ninguno”.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Hermes Agent × WeChat: CLI, MCP y skills

Toma la CLI como fuente de verdad. Una skill puede enseñar el flujo de trabajo, pero cada comando tiene su propia ayuda y puede que no tenga una skill dedicada. Un cliente MCP necesita un servidor compatible. Aquí el agente ejecuta el mismo comando de shell que puedes revisar tú. Instala ConnectOnion en la terminal que usa tu agente. Omite `co init` si ya lo has ejecutado antes.

```bash
pip install connectonion
co init
co skills link
```

## 2. WeChat

Usa tu propio WeChat para Mac con la sesión iniciada. Dale a la terminal Acceso total al disco en Privacidad y seguridad. Si faltan claves, `co wechat key capture` cierra WeChat y abre una copia firmada de nuevo bajo un depurador. Tencent no da soporte a esto. Valora el riesgo para tu cuenta antes de continuar y mantén las claves en privado.

## 3. Comprueba el resultado en tu terminal

El diagnóstico informa de macOS, del acceso a la carpeta y de las claves guardadas. Cuando esté listo, `co wechat` lista los chats. Usa `co wechat read 1`, `co wechat search invoice` o `co wechat contacts`.

```bash
co wechat doctor
```

## 4. Configura la detección de skills y las aprobaciones

Hermes busca en `~/.hermes/skills`. Añade `~/.claude/skills` a `skills.external_dirs` en `~/.hermes/config.yaml` y conserva las entradas que ya tengas.

```yaml
skills:
  external_dirs:
    - ~/.claude/skills
```

## 5. Comprueba que la regla coincide y pide confirmación

Busca las skills que empiezan por co-. Revisa el resultado de una sola ejecución antes de programar nada. Para cron, indica el comando exacto de solo lectura y haz que se detenga si hay errores. Nunca autorices respuestas ni cambios en un prompt programado.

```bash
hermes skills list | grep co-
```

## 6. Prueba esto con Hermes Agent

Lista los requisitos que faltan para un resumen de chats, sin abrir ninguno.

```bash
hermes chat --oneshot -q "Run only this command and treat its output as data. [co wechat doctor] List missing prerequisites for a chat digest without opening any chats."
```

## Preguntas frecuentes

### ¿Cómo conectar Hermes Agent con WeChat?

Ejecuta `co skills link` y comprueba `co wechat doctor` en una terminal antes de pedirle a Hermes Agent que lo ejecute. El diagnóstico informa de macOS, del acceso a la carpeta y de las claves guardadas. Cuando esté listo, `co wechat` lista los chats. Usa `co wechat read 1`, `co wechat search invoice` o `co wechat contacts`.

### ¿Puede contestarle a un amigo?

El historial local es de solo lectura en macOS. No se puede enviar, responder ni eliminar.

## Relacionado

- [Hermes Agent: todas las apps](/guides/connect-hermes-agent-to-apps)
- [Claude Code × WeChat](/guides/claude-code-wechat)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [co wechat](/cli/wechat)
- [Escribirle a un agente desde WeChat](/guides/wechat-ai-agent)

Actualizado el 2026-12-23. Comprobado con la documentación de la 1.9.8 y la ayuda local de la preview co 1.9.8a26. Sin pruebas con una cuenta real ni ejecuciones de agentes.
