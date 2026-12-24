---
title: "Conectar Claude Code o Codex con Linear sin servidor MCP | ConnectOnion"
description: "Dale a Claude Code o Codex acceso a tus issues de Linear con una sola clave de API. Lista, busca, crea, actualiza y comenta desde la terminal, con vista previa antes de cada cambio."
heading: "Conectar Claude Code o Codex con Linear sin servidor MCP"
lead: "Dale a Claude Code o Codex acceso a tus issues de Linear con una sola clave de API. Lista, busca, crea, actualiza y comenta desde la terminal, con vista previa antes de cada cambio."
source: "ab407cd54627"
anchors: ["install-co","save-a-linear-api-key","read-your-issues","preview-an-issue-then-create-it","ask-your-agent","faq","how-is-this-different-from-linear39s-mcp-server","can-it-act-as-a-bot-user","will-teammates-be-notified","can-it-close-an-issue","is-there-a-skill-for-linear","related"]
---

Crea una clave de API personal en Linear y guárdala con `co env set LINEAR_API_KEY`. Claude Code o Codex puede entonces usar `co linear` para listar tus issues, leer uno con sus comentarios, buscar, crear, actualizar y comentar. Crear, actualizar y comentar solo muestran una vista previa hasta que el comando incluye `--yes`. Todo lo que hace aparece en Linear con tu nombre.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co

No necesitas añadir un servidor MCP.

```bash
pip install connectonion
co init
co skills link
```

## 2. Guarda una clave de API de Linear

En Linear, abre Settings, luego Security & access y luego Personal API keys. `--secret` guarda la clave cifrada.

```bash
co env set LINEAR_API_KEY lin_api_... --secret
co linear check
```

## 3. Lee tus issues

Los issues usan los nombres que ya conoces, como `ENG-123`. Los terminados se omiten, salvo que pidas ese estado.

```bash
co linear issues --mine
co linear issue ENG-123
co linear search "login redirect"
```

## 4. Mira la vista previa de un issue y créalo

Primero se comprueban los nombres de equipos, etiquetas y personas. Si alguno es incorrecto, el comando se detiene y lista los nombres válidos.

```bash
co linear create "Login redirect loops" --team ENG --label bug --priority high
co linear create "Login redirect loops" --team ENG --label bug --priority high --yes
```

![co linear --help indica que las lecturas son de solo lectura y que create, update y comment solo muestran una vista previa hasta usar --yes](/guides-img/linear.png)

## 5. Pídeselo a tu agente

En una carpeta de código, prueba con: "Lee ENG-123, encuentra la causa en este repositorio y enséñame el comentario que publicarías". Revisa la vista previa y dile que lo publique.

## Preguntas frecuentes

### ¿En qué se diferencia del servidor MCP de Linear?

Un servidor MCP se configura en cada cliente. `co linear` es un solo comando que pueden ejecutar Claude Code, Codex, un script o una tarea programada. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Puede actuar como un usuario bot?

Actúa como la persona que creó la clave. Si quieres que aparezca otro nombre, crea la clave desde otro miembro de Linear.

### ¿Se avisará a mi equipo?

Sí. Linear avisa a los suscriptores de un issue de los comentarios y los cambios, igual que cuando los haces en la app.

### ¿Puede cerrar un issue?

Sí: `co linear update ENG-123 --state Done --yes`. Los nombres de los estados varían entre equipos; `co linear states --team ENG` los lista.

### ¿Hay una skill para Linear?

Sí, `co-linear`. Ejecuta `co skills link` para añadirla a Claude Code y Codex, así sabrán cuándo usar `co linear`. Es opcional: un agente también puede ejecutar el comando cuando se lo pidas.

## Relacionado

- [CLI de Linear](/cli/linear)
- [Convertir notas de reuniones en issues de Linear](/guides/meeting-notes-to-linear-issues)
- [Conectar Claude Code o Codex con Jira](/guides/claude-code-jira)

Actualizado el 2026-12-23. Hicimos la prueba de conexión con ConnectOnion 1.9.9a5. Los demás comandos se comprobaron con el texto de ayuda de 1.9.8 y 1.9.9a5.
