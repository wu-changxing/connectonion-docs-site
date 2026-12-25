---
title: "CLI do Google Calendar com links do Meet (co gcalendar) | ConnectOnion"
description: "Uma CLI do Google Calendar para listar eventos, achar horários livres e criar eventos ou links do Google Meet. As alterações mostram uma prévia até você confirmar."
heading: "CLI do Google Calendar (`co gcalendar`)"
source: "ad9df553268b"
anchors: ["see-also"]
---

Execute `co auth google` e depois `co gcalendar list`. Os IDs de evento são IDs estáveis, não números de linha.

| Comando | Método Python em GoogleCalendar |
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

`co gcalendar` sozinho lista os próximos eventos. O `--help` de cada comando lista as opções. Create, Meet, update e delete mostram uma prévia por padrão; `--yes` faz a gravação. Uma prévia mostra os argumentos, não uma prova de acesso à conta. Depois de uma gravação incerta, confira o estado da conta antes de tentar de novo.

Offsets ISO são convertidos para UTC; horários sem fuso significam UTC. Somente a agenda principal. Os horários livres cobrem 09:00–17:00 UTC, todas as páginas de resultados e os eventos de dia inteiro marcados como ocupado, mas não as agendas dos outros participantes. As atualizações preservam os campos omitidos; strings vazias não limpam campos.

O código de saída 0 indica uma leitura, uma prévia ou uma resposta de gravação bem-sucedida; 1 é uma falha operacional com orientação de recuperação; 2 são argumentos inválidos. A saída termina com um próximo comando, inclusive quando vai para um pipe. Veja [autenticação do Google](../integrations/google.md).

## Veja também

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Gmail CLI](/cli/gmail)
- [Google Drive CLI](/cli/gdrive)
- [Google Sheets CLI](/cli/gsheet)
