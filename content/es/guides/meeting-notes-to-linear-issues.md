---
title: "Convertir notas de reuniones en issues de Linear con IA | ConnectOnion"
description: "Lee una nota de reunión de Obsidian o Granola, deja que Claude Code redacte los issues, revisa las vistas previas y créalos en Linear. Con todos los comandos."
heading: "Cómo convertir notas de reuniones en issues de Linear con Claude Code"
lead: "Lee una nota de reunión de Obsidian o Granola, deja que Claude Code redacte los issues, revisa las vistas previas y créalos en Linear. Con todos los comandos."
source: "2d078386fb07"
anchors: ["install-co-and-connect-linear","read-the-note","let-the-agent-draft-without-creating","check-the-list-then-create","faq","can-this-run-without-me","does-it-work-with-notion-or-google-docs-notes","can-i-use-jira-or-asana","how-do-i-avoid-duplicates-next-week","related"]
---

Lee la nota con `co obsidian` o `co granola`, haz que Claude Code redacte un issue de Linear por cada acción y créalos con `co linear create`. Cada comando de creación muestra una vista previa hasta que incluye `--yes`, así que apruebas una lista antes de que nada llegue a tu equipo. El agente debería buscar primero en Linear, porque la misma acción suele salir en dos reuniones.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala co y conecta Linear

Obsidian no necesita inicio de sesión. Para Granola, guarda también `GRANOLA_API_KEY`; consulta [su guía](/guides/claude-code-granola).

```bash
pip install connectonion
co init
co skills link
co env set LINEAR_API_KEY lin_api_... --secret
co linear check
```

## 2. Lee la nota

Usa la app en la que tengas tus notas.

```bash
co obsidian read "2026-12-21 Weekly sync" --vault Studio --folder Meetings
# or
co granola show <note-id>
```

![co obsidian imprime la nota de una reunión semanal con una demo atrasada, una promesa sobre precios y una pregunta pendiente](/guides-img/meeting-notes.png)

## 3. Deja que el agente redacte, sin crear nada

Pega esto en Claude Code o Codex.

```text
Read the note "2026-12-21 Weekly sync" with co obsidian (vault Studio, folder Meetings).
For each action someone agreed to, search Linear for an existing issue first.
Then run co linear create for the new ones, team ENG, without --yes.
Show me the previews in one list, with the sentence from the note that each one comes from.
Leave out ideas and open questions.
```

## 4. Revisa la lista y luego crea

Compara cada issue con su frase en la nota. Los modelos tienden a convertir un quizá en una tarea y a adivinar quién es el responsable. Después dile al agente cuáles crear, o ejecuta el comando tú.

```bash
co linear create "Send pricing to the team" --team ENG --assignee sam@example.com --yes
```

## Preguntas frecuentes

### ¿Se puede ejecutar sin mí?

Puedes programar la redacción. Reserva la creación para ti, porque un issue avisa a otras personas y limpiarlo después da trabajo.

### ¿Funciona con notas de Notion o Google Docs?

Sí. Sustituye el paso de lectura por `co notion page` o `co gdrive get`.

### ¿Puedo usar Jira o Asana?

Para esto no. `co jira` solo lee, y `co asana` actualiza tareas pero no las crea.

### ¿Cómo evito duplicados la semana que viene?

Pídele al agente que añada los nombres de los issues nuevos al final de la nota con `co obsidian append`. Así podrá ver lo que ya se registró.

## Relacionado

- [Conectar Claude Code o Codex con Linear sin servidor MCP](/guides/claude-code-linear)
- [Conectar Claude Code o Codex con Granola](/guides/claude-code-granola)
- [Conectar Claude Code o Codex con Obsidian](/guides/claude-code-obsidian)

Actualizado el 2026-12-23. Ejecutamos el paso de Obsidian y la prueba de conexión con Linear en ConnectOnion 1.9.9a5. No creamos ningún issue; ese comando se comprobó con su texto de ayuda.
