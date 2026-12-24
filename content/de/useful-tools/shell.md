---
title: "Shell-Befehle mit Python-Agenten ausführen | ConnectOnion"
description: "Führ mit Shell Befehle in einem Arbeitsverzeichnis und mit selbst gewähltem Timeout aus. Läuft die Zeit ab, wird subprocess.TimeoutExpired ausgelöst."
heading: "Shell"
lead: "Tool zum Ausführen von Shell-Befehlen."
source: "6e3cabf6ce71"
anchors: ["usage","installation","api","runcommand","runindircommand-directory","use-with-agent","common-use-cases","customizing"]
---

## Verwendung

Möglichkeit 1: direkt importieren

```python
from connectonion import Shell

agent = Agent("coder", tools=[Shell()])
```

Möglichkeit 2: kopieren und anpassen

```bash
co copy shell
```

```python
from tools.shell import Shell  # Your local copy
```

## Installation

```python
from connectonion import Shell

shell = Shell()
```

Du willst es anpassen? Mit [`co copy shell`](/cli) bekommst du eine Kopie, die du bearbeiten kannst.

## API

### run(command)

Führt einen Shell-Befehl aus und gibt die Ausgabe zurück.

```python
result = shell.run("ls -la")
# Returns: "total 12\ndrwxr-xr-x  8 user staff..."

result = shell.run("git status")
# Returns: "On branch main\nnothing to commit..."

result = shell.run("python --version")
# Returns: "Python 3.11.0"
```

Übergib bei lang laufender Arbeit `timeout=<seconds>`. Der Wert wird eingehalten, ohne versteckte Obergrenze von zehn Minuten. Läuft die Zeit ab, wird `subprocess.TimeoutExpired` ausgelöst.

### run_in_dir(command, directory)

Führt einen Befehl in einem bestimmten Verzeichnis aus.

```python
result = shell.run_in_dir("npm install", "/path/to/project")
# Returns: "added 100 packages..."

result = shell.run_in_dir("pytest", "/path/to/tests")
# Returns: "5 passed in 0.5s"
```

## Mit einem Agenten verwenden

```python
from connectonion import Agent, Shell

shell = Shell()
agent = Agent("coder", tools=[shell])

agent.input("list all python files in current directory")
# Agent runs: shell.run("ls *.py")

agent.input("run the tests")
# Agent runs: shell.run("pytest")

agent.input("install requests package")
# Agent runs: shell.run("pip install requests")
```

## Häufige Anwendungsfälle

```python
# Git operations
shell.run("git status")
shell.run("git add .")
shell.run("git commit -m 'update'")

# Package management
shell.run("pip install requests")
shell.run("npm install express")

# Build and test
shell.run("pytest")
shell.run("npm run build")

# System info
shell.run("pwd")
shell.run("whoami")
shell.run("df -h")
```

## Anpassen

Du musst das Verhalten von Shell ändern? Kopiere den Quellcode in dein Projekt:

```bash
co copy shell
```

Importiere dann aus deiner lokalen Kopie:

```python
# from connectonion import Shell  # Before
from tools.shell import Shell      # After - customize freely!
```
