---
title: "Conectar OpenCode con Google Sheets | ConnectOnion"
description: "Pide a OpenCode que solo lea los pedidos al principio. Filtra los pendientes con co gsheet en la versión preliminar 1.9.9 y revisa el número de fila antes de editar."
heading: "Conectar OpenCode con Google Sheets"
lead: "Pide a OpenCode que solo lea los pedidos al principio. Filtra los pendientes con co gsheet en la versión preliminar 1.9.9 y revisa el número de fila antes de editar."
source: "2ecfe33164b0"
anchors: ["sign-in-once","read-pending-orders","try-this-request-in-opencode","faq","do-i-sign-in-again-for-sheets","which-commands-change-the-sheet","related"]
---

Pide a OpenCode que muestre el estado actual junto al propuesto para revisarlos antes de editar.

## 1. Inicia sesión una vez

Ejecuta los comandos en la terminal del agente y autoriza el acceso en el navegador. Los permisos predeterminados incluyen Gmail, Calendar, Drive y YouTube. Sheets usa la sesión de Drive y requiere la versión preliminar 1.9.9.

```bash
pip install --pre connectonion
co auth google
co gsheet list
```

## 2. Leer pedidos pendientes

Usa una copia llamada `Orders` con `order` y `status` en la primera fila. Pide a OpenCode que ejecute solo esta consulta. Cada objeto JSON incluye en `_row` el número de fila original.

```bash
co gsheet read "Orders" --where status=pending
```

## 3. Petición de ejemplo para OpenCode

Muéstrame el estado actual junto al cambio propuesto. Pide permiso antes de ejecutar un comando de escritura.

## Preguntas frecuentes

### ¿Tengo que volver a iniciar sesión en Sheets?

En ConnectOnion, ejecuta `co auth google` y autoriza el acceso en el navegador. Sheets usa la misma sesión que `co gdrive`.

### ¿Qué comandos modifican la hoja?

`append` y `update` escriben al instante sin vista previa. Vuelve a comprobar el pedido y `_row` antes de aprobar el cambio.

## Ver también

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Sheets CLI](/cli/gsheet)
- [OpenCode × Google Drive](/guides/opencode-google-drive)
- [Claude Code × Google Sheets](/guides/claude-code-google-sheets)
