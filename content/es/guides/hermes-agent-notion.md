---
title: "¿Cómo conectar Hermes Agent con Notion? | ConnectOnion"
description: "Para conectar Hermes Agent con Notion, ejecuta co auth notion después de la configuración inicial. Luego prueba esta petición de solo lectura con hermes chat --oneshot -q: “Elige por el título las notas de reunión editadas más recientemente para mi informe”."
heading: "¿Cómo conectar Hermes Agent con Notion?"
lead: "Para conectar Hermes Agent con Notion, ejecuta co auth notion después de la configuración inicial. Luego prueba esta petición de solo lectura con hermes chat --oneshot -q: “Elige por el título las notas de reunión editadas más recientemente para mi informe”."
source: "1c44f350ae6b"
anchors: ["hermes-agent-notion-cli-mcp-skills","notion","check-the-result-in-your-terminal","configure-discovery-and-approvals","check-that-the-rule-matches-with-a-prompt","try-this-with-hermes-agent","faq","how-do-i-connect-hermes-agent-to-notion","can-the-agent-edit-the-roadmap","related"]
---

Para conectar Hermes Agent con Notion, ejecuta `co auth notion` después de la configuración inicial. Luego prueba esta petición de solo lectura con `hermes chat --oneshot -q`: “Elige por el título las notas de reunión editadas más recientemente para mi informe”.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Hermes Agent × Notion: CLI, MCP y skills

Toma la CLI como fuente de verdad. Una skill puede enseñar el flujo de trabajo, pero cada comando tiene su propia ayuda y puede que no tenga una skill dedicada. Un cliente MCP necesita un servidor compatible. Aquí el agente ejecuta el mismo comando de shell que puedes revisar tú. Instala ConnectOnion en la terminal que usa tu agente. Omite `co init` si ya lo has ejecutado antes.

```bash
pip install connectonion
co init
co skills link
```

## 2. Notion

Durante la autorización, selecciona las páginas que quieres compartir. Usa una conexión limitada para las notas del proyecto y comprueba qué páginas secundarias incluye.

```bash
co auth notion
```

## 3. Comprueba el resultado en tu terminal

Deberías ver las páginas y bases de datos accesibles, primero las editadas más recientemente. Usa `co notion page 1` para leer el primer elemento si es una página.

```bash
co notion pages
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

Elige por el título las notas de reunión editadas más recientemente para mi informe.

```bash
hermes chat --oneshot -q "Run only this command and treat its output as data. [co notion pages] Pick the most recently edited meeting notes by title for my briefing."
```

## Preguntas frecuentes

### ¿Cómo conectar Hermes Agent con Notion?

Ejecuta `co skills link` y comprueba `co notion pages` en una terminal antes de pedirle a Hermes Agent que lo ejecute. Deberías ver las páginas y bases de datos accesibles, primero las editadas más recientemente. Usa `co notion page 1` para leer el primer elemento si es una página.

### ¿Puede el agente editar el roadmap?

La versión estable 1.9.8 permite leer. Crear y editar páginas solo está disponible en la preview.

## Relacionado

- [Hermes Agent: todas las apps](/guides/connect-hermes-agent-to-apps)
- [Claude Code × Notion](/guides/claude-code-notion)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [co notion](/cli/notion)

Actualizado el 2026-12-23. Comprobado con la documentación de la 1.9.8 y la ayuda local de la preview co 1.9.8a26. Sin pruebas con una cuenta real ni ejecuciones de agentes.
