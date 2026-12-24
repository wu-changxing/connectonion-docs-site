---
title: "calendar_plugin : approuver les changements d’agenda | ConnectOnion"
description: "Exigez l’approbation de l’utilisateur avant toute modification du calendrier en ajoutant calendar_plugin à la liste des plugins de l’agent."
heading: "calendar_plugin"
lead: "Exige une approbation pour toute modification du calendrier"
source: "1bf766f4f82e"
anchors: ["what-it-does","create-events","update-events","delete-events","create-meetings","quick-start","protected-operations","approval-options","how-it-works","events-used","related","source"]
---

## Ce que fait ce plugin

Avant toute modification du calendrier, ce plugin affiche un aperçu et demande une confirmation :

### Créer des événements

Affiche le titre, l’heure et les participants (qui recevra une invitation !)

### Modifier des événements

Affiche ce qui change (heure, participants, etc.)

### Supprimer des événements

Avertit que la suppression est définitive

### Créer des réunions

Google Meet avec des participants qui seront prévenus

## Démarrage rapide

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

Vous voulez le personnaliser ? Lancez [`co copy calendar_plugin`](/cli) pour obtenir une copie modifiable.

## Opérations protégées

Ces méthodes du calendrier demandent une approbation :

| Méthode | Action | L’aperçu montre |
| --- | --- | --- |
| `create_event` | Créer un événement | Titre, heure, participants, lieu |
| `create_meet` | Créer un Google Meet | Titre, heure, participants |
| `update_event` | Modifier un événement existant | ID de l’événement, champs modifiés |
| `delete_event` | Supprimer un événement | ID de l’événement, message d’avertissement |

Les opérations en lecture seule comme `list_events`, `get_event` et `search_events` sont autorisées automatiquement.

## Options d’approbation

- **Yes, {action}** : effectuer cette action précise
- **Auto approve all calendar actions this session** : ne plus demander d’approbation pour les opérations du calendrier
- **No, tell agent what I want** : refuser et donner d’autres instructions

## Fonctionnement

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

## Événements utilisés

| Événement | Gestionnaire | But |
| --- | --- | --- |
| `before_each_tool` | check_calendar_approval | Afficher et faire approuver les changements du calendrier |

## Voir aussi

**Outil Google Agenda**

Découvrir l’outil GoogleCalendar

**Plugin Gmail**

Une approbation du même type pour les e-mails

## Code source

`connectonion/useful_plugins/calendar_plugin.py`

```python
# Bundle as plugin
calendar_plugin = [
    check_calendar_approval,
]
```
