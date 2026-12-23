---
title: "Berechtigungen für KI-Agenten festlegen | ConnectOnion"
description: "Lege fest, welche Tools und Befehle dein Agent nutzen darf. Einheitliches Berechtigungssystem von ConnectOnion mit Listen für erlaubte und verbotene Aktionen und Freigabeabläufen."
heading: "Berechtigungen"
lead: "Sicherheit und Automatisierung im Gleichgewicht, mit einem einheitlichen Berechtigungssystem"
source: "052c82cd3b2f"
anchors: ["permission-layers","quick-start","unified-permission-structure","config-files-use-bash-pattern","user-facing-config-cohostyaml","runtime-format-internal","tool-level-vs-granular-permissions","critical-difference","configskill-permissions-granular","user-approvals-tool-level","why-tool-level","security","snapshotrestore-preserving-user-approvals","turn-3-user-approves","turn-5-commit-skill","turn-6-continue","security-benefits","1-safe-tools-always-auto-approved","example","2-skills-temporary-scoped-permissions","turn-based","auto-cleanup","secure","4-session-memory-remember-user-decisions","related","skills-plugin","skills-concepts"]
---

## Ebenen der Berechtigungen

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Safe tools - Always auto-approved                        │
│    Any tool NOT in DANGEROUS_TOOLS (read, glob, grep, ls...) │
│    Classification is implicit — safety is the default        │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Config Permissions - Project-level auto-approve         │
│    host.yaml: Bash(git status), write(*.md), etc.          │
│    Stored as: source='config', expires='never'             │
│    Pattern: Bash() → 'bash' with when:{command: '...'}     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. Skills - Temporary scoped permissions (one turn)         │
│    /commit → auto-approve git commands for this turn only  │
│    Stored as: source='skill', expires='turn_end'           │
│    Preserves user approvals via snapshot/restore           │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. User Approvals - Tool-level session memory              │
│    User approves 'bash' once → ALL bash commands allowed   │
│    Stored as: source='user', expires='session_end'         │
│    TOOL-LEVEL: Approving "bash npm" = approve ALL bash     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. Tool Approval - Ask user for dangerous operations       │
│    bash, edit, write → require explicit user approval      │
│    If no permission in unified dict → ask user             │
└─────────────────────────────────────────────────────────────┘
```

## Schnellstart

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools
from connectonion.useful_plugins import skills, tool_approval

file_tools = FileTools()
agent = Agent(
    "assistant",
    tools=[file_tools],
    plugins=[skills, tool_approval]
)

# Safe tools - auto-approved
agent.input("Read the README")
# → read_file auto-approved ✓

# Skills - scoped permissions
# User types: /commit
# → git commands auto-approved for this turn only ✓
# → Turn ends, permissions cleared ✓
```

## Einheitliche Struktur der Berechtigungen

Alle Berechtigungen nutzen dieselbe Struktur mit 4 Feldern, gespeichert in `session['permissions']`

- **allowed**: True/False - Ist dieses Tool erlaubt?
- **source**: "safe" | "skill" | "user"
- **reason**: Verständliche Erklärung für Menschen
- **expires**: "never" | "turn_end" | "session_end"

```python
# Unified permission format - all sources use same structure:
session['permissions'] = {
    "read_file": {
        "allowed": True,
        "source": "safe",
        "reason": "read-only operation",
        "expires": {"type": "never"}
    },
    "bash": {
        "allowed": True,
        "source": "skill",
        "reason": "commit skill (turn 5)",
        "when": {"command": "git *"},  # Granular: only git commands
        "expires": {"type": "turn_end"}
    },
    "write": {
        "allowed": True,
        "source": "user",
        "reason": "approved for session",
        # NO 'when' field → matches ALL write calls (tool-level)
        "expires": {"type": "session_end"}
    }
}
```

## Konfigurationsdateien nutzen das Bash()-Muster

Konfigurationsdateien für Nutzer (`.co/host.yaml`) verwenden ein gut lesbares `Bash()`-Muster, das zur Laufzeit automatisch in das einheitliche Format umgewandelt wird:

### Konfiguration für Nutzer (.co/host.yaml)

```yaml
permissions:
  "Bash(git status)":  # ← Natural pattern
    allowed: true
    source: config
    reason: safe git read
    expires:
      type: never
```

### Laufzeitformat (intern)

```python
session['permissions']['bash'] = {
    "allowed": True,
    "source": "config",
    "reason": "safe git read",
    "when": {"command": "git status"},
    "expires": {"type": "never"}
}
```

**Automatische Umwandlung:** In der Konfiguration schreibst du `Bash(git status)`, zur Laufzeit wird daraus `bash` mit `when:{command: "git status"}`.

## Berechtigungen für ganze Tools oder granular

### Der entscheidende Unterschied

Freigaben des Nutzers gelten **für das ganze Tool**, nicht für einzelne Befehle. Das ist anders als bei Berechtigungen aus Konfiguration oder Skills.

#### Berechtigungen aus Konfiguration und Skills: granular

```python
# Can use 'when' field for parameter matching
session['permissions']['bash'] = {
    "source": "config",
    "when": {"command": "git status"}  # Only "git status"
}
```

#### Freigaben des Nutzers: für das ganze Tool

```python
# When user approves "bash npm install" → Stored as:
session['permissions']['bash'] = {
    "source": "user",
    "reason": "approved for session"
    # NO 'when' field → matches ALL bash commands
}
```

### Warum für das ganze Tool?

- Bequem bei der Entwicklung
- Nicht jeder npm-, pytest- oder git-Befehl muss neu freigegeben werden
- Klare Absicht: „In dieser Sitzung vertraue ich bash“

### Sicherheit

- Die Konfiguration nutzt das granulare Feld 'when'
- Skills nutzen das granulare Feld 'when'
- Freigaben des Nutzers sind einfacher

## Snapshot und Wiederherstellung: Freigaben des Nutzers bewahren

Skills folgen dem Muster **Snapshot → Erteilen → Wiederherstellen**, damit Freigaben des Nutzers nie verloren gehen:

1

### Runde 3: Der Nutzer gibt frei

Der Nutzer gibt `write` für die Sitzung frei (Freigabe für das ganze Tool)

2

### Runde 5: Skill /commit

- 📸 **Snapshot** der aktuellen Berechtigungen (write gesichert)
- ➕ **Erteilen** der Skill-Berechtigungen (bash mit when:{command: "git *"} hinzugefügt)
- ⚡ **Ausführen** der Tools mit den Berechtigungen von Nutzer und Skill
- 🔄 **Wiederherstellen** des Snapshots am Ende der Runde

3

### Runde 6: Weiter geht's

`write` funktioniert weiterhin (Freigabe des Nutzers bleibt erhalten)

`bash` braucht eine Freigabe (Skill-Berechtigungen gelöscht)

```python
# Turn 3: User approved write for session (tool-level)
session['permissions'] = {
    "write": {
        "allowed": True,
        "source": "user",
        "reason": "approved for session",
        # NO 'when' field → all write calls allowed
        "expires": {"type": "session_end"}
    }
}

# Turn 5: User types /commit
# Step 1: Take snapshot
snapshot = deepcopy(session['permissions'])  # write saved ✓

# Step 2: Grant skill permissions (with 'when' field for granular matching)
session['permissions']['bash'] = {
    "allowed": True,
    "source": "skill",
    "reason": "commit skill (turn 5)",
    "when": {"command": "git *"},  # Only git commands
    "expires": {"type": "turn_end"}
}

# During turn 5:
# → git status - auto-approved ✓ (skill permission matches "git *")
# → write("foo.txt") - auto-approved ✓ (user permission, no 'when' field)
# → pytest - BLOCKED ✗ (no permission for pytest)

# Turn 5 ends
# Step 3: Restore snapshot
session['permissions'] = snapshot  # User's write preserved ✓
```

### Vorteile für die Sicherheit

- Skills überschreiben nie die Freigaben des Nutzers
- Skills fügen vorübergehende Berechtigungen hinzu und ersetzen nichts
- Sauberer Lebenszyklus: Snapshot und Wiederherstellung sind vorhersehbar
- Keine Ausweitung der Rechte über Runden hinweg

## 1. Sichere Tools: immer automatisch freigegeben

Es gibt keine ausdrückliche Liste „sicherer“ Tools. Sicher ist der Normalfall. Jedes Tool, das *nicht* in `DANGEROUS_TOOLS` steht, wird automatisch freigegeben:

```python
DANGEROUS_TOOLS = {
    # Shell execution
    'bash', 'shell', 'run', 'run_in_dir',
    # File modification
    'write', 'edit', 'multi_edit',
    # Background tasks
    'run_background',
    # Task control
    'kill_task',
    # External communication
    'send_email', 'post',
    # Deletion
    'delete', 'remove',
}
# Everything else — read, glob, grep, ls, etc. — is auto-approved
```

**Keine Freigabe nötig:** Tools außerhalb von `DANGEROUS_TOOLS` lassen sich immer sicher ausführen.

### Beispiel

```python
agent.input("Find all Python files and read main.py")
# → glob("**/*.py") - auto-approved ✓ (not in DANGEROUS_TOOLS)
# → read("main.py") - auto-approved ✓ (not in DANGEROUS_TOOLS)
```

## 2. Skills: vorübergehende, begrenzte Berechtigungen

Skills geben Tools für eine Runde automatisch frei und räumen danach selbst auf. Ideal für Abläufe wie Git-Commits, Deployments oder Reviews.

### An die Runde gebunden

Berechtigungen gehören zu einer bestimmten Rundennummer

### Automatisches Aufräumen

Werden am Ende der Runde gelöscht

### Sicher

Keine Ausweitung der Rechte über Runden hinweg

[Mehr über Skills →](/useful-plugins/skills)

## 4. Sitzungsgedächtnis: Entscheidungen des Nutzers merken

Wenn du ein Tool freigibst, kannst du die Entscheidung für die Sitzung merken lassen:

```python
agent.input("Run tests")
# → bash approval needed (first time)
# → User approves for "session"
# → Future bash calls auto-approved ✓
```

## Verwandte Themen

### Skills-Plugin

Fertige Abläufe mit automatischen Berechtigungen

### Das Konzept der Skills

Vollständige Dokumentation zu Skills
