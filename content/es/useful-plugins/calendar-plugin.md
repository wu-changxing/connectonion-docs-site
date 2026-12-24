---
title: "Plugin de aprobación del calendario para agentes | ConnectOnion"
description: "Exige la aprobación del usuario antes de modificar el calendario: añade calendar_plugin a la lista de plugins del agente."
heading: "calendar_plugin"
lead: "Exige aprobación para modificar el calendario"
source: "1bf766f4f82e"
anchors: ["what-it-does","create-events","update-events","delete-events","create-meetings","quick-start","protected-operations","approval-options","how-it-works","events-used","related","source"]
---

## Qué hace

Antes de cualquier cambio en el calendario, este plugin muestra una vista previa y pide confirmación:

### Crear eventos

Muestra el título, la hora y los asistentes (¡que recibirán invitaciones!)

### Actualizar eventos

Muestra qué va a cambiar (hora, asistentes, etc.)

### Eliminar eventos

Avisa de que la eliminación es permanente

### Crear reuniones

Google Meet con asistentes a los que se notificará

## Inicio rápido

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

¿Quieres personalizarlo? Ejecuta [`co copy calendar_plugin`](/cli) para obtener una copia editable.

## Operaciones protegidas

Estos métodos del calendario requieren aprobación:

| Método | Acción | Qué muestra la vista previa |
| --- | --- | --- |
| `create_event` | Crear un evento del calendario | Título, hora, asistentes, lugar |
| `create_meet` | Crear una reunión de Google Meet | Título, hora, asistentes |
| `update_event` | Modificar un evento existente | ID del evento, campos modificados |
| `delete_event` | Eliminar un evento | ID del evento, mensaje de advertencia |

Las operaciones de solo lectura como `list_events`, `get_event` y `search_events` se permiten automáticamente.

## Opciones de aprobación

- **Yes, {action}**: continúa con esta acción concreta
- **Auto approve all calendar actions this session**: omite la aprobación en todas las operaciones del calendario durante esta sesión
- **No, tell agent what I want**: rechaza la acción y da otras instrucciones

## Cómo funciona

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

## Eventos que usa

| Evento | Manejador | Propósito |
| --- | --- | --- |
| `before_each_tool` | check_calendar_approval | Muestra y aprueba los cambios del calendario |

## Relacionado

**Herramienta Google Calendar**

Conoce la herramienta GoogleCalendar

**Plugin de Gmail**

Un flujo de aprobación similar para el correo

## Código fuente

`connectonion/useful_plugins/calendar_plugin.py`

```python
# Bundle as plugin
calendar_plugin = [
    check_calendar_approval,
]
```
