---
title: "Tastatureingaben im Python-Terminal lesen | ConnectOnion"
description: "Importiere getch und read_key aus connectonion.tui, um Tastendrücke im Terminal zu lesen und Bedienung über die Tastatur zu bauen."
heading: "Tastatureingabe"
lead: "Grundbausteine für Tastatureingaben auf niedriger Ebene"
source: "7cb303061a92"
anchors: ["quick-start","getch","readkey","return-values","example-navigation-loop","platform-support","unixmacos","windows"]
---

## Schnellstart

```python
from connectonion.tui import getch, read_key

# Read single character
ch = getch()  # Blocks until keypress

# Read key with arrow handling
key = read_key()  # Returns 'up', 'down', etc.
```

## getch

Liest ein einzelnes Zeichen, ohne auf Enter zu warten:

```python
from connectonion.tui import getch

ch = getch()
# Returns: 'a', '1', '\r', etc.
```

Funktioniert unter Unix (termios) und Windows (msvcrt).

## read_key

Liest eine Taste und erkennt dabei Pfeiltasten und Escape-Sequenzen:

```python
from connectonion.tui import read_key

key = read_key()
```

### Rückgabewerte

| Eingabe | Rückgabe |
| --- | --- |
| `Arrow Up` | `'up'` |
| `Arrow Down` | `'down'` |
| `Arrow Left` | `'left'` |
| `Arrow Right` | `'right'` |
| `Escape` | `'esc'`, sobald die nächste Taste ankommt |
| `Shift+Tab` | `'shift+tab'` |
| `Paste` | `'paste:'` plus der Text, wenn Bracketed Paste aktiv ist |
| `Enter` | `'\r'` (auch `'\n'` behandeln) |
| Normales Zeichen | Das Zeichen selbst |

## Beispiel: Navigationsschleife

```python
from connectonion.tui import read_key

selected = 0
options = ["Option A", "Option B", "Option C"]

while True:
    key = read_key()

    if key == 'up':
        selected = max(0, selected - 1)
    elif key == 'down':
        selected = min(len(options) - 1, selected + 1)
    elif key in ('\r', '\n'):
        break  # Selected
    elif key == 'esc':
        selected = -1
        break  # Cancelled
```

## Unterstützte Plattformen

### Unix/macOS

Nutzt `termios` + `tty`

### Windows

Nutzt `msvcrt`
