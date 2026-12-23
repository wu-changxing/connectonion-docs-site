---
title: "Interaktive Terminal-Menüs und Abfragen in Python | ConnectOnion"
description: "Bau Auswahlmenüs, Ja/Nein-Abfragen und Autovervollständigung in der Zeile mit den Terminal-Hilfsfunktionen für Agenten."
heading: "Terminal"
lead: "Interaktive Hilfsfunktionen für das Terminal: Auswahlmenüs, Ja/Nein-Abfragen und Autovervollständigung in der Zeile."
source: "91502b212057"
anchors: ["usage","quick-start","pick","yesno","autocomplete","keyboard-controls","customizing"]
---

## Verwendung

Möglichkeit 1: direkt importieren

```python
from connectonion import pick, yes_no, autocomplete
```

Möglichkeit 2: kopieren und anpassen

```bash
co copy terminal
```

```python
from tools.terminal import pick, yes_no, autocomplete  # Your local copy
```

## Schnellstart

```python
from connectonion import pick, yes_no, autocomplete

# Selection menu
choice = pick("Pick a color", ["Red", "Green", "Blue"])

# Yes/No confirmation
ok = yes_no("Are you sure?")

# Inline autocomplete dropdown (you supply the candidates)
files = ["agent.py", "main.py", "utils.py"]
selected = autocomplete(files)
if selected:
    print(f"Selected: {selected}")
```

Du willst es anpassen? Mit [`co copy terminal`](/cli) bekommst du eine Kopie, die du bearbeiten kannst.

## pick()

Einfachauswahl mit Bedienung über die Tastatur.

```python
# List options (press 1, 2, 3 or arrow keys)
choice = pick("Apply this command?", [
    "Yes, apply",
    "Yes for same command",
    "No, tell agent how"
])

# Dict options (returns key)
choice = pick("Continue?", {
    "y": "Yes, continue",
    "n": "No, cancel",
})
```

## yes_no()

Einfache Bestätigung mit Ja oder Nein.

```python
ok = yes_no("Delete this file?")
# Press y → True, n → False
```

## autocomplete()

Dropdown in der Zeile, in dem du dich mit den Pfeiltasten durch eine von dir übergebene Liste bewegst. Es ist eine reine UI-Komponente. Filtern und Suchen ist Sache des Aufrufers.

```python
selected = autocomplete(["agent.py", "main.py", "utils.py"], max_visible=5)
# Arrow keys to navigate, Enter to select
# Returns the chosen string, or None if cancelled (Esc)
```

Kombiniere es mit `connectonion.tui.Input`, wenn du ein Textfeld mit eingebauter Autovervollständigung für Dateien über `@` willst.

## Tastaturbedienung

| Taste | Aktion |
| --- | --- |
| ↑/↓ | Durch die Optionen bewegen (pick, autocomplete) |
| 1-9 / Buchstaben | Schnellauswahl per Taste (pick, Optionen als Liste oder Dict) |
| Enter | Auswahl bestätigen |
| Esc | Abbrechen (nur autocomplete; pick() behandelt Esc nicht, nimm Ctrl+C) |
| Ctrl+C / Ctrl+D | Mit KeyboardInterrupt abbrechen (pick, yes_no) |
| y / n | Direkt antworten (yes_no) |

## Anpassen

Du musst die Terminal-Hilfsfunktionen ändern? Kopiere den Quellcode in dein Projekt:

```bash
co copy terminal
```

Importiere dann aus deiner lokalen Kopie:

```python
# from connectonion import pick, yes_no  # Before
from tools.terminal import pick, yes_no   # After - customize freely!
```
