---
title: "pick: Auswahlmenü im Python-Terminal | ConnectOnion"
description: "Einfachauswahl mit Bedienung über die Tastatur. So nutzt du pick in ConnectOnion, mit Python-Beispielen und Hinweisen zur Konfiguration."
heading: "pick"
lead: "Einfachauswahl mit Bedienung über die Tastatur"
source: "3d68aa13ec48"
anchors: ["quick-start","options","simple-list","with-descriptions","with-other-option","keyboard-controls","api","example-output"]
---

## Schnellstart

```python
from connectonion.tui import pick

choice = pick("Pick a color", ["Red", "Green", "Blue"])
# Press 1 → "Red", 2 → "Green", 3 → "Blue"
# Or use arrow keys + Enter
```

```text
Pick a color

  ❯ 1  Red
    2  Green
    3  Blue

↑↓ navigate  1-9 jump  Enter select
```

## Optionen

### Einfache Liste

```python
choice = pick("Select model", ["gpt-4", "claude-3", "gemini"])
# Returns: "gpt-4" (selected string)
```

### Mit Beschreibungen

```python
choice = pick("Send email?", [
    ("Yes, send it", "Send immediately"),
    ("Auto approve", "Skip approval for this recipient"),
    ("No", "Cancel"),
])
```

### Mit der Option "Other"

```python
choice = pick("Continue?", ["Yes", "No"], other=True)
# Adds "Other..." option for custom text input
```

## Tastaturbedienung

| Taste | Aktion |
| --- | --- |
| `↑/↓` | Nach oben/unten bewegen |
| `1-9` | Diese Option auswählen |
| `Enter` | Auswahl bestätigen |
| `Ctrl+C` | Abbrechen (löst KeyboardInterrupt aus; Esc wird nicht behandelt) |

## API

```python
pick(
    title: str,           # Question to display
    options: list,        # Strings or (label, description) tuples
    other: bool = False,  # Add "Other..." option
    console: Console = None
) -> str                  # Returns selected label
```

## Beispielausgabe

```
Pick a color

  ❯ 1  Red
    2  Green
    3  Blue

↑↓ navigate  1-9 jump  Enter select
```
