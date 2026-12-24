---
title: "Plugin de aprovação do Gmail e CRM para agentes | ConnectOnion"
description: "Adicione gmail_plugin para exigir aprovação nas operações do Gmail e sincronizar a atividade de e-mail com fluxos de CRM."
heading: "gmail_plugin"
lead: "Aprovação de e-mails e sincronização com o CRM para operações do Gmail"
source: "f309e5d195e8"
anchors: ["what-it-does","email-approval-beforeeachtool","crm-sync-aftereachtool","quick-start","approval-options","for-new-emails","for-replies","crm-integration","events-used","related","source"]
---

## O que ele faz

O gmail_plugin oferece dois recursos para agentes que usam o Gmail:

### Aprovação de e-mails (before_each_tool)

Mostra uma prévia e pede confirmação antes de enviar qualquer e-mail.

### Sincronização com o CRM (after_each_tool)

Depois do envio, atualiza a data `last_contact` do contato no CRM.

## Início rápido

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

Quer personalizar? Execute [`co copy gmail_plugin`](/cli) para ter uma cópia editável.

## Opções de aprovação

### Para e-mails novos

- **Yes, send it**: envia este e-mail específico
- **Auto approve emails to '{recipient}'**: aprova automaticamente todos os e-mails para este destinatário nesta sessão
- **Auto approve all emails this session**: dispensa a aprovação de todos os e-mails (use com cuidado)

### Para respostas

Ao responder a conversas, você tem opções parecidas, além de "Auto approve all replies this session".

## Integração com o CRM

Depois de cada e-mail enviado com sucesso, o plugin atualiza automaticamente os dados do contato no CRM:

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

## Eventos usados

| Evento | Manipulador | Finalidade |
| --- | --- | --- |
| `before_each_tool` | check_email_approval | Mostrar a prévia e aprovar e-mails |
| `after_each_tool` | sync_crm_after_send | Atualizar o CRM depois do envio |

## Relacionados

**Ferramenta Gmail**

Conheça a própria ferramenta Gmail

**Plugin de agenda**

Fluxo de aprovação parecido, para eventos da agenda

## Código-fonte

`connectonion/useful_plugins/gmail_plugin.py`

```python
# Bundle both handlers as plugin
gmail_plugin = [
    check_email_approval,
    sync_crm_after_send,
]
```
