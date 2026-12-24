---
title: "Conectar Hermes Agent con tus apps desde la CLI | ConnectOnion"
description: "Indícale a Hermes Agent dónde están las skills de co con un solo ajuste y podrá usar Gmail, Slack, Notion y más desde su shell. Incluye lo que debes saber antes de ejecutar tareas cron."
heading: "Cómo conectar Hermes Agent con Gmail, Slack, Notion y otras apps"
lead: "Indícale a Hermes Agent dónde están las skills de co con un solo ajuste y podrá usar Gmail, Slack, Notion y más desde su shell. Incluye lo que debes saber antes de ejecutar tareas cron."
source: "b292777e4ad8"
anchors: ["install-co-and-link-its-skills","tell-hermes-where-the-skills-are","check-that-they-appear","ask-for-something","keep-scheduled-jobs-careful","faq","can-hermes-change-the-co-skills","hermes-already-connects-to-whatsapp-and-slack-why-use-co","which-model-does-it-need","related"]
---

Hermes Agent guarda sus skills en `~/.hermes/skills` y no mira en la carpeta de Claude Code. Instala ConnectOnion, ejecuta `co skills link` y añade `~/.claude/skills` a `skills.external_dirs` en `~/.hermes/config.yaml`. Hermes lista entonces las skills de `co` y puede ejecutar `co` para tus apps desde su herramienta de terminal.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co y enlaza sus skills

Conecta también una app, por ejemplo con `co auth google`.

```bash
pip install connectonion
co init
co skills link
co auth google
```

## 2. Dile a Hermes dónde están las skills

Añade esto a `~/.hermes/config.yaml`. Si el archivo ya tiene una sección `skills:`, añade en ella solo las dos últimas líneas.

```yaml
skills:
  external_dirs:
    - ~/.claude/skills
```

## 3. Comprueba que aparecen

La columna de origen dice `external` en las skills que Hermes lee de otra carpeta.

```bash
hermes skills list | grep co-
```

![hermes skills list muestra dieciséis skills de co con origen external y estado enabled](/guides-img/hermes.png)

## 4. Pide algo

En una terminal, `-q` abre un chat con tu pregunta. Añade `--oneshot` para que conteste y termine.

```bash
hermes chat --oneshot -q "Use co to list my unread Gmail and tell me what needs a reply."
```

## 5. Ten cuidado con las tareas programadas

Hermes puede ejecutar tareas de forma programada. Por defecto rechaza los comandos que considera peligrosos cuando no hay nadie para aprobarlos. Esa comprobación busca comandos de shell arriesgados, así que no cuentes con ella para frenar un correo. Dale a una tarea programada instrucciones de solo lectura.

## Preguntas frecuentes

### ¿Puede Hermes modificar las skills de co?

Sí. Su documentación dice que una carpeta externa no está protegida contra escritura. Si edita alguna, ejecuta `co skills link` de nuevo o reinstala ConnectOnion para recuperar la original.

### Hermes ya se conecta con WhatsApp y Slack. ¿Para qué usar co?

La mensajería propia de Hermes te permite hablar con Hermes desde esas apps. `co` permite que Hermes trabaje con tus cuentas: buscar en tu correo, leer un archivo de Drive o consultar tu calendario.

### ¿Qué modelo necesita?

Cualquier modelo que hayas configurado en Hermes y que pueda usar su herramienta de terminal.

## Relacionado

- [DeepSeek Harness con Telegram y GitHub](/guides/deepseek-harness-integrations)
- [Conectar Hermes Agent con WeChat](/guides/hermes-agent-wechat)
- [Conectar Hermes Agent con Feishu](/guides/hermes-agent-feishu)
- [Conectar Hermes Agent con Gmail](/guides/hermes-agent-gmail)
- [Conectar OpenCode con tus apps](/guides/connect-opencode-to-apps)
- [Todas las guías de apps](/guides)
- [¿Qué es un kit CLI para agentes?](/guides/what-is-an-agent-cli-harness)

Actualizado el 2026-12-22. La detección de las skills se comprobó con Hermes Agent 0.23.4. Todavía no hemos registrado una ejecución completa con un modelo en Hermes.
