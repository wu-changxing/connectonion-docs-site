---
title: "Gmail-Integration für Python-KI-Agenten | ConnectOnion"
description: "Lies, durchsuche, ordne und analysiere Gmail-Nachrichten mit einem Agent-Tool oder kopiere die Implementierung in dein Projekt und pass sie an."
heading: "Gmail"
lead: "Gib deinen Agenten vollen Zugriff auf Gmail. E-Mails lesen, suchen, ordnen und analysieren."
source: "b0cba9d448ca"
anchors: ["usage","quick-start","setup","from-the-terminal","agent-methods","reading-emails","readinboxlast10-unreadfalse","listinboxlast10-unreadfalse","getsentemailsmaxresults10","getallemailsmaxresults50","getemailbodyemailid","getemailattachmentsemailid","search","listsearchquery-maxresults10","searchemailsquery-maxresults10","actions","markreademailid","markunreademailid","archiveemailemailid","staremailemailid","labels","getlabels","addlabelemailid-label","getemailswithlabellabel-maxresults10","stats","countunread","crm-features","getallcontactsmaxemails500","analyzecontactemail-maxemails50","complete-example","customizing","troubleshooting","missing-gmailreadonly-scope","credentials-not-found"]
---

## Verwendung

Möglichkeit 1: direkt importieren

```python
from connectonion import Gmail

agent = Agent("assistant", tools=[Gmail()])
```

Möglichkeit 2: kopieren und anpassen

```bash
co copy gmail
```

```python
from tools.gmail import Gmail  # Your local copy
```

## Schnellstart

```python
from connectonion import Agent, Gmail

gmail = Gmail()
agent = Agent("assistant", tools=[gmail])

agent.input("Show me my recent emails")
agent.input("Find emails from alice@example.com")
```

## Einrichtung

Melde dich bei Google an:

```bash
co auth google
```

Dein Agent kann jetzt Gmail lesen und verwalten.

**Konto wechseln?** Führ `co auth google` noch einmal aus, um ein anderes Google-Konto zu verbinden.

## Im Terminal

Dasselbe Konto ist nur einen Befehl entfernt: [co gmail](/cli/gmail) baut auf diesem Tool auf. Damit kannst du lesen, antworten, senden und suchen, ohne einen Agenten zu schreiben:

```bash
co gmail
co gmail read 3
co gmail reply 3 "Sounds good."
co gmail search "from:alice@example.com is:unread"
```

Listen sind nummeriert, und die Nummern beziehen sich auf deine letzte Liste. Bei Ausgabe in eine Pipe stehen die vollständigen Nachrichten-IDs dabei.

## Methoden für Agenten

### E-Mails lesen

#### read_inbox(last=10, unread=False)

E-Mails aus dem Posteingang lesen

- `last` - Anzahl der E-Mails (Standard: 10)
- `unread` - Nur ungelesene E-Mails (Standard: False)

#### list_inbox(last=10, unread=False)

Ruft dasselbe ab wie `read_inbox`, gibt aber eine Liste von **Dicts** (id, sender, subject, date, unread) statt formatiertem Text zurück. Aus dieser Form baut `co gmail` seine Tabelle, und sie ist die richtige, wenn du die Daten verarbeiten statt anzeigen willst.

- `last` - Anzahl der E-Mails (Standard: 10)
- `unread` - Nur ungelesene E-Mails (Standard: False)

#### get_sent_emails(max_results=10)

E-Mails abrufen, die du gesendet hast

#### get_all_emails(max_results=50)

E-Mails aus allen Ordnern abrufen (Posteingang, Gesendet, Archiv)

#### get_email_body(email_id)

Vollständigen Inhalt einer E-Mail abrufen

#### get_email_attachments(email_id)

Anhänge auflisten (Dateiname, Größe)

### Suche

#### list_search(query, max_results=10)

Dieselbe Gmail-Suchsyntax wie bei `search_emails`, gibt aber eine Liste von **Dicts** (id, sender, subject, date, unread) zurück. Diese strukturierten Ergebnisse kannst du filtern, sortieren oder direkt an `get_email_body()` weitergeben.

#### search_emails(query, max_results=10)

Mit der Suchsyntax von Gmail suchen

Beispiele für Suchanfragen:

- "from:alice@example.com"
- "subject:meeting"
- "is:unread has:attachment"
- "after:2024/01/01 before:2024/06/01"

### Aktionen

#### mark_read(email_id)

E-Mail als gelesen markieren

#### mark_unread(email_id)

E-Mail als ungelesen markieren

#### archive_email(email_id)

E-Mail archivieren (aus dem Posteingang entfernen)

#### star_email(email_id)

E-Mail mit einem Stern markieren

### Labels

#### get_labels()

Alle Gmail-Labels auflisten

#### add_label(email_id, label)

Einer E-Mail ein Label geben

#### get_emails_with_label(label, max_results=10)

E-Mails mit einem bestimmten Label abrufen

### Statistik

#### count_unread()

Ungelesene E-Mails zählen

### CRM-Funktionen

#### get_all_contacts(max_emails=500)

Alle eindeutigen Kontakte aus E-Mails auslesen

- Schnelles Auslesen per Regex
- Gibt eine Liste von Kontakten mit E-Mail-Adresse und Name zurück

#### analyze_contact(email, max_emails=50)

Einen bestimmten Kontakt mit einem LLM analysieren

- Liefert Kontext zur Beziehung, Themen, Muster und Tags
- Beispiel: `gmail.analyze_contact("alice@example.com")`

## Vollständiges Beispiel

```python
from connectonion import Agent, Gmail, Memory

gmail = Gmail()
memory = Memory()

agent = Agent(
    name="email-assistant",
    tools=[gmail, memory],
    system_prompt="You help manage emails and remember important info."
)

# Various tasks your agent can now do:
agent.input("Check unread emails and save important deadlines to memory")
agent.input("Archive all newsletter emails from this week")
agent.input("Find all emails from alice@example.com about the project")
agent.input("Who are my top 10 most frequent contacts?")
agent.input("Analyze my relationship with bob@company.com")
```

## Anpassen

Du musst das Verhalten von Gmail ändern? Kopiere den Quellcode in dein Projekt:

```bash
co copy gmail
```

Importiere dann aus deiner lokalen Kopie:

```python
# from connectonion import Gmail  # Before
from tools.gmail import Gmail      # After - customize freely!
```

## Fehlerbehebung

#### Scope gmail.readonly fehlt

Führ `co auth google` aus

#### Zugangsdaten nicht gefunden

Führ `co auth google` aus
