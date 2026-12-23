---
title: "Skills für KI-Agenten: Abläufe per Slash-Befehl | ConnectOnion"
description: "ConnectOnion Skills: wiederverwendbare Abläufe als /slash-Befehle mit automatisch begrenzten Tool-Berechtigungen. Kompatibel mit Claude Code. Kopiere Skills mit co copy ship-feature und starte sie mit /skill-name."
heading: "Skills"
lead: "Fertige Abläufe, deren Berechtigungen per Snapshot gesichert und wiederhergestellt werden"
source: "f68821263866"
anchors: ["quick-start","what-skills-do","instant-invocation","snapshotrestore","security","unified-permission-structure","snapshotrestore-flow","snapshot","grant","execute","restore","result-user-approvals-never-lost","example-skill","permission-patterns","exact-match","wildcard-args","command-prefix","tool-name","security-model-one-turn-only","turn-based-expiration","creating-skills","project-level-coskills","user-level-coskills","related","permissions","skills-concepts"]
---

## Schnellstart

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools
from connectonion.useful_plugins import skills, tool_approval

file_tools = FileTools()
agent = Agent(
    "assistant",
    tools=[file_tools],
    plugins=[skills, tool_approval]  # skills must come before tool_approval
)

# User types: /commit
# → Skills plugin loads commit skill
# → Takes snapshot of current permissions
# → Grants temporary git permissions
# → Agent executes with auto-approved tools
# → Restores snapshot when turn ends
```

## Was Skills tun

### Sofortiger Aufruf

/command wird in @after_user_input erkannt, ganz ohne Umweg über das LLM

### Snapshot und Wiederherstellung

Bewahrt Freigaben des Nutzers und erteilt zugleich vorübergehende Berechtigungen

### Sicherheit

Berechtigungen werden am Ende der Runde automatisch gelöscht

## Einheitliche Struktur der Berechtigungen

Skills nutzen dieselbe Struktur mit 4 Feldern wie alle anderen Quellen für Berechtigungen:

- **allowed**: True - Das Tool ist erlaubt
- **source**: "skill" - Stammt aus dem Aufruf eines Skills
- **reason**: "commit skill (turn 5)"
- **expires**: {"type": "turn_end"}

```python
# Skills grant permissions like this:
session['permissions']['Bash(git status)'] = {
    'allowed': True,
    'source': 'skill',
    'reason': 'commit skill (turn 5)',
    'expires': {'type': 'turn_end'}
}
```

## Ablauf von Snapshot und Wiederherstellung

Skills bewahren die Freigaben des Nutzers mit dem Muster **Snapshot → Erteilen → Wiederherstellen**:

1

### 📸 Snapshot

Bevor der Skill Berechtigungen erhält, wird der aktuelle Stand gesichert:

snapshot = deepcopy(session['permissions'])

2

### ➕ Erteilen

Die Berechtigungen des Skills kommen zu den vorhandenen hinzu:

session['permissions']['Bash(git *)'] = {...}

3

### ⚡ Ausführen

Der Agent läuft mit den Berechtigungen von Nutzer und Skill zugleich

4

### 🔄 Wiederherstellen

Am Ende der Runde wird der Snapshot wiederhergestellt:

session['permissions'] = snapshot

### Ergebnis: Freigaben des Nutzers gehen nie verloren

- Freigaben des Nutzers für die Sitzung überstehen jeden Skill-Aufruf
- Skill-Berechtigungen werden sauber hinzugefügt und entfernt
- Berechtigungen vermischen sich nicht zwischen den Runden
- Vorhersehbarer, testbarer Lebenszyklus der Berechtigungen

## Beispiel-Skill

```yaml
---
name: commit
description: Create git commits with good messages
tools:
  - Bash(git status)
  - Bash(git diff *)
  - Bash(git commit *)
  - Bash(git add *)
  - read_file
  - glob
---

Create a well-formatted git commit for staged changes.

1. Check status: `git status`
2. Review changes: `git diff --staged`
3. Create commit with descriptive message
```

Der Nutzer tippt: `/commit` → git-Befehle automatisch freigegeben → Commit erstellt → Berechtigungen wiederhergestellt

## Muster für Berechtigungen

Skills unterstützen flexible Muster für Tool-Berechtigungen:

### Genaue Übereinstimmung

`Bash(git status)`

Passt nur auf "git status"

### Beliebige Argumente

`Bash(git diff *)`

Jeder Befehl mit git diff

### Befehlspräfix

`Bash(git *)`

Alle git-Befehle

### Tool-Name

`read_file`

Jeder Aufruf von read_file

```yaml
tools:
  - Bash(git status)         # Exact: only "git status"
  - Bash(git diff *)         # Wildcard: any git diff command
  - Bash(git *)              # Prefix: all git commands
  - read_file                # Tool name (any arguments)
  - glob                     # Tool name
  - grep                     # Tool name
```

## Sicherheitsmodell: nur eine Runde

### Ablauf nach Runden

Runde 3: Der Nutzer gibt write für die Sitzung frei (für das ganze Tool)

permissions['write'] = {source: 'user', expires: 'session_end'}

- Runde 5: Skill /commit aufgerufen
- → Snapshot erstellt (write gesichert)
- → Erteilt: permissions['bash'] = {source: 'skill', when: {command: 'git *'}, expires: 'turn_end'}

- Während Runde 5:
- → git status ✓ (Skill-Berechtigung mit when:{command: 'git *'})
- → write("foo.txt") ✓ (Berechtigung des Nutzers, für das ganze Tool)

- Runde 5 endet (@on_complete):
- → Snapshot wiederherstellen
- → bash-Berechtigungen gelöscht ✓
- → write bleibt erhalten ✓

- Runde 6: normaler Betrieb
- → bash-Befehle brauchen eine Freigabe ✗
- → write funktioniert weiterhin ✓

## Skills erstellen

### Für ein Projekt (.co/skills/)

```bash
mkdir -p .co/skills/deploy
cat > .co/skills/deploy/SKILL.md <<'EOF'
---
name: deploy
description: Deploy to PyPI
tools:
  - Bash(pytest *)
  - Bash(python -m build)
  - Bash(python -m twine *)
---

Deploy package to PyPI after running tests.

1. Run tests to ensure quality
2. Build the package
3. Upload to PyPI
EOF
```

### Für den Nutzer (~/.co/skills/)

```bash
mkdir -p ~/.co/skills/review
cat > ~/.co/skills/review/SKILL.md <<'EOF'
---
name: review
description: Code review workflow
tools:
  - Bash(git diff *)
  - Bash(git log *)
  - read_file
  - glob
  - grep
---

Review recent code changes and provide feedback.

1. Check recent commits
2. Review diffs
3. Identify issues and suggestions
EOF
```

## Verwandte Themen

### Berechtigungen

Vollständiger Überblick über das Berechtigungssystem

### Das Konzept der Skills

Ausführliche Dokumentation zu Skills
