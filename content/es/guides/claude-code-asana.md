---
title: "Conectar Claude Code o Codex con Asana | ConnectOnion"
description: "Deja que Claude Code o Codex liste proyectos y tareas de Asana, lea comentarios, cambie fechas de entrega y marque trabajo como hecho. Cada cambio muestra antes una vista previa."
heading: "Cómo conectar Claude Code o Codex con Asana"
lead: "Deja que Claude Code o Codex liste proyectos y tareas de Asana, lea comentarios, cambie fechas de entrega y marque trabajo como hecho. Cada cambio muestra antes una vista previa."
source: "587b4a97c3e5"
anchors: ["install-co","connect-asana","list-projects-and-tasks","change-a-task","ask-your-agent","faq","can-it-create-tasks","why-does-it-refuse-to-change-a-due-day","will-followers-be-notified","i-have-several-workspaces-how-do-i-choose","do-i-need-a-asana-mcp-server","is-there-a-skill-for-asana","related"]
---

Ejecuta `co auth asana` para guardar un token de acceso personal. A partir de ahí, Claude Code o Codex puede usar `co asana` para listar proyectos y tareas, leer una tarea con sus comentarios, ver qué ha cambiado, mover una fecha de entrega, marcar una tarea como hecha y comentar. Los cambios solo muestran una vista previa hasta que el comando incluye `--yes`. No puede crear tareas nuevas.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co

No necesitas añadir un servidor MCP.

```bash
pip install connectonion
co init
co skills link
```

## 2. Conecta Asana

Por defecto, este comando crea el token por ti en el navegador de `co`. Para ello copia tus cookies de Chrome para asana.com y las elimina después. Si prefieres crear el token tú, usa `--paste`.

```bash
co auth asana --paste
co asana check
```

## 3. Lista proyectos y tareas

Usa en el segundo comando el número de fila de la primera lista. Solo se muestran las tareas abiertas, salvo que añadas `--status all`.

```bash
co asana projects
co asana tasks 1 --assignee me --due-to 2027-01-15
co asana task 1
```

![co asana --help indica que update y comment solo muestran una vista previa hasta usar --yes](/guides-img/asana.png)

## 4. Cambia una tarea

Ejecútalo una vez para ver el valor anterior y el nuevo, y repítelo con `--yes`.

```bash
co asana update 1209876543210987 --due-on 2027-01-20
co asana update 1209876543210987 --due-on 2027-01-20 --yes
```

## 5. Pídeselo a tu agente

Por ejemplo: "Usa co asana para listar mis tareas atrasadas. Propón una nueva fecha de entrega para cada una y enséñame las vistas previas".

## Preguntas frecuentes

### ¿Puede crear tareas?

No. Puede cambiar una fecha de entrega, marcar una tarea como hecha o reabrirla, y comentar.

### ¿Por qué se niega a cambiar una fecha de entrega?

Si la tarea vence a una hora concreta, una fecha nueva borraría esa hora. Cambia esa tarea en Asana.

### ¿Se avisará a los seguidores?

Asana avisa a los seguidores de una tarea cuando hay un comentario, y el comentario se publica con tu nombre.

### Tengo varios espacios de trabajo. ¿Cómo elijo uno?

Añade `--workspace` con el nombre o el ID que muestra `co asana check`.

### ¿Necesito un servidor MCP de Asana?

No. `co asana` es un comando normal. `co asana --help` lo explica, y puede ejecutarlo cualquier agente con un shell. Si ya usas un servidor MCP, puedes conservarlo. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para Asana?

Sí, `co-asana`. Ejecuta `co skills link` para añadirla a Claude Code y Codex, así sabrán cuándo usar `co asana`. Es opcional: un agente también puede ejecutar el comando cuando se lo pidas.

## Relacionado

- [Referencia de co asana](/cli/asana)
- [Conectar Claude Code o Codex con Linear sin servidor MCP](/guides/claude-code-linear)
- [Conectar Claude Code o Codex con Notion sin servidor MCP](/guides/claude-code-notion)

Actualizado el 2026-12-23. Comprobamos todos los comandos con el texto de ayuda de ConnectOnion 1.9.8 y 1.9.9a5. Todavía no hemos seguido esta página con una cuenta real.
