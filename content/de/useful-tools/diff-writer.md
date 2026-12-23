---
title: "DiffWriter: Datei-Diffs prüfen und freigeben | ConnectOnion"
description: "DiffWriter zeigt vorgeschlagene Dateiänderungen und bittet vor dem Schreiben um eine Freigabe. Eine lokale Kopie bekommst du mit co copy diff_writer."
heading: "DiffWriter"
lead: "Dateien schreiben mit einem Menschen in der Schleife: Diff ansehen und freigeben."
source: "bc80122dad8d"
anchors: ["installation","api","writeagent-path-content","diffpath-content","readpath","approval-options","modes","mode","use-with-agent","feedback-flow","common-use-cases","customizing"]
---

## Installation

```python
from connectonion import DiffWriter

writer = DiffWriter()
```

Du willst es anpassen? Mit [`co copy diff_writer`](/cli) bekommst du eine Kopie, die du bearbeiten kannst.

## API

### write(agent, path, content)

Schreibt Inhalt in eine Datei, mit Anzeige des Diffs und Freigabe des Nutzers. `agent` wird automatisch übergeben, wenn du das als Agent-Tool nutzt. Das LLM sieht diesen Parameter nie.

```python
result = writer.write(agent, "hello.py", "print('hello')")
# Sends a diff preview + approval prompt over agent.io (WebSocket)
# If no io channel is attached, auto-approves and writes immediately
# Returns: "Wrote 15 bytes to hello.py" or a rejection + feedback message
```

### diff(path, content)

Zeigt den Diff, ohne zu schreiben (Vorschaumodus).

```python
diff_text = writer.diff("hello.py", "print('hello')")
# Returns the diff string without writing
```

### read(path)

Liest den Inhalt einer Datei.

```python
content = writer.read("hello.py")
# Returns: "print('hello')"
```

## Optionen bei der Freigabe

Wird in `mode="normal"` eine Dateiänderung vorgeschlagen, sendet DiffWriter eine Diff-Vorschau und eine Freigabefrage über `agent.io` (einen WebSocket-Kanal). Eine eingebaute Abfrage im Terminal gibt es nicht. Das Frontend gestaltet die Oberfläche rund um diese drei Optionen, wie es möchte:

| Option | Wirkung |
| --- | --- |
| "Yes, apply this change" | Diese Änderung übernehmen, bei der nächsten wieder fragen |
| "Yes to all (auto-approve)" | Diese Änderung übernehmen und für den Rest der Sitzung in den Modus `auto` wechseln |
| "No, reject and give feedback" | Ablehnen + Feedback geben, damit der Agent es noch einmal versucht |

Ist kein `io`-Kanal angeschlossen (z. B. außerhalb einer gehosteten Sitzung oder Web-Sitzung), wird der Schreibvorgang ohne Rückfrage automatisch freigegeben.

## Modi

### mode

Drei Berechtigungsmodi, wie beim Umschalten mit Shift+Tab in Claude Code.

```python
# Prompt for every edit (default)
writer = DiffWriter(mode="normal")

# Auto-approve all writes, no prompting
writer = DiffWriter(mode="auto")

# Read-only: preview what would happen, never write
writer = DiffWriter(mode="plan")

# Also configurable: preview_limit (max chars in diff preview, default 2000)
writer = DiffWriter(mode="normal", preview_limit=5000)
```

## Mit einem Agenten verwenden

```python
from connectonion import Agent, DiffWriter

writer = DiffWriter()  # mode="normal" by default
agent = Agent("coder", tools=[writer])

agent.input("create a hello.py file with a hello world function")
# Agent calls write(agent, path, content) — the tool executor injects "agent"
# User sees a diff preview and approves, auto-approves, or rejects with feedback
```

## Ablauf bei Feedback

Wenn der Nutzer eine Änderung ablehnt:

1. Der Nutzer wird gefragt: "What should the agent do instead for hello.py?"
2. Der Nutzer gibt Feedback ein, z. B. "use snake_case for function names"
3. Der Agent bekommt: `"User rejected changes to hello.py. Feedback: use snake_case for function names"`
4. Der Agent kann es mit dem Feedback noch einmal versuchen

## Häufige Anwendungsfälle

```python
# Interactive coding with approval
writer = DiffWriter(mode="normal")
agent = Agent("coder", tools=[writer])

# CI/CD automation - skip prompts
writer = DiffWriter(mode="auto")
agent = Agent("automation", tools=[writer])

# Preview changes only, no writes
diff = writer.diff("config.py", new_config)
print(diff)
```

## Anpassen

Du musst das Verhalten von DiffWriter ändern? Kopiere den Quellcode in dein Projekt:

```bash
co copy diff_writer
```

Importiere dann aus deiner lokalen Kopie:

```python
# from connectonion import DiffWriter  # Before
from tools.diff_writer import DiffWriter  # After - customize freely!
```
