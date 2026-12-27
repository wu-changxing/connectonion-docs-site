---
title: "Ler teclas no terminal com Python | ConnectOnion"
description: "Importe getch e read_key de connectonion.tui para ler as teclas pressionadas no terminal e criar interações controladas pelo teclado."
heading: "Entrada do teclado"
lead: "Primitivas de baixo nível para ler o teclado"
source: "7cb303061a92"
anchors: ["quick-start","getch","readkey","return-values","example-navigation-loop","platform-support","unixmacos","windows"]
---

## Início rápido

```python
from connectonion.tui import getch, read_key

# Read single character
ch = getch()  # Blocks until keypress

# Read key with arrow handling
key = read_key()  # Returns 'up', 'down', etc.
```

## getch

Lê um único caractere sem esperar por Enter:

```python
from connectonion.tui import getch

ch = getch()
# Returns: 'a', '1', '\r', etc.
```

Funciona no Unix (termios) e no Windows (msvcrt).

## read_key

Lê uma tecla e trata as sequências de setas e de escape:

```python
from connectonion.tui import read_key

key = read_key()
```

### Valores de retorno

| Entrada | Retorna |
| --- | --- |
| `Arrow Up` | `'up'` |
| `Arrow Down` | `'down'` |
| `Arrow Left` | `'left'` |
| `Arrow Right` | `'right'` |
| `Escape` | `'esc'`, quando a próxima tecla chega |
| `Shift+Tab` | `'shift+tab'` |
| `Paste` | `'paste:'` mais o texto, quando o bracketed paste está ativado |
| `Enter` | `'\r'` (trate `'\n'` também) |
| Caractere comum | O próprio caractere |

## Exemplo: loop de navegação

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

## Plataformas compatíveis

### Unix/macOS

Usa `termios` + `tty`

### Windows

Usa `msvcrt`
