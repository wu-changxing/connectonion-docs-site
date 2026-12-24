---
title: "CLI de Google Sheets: leer y editar filas (co gsheet) | ConnectOnion"
description: "Una CLI de Google Sheets para scripts y agentes de IA: lee filas en JSON, añade una fila o actualiza otra por el nombre de sus columnas. En la preview 1.9.9."
heading: "CLI de Google Sheets (`co gsheet`)"
source: "1e2cdb420e0a"
anchors: ["commands"]
---

Lee y escribe una hoja de cálculo de Google fila a fila, usando su fila de encabezados como clave. Así un agente puede añadir una fila o cambiar un estado sin descargar el archivo entero y subir una copia que pise el trabajo de quienes lo están editando. Usa la misma sesión de Google que `co gdrive`; si solo tienes acceso de lectura a Drive, puede leer pero no escribir.

## Comandos

```bash
co gsheet list                                           # Sheets you can open
co gsheet read "Video tracker" --tab Videos              # JSON rows keyed by the header row
co gsheet read <sheet-id> --where status=filming         # only rows where a column equals a value
co gsheet append <sheet-id> --tab Videos --row '{"topic":"Teaser","status":"to film"}'
co gsheet update <sheet-id> --tab Videos --row 7 --set status=published --set views_7d=1200
```

- Una hoja se indica con una URL, un ID o el título exacto. Si un título coincide con más de una hoja, lo rechaza y muestra sus ID.
- `read` imprime un objeto JSON por fila, con `_row`, el número de fila que hay que darle a `update`. Las filas vacías se omiten. `--range A1:F50` lee en cambio filas sin formato.
- `append` y `update` toman los nombres de columna de la fila 1. Una columna desconocida se rechaza y no se escribe nada. `update` cambia solo las celdas indicadas con `--set`, y con él no se puede cambiar la fila 1.
- Los valores se introducen como si los escribieras en la hoja, así que `=SUM(B2:B9)` sigue siendo una fórmula y `1200` se convierte en un número.
