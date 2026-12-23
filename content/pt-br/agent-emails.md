---
title: "Enviar e receber e-mail com agentes em Python | ConnectOnion"
description: "Use send_email() e get_emails() para enviar mensagens e ler a caixa de e-mail do agente direto do Python."
heading: "E-mails do agente"
lead: "Envie e receba e-mails com funções simples. Sem configuração, sem complicação."
source: "72b86cbbc72b"
anchors: ["quick-start","two-capabilities","send-email","receive-emails","all-functions","agent-emails-vs-gmail","agent-emails-this-page","gmail-oauth"]
---

## Início rápido

```python
from connectonion import send_email, get_emails

# Send an email
send_email("alice@example.com", "Hello!", "Welcome to our platform")

# Read your emails
emails = get_emails(unread=True)
for email in emails:
    print(f"{email['from']}: {email['subject']}")
```

## Dois recursos

### Enviar e-mail

Envie e-mails sem configurar nada. Seu agente recebe automaticamente um endereço de e-mail exclusivo.

`send_email(to, subject, message)`

### Receber e-mails

Leia e-mails de qualquer caixa de entrada IMAP. Funciona com Gmail, Outlook ou qualquer outro provedor.

`get_emails(last=10, unread=False)`

## Todas as funções

```python
# Sending (via OpenOnion - zero config)
send_email(to, subject, message)     # Send an email

# Receiving (via IMAP - any provider)
get_emails(last=10, unread=False)    # Get emails from inbox
mark_read(email_id)                  # Mark as read
mark_unread(email_id)                # Mark as unread
```

## E-mails do agente ou Gmail

### E-mails do agente (esta página)

- Funções simples: send_email, get_emails
- Funciona com qualquer provedor de e-mail (IMAP)
- Envio sem configuração (OpenOnion)
- Melhor para automações simples

### Gmail (OAuth)

- Classe Gmail completa, com mais de 15 métodos
- Marcadores, arquivamento, estrelas, lixeira
- Busca avançada e recursos de CRM
- Melhor para quem usa o Gmail a fundo

Precisa de mais recursos? Veja a página do [Gmail](/gmail) para gerenciar a caixa de entrada por completo.
