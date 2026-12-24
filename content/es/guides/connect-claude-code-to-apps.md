---
title: "Conectar Claude Code con tus apps desde la CLI | ConnectOnion"
description: "Dale a Claude Code una sola CLI para Gmail, Slack, Notion, YouTube y más. Instala co, enlaza sus skills y permite solo los comandos en los que confías."
heading: "Cómo conectar Claude Code con Gmail, Slack, Notion y otras apps"
lead: "Dale a Claude Code una sola CLI para Gmail, Slack, Notion, YouTube y más. Instala co, enlaza sus skills y permite solo los comandos en los que confías."
source: "709505c05595"
anchors: ["install-co-and-link-its-skills","connect-an-app","ask-in-plain-words","allow-reading-keep-approval-for-sending","run-it-without-a-person","faq","do-i-need-an-mcp-server","can-claude-code-send-email-without-asking-me","does-this-use-my-claude-subscription","does-it-work-in-the-claude-app-or-on-claudeai","related"]
---

Instala ConnectOnion, ejecuta `co skills link` y Claude Code podrá usar tus apps con su herramienta Bash de siempre. No hay que añadir ningún servidor MCP. Conecta cada app una vez, por ejemplo con `co auth google`. Claude Code pregunta antes de ejecutar un comando; para ejecuciones sin supervisión, permite solo los comandos exactos que necesites con `--allowedTools`.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co y enlaza sus skills

`co skills link` coloca las skills de ConnectOnion en `~/.claude/skills`. Le indican a Claude Code qué comando `co` usar para cada trabajo.

```bash
pip install connectonion
co init
co skills link
```

## 2. Conecta una app

Un solo inicio de sesión de Google cubre Gmail, Calendar, Drive y YouTube. Para las demás, consulta [todas las guías de apps](/guides).

```bash
co auth google
```

## 3. Pídelo con tus palabras

Abre Claude Code y pide un resultado, no un comando: "Usa co para listar mis correos de Gmail sin leer y dime cuáles necesitan respuesta". Claude Code muestra cada comando y espera tu aprobación.

## 4. Permite la lectura, mantén la aprobación para enviar

Añade reglas en `.claude/settings.json` para los comandos que solo leen. Para todo lo demás, como enviar correo, te seguirá pidiendo aprobación.

```json
{
  "permissions": {
    "allow": ["Bash(co gmail inbox *)", "Bash(co gmail read *)", "Bash(co gmail search *)"]
  }
}
```

## 5. Ejecútalo sin nadie delante

Con `claude -p` no hay nadie que apruebe, así que se rechaza cualquier comando que no esté permitido. Permite el que necesita.

```bash
claude -p "Use co to find how many subscribers the YouTube channel @YouTube has. One sentence." --allowedTools "Bash(co youtube *)"
```

![Claude Code en modo print ejecuta co youtube y contesta que el canal tiene unos 46,9 millones de suscriptores](/guides-img/claude-code.png)

## Preguntas frecuentes

### ¿Necesito un servidor MCP?

No. Claude Code ya tiene un shell, y `co` es un programa que puede ejecutar. Puedes conservar tus servidores MCP; consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Puede Claude Code enviar correo sin preguntarme?

Solo si lo permites. Una regla como `Bash(co gmail *)` cubre tanto el envío como la lectura, así que indica uno por uno los comandos de lectura.

### ¿Usa mi suscripción de Claude?

Claude Code usa tu propia cuenta de Claude, como siempre. La mayoría de los comandos `co` llaman directamente a la app y no usan ningún modelo.

### ¿Funciona en la app de Claude o en claude.ai?

No. Necesita un agente que pueda ejecutar comandos en tu equipo.

## Relacionado

- [Conectar Claude Code o Codex con Gmail](/guides/claude-code-gmail)
- [Conectar Claude Code o Codex con Slack sin servidor MCP](/guides/claude-code-slack)
- [Conectar Codex con tus apps](/guides/connect-codex-to-apps)

Actualizado el 2026-12-22. Las capturas son de ConnectOnion 1.9.9a5 en un Mac. Los comandos se comprobaron con la ayuda de la versión estable 1.9.8.
