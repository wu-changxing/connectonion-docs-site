---
title: "co copy: eingebaute Tools und Plugins kopieren | ConnectOnion"
description: "Kopiere eingebaute Tools, Plugins und Prompt-Vorlagen in dein Projekt, um sie anzupassen, daraus zu lernen oder ihr Verhalten zu debuggen."
heading: "co copy"
lead: "Kopiere eingebaute Tools, Plugins und Prompt-Vorlagen in dein Projekt, um sie anzupassen, daraus zu lernen oder ihr Verhalten zu debuggen."
source: "7087fad52e72"
anchors: ["quick-start","why-copy","add-features","modify-behavior","learn","debug","usage","list-available-items","copy-a-tool","copy-a-plugin","copy-a-prompt-template","copy-multiple-items","custom-destination","force-overwrite","available-tools","available-plugins","plugins-with-prompts","after-copying","update-your-imports","customize-the-code","options","examples","customize-gmail-tool","create-custom-plugin","copy-all-email-tools","available-tui-components","available-prompts","available-trust-policies"]
---

**Schnellstart:** `co copy --list` zeigt, was es gibt. Danach legt `co copy Gmail` ein Tool in dein Projekt.

## Schnellstart

```bash
# See what is available
co copy --list
# Copy a tool
co copy Gmail
# Copy a plugin
co copy re_act
# Copy a prompt template
co copy coding_agent
```

## Warum kopieren?

Die eingebauten Tools funktionieren sofort. Manchmal musst du aber mehr tun:

### Funktionen hinzufügen

Erweitere ein Tool für deinen eigenen Anwendungsfall.

### Verhalten ändern

Ändere, wie ein Tool arbeitet, ohne das ganze Paket zu forken.

### Lernen

Sieh dir an, wie gut getestete Tools gebaut sind.

### Debuggen

Geh Problemen nach, indem du dich durch Quellcode bewegst, den du selbst in der Hand hast.

Mit der Kopie gehört dir der Quellcode ganz.

## Verwendung

### Verfügbares auflisten

```bash
co copy --list
```

```text
                    Available Items to Copy
┏━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ Name                   ┃ Type   ┃ Path                      ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━━━━┩
│ gmail                  │ tool   │ gmail.py                  │
│ memory                 │ tool   │ memory.py                 │
│ shell                  │ tool   │ shell.py                  │
│ ...                    │        │                           │
│ re_act                 │ plugin │ re_act.py                 │
│ shell_approval         │ plugin │ shell_approval.py         │
│ coding_agent           │ prompt │ coding_agent/             │
└────────────────────────┴────────┴───────────────────────────┘
```

### Ein Tool kopieren

```bash
co copy Gmail
```

```text
Creates ./tools/gmail.py in your project.
```

### Ein Plugin kopieren

```bash
co copy re_act
```

```text
Creates ./plugins/re_act.py in your project.
```

### Eine Prompt-Vorlage kopieren

```bash
co copy coding_agent
```

```text
prompts/coding_agent/
├── prompts/
│   ├── main.md           # Core agent behavior
│   └── tools/            # Per-tool guidance
│       ├── shell.md
│       ├── read.md
│       ├── write.md
│       └── todo.md
├── assembler.py          # Prompt assembly utility
└── README.md
```

### Mehreres auf einmal kopieren

```bash
co copy Gmail Shell memory re_act
```

### Eigenes Ziel

```bash
co copy Gmail --path ./my_tools/
```

### Überschreiben erzwingen

```bash
co copy Gmail --force
```

## Verfügbare Tools

| Name | Datei | Beschreibung |
| --- | --- | --- |
| ask_user | ask_user.py | Fragt den Benutzer nach Eingaben, während der Agent läuft |
| bash | bash.py | Führt Bash-Befehle aus (Unix/Mac) |
| diff_writer | diff_writer.py | Bearbeitet Dateien mit Diffs |
| get_emails | get_emails.py | Holt E-Mails aus dem Posteingang |
| gmail | gmail.py | Gmail-Integration (OAuth, senden und empfangen) |
| google_calendar | google_calendar.py | Termine in Google Calendar |
| memory | memory.py | Dauerhaftes Gedächtnis für den Agenten |
| microsoft_calendar | microsoft_calendar.py | Microsoft Calendar |
| outlook | outlook.py | E-Mail mit Outlook/Microsoft |
| send_email | send_email.py | Sendet E-Mails |
| shell | shell.py | Führt Shell-Befehle aus (plattformübergreifend) |
| slash_command | slash_command.py | Erweiterung um eigene Befehle |
| terminal | terminal.py | Interaktive Terminal-Sitzungen |
| todo_list | todo_list.py | Verwaltet Aufgabenlisten |
| web_fetch | web_fetch.py | Tool für Web-Scraping |

## Verfügbare Plugins

| Name | Datei | Beschreibung |
| --- | --- | --- |
| auto_compact | auto_compact.py | Komprimiert den Kontext automatisch, wenn er an die Grenze kommt |
| calendar_plugin | calendar_plugin.py | Integration mit Google Calendar |
| eval | eval.py | Bewertet, ob eine Aufgabe erledigt ist |
| gmail_plugin | gmail_plugin.py | OAuth-Ablauf für Gmail |
| image_result_formatter | image_result_formatter.py | Verarbeitet Base64-Bilder |
| prefer_write_tool | prefer_write_tool.py | Bringt den Agenten dazu, das write-Tool statt der Shell zu nehmen |
| re_act | re_act.py | Prompt-Muster ReAct |
| shell_approval | shell_approval.py | Bestätigung durch den Benutzer für Shell-Befehle |
| skills | skills.py | Findet und lädt Skills automatisch (.co/skills/, .claude/skills/) |
| subagents | subagents.py | Gibt Aufgaben an Subagenten weiter |
| system_reminder | system_reminder.py | Fügt passende Hinweise in Tool-Ergebnisse ein |
| ui_stream | ui_stream.py | Streamt die Ausgabe des Agenten an die Oberfläche |
| ulw | ulw.py | Ultra Light Work: arbeitet selbstständig und ohne Pause weiter |

### Plugins mit Prompts

Einige Plugins bringen Prompt-Dateien mit. Diese werden automatisch mitkopiert:

```bash
co copy system_reminder
```

```text
./plugins/system_reminder.py
./prompts/system-reminders/
├── test-reminder.md
└── security-warning.md
```

## Nach dem Kopieren

### Importe anpassen

```python
# Before (from package)
from connectonion import Gmail

# After (from your copy)
from tools.gmail import Gmail
```

### Den Code anpassen

Jetzt hast du alles in der Hand:

```python
# tools/gmail.py — your copy, modify freely!

class Gmail:
    def send(self, to, subject, body):
        # Add your custom logic here
        self.log_to_my_system(to, subject)  # Your addition
        # ... rest of original code
```

## Optionen

| Option | Kurzform | Beschreibung |
| --- | --- | --- |
| --list | -l | Listet verfügbare Tools und Plugins auf |
| --path | -p | Eigener Zielpfad |
| --force | -f | Überschreibt vorhandene Dateien |

## Beispiele

### Das Gmail-Tool anpassen

```bash
# Copy Gmail tool
co copy gmail

# Edit your copy at tools/gmail.py
```

```python
# agent.py
from tools.gmail import Gmail  # Use your customized version

agent = Agent("emailer", tools=[Gmail()])
```

### Ein eigenes Plugin erstellen

```bash
# Copy re_act as a starting point
co copy re_act

# Modify plugins/re_act.py for your needs
```

### Alle E-Mail-Tools kopieren

```bash
co copy gmail outlook
```

## Verfügbare TUI-Komponenten

| Name | Datei | Beschreibung |
| --- | --- | --- |
| chat | chat.py | Komponente für die Chat-Oberfläche |
| divider | divider.py | Optische Trennlinie |
| dropdown | dropdown.py | Dropdown-Auswahl |
| footer | footer.py | Fußleiste |
| fuzzy | fuzzy.py | Unscharfe Suche |
| input | input.py | Texteingabe |
| keys | keys.py | Verarbeitet Tastenkürzel |
| pick | pick.py | Auswahl aus einer Liste |
| providers | providers.py | Auswahl des Modell-Providers |
| status_bar | status_bar.py | Statusleiste |

## Verfügbare Prompts

| Name | Verzeichnis | Beschreibung |
| --- | --- | --- |
| coding_agent | coding_agent/ | Modulare Prompt-Vorlage für Coding-Assistenten |
| cc_prompt | cc_prompt/ | System-Prompt von Claude Code: 250 Prompt-Bausteine, nach Kategorie geordnet |

## Verfügbare Trust-Richtlinien

| Name | Datei | Beschreibung |
| --- | --- | --- |
| trust/open | open.md | Entwicklung: alle Anfragen erlauben |
| trust/careful | careful.md | Tests: Whitelist, dazu ein LLM für Unbekannte |
| trust/strict | strict.md | Produktion: nur die Whitelist |

Zurück

CLI

co init

Weiter

CLI

co browser
