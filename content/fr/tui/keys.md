---
title: "Lire les touches du clavier en Python (terminal) | ConnectOnion"
description: "Importez getch et read_key depuis connectonion.tui pour lire les touches dans le terminal et créer des interactions au clavier."
heading: "Saisie clavier"
lead: "Primitives de bas niveau pour lire le clavier"
source: "7cb303061a92"
anchors: ["quick-start","getch","readkey","return-values","example-navigation-loop","platform-support","unixmacos","windows"]
---

## Démarrage rapide

```python
from connectonion.tui import getch, read_key

# Read single character
ch = getch()  # Blocks until keypress

# Read key with arrow handling
key = read_key()  # Returns 'up', 'down', etc.
```

## getch

Lit un seul caractère sans attendre Entrée :

```python
from connectonion.tui import getch

ch = getch()
# Returns: 'a', '1', '\r', etc.
```

Fonctionne sous Unix (termios) comme sous Windows (msvcrt).

## read_key

Lit une touche en gérant les flèches et les séquences d’échappement :

```python
from connectonion.tui import read_key

key = read_key()
```

### Valeurs renvoyées

| Entrée | Renvoie |
| --- | --- |
| `Arrow Up` | `'up'` |
| `Arrow Down` | `'down'` |
| `Arrow Left` | `'left'` |
| `Arrow Right` | `'right'` |
| `Escape` | `'esc'`, à l’arrivée de la touche suivante |
| `Shift+Tab` | `'shift+tab'` |
| `Paste` | `'paste:'` suivi du texte, quand le mode bracketed paste est activé |
| `Enter` | `'\r'` (gérez aussi `'\n'`) |
| Caractère ordinaire | Le caractère |

## Exemple : boucle de navigation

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

## Plateformes prises en charge

### Unix/macOS

Utilise `termios` + `tty`

### Windows

Utilise `msvcrt`
