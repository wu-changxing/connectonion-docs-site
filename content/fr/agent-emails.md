---
title: "Envoyer et recevoir des e-mails avec un agent Python | ConnectOnion"
description: "Utilisez send_email() et get_emails() pour envoyer des messages et lire la boîte mail d’un agent directement depuis Python."
heading: "E-mails de l’agent"
lead: "Envoyez et recevez des e-mails avec de simples fonctions. Aucune configuration, aucune complexité."
source: "72b86cbbc72b"
anchors: ["quick-start","two-capabilities","send-email","receive-emails","all-functions","agent-emails-vs-gmail","agent-emails-this-page","gmail-oauth"]
---

## Démarrage rapide

```python
from connectonion import send_email, get_emails

# Send an email
send_email("alice@example.com", "Hello!", "Welcome to our platform")

# Read your emails
emails = get_emails(unread=True)
for email in emails:
    print(f"{email['from']}: {email['subject']}")
```

## Deux capacités

### Envoyer un e-mail

Envoyez des e-mails sans aucune configuration. Votre agent reçoit automatiquement une adresse e-mail unique.

`send_email(to, subject, message)`

### Recevoir des e-mails

Lisez les e-mails de n’importe quelle boîte de réception IMAP. Fonctionne avec Gmail, Outlook ou tout autre fournisseur.

`get_emails(last=10, unread=False)`

## Toutes les fonctions

```python
# Sending (via OpenOnion - zero config)
send_email(to, subject, message)     # Send an email

# Receiving (via IMAP - any provider)
get_emails(last=10, unread=False)    # Get emails from inbox
mark_read(email_id)                  # Mark as read
mark_unread(email_id)                # Mark as unread
```

## E-mails de l’agent ou Gmail ?

### E-mails de l’agent (cette page)

- Des fonctions simples : send_email, get_emails
- Fonctionne avec tous les fournisseurs d’e-mail (IMAP)
- Aucune configuration pour l’envoi (OpenOnion)
- Idéal pour les automatisations simples

### Gmail (OAuth)

- Une classe Gmail complète avec plus de 15 méthodes
- Libellés, archivage, étoiles, corbeille
- Recherche avancée et fonctions CRM
- Idéal pour les utilisateurs avancés de Gmail

Besoin de plus de fonctionnalités ? Consultez [Gmail](/gmail) pour gérer entièrement votre boîte de réception.
