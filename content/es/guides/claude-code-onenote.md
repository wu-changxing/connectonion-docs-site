---
title: "Conectar Claude Code o Codex con OneNote | ConnectOnion"
description: "Deja que Claude Code o Codex liste tus cuadernos de OneNote, lea páginas como texto sin formato y cree otras nuevas desde la terminal. Las páginas existentes nunca se modifican."
heading: "Cómo conectar Claude Code o Codex con OneNote"
lead: "Deja que Claude Code o Codex liste tus cuadernos de OneNote, lea páginas como texto sin formato y cree otras nuevas desde la terminal. Las páginas existentes nunca se modifican."
source: "d6a669739d73"
anchors: ["install-co-and-sign-in","find-a-section","read-a-page","create-a-page","ask-your-agent","faq","can-it-edit-a-page","onenote-refuses-my-sign-in-what-should-i-do","how-does-an-agent-confirm-a-new-page","creating-a-page-timed-out-is-it-lost","do-i-need-a-onenote-mcp-server","is-there-a-skill-for-onenote","related"]
---

Ejecuta `co auth microsoft` una vez. Claude Code o Codex puede entonces usar `co onenote` para listar cuadernos y secciones, leer una página como texto sin formato y crear una página nueva. Nunca modifica una página que ya existe. Funciona tanto con cuentas personales como profesionales. No puede buscar dentro de las páginas, así que indícale al agente una sección.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co e inicia sesión

Usa el inicio de sesión completo. `--core` deja fuera OneNote.

```bash
pip install connectonion
co init
co skills link
co auth microsoft
```

## 2. Busca una sección

Las secciones se numeran de forma continua en todos tus cuadernos. Los números sirven durante 15 minutos.

```bash
co onenote ls
co onenote pages 2
```

![co onenote --help lista ls, pages, read y create, e indica que create nunca modifica una página existente](/guides-img/onenote.png)

## 3. Lee una página

Obtienes el texto. Las imágenes y los adjuntos se mencionan, pero no se descargan.

```bash
co onenote read 1
```

## 4. Crea una página

Con un número de sección, el comando muestra el cuaderno y la sección, y te pide que confirmes.

```bash
co onenote create 2 "Week 5" "Results went here."
```

## 5. Pídeselo a tu agente

Por ejemplo: "Lee las páginas de este mes en mi sección Notas de laboratorio y escribe una página que liste todas las preguntas pendientes".

## Preguntas frecuentes

### ¿Puede editar una página?

No. Solo crea páginas nuevas.

### OneNote rechaza mi sesión. ¿Qué hago?

Ejecuta `co auth microsoft` de nuevo. Puede que las sesiones antiguas no incluyan OneNote.

### ¿Cómo confirma un agente una página nueva?

No puede contestar a la pregunta. Haz que use el ID de la sección que da `co onenote ls --ids`, que se la salta.

### Al crear una página se agotó el tiempo de espera. ¿Se ha perdido?

Mira en la sección antes de volver a intentarlo. Microsoft puede tardar, y quizá la página ya esté ahí.

### ¿Necesito un servidor MCP de OneNote?

No. `co onenote` es un comando normal. `co onenote --help` lo explica, y puede ejecutarlo cualquier agente con un shell. Si ya usas un servidor MCP, puedes conservarlo. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para OneNote?

Todavía no. Pídele a tu agente que lea `co onenote --help`, que explica todas las opciones.

## Relacionado

- [Referencia de co onenote](/cli/onenote)
- [Conectar Claude Code o Codex con Outlook](/guides/claude-code-outlook)
- [Conectar Claude Code o Codex con Obsidian](/guides/claude-code-obsidian)

Actualizado el 2026-12-23. Ejecutamos la lista de cuadernos con una cuenta personal en ConnectOnion 1.9.9a5. Los demás comandos se comprobaron con el texto de ayuda.
