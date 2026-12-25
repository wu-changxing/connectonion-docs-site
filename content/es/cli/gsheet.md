---
title: "Google Sheets CLI (gsheet CLI) para leer, añadir y actualizar filas | ConnectOnion"
description: "Desde la terminal o con un agente de IA, lista hojas, lee JSON con nombres de columna como claves, filtra con --where, añade filas y edita celdas. Solo en la versión preliminar 1.9.9."
heading: "Google Sheets CLI (co gsheet)"
source: "e0b5d536e958"
anchors: ["gsheet-cli-quick-start","commands","use-it-from-claude-code-codex-or-another-agent","gsheet-cli-vs-google-sheets-mcp-gws","faq","is-there-a-gsheet-cli-which-version-do-i-need","do-i-need-a-google-cloud-project","see-also"]
---

## Inicio rápido de gsheet CLI

Instala la versión preliminar 1.9.9 e inicia sesión en el navegador. Si ya usas `co gdrive`, omite `co auth google`.

```bash
pip install --pre connectonion
co auth google
co gsheet list
```

## Comandos

Indica la URL, el ID o el título exacto. Aquí usamos la hoja de pedidos `Orders`. Las claves del JSON de cada fila son los encabezados. Con `--range` recibes los valores de las filas sin claves.

```bash
co gsheet read "Orders" --tab Sales
co gsheet read "Orders" --range A1:F50
co gsheet read "Orders" --where status=pending
```

Comprueba el pedido y toma el número de fila de `_row`. **`append` y `update` escriben al instante, sin vista previa.** Prueba cada ejemplo por separado en una copia y sustituye `7` por el número que verificaste.

```bash
co gsheet append "Orders" --row '{"order":"DD-001","status":"pending"}'
co gsheet update "Orders" --row 7 --set status=shipped
```

- Una hoja se indica con una URL, un ID o el título exacto. Si un título coincide con más de una hoja, lo rechaza y muestra sus ID.
- `read` imprime un objeto JSON por fila, con `_row`, el número de fila que hay que darle a `update`. Las filas vacías se omiten. `--range A1:F50` lee en cambio filas sin formato.
- `append` y `update` toman los nombres de columna de la fila 1. Una columna desconocida se rechaza y no se escribe nada. `update` cambia solo las celdas indicadas con `--set`, y con él no se puede cambiar la fila 1.
- Los valores se introducen como si los escribieras en la hoja, así que `=SUM(B2:B9)` sigue siendo una fórmula y `1200` se convierte en un número.

## Uso con Claude Code, Codex u otro agente

Pide al agente que muestre los pedidos pendientes con su número de fila y espere tu aprobación antes de cambiar el estado.

## gsheet CLI frente a Google Sheets MCP y gws

Un agente con acceso a la terminal puede ejecutar `co gsheet` directamente. Para Google Sheets MCP, comprueba qué servidor usa tu cliente. La herramienta comunitaria `gws` requiere un proyecto de Google Cloud para OAuth.

## Preguntas frecuentes

### ¿Existe una gsheet CLI? ¿Qué versión necesito?

Sí. Solo la versión preliminar 1.9.9 de ConnectOnion incluye `co gsheet`.

### ¿Necesito un proyecto de Google Cloud?

En ConnectOnion, ejecuta `co auth google` y autoriza el acceso en el navegador. Sheets usa la misma sesión que `co gdrive`.

## Ver también

- [Claude Code × Google Sheets](/guides/claude-code-google-sheets)
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Gmail CLI](/cli/gmail)
- [Google Drive CLI](/cli/gdrive)
- [Google Calendar CLI](/cli/gcalendar)
