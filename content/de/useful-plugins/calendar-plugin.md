---
title: "Kalender-Plugin mit Freigabe für Python-Agenten | ConnectOnion"
description: "Füge calendar_plugin zur Plugin-Liste deines Agenten hinzu, damit Kalenderänderungen erst nach der Freigabe des Nutzers erfolgen."
heading: "calendar_plugin"
lead: "Verlangt eine Freigabe für Kalenderänderungen"
source: "1bf766f4f82e"
anchors: ["what-it-does","create-events","update-events","delete-events","create-meetings","quick-start","protected-operations","approval-options","how-it-works","events-used","related","source"]
---

## Was es macht

Vor jeder Kalenderänderung zeigt dieses Plugin eine Vorschau und fragt nach einer Bestätigung:

### Termine erstellen

Zeigt Titel, Zeit und Teilnehmer (sie bekommen Einladungen!)

### Termine aktualisieren

Zeigt, was sich ändert (Zeit, Teilnehmer usw.)

### Termine löschen

Warnt, dass das Löschen endgültig ist

### Besprechungen erstellen

Google Meet mit Teilnehmern, die benachrichtigt werden

## Schnellstart

```python
from connectonion import Agent, GoogleCalendar
from connectonion.useful_plugins import calendar_plugin

calendar = GoogleCalendar()  # Requires OAuth: co auth google

agent = Agent("scheduler", tools=[calendar], plugins=[calendar_plugin])

agent.input("Schedule a meeting with John tomorrow at 2pm")
```

```text
┌─ Create Event ─────────────────────────┐
│ Title: Meeting with John               │
│ Start: 2024-01-15 14:00                │
│ End: 2024-01-15 15:00                  │
│ Attendees: john@example.com            │
│            (will receive invite!)      │
└────────────────────────────────────────┘
Proceed with create event?
> Yes, create event
> Auto approve all calendar actions this session
> No, tell agent what I want
```

Du willst es anpassen? Mit [`co copy calendar_plugin`](/cli) bekommst du eine Kopie, die du bearbeiten kannst.

## Geschützte Vorgänge

Diese Kalendermethoden brauchen eine Freigabe:

| Methode | Aktion | Die Vorschau zeigt |
| --- | --- | --- |
| `create_event` | Kalendertermin erstellen | Titel, Zeit, Teilnehmer, Ort |
| `create_meet` | Google Meet erstellen | Titel, Zeit, Teilnehmer |
| `update_event` | Vorhandenen Termin ändern | Event-ID, geänderte Felder |
| `delete_event` | Termin löschen | Event-ID, Warnhinweis |

Vorgänge, die nur lesen, wie `list_events`, `get_event` und `search_events`, sind automatisch erlaubt.

## Optionen bei der Freigabe

- **Yes, {action}**: Genau diese Aktion ausführen
- **Auto approve all calendar actions this session**: Die Freigabe für alle Kalendervorgänge überspringen
- **No, tell agent what I want**: Ablehnen und andere Anweisungen geben

## So funktioniert es

```python
WRITE_METHODS = ('create_event', 'create_meet', 'update_event', 'delete_event')

@before_each_tool
def check_calendar_approval(agent):
    pending = agent.current_session.get('pending_tool')
    if not pending:
        return

    tool_name = pending['name']
    if tool_name not in WRITE_METHODS:
        return

    # Skip if all actions auto-approved
    if agent.current_session.get('calendar_approve_all', False):
        return

    args = pending['arguments']

    # Build preview based on action type
    preview = Text()
    if tool_name == 'create_event':
        preview.append(f"Title: {args.get('title')}\n")
        preview.append(f"Start: {args.get('start_time')}\n")
        if args.get('attendees'):
            preview.append(f"Attendees: {args['attendees']} (will receive invite!)\n")
        # ...

    # Show preview and get choice
    console.print(Panel(preview, title=f"[yellow]{action}[/yellow]"))

    choice = pick(f"Proceed with {action}?", options)

    if choice == "No, tell agent what I want":
        feedback = input("What do you want instead? ")
        raise ValueError(f"User feedback: {feedback}")
```

## Verwendete Events

| Event | Handler | Zweck |
| --- | --- | --- |
| `before_each_tool` | check_calendar_approval | Kalenderänderungen in der Vorschau zeigen und freigeben |

## Verwandte Themen

**Google-Calendar-Tool**

Mehr über das Tool GoogleCalendar

**Gmail-Plugin**

Ähnlicher Freigabeablauf für E-Mails

## Quellcode

`connectonion/useful_plugins/calendar_plugin.py`

```python
# Bundle as plugin
calendar_plugin = [
    check_calendar_approval,
]
```
