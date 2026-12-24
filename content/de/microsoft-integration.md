---
title: "Microsoft-Integration: Outlook und Kalender | ConnectOnion"
description: "Sende E-Mails über Outlook und lies Kalendertermine mit deinen KI-Agenten. In 30 Sekunden eingerichtet. So nutzt du die Microsoft-Integration in ConnectOnion, mit Python-Beispielen und Hinweisen zur Konfiguration."
heading: "Microsoft-Integration"
source: "bcd92e695031"
anchors: ["quick-start","what-happens","prerequisites","what-gets-saved","security-notes","permissions-requested","privacy-first","using-microsoft-oauth-in-agents","send-email-via-outlook","read-calendar-events","outlook-tool-methods","microsoft-calendar-tool-methods","troubleshooting","not-authenticated-with-openonion","authorization-timeout","credentials-not-working","revoke-access","google-vs-microsoft"]
---

Sende E-Mails über Outlook und lies Kalendertermine mit deinen KI-Agenten. In 30 Sekunden eingerichtet.

## Schnellstart

```bash
co auth microsoft
```

### Was dabei passiert:

1. Startet einen vorübergehenden Callback auf `127.0.0.1` mit einem kurzlebigen Verschlüsselungsschlüssel
2. Öffnet im Browser den OAuth-Zustimmungsbildschirm von Microsoft
3. Du erlaubst den Zugriff auf Mail und Kalender
4. Das verschlüsselte Ergebnis geht direkt an die CLI zurück. Erst wenn alles geklappt hat, werden die Zugangsdaten in der lokalen `.env` und der globalen `~/.co/keys.env` gespeichert
5. Die Tools für Outlook und Kalender sind sofort einsatzbereit

Das war's. Deine Agenten können jetzt E-Mails über Outlook senden und deinen Microsoft-Kalender lesen.

## Voraussetzungen

Bevor du `co auth microsoft` ausführst, musst du dich bei OpenOnion anmelden:

```bash
co auth
```

Dabei entsteht dein `OPENONION_API_KEY`, ohne den Microsoft OAuth nicht funktioniert.

## Was gespeichert wird

Nach erfolgreicher Anmeldung enthält deine `.env`-Datei:

```bash
# Microsoft OAuth Credentials
MICROSOFT_ACCESS_TOKEN=eyJ0eXAi...
MICROSOFT_REFRESH_TOKEN=0.ATcA...
MICROSOFT_TOKEN_EXPIRES_AT=2025-12-31T23:59:59
MICROSOFT_SCOPES=Mail.Read,Mail.Send,Calendars.Read,Calendars.ReadWrite
MICROSOFT_EMAIL=your.email@outlook.com
```

### Hinweise zur Sicherheit

- Zugangsdaten werden in der lokalen `.env` und in `~/.co/keys.env` gespeichert
- Auf Unix-Systemen haben die Dateien die Rechte `0600` (nur der Besitzer darf lesen und schreiben)
- oo-api speichert weder Microsoft-Token noch verschlüsselte Zugangsdaten
- Das Erneuern läuft über einen zustandslosen Backend-Proxy. Die CLI speichert neue Token in den lokalen env-Dateien
- Du kannst den Zugriff jederzeit in den Einstellungen deines Microsoft-Kontos widerrufen

## Angefragte Berechtigungen

Wenn du `co auth microsoft` ausführst, fragen wir diese Scopes der Microsoft Graph API an:

| Scope | Zweck | Was Agenten damit können |
| --- | --- | --- |
| Mail.Read | E-Mails des Nutzers lesen | Posteingang lesen, E-Mails suchen |
| Mail.Send | In deinem Namen E-Mails senden | E-Mails über Outlook senden |
| Calendars.Read | Kalendertermine lesen | Deinen Kalender lesen, um freie Zeiten zu prüfen |
| Calendars.ReadWrite | Termine erstellen und ändern | Kalendertermine erstellen und aktualisieren |
| User.Read | Dein Profil abrufen | Erkennen, welches Microsoft-Konto verbunden ist |

### Datenschutz zuerst

Wir fragen nur die nötigen Berechtigungen an. Das können wir nicht:

- ✕Deine E-Mails löschen
- ✕Auf dein OneDrive oder andere Dienste zugreifen
- ✕Auf deine Kontakte zugreifen, abgesehen vom einfachen Profil

## Microsoft OAuth in Agenten nutzen

Nach der Anmeldung können deine Agenten Tools verwenden, die auf Microsoft aufbauen:

### E-Mail über Outlook senden

```python
from connectonion import Agent, Outlook

outlook = Outlook()

agent = Agent(
    "Outlook Assistant",
    tools=[outlook]
)

agent.input("Send an email to alice@example.com saying hello")
```

### Kalendertermine lesen

```python
from connectonion import Agent, MicrosoftCalendar

calendar = MicrosoftCalendar()

agent = Agent(
    "Calendar Assistant",
    tools=[calendar]
)

agent.input("What's on my calendar this week?")
```

## Methoden des Outlook-Tools

Das Tool `Outlook` kann Folgendes:

```python
from connectonion import Outlook

outlook = Outlook()

# Reading emails
outlook.read_inbox(last=10, unread=False)  # Get recent inbox emails
outlook.get_sent_emails(max_results=10)    # Get sent emails
outlook.search_emails("quarterly report")   # Search all emails
outlook.get_email_body(email_id)           # Get full email content

# Sending emails
outlook.send(to="alice@example.com", subject="Hello", body="Hi there!")
outlook.send(to="alice@example.com", subject="Hello", body="Hi!", cc="bob@example.com")
outlook.reply(email_id, body="Thanks for your message")

# Actions
outlook.mark_read(email_id)     # Mark email as read
outlook.mark_unread(email_id)   # Mark email as unread
outlook.archive_email(email_id) # Move to archive folder

# Stats
outlook.count_unread()          # Count unread emails in inbox
outlook.get_my_email()          # Get connected Microsoft email address
```

## Methoden des Tools für den Microsoft-Kalender

Das Tool `MicrosoftCalendar` bietet:

```python
from connectonion import MicrosoftCalendar

calendar = MicrosoftCalendar()

# Reading events
calendar.list_events(days_ahead=7, max_results=20)  # Get upcoming events
calendar.get_today_events()                          # Get today's events
calendar.get_event(event_id)                         # Get event details

# Creating events
calendar.create_event(
    title="Team Meeting",
    start_time="2025-01-15 14:00",
    end_time="2025-01-15 15:00",
    description="Weekly sync",
    attendees="alice@example.com,bob@example.com",
    location="Conference Room A"
)

# Create Teams meeting (with auto-generated meeting link)
calendar.create_teams_meeting(
    title="Project Sync",
    start_time="2025-01-15 14:00",
    end_time="2025-01-15 15:00",
    attendees="alice@example.com,bob@example.com"
)

# Updating & deleting
calendar.update_event(event_id, title="Updated Title")
calendar.delete_event(event_id)

# Meetings & availability
calendar.get_upcoming_meetings(days_ahead=7)   # Get events with attendees
calendar.find_free_slots("2025-01-15", duration_minutes=60)  # Find free time
calendar.check_availability("2025-01-15 14:00")  # Check if specific time is free
```

## Fehlerbehebung

### "Not authenticated with OpenOnion"

Du musst zuerst `co auth` ausführen, um deinen `OPENONION_API_KEY` zu bekommen:

```bash
co auth
co auth microsoft
```

### Zeitüberschreitung bei der Autorisierung

Wenn die Autorisierung im Browserfenster nicht innerhalb von 5 Minuten abgeschlossen wird:

```bash
co auth microsoft
```

Der Befehl wartet auf seinen vorübergehenden Callback auf localhost. Das Backend speichert das Ergebnis nicht für eine spätere Abfrage.

### Zugangsdaten funktionieren nicht

Prüf, ob die Zugangsdaten richtig gespeichert sind:

```bash
# Check local .env
cat .env | grep MICROSOFT_

# Check global keys
cat ~/.co/keys.env | grep MICROSOFT_
```

Wenn sie vorhanden sind, aber nicht funktionieren, melde dich neu an:

```bash
co auth microsoft
```

### Zugriff widerrufen

So trennst du dein Microsoft-Konto:

- 1.Öffne die [Berechtigungen deines Microsoft-Kontos](https://account.live.com/consent/Manage)
- 2.Such "OpenOnion" und klick auf "Remove"

## Google und Microsoft im Vergleich

Beide Integrationen folgen in der CLI demselben Muster:

| Merkmal | Google | Microsoft |
| --- | --- | --- |
| Befehl | co auth google | co auth microsoft |
| E-Mail | Gmail | Outlook |
| Kalender | Google Calendar | Microsoft-Kalender |
| API | Google APIs | Microsoft Graph API |
