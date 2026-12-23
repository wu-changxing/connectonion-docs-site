---
title: "Eingebaute Tools für KI-Agenten | ConnectOnion"
description: "Eingebaute Tools von ConnectOnion: Gmail, Shell, FileTools, BrowserAutomation, Memory, WebFetch, DiffWriter und mehr. Kopiere jedes Tool mit co copy <name> und pass es an dein Projekt an."
heading: "Nützliche Tools"
lead: "Fertige Tools aus connectonion.useful_tools"
source: "3bfbb0f505d2"
anchors: ["quick-usage","email","gmail","outlook","agent-emails","calendar","google-calendar","microsoft-calendar","memory-storage","memory","web","webfetch","system","shell","terminal","productivity","todo-list","developer","filetools","readfile","diff-writer","slash-command","codex","customizing-built-in-tools","building-custom-tools"]
---

## Kurz gezeigt

```python
from connectonion import Agent, Gmail, Memory, WebFetch

gmail = Gmail()
memory = Memory()
web_fetch = WebFetch()

agent = Agent(
    "assistant",
    tools=[gmail, memory, web_fetch]
    # Each public method (search_emails, send, write_memory, fetch, ...) becomes a tool
)

agent.input("Search my emails for invoices from last week")
```

### E-Mail

E-Mails über verschiedene Anbieter senden und empfangen

### Gmail

Vollständige Gmail-Integration mit OAuth

### Outlook

E-Mail-Integration für Microsoft 365

### Agent-E-Mails

Allgemeine E-Mail über SMTP/IMAP

### Kalender

Besprechungen planen und Kalender verwalten

### Google Calendar

Integration für Google Calendar

### Microsoft-Kalender

Integration für den Outlook-Kalender

### Gedächtnis und Speicher

Dauerhaftes Gedächtnis und Wissensspeicher

### Gedächtnis

Dauerhaftes Gedächtnis auf RAG-Basis

### Web

Webinhalte abrufen und damit arbeiten

### WebFetch

Webseiten abrufen und auswerten

### System

System- und Terminal-Operationen

### Shell

Shell-Befehle ausführen

### Terminal

Interaktive Terminal-Sitzungen

### Produktivität

Tools für Aufgaben und Produktivität

### To-do-Liste

Aufgabenverwaltung für Agenten

### Entwicklung

Tools für Entwicklung und Code

### FileTools

Dateien lesen und bearbeiten, mit Sicherheitsprotokoll

### read_file

Jede Datei lesen: Text, Bilder, PDF, PPTX, DOCX, Audio, Video

### Diff Writer

Code-Diffs schreiben

### Slash-Befehl

Eigene CLI-Befehle

### Codex

OpenAI Codex über dessen nativen App-Server steuern, mit Fortsetzen und Freigabe pro Aktion

## Eingebaute Tools anpassen

Du musst ein eingebautes Tool ändern? Kopiere es in dein Projekt:

```bash
# Copy a tool to your project
co copy shell

# Copy multiple tools
co copy shell memory gmail
```

```text
✓ Copied: ./tools/shell.py
✓ Copied: ./tools/memory.py
✓ Copied: ./tools/gmail.py
```

Importiere dann deine lokale Kopie und pass sie an:

```python
# Before (from package)
from connectonion import Shell

# After (from your copy)
from tools.shell import Shell  # Customize freely!
```

Alle Details stehen bei [co copy](/cli).

## Eigene Tools bauen

Jede Python-Funktion kann ein Tool sein. Übergib sie einfach dem Agenten:

```python
def my_custom_tool(query: str) -> str:
    """Search my database for relevant information."""
    return database.search(query)

agent = Agent("assistant", tools=[my_custom_tool])
```

Mehr dazu in der [Doku zu Tools](/tools).
