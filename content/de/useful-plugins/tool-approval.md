---
title: "tool_approval: Tool-Freigabe im Web für Agenten | ConnectOnion"
description: "Freigabe für gefährliche Tools im Web, per WebSocket. So nutzt du tool_approval in ConnectOnion, mit Python-Beispielen und Hinweisen zur Konfiguration."
heading: "tool_approval"
lead: "Freigabe für gefährliche Tools im Web, per WebSocket"
source: "3bae4d0c8b78"
anchors: ["quick-start","lifecycle","rejection-modes","rejectsoft-skip","rejecthard-stop","tool-classification","safe-tools-no-approval","dangerous-tools-require-approval","unknown-tools","config-based-auto-approval","configuration-example","pattern-types","simple-tool-name","exact-bash-command","wildcard-bash-command","parameter-matching","priority-order","bash-command-chain-permissions","all-permitted","partial-permission","supported-syntax","security","client-protocol","server-sends","client-responds","approval-scopes","see-also","permissions-system","skills-plugin","shellapproval"]
---

## Schnellstart

```python
from connectonion import Agent, bash
from connectonion.useful_plugins import tool_approval

agent = Agent("assistant", tools=[bash], plugins=[tool_approval])
agent.io = my_websocket_io  # Required for web mode

agent.input("Install dependencies")
# → Client receives: {"type": "approval_needed", "tool": "bash", "arguments": {"command": "npm install"}}
# → Client responds: {"approved": true, "scope": "session"}
# ✓ bash approved (session)
```

## Lebenszyklus

```
User sends prompt
    ↓
Agent calls LLM
    ↓
LLM returns tool_calls batch: [bash("npm install"), write("config.json"), bash("npm build")]
    ↓
tool_executor iterates sequentially:
    ↓
┌─ Tool #1: bash("npm install")
│   before_each_tool fires → check_approval()
│   → Is it safe? No (bash is DANGEROUS)
│   → Already approved for session? No
│   → Send to client:
│       {
│         "type": "approval_needed",
│         "tool": "bash",
│         "arguments": {"command": "npm install"},
│         "batch_remaining": [
│           {"tool": "write", "arguments": "{...}"},
│           {"tool": "bash", "arguments": "{\"command\": \"npm build\"}"}
│         ]
│       }
│   → BLOCK — wait for client response
│   ↓
│   Client responds: {"approved": true, "scope": "session"}
│   → Execute bash("npm install")
│   → Save "bash" as session-approved
│
├─ Tool #2: write("config.json")
│   before_each_tool fires → check_approval()
│   → Is it safe? No (write is DANGEROUS)
│   → Send approval_needed (batch_remaining: [bash(...)])
│   → Client responds: {"approved": false, "mode": "reject_soft"}
│   → Skip this tool, continue to next
│
├─ Tool #3: bash("npm build")
│   before_each_tool fires → check_approval()
│   → bash is session-approved → skip approval, execute immediately
│
└─ Done. Return results to LLM.
```

## Arten der Ablehnung

Wenn der Client ein Tool ablehnt, bestimmt das Feld `mode`, wie es weitergeht:

### reject_soft (überspringen)

Dieses Tool wird übersprungen, die Agent-Schleife läuft weiter. Das LLM bekommt den Hinweis, den Nutzer nach seinem Wunsch zu fragen.

```json
{"approved": false, "mode": "reject_soft", "feedback": "Don't write that file"}
```

- Das aktuelle Tool wird übersprungen (löst ValueError aus)
- Das nächste Tool der Gruppe läuft normal weiter
- Das LLM bekommt: "User rejected tool 'write'. Feedback: Don't write that file\n\n[System reminder: Ask the user...]"

### reject_hard (anhalten)

Dieses Tool UND alle übrigen Tools der Gruppe werden übersprungen. Die Agent-Schleife hält an und wartet auf eine neue Nutzereingabe.

```json
{"approved": false, "mode": "reject_hard", "feedback": "Wrong approach entirely"}
```

- Das aktuelle Tool wird übersprungen (löst ValueError aus)
- Das Flag `stop_signal` wird in der Sitzung gesetzt
- Alle übrigen Tools der Gruppe werden automatisch abgelehnt
- Die Agent-Schleife hält an. Das LLM bekommt KEINE weitere Runde
- Der Nutzer muss eine neue Nachricht senden, damit es weitergeht

Standard, wenn `mode` nicht angegeben ist: `reject_hard`

## Einteilung der Tools

### Sichere Tools (keine Freigabe)

Vorgänge, die nur lesen und nie einen Zustand ändern:

read, read_file, glob, grep, search list_files, get_file_info, task, load_guide enter_plan_mode, exit_plan_mode, write_plan task_output, ask_user

### Gefährliche Tools (Freigabe nötig)

Vorgänge, die Dateien ändern oder Nebenwirkungen haben können:

bash, shell, run, run_in_dir write, edit, multi_edit run_background, kill_task send_email, post, delete, remove

### Unbekannte Tools

Tools, die in keiner der beiden Listen stehen, gelten als sicher (keine Freigabe nötig).

## Automatische Freigabe über die Konfiguration

Gib sichere Befehle in `host.yaml` dauerhaft automatisch frei. Berechtigungen aus der Konfiguration laufen nie ab und gelten für alle Sitzungen.

### Beispielkonfiguration

```yaml
# .co/host.yaml
permissions:
  # Simple tool name - matches any call
  "read_file":
    allowed: true
    source: config
    reason: safe read operation
    expires:
      type: never

  # Exact bash command
  "Bash(git status)":
    allowed: true
    source: config
    reason: safe git read
    expires:
      type: never

  # Wildcard - matches command prefix
  "Bash(git diff *)":
    allowed: true
    source: config
    reason: safe git diff
    expires:
      type: never

  # Parameter matching - file pattern
  "write":
    allowed: true
    source: config
    reason: safe doc edits
    when:
      file_path: "*.md"
    expires:
      type: never
```

### Arten von Mustern

#### Einfacher Tool-Name

Passt auf jeden Aufruf des Tools

`"read_file"`

#### Genauer Bash-Befehl

Passt nur auf genau diesen Befehl

`"Bash(git status)"`

#### Bash-Befehl mit Platzhalter

Passt auf den Anfang des Befehls

`"Bash(git diff *)"`

#### Abgleich von Parametern

Nutzt das Feld 'when' für eine genaue Steuerung

`when: {file_path: "*.md"}`

### Rangfolge

1. 1.
   **Sichere Tools** - Immer freigegeben (jedes Tool, das nicht in DANGEROUS_TOOLS steht)
2. 2.
   **Berechtigungen aus der Konfiguration** - Aus host.yaml geladen (`source: config`)
3. 3.
   **Berechtigungen aus Skills** - Vorübergehend, auf die Runde begrenzt (`source: skill`)
4. 4.
   **Freigaben für die Sitzung** - Vom Nutzer für die Sitzung freigegeben (`source: user`)
5. 5.
   **Freigabe zur Laufzeit** - Den Nutzer fragen (wenn nichts davon passt)

## Berechtigungen für Ketten von Bash-Befehlen

Befehlsketten werden mit **bashlex** geparst und geprüft. ALLE Befehle müssen erlaubt sein.

### Alles erlaubt

```yaml
# Config:
permissions:
  "Bash(pwd)": {allowed: true}
  "Bash(ls *)": {allowed: true}

# Command:
pwd && ls -F

# Result: Auto-approved ⚡
```

### Nur teilweise erlaubt

```yaml
# Config:
permissions:
  "Bash(pwd)": {allowed: true}
  # rm is NOT whitelisted

# Command:
pwd && rm -rf /

# Result: Requires approval ⚠️
```

### Unterstützte Syntax

| Syntax | Beispiel | Erkannte Befehle |
| --- | --- | --- |
| `&&` | `pwd && ls` | `["pwd", "ls"]` |
| `\|\|` | `test -f file \|\| echo no` | `["test", "echo"]` |
| `\|` | `cat file \| grep test` | `["cat", "grep"]` |
| `;` | `echo a; echo b` | `["echo", "echo"]` |

#### Sicherheit

**Whitelist zuerst:** Ein gefährlicher Befehl = die ganze Kette wird abgelehnt.

# ❌ ABGELEHNT, obwohl pwd sicher ist pwd && rm -rf /

## Protokoll für Clients

### Der Server sendet

```json
{
  "type": "approval_needed",
  "tool": "bash",
  "arguments": {"command": "npm install"},
  "batch_remaining": [{"tool": "write", "arguments": "..."}]
}
```

### Der Client antwortet

```json
{"approved": true, "scope": "once"}
```

```json
{"approved": true, "scope": "session"}
```

```json
{"approved": false, "mode": "reject_soft", "feedback": "Use yarn instead"}
```

```json
{"approved": false, "mode": "reject_hard", "feedback": "Wrong approach"}
```

### Geltungsbereich der Freigabe

| Bereich | Verhalten |
| --- | --- |
| `once` | Nur diesen Aufruf freigeben |
| `session` | Für den Rest der Sitzung freigeben (im Arbeitsspeicher abgelegt) |

## Siehe auch

### Berechtigungssystem

Vollständiger Überblick über das Berechtigungssystem

### Skills-Plugin

Fertige Abläufe mit begrenzten Berechtigungen

### shell_approval

Freigabe für Shell-Befehle im Terminal
