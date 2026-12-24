---
title: "E-Mails in Python empfangen: Agent-Postfach lesen | ConnectOnion"
description: "Rufe get_emails(unread=True) auf, um ungelesene Nachrichten abzurufen, und verarbeite Absender, Betreff und Inhalt in deinem Agenten."
heading: "E-Mails empfangen"
lead: "Prüf deinen Posteingang mit einer Zeile. Verarbeite E-Mails sicher. Halte es einfach."
source: "0eb09c457b15"
anchors: ["usage","quick-start","core-concept","setup","common-patterns","check-for-new-emails","get-latest-email","reply-to-emails","api-reference","getemailslast10-unreadfalse","markreademailid","markunreademailid","email-agent-example","why-no-auto-mark","the-problem-with-auto-marking","our-safe-approach","philosophy"]
---

## Verwendung

Möglichkeit 1: direkt importieren

```python
from connectonion import get_emails, mark_read

agent = Agent("assistant", tools=[get_emails, mark_read])
```

Möglichkeit 2: kopieren und anpassen

```bash
co copy get_emails
```

```python
from tools.get_emails import get_emails, mark_read  # Your local copy
```

## Schnellstart

10 Sekunden

```python
from connectonion import get_emails, send_email, mark_read

# Get your emails
emails = get_emails()
```

Das war's. Du hast deine E-Mails.

## Grundidee

Drei Funktionen. Mehr nicht:

```python
get_emails(last=10, unread=False)  # Get emails
send_email(to, subject, message)   # Send email (already done)
mark_read(email_id)                # Mark as read after processing
```

Wichtig: E-Mails werden NICHT automatisch als gelesen markiert. Du entscheidest, wann das passiert.

## Einrichtung

Du musst nichts konfigurieren. Die E-Mail-Adresse deines Agenten wird automatisch bereitgestellt:

```bash
co init
co auth
```

Dein Agent empfängt E-Mails unter `0x{your_key}@mail.openonion.ai`. Die Adresse steht als `AGENT_EMAIL` in `~/.co/keys.env`.

## Häufige Muster

### Auf neue E-Mails prüfen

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

### Neueste E-Mail abrufen

```python
# Get just the most recent email
emails = get_emails(last=1)
if emails:
    latest = emails[0]
    print(f"Latest: {latest['subject']}")
```

### Auf E-Mails antworten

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

## API-Referenz

### get_emails(last=10, unread=False)

Ruft E-Mails aus deinem Posteingang ab.

`last` - Anzahl der E-Mails, die abgerufen werden (Standard: 10)

`unread` - Nur ungelesene E-Mails abrufen (Standard: False)

Gibt eine Liste von Dicts zurück, eines pro E-Mail:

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

Markiert eine E-Mail als gelesen.

`email_id` - Die E-Mail-ID aus get_emails()

### mark_unread(email_id)

Markiert eine E-Mail als ungelesen.

`email_id` - Die E-Mail-ID aus get_emails()

## Beispiel für einen E-Mail-Agenten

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

## Warum wird nicht automatisch markiert?

### Das Problem beim automatischen Markieren

```python
# BAD: Auto-mark on fetch
emails = get_emails(unread=True)  # Server marks as read
process_emails(emails)            # Crashes!
# Emails lost forever - marked read but not processed!
```

### Unser sicherer Weg

```python
# GOOD: Explicit marking
emails = get_emails(unread=True)  # Stays unread
process_emails(emails)            # Process them
mark_read([e['id'] for e in emails])  # Mark only after success
```

Du brauchst alle Gmail-Funktionen (Labels, Suche, CRM)? Sieh dir [Gmail](/gmail) an.

## Philosophie

Drei Funktionen für alles rund um E-Mail:

- `get_emails()` - E-Mails lesen
- `send_email()` - E-Mails senden
- `mark_read()` - als verarbeitet markieren

Nichts Kompliziertes. Nichts Verwirrendes. Nur E-Mail.

Einfaches einfach halten.
