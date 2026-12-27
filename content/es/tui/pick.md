---
title: "pick: menú de selección en terminal con Python | ConnectOnion"
description: "Menú de selección única con navegación por teclado. Aprende a usar pick en ConnectOnion con ejemplos en Python y consejos de configuración."
heading: "pick"
lead: "Menú de selección única con navegación por teclado"
source: "3d68aa13ec48"
anchors: ["quick-start","options","simple-list","with-descriptions","with-other-option","keyboard-controls","api","example-output"]
---

## Inicio rápido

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

## Opciones

### Lista sencilla

```python
choice = pick("Select model", ["gpt-4", "claude-3", "gemini"])
# Returns: "gpt-4" (selected string)
```

### Con descripciones

```python
choice = pick("Send email?", [
    ("Yes, send it", "Send immediately"),
    ("Auto approve", "Skip approval for this recipient"),
    ("No", "Cancel"),
])
```

### Con la opción "Other"

```python
choice = pick("Continue?", ["Yes", "No"], other=True)
# Adds "Other..." option for custom text input
```

## Controles de teclado

| Tecla | Acción |
| --- | --- |
| `↑/↓` | Moverse hacia arriba/abajo |
| `1-9` | Seleccionar esa opción |
| `Enter` | Confirmar la selección |
| `Ctrl+C` | Cancelar (lanza KeyboardInterrupt; Esc no se gestiona) |

## API

```python
pick(
    title: str,           # Question to display
    options: list,        # Strings or (label, description) tuples
    other: bool = False,  # Add "Other..." option
    console: Console = None
) -> str                  # Returns selected label
```

## Ejemplo de salida

```
Pick a color

  ❯ 1  Red
    2  Green
    3  Blue

↑↓ navigate  1-9 jump  Enter select
```
