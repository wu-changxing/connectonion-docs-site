---
title: "shell_approval: Shell-Befehle freigeben | ConnectOnion"
description: "Verlangt die Freigabe des Nutzers, bevor Shell-Befehle ausgeführt werden. So nutzt du shell_approval in ConnectOnion, mit Python-Beispielen und Hinweisen zur Konfiguration."
heading: "shell_approval"
lead: "Verlangt die Freigabe des Nutzers, bevor Shell-Befehle ausgeführt werden"
source: "7087af252890"
anchors: ["what-it-does","auto-approves-safe-commands","asks-approval-for-other-commands","quick-start","safe-commands-auto-approved","file-operations","git-read-only","system-info","approval-options","how-it-works","events-used","source"]
---

## Was es macht

Bevor Shell-Befehle ausgeführt werden, macht dieses Plugin Folgendes:

### Gibt sichere Befehle automatisch frei

Befehle, die nur lesen, wie `ls`, `cat` und `git status`, laufen ohne Rückfrage.

### Fragt bei anderen Befehlen nach einer Freigabe

Befehle, die Dateien ändern, Pakete installieren oder Nebenwirkungen haben, muss der Nutzer bestätigen.

## Schnellstart

```python
from connectonion import Agent
from connectonion.useful_plugins import shell_approval

def run_command(command: str) -> str:
    """Execute a shell command."""
    import subprocess
    return subprocess.check_output(command, shell=True).decode()

agent = Agent("devops", tools=[run_command], plugins=[shell_approval])

agent.input("List files then delete test.txt")
```

```text
[Tool: run_command("ls")]  # Auto-approved (safe)
file1.txt  test.txt  readme.md

┌─ Shell Command ────────────────────┐
│ rm test.txt                        │
└────────────────────────────────────┘
Execute this command?
> Yes, execute
> Auto approve 'rm' in this session
> Skip, let agent figure it out
> Stop, tell agent what I want
```

Du willst es anpassen? Mit [`co copy shell_approval`](/cli) bekommst du eine Kopie, die du bearbeiten kannst.

## Sichere Befehle (automatisch freigegeben)

Diese Befehle lesen nur und werden automatisch freigegeben:

### Dateivorgänge

- `ls`, `ll`
- `cat`, `head`, `tail`
- `less`, `more`
- `find`, `fd`
- `grep`, `rg`
- `tree`, `wc`

### Git (nur lesen)

- `git status`
- `git log`
- `git diff`
- `git show`
- `git branch`
- `git remote`

### Systeminformationen

- `pwd`, `whoami`
- `env`, `printenv`
- `uname`, `hostname`
- `df`, `du`, `free`
- `ps`, `top`
- `which`, `file`

## Optionen bei der Freigabe

Wenn du nach einer Freigabe gefragt wirst, hast du diese Möglichkeiten:

- **1.**: **Yes, execute** Genau diesen Befehl ausführen
- **2.**: **Auto approve '{cmd}'** Alle Befehle automatisch freigeben, die so beginnen (z. B. alle `rm`-Befehle in dieser Sitzung)
- **3.**: **Skip, let agent figure it out** Sanfte Ablehnung: Dieser Tool-Aufruf wird übersprungen, die Schleife läuft weiter, und der Agent wird angehalten, dich nach deinem Wunsch zu fragen
- **4.**: **Stop, tell agent what I want** Harte Ablehnung: Du wirst sofort nach Feedback gefragt, und die aktuelle Gruppe von Tools wird angehalten

## So funktioniert es

```python
@before_each_tool
def _check_approval(agent):
    pending = agent.current_session.get('pending_tool')
    if not pending:
        return

    # Only check bash/shell tools
    if pending['name'] not in ('bash', 'shell', 'run', 'run_in_dir'):
        return

    command = pending['arguments'].get('command', '')
    base_cmd = command.strip().split()[0] if command.strip() else ''

    # Skip if this command type was auto-approved
    approved_cmds = agent.current_session.get('shell_approved_cmds', set())
    if base_cmd in approved_cmds:
        return

    # Skip if safe read-only command
    if _is_safe(command):
        return

    # Show command and ask for approval
    choice = pick("Execute this command?", [
        "Yes, execute",
        f"Auto approve '{base_cmd}' in this session",
        "Skip, let agent figure it out",
        "Stop, tell agent what I want",
    ])

    if choice == "Yes, execute":
        return
    elif choice.startswith("Auto approve"):
        agent.current_session.setdefault('shell_approved_cmds', set()).add(base_cmd)
        return
    elif choice.startswith("Skip"):
        raise ValueError(f"User rejected command '{base_cmd}'.")  # soft reject, loop continues
    else:
        feedback = input("What do you want the agent to do instead? ")
        raise ValueError(f"User feedback: {feedback}")
```

## Verwendete Events

| Event | Handler | Zweck |
| --- | --- | --- |
| `before_each_tool` | _check_approval | Vor Shell-Befehlen prüfen und nachfragen |

## Quellcode

`connectonion/useful_plugins/shell_approval.py`

```python
# The plugin is just a list with one event handler
shell_approval = [before_each_tool(_check_approval)]
```
