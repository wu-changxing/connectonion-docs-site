---
title: "system_reminder: Hinweise für KI-Agenten | ConnectOnion"
description: "Fügt passende Hinweise in Tool-Ergebnisse ein. So nutzt du system_reminder in ConnectOnion, mit Python-Beispielen und Hinweisen zur Konfiguration."
heading: "system_reminder"
lead: "Fügt passende Hinweise in Tool-Ergebnisse ein"
source: "052741f173b3"
anchors: ["what-it-does","example-after-writing-code","quick-start","how-it-works","reminder-categories","reminder-file-format","frontmatter-fields","customizing","design-principles","gentle-not-forceful","contextual-not-spammy","events-used","source"]
---

## Was es macht

Das Plugin `system_reminder` fügt passende Hinweise in Tool-Ergebnisse ein und lenkt so das Verhalten des Agenten, ohne zusätzliche API-Aufrufe.

### Beispiel: nach dem Schreiben von Code

```text
write_file("app.py", code)
    ↓
Result: "File written successfully"
    ↓
With system reminder: "File written successfully

    <system-reminder>
    Consider running tests to verify your changes.
    This is a gentle reminder - ignore if not applicable.
    </system-reminder>"
```

## Schnellstart

```python
from connectonion import Agent
from connectonion.useful_plugins import system_reminder

agent = Agent("assistant", tools=[write_file], plugins=[system_reminder])
```

Du willst es anpassen? Mit [`co copy system_reminder`](/cli) bekommst du eine Kopie zum Bearbeiten, samt den eingebauten Hinweisen.

## So funktioniert es

```
┌─────────────────────────────────────────────┐
│          SYSTEM REMINDER FLOW                │
├─────────────────────────────────────────────┤
│                                             │
│  1. Tool executes (e.g., write_file)        │
│                 ↓                           │
│  2. after_each_tool event fires             │
│                 ↓                           │
│  3. Plugin checks triggers:                 │
│     - tool name matches?                    │
│     - path pattern matches?                 │
│                 ↓                           │
│  4. If match: append system reminder        │
│                 ↓                           │
│  5. LLM sees result + system reminder       │
│                                             │
└─────────────────────────────────────────────┘
```

## Arten von Hinweisen

Nach dem Vorbild von Claude Code gibt es fünf Arten von Systemhinweisen:

| Art | Zweck | Beispiel |
| --- | --- | --- |
| Anstöße für den Ablauf | Sanfte Vorschläge für bewährtes Vorgehen | "Consider running tests" |
| Zustandsmeldungen | Über Zustandsänderungen informieren | "You exited plan mode" |
| Externe Ereignisse | Auf Änderungen von außen reagieren | "File was modified by linter" |
| Nächste Schritte | Zeigen, was als Nächstes zu tun ist | "Verify your implementation" |
| Kontext einfügen | Wichtige Informationen liefern | "This file contains secrets" |

## Format der Hinweisdateien

Jeder Systemhinweis ist eine Markdown-Datei mit YAML-Frontmatter:

```markdown
---
name: test-reminder
triggers:
  - tool: write_file
    path_pattern: "*.py"
---

<system-reminder>
Consider running tests to verify your changes.
This is a gentle reminder - ignore if not applicable.
</system-reminder>
```

### Felder im Frontmatter

| Feld | Erforderlich | Beschreibung |
| --- | --- | --- |
| `name` | Ja | Eindeutige Kennung |
| `triggers` | Ja | Liste der Auslösebedingungen |
| `triggers[].tool` | Nein | Tool-Name, der passen muss |
| `triggers[].path_pattern` | Nein | Glob-Muster für Dateipfade |
| `triggers[].command_pattern` | Nein | Glob-Muster für Befehle |

## Anpassen

Kopiere das Plugin und die eingebauten Hinweise in dein Projekt:

```bash
co copy system_reminder
```

```text
✓ Copied: ./plugins/system_reminder.py
✓ Copied: ./prompts/system-reminders/
```

Dabei entsteht:

```text
./plugins/system_reminder.py
./prompts/system-reminders/
├── test-reminder.md
└── security-warning.md
```

Importiere dann aus deiner lokalen Kopie und füge neue Hinweise hinzu:

```python
from plugins.system_reminder import system_reminder
agent = Agent("assistant", plugins=[system_reminder])
```

## Gestaltungsgrundsätze

### Sanft, nicht mit Druck

- ✓ "Consider running tests"
- ✗ "You MUST run tests now"

### Passend, nicht aufdringlich

Nur auslösen, wenn es wichtig ist, nicht nach jedem Tool-Aufruf

## Verwendete Events

| Event | Handler | Zweck |
| --- | --- | --- |
| `after_each_tool` | inject_reminder | Passenden Hinweis an das Tool-Ergebnis anhängen |

## Quellcode

`connectonion/useful_plugins/system_reminder.py`

```python
# The plugin is just a list of event handlers
system_reminder = [inject_reminder]
```
