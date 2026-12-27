---
title: "Leer el teclado en la terminal con Python | ConnectOnion"
description: "Importa getch y read_key de connectonion.tui para leer las teclas pulsadas en la terminal y crear interacciones con el teclado."
heading: "Entrada de teclado"
lead: "Funciones de bajo nivel para leer el teclado"
source: "7cb303061a92"
anchors: ["quick-start","getch","readkey","return-values","example-navigation-loop","platform-support","unixmacos","windows"]
---

## Inicio rápido

```python
from connectonion.tui import getch, read_key

# Read single character
ch = getch()  # Blocks until keypress

# Read key with arrow handling
key = read_key()  # Returns 'up', 'down', etc.
```

## getch

Lee un solo carácter sin esperar a Enter:

```python
from connectonion.tui import getch

ch = getch()
# Returns: 'a', '1', '\r', etc.
```

Funciona tanto en Unix (termios) como en Windows (msvcrt).

## read_key

Lee una tecla e interpreta las flechas y las secuencias de escape:

```python
from connectonion.tui import read_key

key = read_key()
```

### Valores de retorno

| Entrada | Devuelve |
| --- | --- |
| `Arrow Up` | `'up'` |
| `Arrow Down` | `'down'` |
| `Arrow Left` | `'left'` |
| `Arrow Right` | `'right'` |
| `Escape` | `'esc'`, cuando llega la tecla siguiente |
| `Shift+Tab` | `'shift+tab'` |
| `Paste` | `'paste:'` más el texto, si el modo bracketed paste está activado |
| `Enter` | `'\r'` (gestiona también `'\n'`) |
| Carácter normal | El carácter |

## Ejemplo: bucle de navegación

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

## Plataformas compatibles

### Unix/macOS

Usa `termios` + `tty`

### Windows

Usa `msvcrt`
