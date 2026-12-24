---
title: "Conectar OpenCode con tus apps desde la CLI | ConnectOnion"
description: "OpenCode encuentra las skills de co por su cuenta, así que puede usar Gmail, Slack, Notion y YouTube sin plugin ni servidor MCP. Probado con un modelo gratuito."
heading: "Cómo conectar OpenCode con Gmail, Slack, Notion y otras apps"
lead: "OpenCode encuentra las skills de co por su cuenta, así que puede usar Gmail, Slack, Notion y YouTube sin plugin ni servidor MCP. Probado con un modelo gratuito."
source: "08d30a0280c9"
anchors: ["install-co-and-link-its-skills","connect-an-app","check-that-opencode-sees-the-skills","ask-for-something","decide-what-it-may-run","faq","do-i-need-claude-code-installed","opencode-does-not-find-the-skills-what-should-i-check","can-a-free-model-do-this","which-apps-work","related"]
---

Instala ConnectOnion y ejecuta `co skills link`. OpenCode también lee `~/.claude/skills`, la carpeta que llena ese comando, así que encuentra las skills sin configurar nada en OpenCode. En nuestra prueba, OpenCode listó las skills de `co` y ejecutó `co youtube` con uno de sus modelos gratuitos. No necesitas plugin ni servidor MCP.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co y enlaza sus skills

El enlace va a las carpetas de Claude Code y Codex. OpenCode lee la de Claude Code, uses o no Claude Code.

```bash
pip install connectonion
co init
co skills link
```

## 2. Conecta una app

Por ejemplo, un solo inicio de sesión de Google para Gmail, Calendar, Drive y YouTube.

```bash
co auth google
```

## 3. Comprueba que OpenCode ve las skills

Deberían aparecer nombres como co-google, co-slack y co-notion.

```bash
opencode run "List the names of the available skills that start with co-. Names only."
```

## 4. Pide algo

`opencode run` contesta a una petición y termina. Elige un modelo con `-m`; `opencode models` lista los tuyos.

```bash
opencode run -m opencode/deepseek-v4.1-flash-free "Use co to find how many subscribers the YouTube channel @YouTube has. One sentence."
```

![opencode run usa co youtube y contesta que el canal tiene 46 900 000 suscriptores](/guides-img/opencode.png)

## 5. Decide qué puede ejecutar

Configura los permisos de shell en `opencode.json` para que enviar y eliminar siempre pregunten. Los nombres de los ajustes cambiaron entre las versiones 1 y 2 de OpenCode, así que copia el formato de tu versión de la [documentación de permisos de OpenCode](https://opencode.ai/docs/permissions).

## Preguntas frecuentes

### ¿Necesito tener instalado Claude Code?

No. Solo importa la carpeta `~/.claude/skills`, y `co skills link` la llena.

### OpenCode no encuentra las skills. ¿Qué compruebo?

Ejecuta `co skills link` de nuevo y busca en `~/.claude/skills` carpetas que empiecen por `co-`. Después inicia una sesión nueva de OpenCode.

### ¿Puede hacerlo un modelo gratuito?

Resolvió nuestra prueba de un solo paso. Pruébalo con tu propia tarea antes de dejar que envíe nada.

### ¿Qué apps funcionan?

Todas las de las [guías](/guides), porque OpenCode ejecuta los mismos comandos `co`.

## Relacionado

- [Conectar OpenCode con WeChat](/guides/opencode-wechat)
- [Conectar OpenCode con Feishu](/guides/opencode-feishu)
- [Conectar OpenCode con Gmail](/guides/opencode-gmail)
- [Conectar Codex con tus apps](/guides/connect-codex-to-apps)
- [DeepSeek Harness con Telegram y GitHub](/guides/deepseek-harness-integrations)
- [Conectar Hermes Agent con tus apps](/guides/connect-hermes-agent-to-apps)
- [Todas las guías de apps](/guides)

Actualizado el 2026-12-22. Las capturas son de ConnectOnion 1.9.9a5 en un Mac. Los comandos se comprobaron con la ayuda de la versión estable 1.9.8. Probado con OpenCode 1.19.6.
