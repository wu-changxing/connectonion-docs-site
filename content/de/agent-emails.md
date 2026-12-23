---
title: "E-Mails mit Python-Agenten senden und empfangen | ConnectOnion"
description: "Mit send_email() und get_emails() verschickst du Nachrichten und liest das Postfach deines Agenten direkt aus Python."
heading: "Agent-E-Mails"
lead: "E-Mails senden und empfangen mit einfachen Funktionen. Keine Konfiguration, nichts Kompliziertes."
source: "72b86cbbc72b"
anchors: ["quick-start","two-capabilities","send-email","receive-emails","all-functions","agent-emails-vs-gmail","agent-emails-this-page","gmail-oauth"]
---

## Schnellstart

```python
from connectonion import send_email, get_emails

# Send an email
send_email("alice@example.com", "Hello!", "Welcome to our platform")

# Read your emails
emails = get_emails(unread=True)
for email in emails:
    print(f"{email['from']}: {email['subject']}")
```

## Zwei Fähigkeiten

### E-Mail senden

Verschicke E-Mails ganz ohne Konfiguration. Dein Agent bekommt automatisch eine eigene E-Mail-Adresse.

`send_email(to, subject, message)`

### E-Mails empfangen

Lies E-Mails aus jedem IMAP-Posteingang. Funktioniert mit Gmail, Outlook und jedem anderen Anbieter.

`get_emails(last=10, unread=False)`

## Alle Funktionen

```python
# Sending (via OpenOnion - zero config)
send_email(to, subject, message)     # Send an email

# Receiving (via IMAP - any provider)
get_emails(last=10, unread=False)    # Get emails from inbox
mark_read(email_id)                  # Mark as read
mark_unread(email_id)                # Mark as unread
```

## Agent-E-Mails oder Gmail

### Agent-E-Mails (diese Seite)

- Einfache Funktionen: send_email, get_emails
- Funktioniert mit jedem E-Mail-Anbieter (IMAP)
- Senden ohne Konfiguration (OpenOnion)
- Ideal für einfache Automatisierung

### Gmail (OAuth)

- Vollständige Gmail-Klasse mit über 15 Methoden
- Labels, Archivieren, Markieren mit Stern, Papierkorb
- Erweiterte Suche und CRM-Funktionen
- Ideal, wenn du Gmail intensiv nutzt

Du brauchst mehr Funktionen? Mit [Gmail](/gmail) verwaltest du den ganzen Posteingang.
