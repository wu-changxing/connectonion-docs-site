---
title: "prefer_write_tool: Write-Tool statt bash | ConnectOnion"
description: "Blockiert das Erstellen von Dateien über bash und erinnert beim Lesen sanft an read_file. So nutzt du prefer_write_tool in ConnectOnion, mit Python-Beispielen und Hinweisen zur Konfiguration."
heading: "prefer_write_tool"
lead: "Blockiert das Erstellen von Dateien über bash und erinnert beim Lesen sanft"
source: "88a8c17c3493"
anchors: ["problem","file-creation","file-reading","solution","file-creation-2","file-reading-2","detected-patterns","file-creation-hard-blocked","file-reading-soft-reminder","what-happens","for-file-creation-blocked","for-file-reading-soft-reminder","result","how-it-works","combining-with-toolapproval","order-matters","see-also","toolapproval","permissions-system"]
---

## Das Problem

KI-Modelle nehmen für Dateivorgänge oft bash-Befehle:

### Dateien erstellen

```bash
cat <<EOF > /tmp/my_script.py
import os
print("hello")
EOF
```

### Dateien lesen

```bash
cat config.json
head -n 10 README.md
```

Wer Dateien über bash erstellt, umgeht die Tool-Oberfläche, die Diffs und den Freigabeablauf und bekommt Probleme mit Escaping. Dateien über bash zu lesen funktioniert, aber es fehlen Zeilennummern, Formatierung und die Kontrolle, die `read_file` bietet.

## Die Lösung

Dieses Plugin verfolgt zwei Strategien:

### Dateien erstellen

**Harte Sperre:** löst ValueError aus, der Agent muss das Write- oder Edit-Tool nehmen

### Dateien lesen

**Sanfte Erinnerung:** Der Befehl läuft, danach folgt ein Systemhinweis, der read_file vorschlägt

```python
from connectonion import Agent
from connectonion.useful_plugins import prefer_write_tool

agent = Agent(
    "assistant",
    tools=[bash, read_file, write, edit],
    plugins=[prefer_write_tool]
)
```

## Erkannte Muster

### Dateien erstellen (gesperrt)

- `cat <<EOF > file.py` - Umleitung per Heredoc
- `echo "..." > file.py` - Umleitung der Ausgabe
- `printf "..." > file.py` - Umleitung von printf
- `cmd > ./file` - Umleitung der Ausgabe in einen Pfad
- `cmd >> ./file` - Anhängen an einen Pfad
- `tee file.py` - Befehl tee

### Dateien lesen (sanfte Erinnerung)

- `cat file.txt` - cat allein (ohne Pipe)
- `head file.txt` - erste Zeilen lesen
- `tail file.log` - letzte Zeilen lesen
- `less file.txt` - durch die Datei blättern
- `more file.txt` - durch die Datei blättern

Hinweis: `cat file | grep pattern` (cat mit Pipe) wird nicht erkannt, denn Pipes sind ein legitimer Einsatz von bash.

## Was passiert

### Beim Erstellen von Dateien (gesperrt)

```
Bash file creation blocked.

<system-reminder>
You tried to create a file using bash. This is blocked.

Use the Write tool instead:
  Write(file_path="/path/to/file.py", content="...")

For editing existing files:
  Edit(file_path="/path/to/file.py", old_string="...", new_string="...")
</system-reminder>
```

### Beim Lesen von Dateien (sanfte Erinnerung)

```
[actual command output here]

<system-reminder>
You used bash to read a file. Consider using the read_file tool instead:
  read_file(file_path="/path/to/file.txt")

Why: read_file provides line numbers, proper formatting, and better control.
</system-reminder>
```

### Ergebnis

Das Erstellen von Dateien wird vor der Ausführung gestoppt. Das Lesen läuft normal, mit einem sanften Hinweis auf `read_file`.

## So funktioniert es

Das Plugin exportiert zwei Event-Handler:

`block_bash_file_creation` (`before_each_tool`): erkennt Muster zum Erstellen von Dateien und löst ValueError aus. Beim Lesen von Dateien setzt es ein Flag in der Sitzung.

`remind_read_file` (`after_each_tool`): hängt einen Systemhinweis an die Nachricht mit dem Tool-Ergebnis an, wenn das Flag gesetzt ist.

## Zusammen mit tool_approval

Du kannst beide Plugins zusammen verwenden:

```python
from connectonion.useful_plugins import tool_approval, prefer_write_tool

agent = Agent(
    "assistant",
    tools=[bash, read_file, write, edit],
    plugins=[prefer_write_tool, tool_approval]  # prefer_write_tool first
)
```

### Die Reihenfolge zählt

`prefer_write_tool` sollte zuerst kommen. Dann sperrt es das Erstellen von Dateien, bevor `tool_approval` nach einer Freigabe fragt.

## Siehe auch

### tool_approval

Freigabe für gefährliche Tools im Web

### Berechtigungssystem

Vollständiger Überblick über das Berechtigungssystem
