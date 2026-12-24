---
title: "Conectar Claude Code o Codex con Notion sin servidor MCP | ConnectOnion"
description: "Elige qué páginas de Notion puede ver tu agente y deja que Claude Code o Codex busque, lea y consulte bases de datos con co notion. Sin servidor MCP."
heading: "Conectar Claude Code o Codex con Notion sin servidor MCP"
lead: "Elige qué páginas de Notion puede ver tu agente y deja que Claude Code o Codex busque, lea y consulte bases de datos con co notion. Sin servidor MCP."
source: "3e22540740db"
anchors: ["install-co-and-choose-pages","check-what-it-can-see","search-and-read","query-a-database","ask-your-agent","faq","can-it-search-inside-pages","can-it-write-to-notion","i-would-rather-paste-a-token-can-i","how-is-this-different-from-notion39s-mcp-server","is-there-a-skill-for-notion","related"]
---

Ejecuta `co auth notion` y elige las páginas que quieres compartir. Claude Code o Codex puede entonces buscar por título, leer páginas y consultar bases de datos con `co notion`. Solo ve lo que seleccionaste y las páginas que cuelgan de ello. La versión estable lee Notion; crear y editar páginas está en la preview 1.9.9.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co y elige las páginas

Notion se abre en tu navegador. Elige un espacio de trabajo, pulsa Seleccionar páginas y permite el acceso. Ejecuta el comando de nuevo más adelante para compartir más.

```bash
pip install connectonion
co init
co skills link
co auth notion
```

## 2. Comprueba qué puede ver

Una lista vacía suele significar que no se compartió ninguna página, no que algo falle.

```bash
co notion check
co notion pages
```

## 3. Busca y lee

La búsqueda mira los títulos, no el texto de las páginas. Usa el número de fila, un enlace o un ID para abrir un resultado.

```bash
co notion search "roadmap"
co notion page 1
```

![co notion --help en la preview 1.9.9 lista comandos de lectura y comandos de escritura que solo muestran una vista previa hasta usar --yes](/guides-img/notion.png)

## 4. Consulta una base de datos

`columns` muestra los nombres reales de las columnas. Dáselos a tu agente para que filtre bien.

```bash
co notion pages --type database
co notion columns 1
co notion db 1
```

## 5. Pídeselo a tu agente

Por ejemplo: "Usa co notion para leer la base de datos de proyectos y lista todo lo que vence esta semana y no tiene responsable".

## Preguntas frecuentes

### ¿Puede buscar dentro de las páginas?

No. La búsqueda de Notion compara títulos. Pídele al agente que encuentre las páginas probables por el título y luego las lea.

### ¿Puede escribir en Notion?

En la preview 1.9.9, sí. `create`, `append`, `add` y `update` muestran una vista previa y solo cambian Notion con `--yes`.

### Prefiero pegar un token. ¿Se puede?

Sí. `co auth notion --paste` acepta el token de una conexión interna. Una conexión interna no ve nada hasta que le das páginas en Notion.

### ¿En qué se diferencia del servidor MCP de Notion?

Un servidor MCP se configura en cada cliente. `co notion` es un solo comando que puede ejecutar cualquier agente con un shell. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para Notion?

Sí, `co-notion`. Ejecuta `co skills link` para añadirla a Claude Code y Codex, así sabrán cuándo usar `co notion`. Es opcional: un agente también puede ejecutar el comando cuando se lo pidas.

## Relacionado

- [CLI de Notion](/cli/notion)
- [CLI vs MCP](/guides/cli-vs-mcp)
- [Conectar Claude Code con tus apps](/guides/connect-claude-code-to-apps)

Actualizado el 2026-12-22. Las capturas son de ConnectOnion 1.9.9a5 en un Mac. Los comandos se comprobaron con la ayuda de la versión estable 1.9.8.
