---
title: "Bash-Befehle mit Python-Agenten ausführen | ConnectOnion"
description: "Übergib bash als Agent-Tool, um Befehle unter Unix oder macOS auszuführen und stdout und stderr als String zurückzubekommen."
heading: "bash"
lead: "Führt Bash-Befehle aus einem Agenten aus. Gibt stdout + stderr als String zurück. Nur für Unix/Mac."
source: "b7f6a5836b29"
anchors: ["quick-start","api-reference","examples","combined-with-filetools","notes"]
---

Der einfachste Weg, einem Agenten Zugriff auf die Shell zu geben: `from connectonion import bash` und als Tool übergeben.

## Schnellstart

```python
from connectonion import Agent, bash

agent = Agent("coder", tools=[bash])

agent.input("run the tests and show failures")
agent.input("install httpx and show the installed version")
agent.input("check git log for last 5 commits")
```

## API-Referenz

```python
bash(command, description="", cwd=".", timeout=120)
```

| Parameter | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| command | str | erforderlich | Bash-Befehl, der ausgeführt wird |
| description | str | "" | Was der Befehl macht (wird dem Nutzer gezeigt). Optional: Ein LLM sollte es ausfüllen, direkte Aufrufer (Skripte, `remote.call`, `co call`) dürfen es weglassen |
| cwd | str | "." | Arbeitsverzeichnis |
| timeout | int | 120 | Sekunden bis zum Timeout; Werte des Aufrufers werden eingehalten |

## Beispiele

```python
from connectonion import bash

# Basic commands
bash("git status", "Check git status")
bash("python --version", "Check Python version")

# Working directory
bash("npm install", "Install packages", cwd="/path/to/project")
bash("pytest -v", "Run tests", cwd="./my-module")

# Longer timeout
bash("co ai 'complete the browser workflow'", "Run sub-agent", timeout=7200)

# Direct call — returns output string
result = bash("git log --oneline -5", "Recent commits")
print(result)
```

## Zusammen mit FileTools

Ein häufiges Paar: FileTools zum Lesen und Bearbeiten, bash zum Ausführen:

```python
from connectonion import Agent, bash
from connectonion.useful_tools.file_tools import FileTools

agent = Agent("coder", tools=[FileTools(), bash])

agent.input("read main.py, fix the import error, then run it to verify")
```

### Hinweise

- Die Ausgabe wird bei 10.000 Zeichen abgeschnitten, damit das Token-Limit nicht überläuft
- stdout und stderr stehen zusammen im zurückgegebenen String
- Exit-Codes ungleich null stehen in der Ausgabe (`Exit code: 1`)
- Bei einem Timeout wird `subprocess.TimeoutExpired` ausgelöst, was die Agent-Ausführung als Fehler festhält
- Nur für Unix/Mac. Plattformübergreifend nimmst du [Shell](/useful-tools/shell)
