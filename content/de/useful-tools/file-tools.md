---
title: "FileTools: Dateien mit KI-Agenten bearbeiten | ConnectOnion"
description: "Lies und bearbeite Projektdateien mit Lesepflicht vor dem Bearbeiten, Snapshots und Berechtigungen. Mit FileTools(permission=\"read\") gibst du nur Lesezugriff."
heading: "FileTools"
lead: "Dateivorgänge im Stil von Claude Code, mit Lesepflicht vor dem Bearbeiten und Berechtigungen."
source: "3c4cf247e154"
anchors: ["quick-start","key-features","1-read-before-edit-validation","2-stale-read-detection-md5-snapshots","3-write-for-new-files-only","4-permission-modes","api-reference","readfilepath-offsetnone-limitnone","editfilepath-oldstring-newstring-replaceallfalse","multieditfilepath-edits","writepath-content","globpattern-pathnone","greppattern-pathnone","usage-examples","file-editing-agent-with-safety","read-only-documentation-agent","code-generation-agent","backward-compatibility","implementation-details","snapshot-tracking-md5","why-write-enforces-new-file-only","see-also"]
---

## Schnellstart

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools

# Full access (read + write with snapshot tracking)
agent = Agent("coder", tools=[FileTools()])

# Read-only mode
agent = Agent("reader", tools=[FileTools(permission="read")])
```

## Wichtigste Funktionen

### 1. Erst lesen, dann bearbeiten

FileTools merkt sich, welche Dateien gelesen wurden, und verhindert Änderungen ohne vorheriges Lesen:

```python
ft = FileTools()

# This will fail - file not read yet
ft.edit("app.py", "old", "new")
# Error: Read 'app.py' before editing (use read_file first)

# Read first, then edit
ft.read_file("app.py")
ft.edit("app.py", "old", "new")  # ✓ Success
```

### 2. Veralteten Lesestand erkennen (MD5-Snapshots)

Erkennt, wenn eine Datei zwischen Lesen und Bearbeiten von außen geändert wurde:

```python
ft = FileTools()

ft.read_file("config.json")
# ... external process changes config.json ...
ft.edit("config.json", "old", "new")
# Error: 'config.json' changed since last read - re-read it first
```

### 3. write() nur für NEUE Dateien

write() verhindert, dass vorhandene Dateien überschrieben werden:

```python
ft = FileTools()

# Create new file - works
ft.write("new.py", "print('hello')")  # ✓ Success

# Try to overwrite - fails with helpful message
ft.write("new.py", "print('world')")
# Error: File 'new.py' already exists. Use edit() or multi_edit() to modify existing files
```

### 4. Berechtigungsmodi

```python
# Write mode (default) - full access
ft = FileTools(permission="write")
ft.read_file("app.py")    # ✓
ft.edit("app.py", ...)    # ✓
ft.write("new.py", ...)   # ✓

# Read-only mode
ft = FileTools(permission="read")
ft.read_file("app.py")    # ✓
ft.glob("**/*.py")        # ✓
ft.grep("pattern")        # ✓
ft.edit("app.py", ...)    # ✗ Permission denied
ft.write("new.py", ...)   # ✗ Permission denied
```

## API-Referenz

### read_file(path, offset=None, limit=None)

Liest eine Datei mit Zeilennummern. Hält automatisch einen MD5-Snapshot fest.

```python
ft.read_file("app.py")
# Returns: "     1\timport os\n     2\tfrom pathlib import Path..."
# (right-aligned line number + tab + content)

ft.read_file("app.py", offset=10, limit=5)
# Returns: "    10\tdef main():\n    11\t    pass..."
```

### edit(file_path, old_string, new_string, replace_all=False)

Ersetzt einen String in einer Datei. Prüft, ob die Datei vorher gelesen wurde, und erkennt einen veralteten Lesestand.

```python
ft.read_file("app.py")
ft.edit("app.py", "old_function", "new_function")
# ✓ Success - file edited

ft.edit("app.py", "import os", "import sys", replace_all=True)
# ✓ Replaces all occurrences
```

### multi_edit(file_path, edits)

Wendet mehrere Änderungen atomar an. Entweder gelingen alle, oder keine wird übernommen.

```python
ft.read_file("app.py")
ft.multi_edit("app.py", [
    {"old_string": "foo", "new_string": "bar"},
    {"old_string": "hello", "new_string": "world", "replace_all": True}
])
# ✓ Both edits applied atomically
```

### write(path, content)

Erstellt nur NEUE Dateien. Gibt einen Fehler zurück, wenn die Datei existiert.

```python
ft.write("new_module.py", "def hello():\n    print('world')")
# ✓ Creates parent directories automatically
# ✓ Tracks snapshot for subsequent edits
# ✗ Fails if file already exists
```

### glob(pattern, path=None)

Sucht Dateien nach Glob-Muster. Gibt höchstens 100 Ergebnisse zurück.

```python
ft.glob("**/*.py")           # All Python files recursively
ft.glob("src/**/*.tsx")      # All TSX files in src/
ft.glob("*.md", "docs")      # Markdown in docs/ directory
```

### grep(pattern, path=None, ...)

Durchsucht Dateiinhalte mit Regex. Unterstützt mehrere Ausgabemodi.

```python
# Just file paths (default)
ft.grep("TODO", output_mode="files")

# Matching lines with context
ft.grep("class\s+\w+", output_mode="content", context_lines=2)

# Match counts per file
ft.grep("import", output_mode="count")
```

## Anwendungsbeispiele

### Agent, der Dateien sicher bearbeitet

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools

agent = Agent(
    "code-reviewer",
    model="co/gemini-3.7-flash",
    tools=[FileTools()],
    instructions="Review and fix code. Always read files before editing."
)

agent.input("Fix typos in README.md")
```

### Dokumentations-Agent mit reinem Lesezugriff

```python
agent = Agent(
    "doc-analyzer",
    tools=[FileTools(permission="read")],
    instructions="Analyze codebase structure and document findings."
)
```

### Agent, der Code erzeugt

```python
agent = Agent(
    "code-gen",
    tools=[FileTools()],
    instructions="Generate new code files. Use write() for new files, edit() for modifications."
)

agent.input("Create a new FastAPI endpoint for user registration")
```

## Abwärtskompatibilität

Die einzelnen Funktionen gibt es weiterhin ohne den FileTools-Wrapper:

```python
from connectonion.useful_tools import read_file, edit, write, glob, grep

agent = Agent("custom", tools=[read_file, edit, write])
# No state tracking, no read-before-edit enforcement
# write() still prevents overwriting (built into function)
```

## Details zur Umsetzung

### Snapshots verfolgen (MD5)

- Der Hash wird bei `read_file()` berechnet
- Vor `edit()` und `multi_edit()` geprüft
- Nach erfolgreichen Änderungen aktualisiert
- Zuverlässiger als Zeitstempel

### Warum write() nur neue Dateien erlaubt

**Altes Verhalten (entfernt):** Nutzte DiffWriter, zeigte den Diff, bat um eine Freigabe

**Problem:** Zu kompliziert, brauchte agent.io und ergab bei neuen Dateien keinen Sinn

**Neues Verhalten:** Einfache Funktion, die nur erstellt

- Neue Dateien → kein Diff zu zeigen, einfach erstellen
- Vorhandene Dateien → Fehler, der Agent muss `edit()` mit Prüfung nehmen

## Siehe auch

- [DiffWriter](/useful-tools/diff-writer): Andere Art, Dateien zu bearbeiten, mit sichtbaren Diffs (veraltet)
- Shell: Shell-Befehle ausführen
