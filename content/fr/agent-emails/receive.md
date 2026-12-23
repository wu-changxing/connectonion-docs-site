---
title: "Recevoir les e-mails d’un agent en Python | ConnectOnion"
description: "Appelez get_emails(unread=True) pour récupérer les messages non lus et traiter l’expéditeur, l’objet et le contenu dans votre agent."
heading: "Recevoir des e-mails"
lead: "Consultez votre boîte de réception en une ligne. Traitez les e-mails sans risque. Restez simple."
source: "0eb09c457b15"
anchors: ["usage","quick-start","core-concept","setup","common-patterns","check-for-new-emails","get-latest-email","reply-to-emails","api-reference","getemailslast10-unreadfalse","markreademailid","markunreademailid","email-agent-example","why-no-auto-mark","the-problem-with-auto-marking","our-safe-approach","philosophy"]
---

## Utilisation

Option 1 : importer directement

```python
from connectonion import get_emails, mark_read

agent = Agent("assistant", tools=[get_emails, mark_read])
```

Option 2 : copier et personnaliser

```bash
co copy get_emails
```

```python
from tools.get_emails import get_emails, mark_read  # Your local copy
```

## Démarrage rapide

10 secondes

```python
from connectonion import get_emails, send_email, mark_read

# Get your emails
emails = get_emails()
```

C’est tout. Vous avez vos e-mails.

## Le principe

Trois fonctions, pas une de plus :

```python
get_emails(last=10, unread=False)  # Get emails
send_email(to, subject, message)   # Send email (already done)
mark_read(email_id)                # Mark as read after processing
```

Important : les e-mails ne sont PAS marqués comme lus automatiquement. C’est vous qui décidez quand les marquer.

## Configuration

Aucune configuration nécessaire. L’adresse e-mail de votre agent est créée automatiquement :

```bash
co init
co auth
```

Votre agent reçoit ses e-mails à l’adresse `0x{your_key}@mail.openonion.ai`, enregistrée dans `~/.co/keys.env` sous le nom `AGENT_EMAIL`.

## Patterns courants

### Vérifier les nouveaux e-mails

```python
from connectonion import get_emails, mark_read

# Get unread emails
new_emails = get_emails(unread=True)

for email in new_emails:
    print(f"New from {email['from']}: {email['subject']}")

    # Process the email
    if process_email(email):
        mark_read(email['id'])  # Only mark if processed successfully
```

### Obtenir le dernier e-mail

```python
# Get just the most recent email
emails = get_emails(last=1)
if emails:
    latest = emails[0]
    print(f"Latest: {latest['subject']}")
```

### Répondre aux e-mails

```python
from connectonion import get_emails, send_email, mark_read

# Check and reply pattern
for email in get_emails(unread=True):
    if "urgent" in email["subject"].lower():
        # Send reply
        send_email(
            email["from"],
            f"Re: {email['subject']}",
            "I'm on it!"
        )
        # Mark as handled
        mark_read(email['id'])
```

## Référence de l’API

### get_emails(last=10, unread=False)

Récupère les e-mails de votre boîte de réception.

`last` - Nombre d’e-mails à récupérer (par défaut : 10)

`unread` - Ne récupérer que les e-mails non lus (par défaut : False)

Renvoie une liste de dictionnaires, un par e-mail :

```python
[
    {
        'id': 'msg_123',
        'from': 'alice@example.com',
        'subject': 'Project Update',
        'message': 'The new feature is ready...',
        'timestamp': '2024-01-15T10:30:00Z',
        'read': False
    }
]
```

### mark_read(email_id)

Marque un e-mail comme lu.

`email_id` - L’ID de l’e-mail renvoyé par get_emails()

### mark_unread(email_id)

Marque un e-mail comme non lu.

`email_id` - L’ID de l’e-mail renvoyé par get_emails()

## Exemple d’agent e-mail

```python
from connectonion import Agent, get_emails, send_email, mark_read

def check_inbox() -> str:
    """Check inbox for new emails."""
    emails = get_emails(unread=True)
    if not emails:
        return "No new emails"
    return f"Found {len(emails)} unread emails:\n" + "\n".join(
        f"- {e['from']}: {e['subject']}" for e in emails
    )

def reply_to_email(email_id: str, message: str) -> str:
    """Reply to an email by ID."""
    emails = get_emails(last=50)
    email = next((e for e in emails if e['id'] == email_id), None)
    if not email:
        return "Email not found"

    send_email(email['from'], f"Re: {email['subject']}", message)
    mark_read(email_id)
    return f"Replied to {email['from']}"

agent = Agent(
    name="email-assistant",
    tools=[check_inbox, reply_to_email],
    system_prompt="You help manage emails. Check inbox and reply as needed."
)

agent.input("Check my inbox and summarize what's there")
```

## Pourquoi ne pas marquer automatiquement ?

### Le problème du marquage automatique

```python
# BAD: Auto-mark on fetch
emails = get_emails(unread=True)  # Server marks as read
process_emails(emails)            # Crashes!
# Emails lost forever - marked read but not processed!
```

### Notre approche, plus sûre

```python
# GOOD: Explicit marking
emails = get_emails(unread=True)  # Stays unread
process_emails(emails)            # Process them
mark_read([e['id'] for e in emails])  # Mark only after success
```

Besoin de toutes les fonctions de Gmail (libellés, recherche, CRM) ? Consultez [Gmail](/gmail).

## Philosophie

Trois fonctions pour tout ce qui touche aux e-mails :

- `get_emails()` - Lire les e-mails
- `send_email()` - Envoyer des e-mails
- `mark_read()` - Marquer comme traité

Pas de complexité. Pas de confusion. Juste des e-mails.

Garder simples les choses simples.
