---
title: "Conectar Codex con tus apps desde la CLI | ConnectOnion"
description: "Codex puede usar Gmail, Slack, Notion y YouTube con el comando co, pero su sandbox bloquea la red. Una regla concreta lo resuelve. Pasos probados."
heading: "Cómo conectar Codex con Gmail, Slack, Notion y otras apps"
lead: "Codex puede usar Gmail, Slack, Notion y YouTube con el comando co, pero su sandbox bloquea la red. Una regla concreta lo resuelve. Pasos probados."
source: "fa75bff5cd27"
anchors: ["install-co-and-link-its-skills","recognise-the-sandbox-error","allow-the-commands-you-trust","check-a-rule-before-you-rely-on-it","ask-codex","faq","why-does-co-work-in-my-terminal-but-fail-in-codex","should-i-turn-the-sandbox-off-instead","can-chatgpt-in-a-browser-use-this","can-co-use-the-connectors-i-added-in-codex","related"]
---

Instala ConnectOnion y ejecuta `co skills link`, que también enlaza las skills en `~/.codex/skills`. El paso que se suele pasar por alto es el sandbox: en nuestra prueba con un Codex recién configurado, `co` falló con un error de red hasta que añadimos una regla. Añade una `prefix_rule` para los comandos `co` en los que confías, y Codex los ejecutará fuera del sandbox mientras todo lo demás sigue dentro.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co y enlaza sus skills

Conecta también la app que quieras, por ejemplo con `co auth google`.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. Reconoce el error del sandbox

Sin una regla, un comando que necesita internet falla dentro de Codex aunque funcione en tu propia terminal. Vimos "YouTube request failed" en `co youtube` y "could not connect" en `co search`. Volver a iniciar sesión no sirve de nada.

## 3. Permite los comandos en los que confías

Crea `~/.codex/rules/default.rules`. Cada regla se compara con el comienzo de un comando, así que la primera cubre solo `co youtube`. Después reinicia Codex. Las reglas son una [función experimental de Codex](https://developers.openai.com/codex/rules).

```python
prefix_rule(pattern=["co", "youtube"], decision="allow")
prefix_rule(pattern=["co", "gmail", "inbox"], decision="allow")
prefix_rule(pattern=["co", "gmail", "read"], decision="allow")
prefix_rule(pattern=["co", "gmail", "send"], decision="prompt")
```

## 4. Comprueba una regla antes de fiarte de ella

Esto imprime la decisión y la regla que coincidió, sin ejecutar el comando.

```bash
codex execpolicy check --rules ~/.codex/rules/default.rules -- co youtube channel @YouTube
```

## 5. Pídeselo a Codex

`codex exec` ejecuta una petición y termina, lo que viene bien para scripts y tareas programadas.

```bash
codex exec "Use co to find how many subscribers the YouTube channel @YouTube has. One sentence."
```

![codex exec ejecuta co y contesta que el canal de YouTube tiene 46,9 millones de suscriptores](/guides-img/codex.png)

## Preguntas frecuentes

### ¿Por qué co funciona en mi terminal y falla en Codex?

Codex ejecuta los comandos en un sandbox que puede bloquear el acceso a la red. Una `prefix_rule` con `decision="allow"` ejecuta fuera de él el comando que coincida.

### ¿Es mejor desactivar el sandbox?

No. Eso quita la protección a todos los comandos. Una regla concreta cambia solo el comando que indicas.

### ¿Puede usarlo ChatGPT en un navegador?

No. No puede ejecutar un programa en tu equipo. Codex sí.

### ¿Puede co usar los conectores que añadí en Codex?

Sí. [`co mcp`](/guides/codex-mcp-from-terminal) los llama desde cualquier terminal.

## Relacionado

- [Conectar Codex con WeChat](/guides/codex-wechat)
- [Conectar Codex con Feishu](/guides/codex-feishu)
- [Conectar Codex con Gmail](/guides/codex-gmail)
- [Usar tus servidores MCP de Codex desde la terminal](/guides/codex-mcp-from-terminal)
- [Conectar Claude Code o Codex con Gmail](/guides/claude-code-gmail)
- [Conectar Claude Code con tus apps](/guides/connect-claude-code-to-apps)

Actualizado el 2026-12-22. Las capturas son de ConnectOnion 1.9.9a5 en un Mac. Los comandos se comprobaron con la ayuda de la versión estable 1.9.8. La prueba del sandbox usó codex-cli 0.179.0.
