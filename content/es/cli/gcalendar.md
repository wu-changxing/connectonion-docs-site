---
title: "CLI de Google Calendar con enlaces de Meet (co gcalendar) | ConnectOnion"
description: "Una CLI de Google Calendar para listar eventos, encontrar huecos libres y crear eventos o enlaces de Google Meet. Los cambios muestran una vista previa hasta que confirmas."
heading: "CLI de Google Calendar (`co gcalendar`)"
source: "ad9df553268b"
anchors: ["see-also"]
---

Ejecuta `co auth google` y después `co gcalendar list`. Los ID de evento son identificadores estables, no números de fila.

| Comando | Método de Python en GoogleCalendar |
| --- | --- |
| `list --days 7 --last 20` | `list_events` |
| `today` | `get_today_events` |
| `read EVENT_ID` | `get_event` |
| `meetings --days 7` | `get_upcoming_meetings` |
| `free 2026-09-07 --minutes 30` | `find_free_slots` |
| `create TITLE START END` | `create_event` |
| `meet TITLE START END --attendees EMAILS` | `create_meet` |
| `update EVENT_ID --title TITLE` | `update_event` |
| `delete EVENT_ID` | `delete_event` |

`co gcalendar` a secas lista los próximos eventos. El `--help` de cada comando lista sus opciones. Crear, crear con Meet, actualizar y eliminar muestran una vista previa por defecto; `--yes` ejecuta la escritura. La vista previa muestra los argumentos, no demuestra que tengas acceso a la cuenta. Si no sabes si una escritura se completó, revisa el estado de la cuenta antes de reintentar.

Los desfases horarios ISO se normalizan a UTC; las horas sin zona se interpretan como UTC. Solo se usa el calendario principal. Los huecos libres cubren de 09:00 a 17:00 UTC y tienen en cuenta todas las páginas de resultados y los eventos de día completo marcados como ocupado, pero no los calendarios de los demás asistentes. Las actualizaciones conservan los campos que omites; las cadenas vacías no borran campos.

La salida 0 es una lectura, una vista previa o una escritura con respuesta correcta; 1 es un fallo de operación con indicaciones para resolverlo; 2 son argumentos no válidos. La salida termina siempre con un único comando siguiente, también cuando va por una tubería. Consulta [Autenticación de Google](../integrations/google.md).

## Ver también

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Gmail CLI](/cli/gmail)
- [Google Drive CLI](/cli/gdrive)
- [Google Sheets CLI](/cli/gsheet)
