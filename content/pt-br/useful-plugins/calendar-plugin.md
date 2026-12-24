---
title: "Plugin de aprovação de agenda para agentes | ConnectOnion"
description: "Exija a aprovação do usuário antes de qualquer alteração na agenda adicionando calendar_plugin à lista de plugins do agente."
heading: "calendar_plugin"
lead: "Exija aprovação para alterações na agenda"
source: "1bf766f4f82e"
anchors: ["what-it-does","create-events","update-events","delete-events","create-meetings","quick-start","protected-operations","approval-options","how-it-works","events-used","related","source"]
---

## O que ele faz

Antes de qualquer alteração na agenda, este plugin mostra uma prévia e pede confirmação:

### Criar eventos

Mostra título, horário e participantes (que vão receber convites!)

### Atualizar eventos

Mostra o que vai mudar (horário, participantes etc.)

### Excluir eventos

Avisa que a exclusão é permanente

### Criar reuniões

Google Meet com participantes que serão notificados

## Início rápido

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

Quer personalizar? Execute [`co copy calendar_plugin`](/cli) para ter uma cópia editável.

## Operações protegidas

Estes métodos de agenda exigem aprovação:

| Método | Ação | A prévia mostra |
| --- | --- | --- |
| `create_event` | Criar evento na agenda | Título, horário, participantes, local |
| `create_meet` | Criar Google Meet | Título, horário, participantes |
| `update_event` | Alterar evento existente | ID do evento, campos alterados |
| `delete_event` | Excluir evento | ID do evento, mensagem de aviso |

Operações só de leitura, como `list_events`, `get_event` e `search_events`, são permitidas automaticamente.

## Opções de aprovação

- **Yes, {action}**: prossegue com esta ação específica
- **Auto approve all calendar actions this session**: dispensa a aprovação de todas as operações de agenda
- **No, tell agent what I want**: recusa e dá outras instruções

## Como funciona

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

## Eventos usados

| Evento | Manipulador | Finalidade |
| --- | --- | --- |
| `before_each_tool` | check_calendar_approval | Mostrar a prévia e aprovar alterações na agenda |

## Relacionados

**Ferramenta Google Calendar**

Conheça a ferramenta GoogleCalendar

**Plugin do Gmail**

Fluxo de aprovação parecido, para e-mails

## Código-fonte

`connectonion/useful_plugins/calendar_plugin.py`

```python
# Bundle as plugin
calendar_plugin = [
    check_calendar_approval,
]
```
