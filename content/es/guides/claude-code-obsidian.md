---
title: "Conectar Claude Code o Codex con Obsidian | ConnectOnion"
description: "Deja que Claude Code o Codex busque, lea y añada texto a tus notas de Obsidian desde la línea de comandos. No necesita plugin, funciona sin conexión y solo en las carpetas que indiques."
heading: "Cómo conectar Claude Code o Codex con Obsidian"
lead: "Deja que Claude Code o Codex busque, lea y añada texto a tus notas de Obsidian desde la línea de comandos. No necesita plugin, funciona sin conexión y solo en las carpetas que indiques."
source: "25cac606a6ef"
anchors: ["install-co","find-your-vault","search-the-folders-you-choose","preview-a-change-then-save-it","ask-your-agent","faq","claude-code-can-already-read-files-why-use-co-obsidian","does-it-work-with-icloud-or-obsidian-sync","can-it-edit-or-delete-existing-text","are-my-notes-uploaded","do-i-need-a-obsidian-mcp-server","is-there-a-skill-for-obsidian","related"]
---

Instala ConnectOnion y ejecuta `co obsidian`. Encuentra las bóvedas que Obsidian ya conoce, así que no hay plugin, clave de API ni inicio de sesión. Claude Code o Codex puede entonces listar notas, buscar por título, texto, etiquetas y enlaces, y leer una nota. Añadir texto a una nota requiere dos pasos: una vista previa y un segundo comando con el código de esa vista previa.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co

No hace falta que Obsidian esté abierto.

```bash
pip install connectonion
co init
co skills link
```

## 2. Busca tu bóveda

El primer comando lista tus bóvedas. El segundo lista las carpetas de una de ellas. En lugar del nombre de la bóveda puedes usar la ruta de una carpeta.

```bash
co obsidian
co obsidian ls --vault Studio
```

## 3. Busca en las carpetas que elijas

`--folder` es obligatorio, así que una búsqueda nunca abarca más de lo que pediste. Usa `--folder .` para toda la bóveda.

```bash
co obsidian search "launch" --vault Studio --folder Projects
co obsidian read 1
```

![co obsidian search encuentra dos notas que mencionan launch, y read imprime una nota con sus casillas pendientes](/guides-img/obsidian.png)

## 4. Mira la vista previa de un cambio y guárdalo

La vista previa imprime el comando exacto que lo guarda, con un código `--expect`. Si la nota cambia entretanto, el código deja de funcionar y tienes que generar otra vista previa.

```bash
co obsidian append "Projects/Lantern launch.md" --vault Studio --folder Projects --content "- [ ] Move the demo to 14 January"
```

## 5. Pídeselo a tu agente

Esto permite que Claude Code liste, busque y lea, pero no que escriba. En nuestra bóveda de prueba encontró las dos tareas pendientes e indicó en qué nota estaban.

```bash
claude -p "Use co obsidian with the vault Studio to find every open checkbox in the Projects folder. One line per task." --allowedTools "Bash(co obsidian ls *)" "Bash(co obsidian search *)" "Bash(co obsidian read *)"
```

## Preguntas frecuentes

### Claude Code ya puede leer archivos. ¿Para qué usar co obsidian?

Si la bóveda está dentro de la carpeta de tu proyecto, quizá no necesites más. `co obsidian` añade la búsqueda por etiquetas, propiedades y enlaces, limita cada búsqueda a las carpetas que indiques y muestra una vista previa antes de escribir.

### ¿Funciona con iCloud u Obsidian Sync?

Lee los archivos de tu equipo. Cuando guardes un cambio, pausa un momento la sincronización o los demás editores, porque si dos programas escriben en la misma nota se puede perder un cambio.

### ¿Puede editar o eliminar texto existente?

No. Puede crear una nota nueva o añadir texto al final de una.

### ¿Se suben mis notas a algún sitio?

`co obsidian` funciona sin conexión. El texto que lee tu agente va al modelo de IA que usa ese agente.

### ¿Necesito un servidor MCP de Obsidian?

No. `co obsidian` es un comando normal. `co obsidian --help` lo explica, y puede ejecutarlo cualquier agente con un shell. Si ya usas un servidor MCP, puedes conservarlo. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para Obsidian?

Sí, `co-obsidian`. Ejecuta `co skills link` para añadirla a Claude Code y Codex, así sabrán cuándo usar `co obsidian`. Es opcional: un agente también puede ejecutar el comando cuando se lo pidas.

## Relacionado

- [Referencia de co obsidian](/cli/obsidian)
- [Conectar Claude Code o Codex con Notion sin servidor MCP](/guides/claude-code-notion)
- [Convertir notas de reuniones en issues de Linear](/guides/meeting-notes-to-linear-issues)

Actualizado el 2026-12-23. Ejecutamos list, search, read, la vista previa de append y la petición a Claude Code en una bóveda de prueba con ConnectOnion 1.9.9a5.
