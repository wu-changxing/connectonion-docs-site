---
title: "Conectar Codex con Google Sheets | ConnectOnion"
description: "Pide a Codex que solo lea los pedidos al principio. Filtra los pendientes con co gsheet en la versión preliminar 1.9.9 y revisa el número de fila antes de editar."
heading: "Conectar Codex con Google Sheets"
lead: "Pide a Codex que solo lea los pedidos al principio. Filtra los pendientes con co gsheet en la versión preliminar 1.9.9 y revisa el número de fila antes de editar."
source: "310118585cf8"
anchors: ["sign-in-once","read-pending-orders","try-this-request-in-codex","faq","do-i-sign-in-again-for-sheets","which-commands-change-the-sheet","related"]
---

Si un pedido aparece dos veces, pide a Codex que muestre ambas filas para elegir la correcta.

## 1. Inicia sesión una vez

Ejecuta los comandos en la terminal del agente y autoriza el acceso en el navegador. Los permisos predeterminados incluyen Gmail, Calendar, Drive y YouTube. Sheets usa la sesión de Drive y requiere la versión preliminar 1.9.9.

```bash
pip install --pre connectonion
co auth google
co gsheet list
```

## 2. Leer pedidos pendientes

Usa una copia llamada `Orders` con `order` y `status` en la primera fila. Pide a Codex que ejecute solo esta consulta. Cada objeto JSON incluye en `_row` el número de fila original.

```bash
co gsheet read "Orders" --where status=pending
```

## 3. Petición de ejemplo para Codex

Muéstrame los pedidos con su ID y número de fila. Si se repite un ID, señala ambas filas y espera a que elija una.

## Preguntas frecuentes

### ¿Tengo que volver a iniciar sesión en Sheets?

En ConnectOnion, ejecuta `co auth google` y autoriza el acceso en el navegador. Sheets usa la misma sesión que `co gdrive`.

### ¿Qué comandos modifican la hoja?

`append` y `update` escriben al instante sin vista previa. Vuelve a comprobar el pedido y `_row` antes de aprobar el cambio.

## Ver también

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Sheets CLI](/cli/gsheet)
- [Codex × Google Drive](/guides/codex-google-drive)
- [Claude Code × Google Sheets](/guides/claude-code-google-sheets)
