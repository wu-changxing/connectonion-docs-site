---
title: "gmail_plugin : approbation des e-mails et CRM | ConnectOnion"
description: "Ajoutez gmail_plugin pour exiger une approbation avant les opérations Gmail et synchroniser l’activité e-mail avec vos workflows CRM."
heading: "gmail_plugin"
lead: "Approbation des e-mails et synchronisation CRM pour les opérations Gmail"
source: "f309e5d195e8"
anchors: ["what-it-does","email-approval-beforeeachtool","crm-sync-aftereachtool","quick-start","approval-options","for-new-emails","for-replies","crm-integration","events-used","related","source"]
---

## Ce que fait ce plugin

gmail_plugin apporte deux fonctionnalités aux agents qui utilisent Gmail :

### Approbation des e-mails (before_each_tool)

Affiche un aperçu et demande une confirmation avant d’envoyer un e-mail.

### Synchronisation CRM (after_each_tool)

Après l’envoi, met à jour la date `last_contact` du contact dans le CRM.

## Démarrage rapide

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

Vous voulez le personnaliser ? Lancez [`co copy gmail_plugin`](/cli) pour obtenir une copie modifiable.

## Options d’approbation

### Pour les nouveaux e-mails

- **Yes, send it** : envoyer cet e-mail précis
- **Auto approve emails to '{recipient}'** : approuver automatiquement tous les e-mails à ce destinataire pendant cette session
- **Auto approve all emails this session** : ne plus demander d’approbation pour aucun e-mail (à utiliser avec prudence)

### Pour les réponses

Quand vous répondez à un fil de discussion, vous avez des options similaires, plus « Auto approve all replies this session ».

## Intégration CRM

Après chaque envoi réussi, le plugin met automatiquement à jour les données CRM du contact :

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

## Événements utilisés

| Événement | Gestionnaire | But |
| --- | --- | --- |
| `before_each_tool` | check_email_approval | Afficher et faire approuver les e-mails |
| `after_each_tool` | sync_crm_after_send | Mettre à jour le CRM après l’envoi |

## Voir aussi

**Outil Gmail**

Découvrir l’outil Gmail lui-même

**Plugin calendrier**

Une approbation du même type pour les événements du calendrier

## Code source

`connectonion/useful_plugins/gmail_plugin.py`

```python
# Bundle both handlers as plugin
gmail_plugin = [
    check_email_approval,
    sync_crm_after_send,
]
```
