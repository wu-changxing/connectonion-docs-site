---
title: "Google Workspace CLI con una sesión para Gmail, Drive, Calendar y Sheets | ConnectOnion"
description: "Ejecuta co auth google una vez para Gmail, Drive, Calendar y Sheets. Compara la configuración con gws y gwscli antes de dar acceso a un agente."
heading: "Google Workspace CLI con una sesión para Gmail, Drive, Calendar y Sheets"
lead: "Ejecuta co auth google una vez para Gmail, Drive, Calendar y Sheets. Compara la configuración con gws y gwscli antes de dar acceso a un agente."
source: "d5f130e6af8f"
anchors: ["sign-in-once","commands-by-app","how-setup-compares-with-gws-and-gwscli","which-google-workspace-cli-is-best-for-you","faq","do-i-sign-in-again-for-sheets","which-commands-change-the-sheet","related"]
---

En ConnectOnion, ejecuta `co auth google` y autoriza el acceso en el navegador. Sheets usa la misma sesión que `co gdrive`.

## 1. Inicia sesión una vez

Ejecuta los comandos en la terminal del agente y autoriza el acceso en el navegador. Los permisos predeterminados incluyen Gmail, Calendar, Drive y YouTube. Sheets usa la sesión de Drive y requiere la versión preliminar 1.9.9.

```bash
pip install --pre connectonion
co auth google
```

## 2. Comandos por aplicación

| Aplicación | Ejemplo | Guía para agentes |
|---|---|---|
| [Gmail](/cli/gmail) | `co gmail` | [Claude Code × Gmail](/guides/claude-code-gmail) |
| [Google Drive](/cli/gdrive) | `co gdrive` | [Claude Code × Google Drive](/guides/claude-code-google-drive) |
| [Google Calendar](/cli/gcalendar) | `co gcalendar` | [Claude Code × Google Calendar](/guides/claude-code-google-calendar) |
| [Google Sheets](/cli/gsheet) | `co gsheet list` | [Claude Code × Google Sheets](/guides/claude-code-google-sheets) |

## 3. Configuración de gws y gwscli

La herramienta comunitaria `gws` necesita un proyecto de Google Cloud para OAuth. Para `gws auth setup` hace falta la CLI de gcloud. Si lo haces a mano, configura la pantalla de consentimiento y el cliente OAuth, obtén `client_secret.json` y añádete como usuario de prueba.

La herramienta oficial `gwscli` exige un proyecto de Google Cloud y los servicios de proyecto que requiere cada aplicación.

## 4. ¿Qué CLI de Google Workspace te conviene?

Si buscas una alternativa a gws, averigua quién puede crear un proyecto de Cloud y qué pasos requiere la configuración. ¿Puede el agente ejecutar comandos en la terminal? ¿Puedes revisar la fila antes de escribir?

## Preguntas frecuentes

### ¿Tengo que volver a iniciar sesión en Sheets?

En ConnectOnion, ejecuta `co auth google` y autoriza el acceso en el navegador. Sheets usa la misma sesión que `co gdrive`.

### ¿Qué comandos modifican la hoja?

`append` y `update` escriben al instante sin vista previa. Vuelve a comprobar el pedido y `_row` antes de aprobar el cambio.

## Ver también

- [Codex × Google Sheets](/guides/codex-google-sheets)
- [Hermes Agent × Google Sheets](/guides/hermes-agent-google-sheets)
- [OpenCode × Google Sheets](/guides/opencode-google-sheets)
- [Grok Bot × Google Sheets](/guides/grok-bot-google-sheets)
