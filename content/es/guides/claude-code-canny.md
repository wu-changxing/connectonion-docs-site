---
title: "Conectar Claude Code o Codex con Canny | ConnectOnion"
description: "Deja que Claude Code o Codex lea las peticiones más votadas de Canny, encuentre duplicados, responda y cambie estados desde la terminal, siempre con una vista previa."
heading: "Cómo conectar Claude Code o Codex con el feedback de Canny"
lead: "Deja que Claude Code o Codex lea las peticiones más votadas de Canny, encuentre duplicados, responda y cambie estados desde la terminal, siempre con una vista previa."
source: "77814bc452e0"
anchors: ["install-co","save-your-api-key","see-what-people-want-most","change-a-status","ask-your-agent","faq","will-it-email-my-customers-by-accident","can-it-reply-only-to-my-team","can-it-publish-a-changelog","what-can-someone-do-with-the-api-key","do-i-need-a-canny-mcp-server","is-there-a-skill-for-canny","related"]
---

Guarda tu clave secreta de la API de Canny con `co env set CANNY_API_KEY`. Claude Code o Codex puede entonces usar `co canny` para listar publicaciones por votos, leer los comentarios, encontrar duplicados, responder, cambiar un estado y redactar el borrador de una entrada del changelog. Cada cambio muestra una vista previa hasta que el comando incluye `--yes`, incluido cuántos votantes recibirían un correo.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co

Necesitas una cuenta de administrador en Canny.

```bash
pip install connectonion
co init
co skills link
```

## 2. Guarda tu clave de API

Cópiala de Canny, en Settings y luego API. La segunda y la tercera línea solo hacen falta para responder y cambiar estados, porque Canny registra quién lo hizo.

```bash
co env set CANNY_API_KEY <key> --secret
co canny check --email you@example.com
co env set CANNY_USER_ID <id>
```

## 3. Mira qué es lo que más pide la gente

Cada fila empieza con el ID de la publicación que usan los demás comandos.

```bash
co canny posts --status open --sort score -n 5
co canny post <post-id>
```

![co canny --help indica que status, comment y changelog create solo muestran una vista previa hasta usar --yes](/guides-img/canny.png)

## 4. Cambia un estado

La vista previa muestra el número de votos y quién recibiría el correo. `--notify` envía el correo.

```bash
co canny status <post-id> planned --comment "On the roadmap for March" --notify
```

## 5. Pídeselo a tu agente

En la carpeta del código de tu producto, prueba con: "Lee las diez peticiones abiertas más votadas, dime cuáles cubre ya el código y redacta un borrador de respuesta para esas".

## Preguntas frecuentes

### ¿Puede enviar correos a mis clientes por accidente?

Solo cuando el comando lleva `--notify` y `--yes` a la vez. Omite `--notify` para cambiar un estado sin avisar.

### ¿Puede responder solo a mi equipo?

Sí. `co canny comment` con `--internal` deja el comentario dentro de tu equipo.

### ¿Puede publicar un changelog?

Guarda un borrador. Añade `--publish` junto con `--yes` para hacerlo público. Canny no envía correos a los suscriptores por las entradas creadas así.

### ¿Qué puede hacer alguien con la clave de API?

Es una clave secreta de tu cuenta de Canny. Guárdala con `--secret` y no la pegues en un chat.

### ¿Necesito un servidor MCP de Canny?

No. `co canny` es un comando normal. `co canny --help` lo explica, y puede ejecutarlo cualquier agente con un shell. Si ya usas un servidor MCP, puedes conservarlo. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para Canny?

Sí, `co-canny`. Ejecuta `co skills link` para añadirla a Claude Code y Codex, así sabrán cuándo usar `co canny`. Es opcional: un agente también puede ejecutar el comando cuando se lo pidas.

## Relacionado

- [Referencia de co canny](/cli/canny)
- [Conectar Claude Code o Codex con Linear sin servidor MCP](/guides/claude-code-linear)
- [Conectar Claude Code o Codex con Slack sin servidor MCP](/guides/claude-code-slack)

Actualizado el 2026-12-23. Hicimos la prueba de conexión con ConnectOnion 1.9.9a5. Los demás comandos se comprobaron con el texto de ayuda de 1.9.8 y 1.9.9a5.
