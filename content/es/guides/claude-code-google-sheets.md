---
title: "Conectar Claude Code o Codex con Google Sheets | ConnectOnion"
description: "Deja que Claude Code o Codex lea filas de una hoja de cálculo de Google, añada una fila o cambie una celda desde la terminal, sin descargar ni volver a subir el archivo."
heading: "Cómo conectar Claude Code o Codex con Google Sheets"
lead: "Deja que Claude Code o Codex lea filas de una hoja de cálculo de Google, añada una fila o cambie una celda desde la terminal, sin descargar ni volver a subir el archivo."
source: "dedad308f188"
anchors: ["install-the-preview-and-connect-google","find-the-sheet-and-read-it","filter-the-rows","add-a-row-or-change-a-cell","ask-your-agent-and-keep-approval-on-for-writes","faq","can-i-undo-a-change","are-formulas-kept","can-it-create-a-new-sheet","the-stable-release-does-not-have-it-what-can-i-use","do-i-need-a-google-sheets-mcp-server","is-there-a-skill-for-google-sheets","related"]
---

Ejecuta `co auth google` y usa `co gsheet`. Lee una hoja de cálculo como un objeto JSON por fila, con la primera fila como nombres de columna, así que un agente puede filtrarla con facilidad. También puede añadir una fila o cambiar las celdas que indiques mientras otras personas editan. Añadir y cambiar se aplican de inmediato, sin vista previa. `co gsheet` está en la preview 1.9.9, todavía no en la versión estable.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala la preview y conecta Google

`--pre` permite que pip instale una versión preview. El inicio de sesión cubre también Gmail, Drive, Calendar y YouTube.

```bash
pip install --pre connectonion
co init
co skills link
co auth google
```

## 2. Busca la hoja de cálculo y léela

Usa un enlace, un ID o el título exacto. La primera fila debe contener los nombres de las columnas.

```bash
co gsheet list
co gsheet read "Video tracker"
```

![co gsheet --help indica que list y read son de solo lectura, y que append y update escriben en la hoja de inmediato](/guides-img/google-sheets.png)

## 3. Filtra las filas

En cada resultado, `_row` es el número de fila que necesita `update`.

```bash
co gsheet read "Video tracker" --where status=filming
```

## 4. Añade una fila o cambia una celda

Si la columna no existe, el comando se niega y no se escribe nada. Pruébalo primero en una copia de la hoja de cálculo.

```bash
co gsheet append "Video tracker" --row '{"topic":"Launch","status":"to film"}'
co gsheet update "Video tracker" --row 7 --set status=published
```

## 5. Pídeselo a tu agente y mantén la aprobación para escribir

Con estas dos reglas, Claude Code lee por su cuenta y sigue preguntando antes de escribir.

```json
{
  "permissions": {
    "allow": ["Bash(co gsheet list *)", "Bash(co gsheet read *)"]
  }
}
```

## Preguntas frecuentes

### ¿Puedo deshacer un cambio?

Usa Archivo y luego Historial de versiones, en Google Sheets. `co gsheet` no tiene opción de deshacer.

### ¿Se conservan las fórmulas?

Los valores entran como si los escribieras tú, así que `=SUM(B2:B9)` sigue siendo una fórmula y `1200` se convierte en un número.

### ¿Puede crear una hoja de cálculo nueva?

No. Créala antes en Google Sheets.

### La versión estable no lo incluye. ¿Qué puedo usar?

[co gdrive](/guides/claude-code-google-drive) descarga la primera pestaña de una hoja de cálculo como CSV, lo que basta para leerla.

### ¿Necesito un servidor MCP de Google Sheets?

No. `co gsheet` es un comando normal. `co gsheet --help` lo explica, y puede ejecutarlo cualquier agente con un shell. Si ya usas un servidor MCP, puedes conservarlo. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

### ¿Hay una skill para Google Sheets?

Todavía no. Pídele a tu agente que lea `co gsheet --help`, que explica todas las opciones.

## Relacionado

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Codex × Google Sheets](/guides/codex-google-sheets)
- [Hermes Agent × Google Sheets](/guides/hermes-agent-google-sheets)
- [OpenCode × Google Sheets](/guides/opencode-google-sheets)
- [Grok Bot × Google Sheets](/guides/grok-bot-google-sheets)
- [Referencia de co gsheet](/cli/gsheet)
- [Conectar Claude Code o Codex con Google Drive](/guides/claude-code-google-drive)
- [Conectar Claude Code o Codex con Gmail](/guides/claude-code-gmail)

Actualizado el 2026-12-23. Ejecutamos list con ConnectOnion 1.9.9a5. Los demás comandos se comprobaron con su texto de ayuda.
