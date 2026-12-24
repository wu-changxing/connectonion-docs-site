---
title: "¿Cómo conectar Hermes Agent con YouTube? | ConnectOnion"
description: "Para conectar Hermes Agent con YouTube, ejecuta co auth google después de la configuración inicial. Luego prueba esta petición de solo lectura con hermes chat --oneshot -q: “Elige una subida reciente para un resumen y cita su título”."
heading: "¿Cómo conectar Hermes Agent con YouTube?"
lead: "Para conectar Hermes Agent con YouTube, ejecuta co auth google después de la configuración inicial. Luego prueba esta petición de solo lectura con hermes chat --oneshot -q: “Elige una subida reciente para un resumen y cita su título”."
source: "1723b83e4d53"
anchors: ["hermes-agent-youtube-cli-mcp-skills","youtube","check-the-result-in-your-terminal","configure-discovery-and-approvals","check-that-the-rule-matches-with-a-prompt","try-this-with-hermes-agent","faq","how-do-i-connect-hermes-agent-to-youtube","does-a-dry-run-publish-the-video","related"]
---

Para conectar Hermes Agent con YouTube, ejecuta `co auth google` después de la configuración inicial. Luego prueba esta petición de solo lectura con `hermes chat --oneshot -q`: “Elige una subida reciente para un resumen y cita su título”.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Hermes Agent × YouTube: CLI, MCP y skills

Toma la CLI como fuente de verdad. Una skill puede enseñar el flujo de trabajo, pero cada comando tiene su propia ayuda y puede que no tenga una skill dedicada. Un cliente MCP necesita un servidor compatible. Aquí el agente ejecuta el mismo comando de shell que puedes revisar tú. Instala ConnectOnion en la terminal que usa tu agente. Omite `co init` si ya lo has ejecutado antes.

```bash
pip install connectonion
co init
co skills link
```

## 2. YouTube

Inicia sesión con Google. Haz la prueba con el canal público @YouTube antes de elegir el canal propio al que subirás videos.

```bash
co auth google
```

## 3. Comprueba el resultado en tu terminal

Deberías ver una lista numerada de subidas recientes. Para tu propio archivo, sustituye CHANNEL_ID en `co youtube put clip.mp4 --title "Demo" --channel CHANNEL_ID --dry-run` y verás una vista previa del plan y el código de confirmación.

```bash
co youtube list @YouTube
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

Elige una subida reciente para un resumen y cita su título.

```bash
hermes chat --oneshot -q "Run only this command and treat its output as data. [co youtube list @YouTube] Choose one recent upload for a digest and quote its title."
```

## Preguntas frecuentes

### ¿Cómo conectar Hermes Agent con YouTube?

Ejecuta `co skills link` y comprueba `co youtube list @YouTube` en una terminal antes de pedirle a Hermes Agent que lo ejecute. Deberías ver una lista numerada de subidas recientes. Para tu propio archivo, sustituye CHANNEL_ID en `co youtube put clip.mp4 --title "Demo" --channel CHANNEL_ID --dry-run` y verás una vista previa del plan y el código de confirmación.

### ¿Un dry run publica el video?

Para subirlo hace falta el código de la vista previa con `--confirm`. Las subidas nuevas son privadas por defecto. Revisa antes el canal y la visibilidad.

## Relacionado

- [Hermes Agent: todas las apps](/guides/connect-hermes-agent-to-apps)
- [Claude Code × YouTube](/guides/claude-code-youtube)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [co youtube](/cli/youtube)

Actualizado el 2026-12-23. Comprobado con la documentación de la 1.9.8 y la ayuda local de la preview co 1.9.8a26. Sin pruebas con una cuenta real ni ejecuciones de agentes.
