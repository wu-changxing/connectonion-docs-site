---
title: "Conectar Claude Code o Codex con Granola | ConnectOnion"
description: "Deja que Claude Code o Codex lea desde la terminal tus resúmenes de reuniones de Granola. Solo lectura, solo carpetas personales, sin transcripciones ni correos de asistentes."
heading: "Cómo conectar Claude Code o Codex con Granola"
lead: "Deja que Claude Code o Codex lea desde la terminal tus resúmenes de reuniones de Granola. Solo lectura, solo carpetas personales, sin transcripciones ni correos de los asistentes."
source: "1daa4ea4d58e"
anchors: ["install-co","save-your-api-key","find-a-folder-and-its-notes","read-one-summary","ask-your-agent","faq","can-it-read-the-full-transcript","why-is-a-folder-missing","can-it-get-only-new-notes","can-it-write-back-to-granola","do-i-need-a-granola-mcp-server","is-there-a-skill-for-granola","related"]
---

Crea una clave de API personal en los ajustes de Granola y guárdala con `co env set GRANOLA_API_KEY`. Claude Code o Codex puede entonces usar `co granola` para listar tus carpetas personales y leer resúmenes de reuniones. Es de solo lectura. Nunca devuelve transcripciones, notas privadas, correos de los asistentes ni carpetas de espacios compartidos.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co

Las notas vienen del servicio de Granola, así que no hace falta tener la app abierta.

```bash
pip install connectonion
co init
co skills link
```

## 2. Guarda tu clave de API

`--secret` la guarda cifrada.

```bash
co env set GRANOLA_API_KEY grn_... --secret
co granola check
```

## 3. Busca una carpeta y sus notas

Copia el ID de la carpeta de la primera lista en el segundo comando.

```bash
co granola folders
co granola notes <folder-id> --limit 10
```

![co granola --help indica que las transcripciones, los correos de los asistentes y las carpetas de espacios compartidos nunca se leen ni se devuelven](/guides-img/granola.png)

## 4. Lee un resumen

Usa el ID de la nota que aparece en la lista.

```bash
co granola show <note-id>
```

## 5. Pídeselo a tu agente

Por ejemplo: "Lee las notas de esta semana en mi carpeta Clientes y lista cada promesa que hicimos, con la reunión de la que viene".

## Preguntas frecuentes

### ¿Puede leer la transcripción completa?

No. Lee el resumen de la reunión.

### ¿Por qué falta una carpeta?

Las carpetas de espacios compartidos se omiten. Mueve o copia las notas a una carpeta personal.

### ¿Puede obtener solo las notas nuevas?

Sí. `co granola changes --since 2026-12-21T00:00:00Z --folder <folder-id>` lista lo que se actualizó después de ese momento.

### ¿Puede escribir en Granola?

No. Envía el resultado a otro sitio, como [Linear](/guides/meeting-notes-to-linear-issues) u [Obsidian](/guides/claude-code-obsidian).

### ¿Necesito un servidor MCP de Granola?

No. `co granola` es un comando normal. `co granola --help` lo explica, y puede ejecutarlo cualquier agente con un shell. Si ya usas un servidor MCP, puedes conservarlo. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para Granola?

Sí, `co-granola`. Ejecuta `co skills link` para añadirla a Claude Code y Codex, así sabrán cuándo usar `co granola`. Es opcional: un agente también puede ejecutar el comando cuando se lo pidas.

## Relacionado

- [Referencia de co granola](/cli/granola)
- [Convertir notas de reuniones en issues de Linear](/guides/meeting-notes-to-linear-issues)
- [Conectar Claude Code o Codex con Notion sin servidor MCP](/guides/claude-code-notion)

Actualizado el 2026-12-23. Comprobamos todos los comandos con el texto de ayuda de ConnectOnion 1.9.8 y 1.9.9a5. Todavía no hemos seguido esta página con una cuenta real.
