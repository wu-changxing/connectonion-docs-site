---
title: "Conectar Claude Code o Codex con Jira | ConnectOnion"
description: "Deja que Claude Code o Codex lea issues, comentarios y cambios recientes de Jira Cloud desde la terminal. Solo lectura, con un token de API que creas tú."
heading: "Cómo conectar Claude Code o Codex con Jira"
lead: "Deja que Claude Code o Codex lea issues, comentarios y cambios recientes de Jira Cloud desde la terminal. Solo lectura, con un token de API que creas tú."
source: "5acd87f5dcbd"
anchors: ["install-the-preview","save-your-site-and-token","check-the-connection","read-what-changed","ask-your-agent","faq","can-it-create-or-update-jira-issues","does-it-work-with-jira-server-or-data-center","why-is-an-issue-missing","does-it-read-attachments","how-is-this-different-from-jira39s-mcp-server","is-there-a-skill-for-jira","related"]
---

Crea un token de API de Atlassian, guarda la dirección de tu sitio, tu correo y el token con `co env set`, y ejecuta `co jira verify`. Claude Code o Codex puede entonces leer issues, sus comentarios y todo lo que cambió desde una fecha. `co jira` es de solo lectura: no puede crear, editar ni mover un issue. Está en la preview 1.9.9, todavía no en la versión estable.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala la preview

`--pre` permite que pip instale una versión preview.

```bash
pip install --pre connectonion
co init
co skills link
```

## 2. Guarda tu sitio y tu token

Crea el token en los ajustes de seguridad de tu cuenta de Atlassian. En bash, estas líneas lo piden sin mostrarlo ni guardarlo en el historial del shell. Usa solo la dirección del sitio, sin `/browse/…`.

```bash
co env set JIRA_URL https://your-team.atlassian.net
co env set JIRA_EMAIL you@example.com
read -rsp "Jira API token: " JIRA_API_TOKEN; echo
co env set JIRA_API_TOKEN "$JIRA_API_TOKEN" --secret
unset JIRA_API_TOKEN
```

## 3. Comprueba la conexión

`verify` muestra la cuenta y el sitio. `projects` muestra qué proyectos puede leer esa cuenta.

```bash
co jira verify
co jira projects
```

![co jira --help lista changes, show, verify, projects e issues, todos de solo lectura](/guides-img/jira.png)

## 4. Lee lo que ha cambiado

Sin `--project` obtienes los issues que tienes asignados, los que creaste y los que sigues. Un comentario nuevo cuenta como cambio.

```bash
co jira changes --since 2026-12-21T00:00:00Z
co jira show ALPHA-1
```

## 5. Pídeselo a tu agente

Por ejemplo: "Usa co jira para leer lo que ha cambiado en el proyecto ALPHA desde el lunes. Agrúpalo por persona y lista todo lo que esté bloqueado".

## Preguntas frecuentes

### ¿Puede crear o actualizar issues de Jira?

No. Si lo necesitas, usa la herramienta de línea de comandos o el servidor MCP de la propia Atlassian.

### ¿Funciona con Jira Server o Data Center?

Está hecho para Jira Cloud, donde la dirección termina en `atlassian.net`.

### ¿Por qué falta un issue?

El token ve lo mismo que tu cuenta. Los issues eliminados y los que no puedes abrir no aparecen.

### ¿Lee los archivos adjuntos?

No. Lee los campos, la descripción y los comentarios.

### ¿En qué se diferencia del servidor MCP de Jira?

Un servidor MCP se configura en cada cliente. `co jira` es un solo comando de solo lectura que puede ejecutar cualquier agente con un shell. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para Jira?

Sí, `co-jira`. Ejecuta `co skills link` para añadirla a Claude Code y Codex, así sabrán cuándo usar `co jira`. Es opcional: un agente también puede ejecutar el comando cuando se lo pidas.

## Relacionado

- [CLI de Jira](/cli/jira)
- [Conectar Claude Code o Codex con Linear sin servidor MCP](/guides/claude-code-linear)
- [Conectar Claude Code o Codex con Asana](/guides/claude-code-asana)

Actualizado el 2026-12-23. Comprobamos todos los comandos con el texto de ayuda de ConnectOnion 1.9.9a5. Todavía no hemos seguido esta página con una cuenta real.
