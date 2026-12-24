---
title: "Outlook-Integration für Python-KI-Agenten | ConnectOnion"
description: "Nutze Outlook-Tools auf Basis von Microsoft Graph, um Nachrichten mit einem Python-Agenten zu lesen, zu suchen, zu senden und zu verwalten."
heading: "Outlook"
lead: "Gib deinen Agenten über die Microsoft Graph API vollen Zugriff auf Outlook. E-Mails lesen, suchen, senden und verwalten."
source: "6bf2d1bf3be1"
anchors: ["usage","quick-start","setup","cli-co-outlook","send-options","-cc-bcc","-attach-a","-at","message-","manage-scheduled-sends","agent-methods","reading-emails","readinboxlast10-unreadfalse","getsentemailsmaxresults10","getemailbodyemailid","search","searchemailsquery-maxresults10","sending-emails","sendto-subject-body-ccnone-bccnone","replyemailid-body","actions","markreademailid","markunreademailid","archiveemailemailid","stats","countunread","getmyemail","complete-example","customizing","troubleshooting","missing-microsoft-mail-scopes","credentials-not-found","token-expired","related","microsoft-integration","gmail"]
---

## Verwendung

Möglichkeit 1: direkt importieren

```python
from connectonion import Outlook

agent = Agent("assistant", tools=[Outlook()])
```

Möglichkeit 2: kopieren und anpassen

```bash
co copy outlook
```

```python
from tools.outlook import Outlook  # Your local copy
```

## Schnellstart

```python
from connectonion import Agent, Outlook

outlook = Outlook()
agent = Agent("assistant", tools=[outlook])

agent.input("Show me my recent emails")
agent.input("Send an email to alice@example.com saying hello")
```

## Einrichtung

Melde dich bei Microsoft an:

```bash
co auth microsoft
```

Dein Agent kann jetzt Outlook-E-Mails lesen und verwalten.

**Konto wechseln?** Führ `co auth microsoft` noch einmal aus, um ein anderes Microsoft-Konto zu verbinden.

## CLI: co outlook

Für dein Postfach brauchst du keinen Agenten. Dieselbe Outlook-Verbindung treibt auch eine CLI an. Nach `co auth microsoft` arbeitest du direkt im Terminal mit deinen E-Mails:

```bash
co outlook
```

```bash
co outlook inbox --unread
co outlook inbox --last 25
```

```bash
co outlook read 3
```

```bash
co outlook send alice@example.com "Quarterly report" "Draft attached, feedback welcome."
```

```bash
co outlook reply 3 "Sounds good, see you then."
```

```bash
co outlook sent
co outlook search "invoice"
```

### Optionen beim Senden

#### --cc, --bcc

CC- und BCC-Empfänger (mehrere durch Kommas getrennt)

#### --attach, -a

Hängt eine lokale Datei an: Bilder, Screenshots, PDFs. Für mehrere Dateien wiederholst du die Option. Microsoft Graph begrenzt die Gesamtgröße auf etwa 3 MB.

#### --at

Plant den Versand: `+30m`, `+2h` oder eine UTC-Zeit im ISO-Format wie `2026-07-06T15:30:00Z`. Nutzt die verzögerte Zustellung von Exchange. Die E-Mail wartet also auf dem Server, auch wenn dein Rechner offline geht.

#### message = '-'

Liest den Text der E-Mail aus stdin. So kannst du die Ausgabe eines Befehls oder eine Datei per Pipe übergeben.

```bash
co outlook send alice@example.com "Screenshots" "See attached" --cc bob@example.com --attach shot1.png --attach shot2.png --at +2h
```

### Geplante E-Mails verwalten

Geplante E-Mails liegen bis zum Versand in den Entwürfen. Sieh dir an, was ansteht, und brich ab, bevor Exchange es sendet:

```bash
co outlook scheduled
```

```bash
co outlook cancel 1
```

`cancel` löscht die wartende Nachricht, sodass sie nie hinausgeht. Manche Exchange-Mandanten von Firmen oder Schulen lehnen das Löschen mit 403 ab. Nimm dort „Cancel Send“ in Outlook selbst. Bei privaten Konten auf outlook.com funktioniert cancel normal.

## Methoden für Agenten

### E-Mails lesen

#### read_inbox(last=10, unread=False)

E-Mails aus dem Posteingang lesen

- `last` - Anzahl der E-Mails (Standard: 10)
- `unread` - Nur ungelesene E-Mails (Standard: False)

#### get_sent_emails(max_results=10)

E-Mails abrufen, die du gesendet hast

#### get_email_body(email_id)

Vollständigen Inhalt einer E-Mail samt Headern abrufen

### Suche

#### search_emails(query, max_results=10)

E-Mails mit der Suche von Microsoft Graph durchsuchen

Beispiele für Suchanfragen:

- "quarterly report"
- "meeting notes"
- "invoice"

### E-Mails senden

#### send(to, subject, body, cc=None, bcc=None)

E-Mail über die Microsoft Graph API senden

- `to` - E-Mail-Adresse des Empfängers (mehrere durch Kommas getrennt)
- `subject` - Betreff der E-Mail
- `body` - Text der E-Mail (reiner Text)
- `cc` - CC-Empfänger, optional
- `bcc` - BCC-Empfänger, optional

#### reply(email_id, body)

Auf eine vorhandene E-Mail antworten

### Aktionen

#### mark_read(email_id)

E-Mail als gelesen markieren

#### mark_unread(email_id)

E-Mail als ungelesen markieren

#### archive_email(email_id)

E-Mail in den Archivordner verschieben

### Statistik

#### count_unread()

Ungelesene E-Mails im Posteingang zählen

#### get_my_email()

E-Mail-Adresse des verbundenen Microsoft-Kontos abrufen

## Vollständiges Beispiel

```python
from connectonion import Agent, Outlook, Memory

outlook = Outlook()
memory = Memory()

agent = Agent(
    name="email-assistant",
    tools=[outlook, memory],
    system_prompt="You help manage Outlook emails and remember important info."
)

# Various tasks your agent can now do:
agent.input("Check unread emails and summarize them")
agent.input("Send an email to alice@example.com about the project update")
agent.input("Find all emails about the quarterly report")
agent.input("How many unread emails do I have?")
```

## Anpassen

Du musst das Verhalten von Outlook ändern? Kopiere den Quellcode in dein Projekt:

```bash
co copy outlook
```

Importiere dann aus deiner lokalen Kopie:

```python
# from connectonion import Outlook  # Before
from tools.outlook import Outlook    # After - customize freely!
```

## Fehlerbehebung

#### Scopes für Microsoft Mail fehlen

Führ `co auth microsoft` aus

#### Zugangsdaten nicht gefunden

Führ `co auth microsoft` aus

#### Token abgelaufen

Token werden automatisch erneuert. Wenn das Problem bleibt, führ `co auth microsoft` noch einmal aus.

## Verwandte Themen

#### Microsoft-Integration

Vollständige OAuth-Einrichtung und Kalender-Integration

#### Gmail

Gmail-Integration für Google-Nutzer
