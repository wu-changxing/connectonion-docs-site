---
title: "Plugin de Gmail: aprobación y CRM para agentes | ConnectOnion"
description: "Añade gmail_plugin para exigir aprobación en las operaciones de Gmail y sincronizar la actividad del correo con los flujos de CRM."
heading: "gmail_plugin"
lead: "Aprobación de correos y sincronización con el CRM para Gmail"
source: "f309e5d195e8"
anchors: ["what-it-does","email-approval-beforeeachtool","crm-sync-aftereachtool","quick-start","approval-options","for-new-emails","for-replies","crm-integration","events-used","related","source"]
---

## Qué hace

gmail_plugin ofrece dos funciones a los agentes que usan Gmail:

### Aprobación de correos (before_each_tool)

Muestra una vista previa y pide confirmación antes de enviar cualquier correo.

### Sincronización con el CRM (after_each_tool)

Después de enviar, actualiza en el CRM la fecha `last_contact` del contacto.

## Inicio rápido

```python
from connectonion import Agent, Gmail
from connectonion.useful_plugins import gmail_plugin

gmail = Gmail()  # Requires OAuth setup: co auth google

agent = Agent("email_assistant", tools=[gmail], plugins=[gmail_plugin])

agent.input("Send an email to john@example.com about the meeting tomorrow")
```

```text
┌─ Email to Send ────────────────────────┐
│ To: john@example.com                   │
│ Subject: Meeting Tomorrow              │
│                                        │
│ Hi John,                               │
│                                        │
│ This is a reminder about our meeting   │
│ scheduled for tomorrow...              │
└────────────────────────────────────────┘
Send this email?
> Yes, send it
> Auto approve emails to 'john@example.com'
> Auto approve all emails this session

[Sending...]
CRM updated: john@example.com
```

¿Quieres personalizarlo? Ejecuta [`co copy gmail_plugin`](/cli) para obtener una copia editable.

## Opciones de aprobación

### Para correos nuevos

- **Yes, send it**: envía este correo concreto
- **Auto approve emails to '{recipient}'**: aprueba automáticamente todos los correos a este destinatario durante esta sesión
- **Auto approve all emails this session**: omite la aprobación de todos los correos (úsalo con cuidado)

### Para respuestas

Cuando respondes a un hilo, tienes opciones similares y además "Auto approve all replies this session".

## Integración con el CRM

Después de cada correo enviado correctamente, el plugin actualiza automáticamente los datos del contacto en el CRM:

```python
@after_each_tool
def sync_crm_after_send(agent):
    trace = agent.current_session['trace'][-1]
    if trace['type'] != 'tool_result':
        return

    # Only after successful email sends
    if trace['name'] not in ('send', 'reply'):
        return
    if trace['status'] != 'success':
        return

    to = trace['args'].get('to', '')
    if not to:
        return

    # Access Gmail instance via agent.tools.gmail
    gmail = agent.tools.gmail
    today = datetime.now().strftime('%Y-%m-%d')

    # Update last_contact date, clear next_contact_date
    gmail.update_contact(to, last_contact=today, next_contact_date='')
```

## Eventos que usa

| Evento | Manejador | Propósito |
| --- | --- | --- |
| `before_each_tool` | check_email_approval | Muestra y aprueba los correos |
| `after_each_tool` | sync_crm_after_send | Actualiza el CRM después del envío |

## Relacionado

**Herramienta Gmail**

Conoce la propia herramienta de Gmail

**Plugin de calendario**

Un flujo de aprobación similar para los eventos del calendario

## Código fuente

`connectonion/useful_plugins/gmail_plugin.py`

```python
# Bundle both handlers as plugin
gmail_plugin = [
    check_email_approval,
    sync_crm_after_send,
]
```
