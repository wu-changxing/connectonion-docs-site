---
title: "Gmail-Plugin mit Freigabe und CRM für Agenten | ConnectOnion"
description: "Füge gmail_plugin hinzu, um für Gmail-Vorgänge eine Freigabe zu verlangen und E-Mail-Aktivität mit deinem CRM abzugleichen."
heading: "gmail_plugin"
lead: "E-Mail-Freigabe und CRM-Abgleich für Gmail-Vorgänge"
source: "f309e5d195e8"
anchors: ["what-it-does","email-approval-beforeeachtool","crm-sync-aftereachtool","quick-start","approval-options","for-new-emails","for-replies","crm-integration","events-used","related","source"]
---

## Was es macht

Das gmail_plugin bringt zwei Funktionen für Agenten mit, die Gmail nutzen:

### E-Mail-Freigabe (before_each_tool)

Zeigt vor jedem Versand eine Vorschau und fragt nach einer Bestätigung.

### CRM-Abgleich (after_each_tool)

Aktualisiert nach dem Senden im CRM das Datum `last_contact` des Kontakts.

## Schnellstart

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

Du willst es anpassen? Mit [`co copy gmail_plugin`](/cli) bekommst du eine Kopie, die du bearbeiten kannst.

## Optionen bei der Freigabe

### Bei neuen E-Mails

- **Yes, send it**: Genau diese E-Mail senden
- **Auto approve emails to '{recipient}'**: Alle E-Mails an diesen Empfänger in dieser Sitzung automatisch freigeben
- **Auto approve all emails this session**: Die Freigabe für alle E-Mails überspringen (mit Vorsicht verwenden)

### Bei Antworten

Beim Antworten in Threads bekommst du ähnliche Optionen und zusätzlich "Auto approve all replies this session".

## CRM-Integration

Nach jedem erfolgreichen Versand aktualisiert das Plugin automatisch die CRM-Daten des Kontakts:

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

## Verwendete Events

| Event | Handler | Zweck |
| --- | --- | --- |
| `before_each_tool` | check_email_approval | E-Mails in der Vorschau zeigen und freigeben |
| `after_each_tool` | sync_crm_after_send | CRM nach dem Senden aktualisieren |

## Verwandte Themen

**Gmail-Tool**

Mehr über das Gmail-Tool selbst

**Kalender-Plugin**

Ähnlicher Freigabeablauf für Kalendertermine

## Quellcode

`connectonion/useful_plugins/gmail_plugin.py`

```python
# Bundle both handlers as plugin
gmail_plugin = [
    check_email_approval,
    sync_crm_after_send,
]
```
