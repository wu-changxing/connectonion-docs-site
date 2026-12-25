---
title: "CLI Google Agenda avec liens Meet (co gcalendar) | ConnectOnion"
description: "Une CLI Google Agenda pour lister les événements, trouver des créneaux libres et créer des événements ou des liens Google Meet. Les changements restent en aperçu jusqu’à votre confirmation."
heading: "CLI Google Agenda (`co gcalendar`)"
source: "ad9df553268b"
anchors: ["see-also"]
---

Lancez `co auth google`, puis `co gcalendar list`. Les ID d’événement sont des ID stables, pas des numéros de ligne.

| Commande | Méthode Python de GoogleCalendar |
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

`co gcalendar` seul liste les événements à venir. Le `--help` de chaque commande liste ses options. Par défaut, create, meet, update et delete n’affichent qu’un aperçu ; `--yes` effectue l’écriture. Un aperçu montre les arguments, il ne prouve pas l’accès au compte. Après une écriture au résultat incertain, vérifiez l’état du compte avant de réessayer.

Les décalages ISO sont convertis en UTC ; une heure sans fuseau est comprise comme UTC. Seul l’agenda principal est pris en charge. Les créneaux libres couvrent 09:00–17:00 UTC, toutes les pages de résultats et les événements occupés sur la journée entière, mais pas les agendas des autres participants. Une mise à jour conserve les champs omis ; une chaîne vide n’efface pas un champ.

Le code de sortie 0 correspond à une lecture, un aperçu ou une réponse d’écriture réussie ; 1 à un échec d’exécution, avec des conseils de reprise ; 2 à des arguments non valides. La sortie se termine par une seule commande suivante, même dans un pipe. Voir [l’authentification Google](../integrations/google.md).

## Voir aussi

- [Google Workspace CLI](/guides/google-workspace-cli)
- [Gmail CLI](/cli/gmail)
- [Google Drive CLI](/cli/gdrive)
- [Google Sheets CLI](/cli/gsheet)
