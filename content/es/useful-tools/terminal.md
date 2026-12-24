---
title: "Menús interactivos de terminal en Python | ConnectOnion"
description: "Crea menús de selección, preguntas de sí o no y autocompletado en línea con las utilidades de Terminal disponibles para los agentes."
heading: "Terminal"
lead: "Utilidades interactivas de terminal: menús de selección, preguntas de sí o no y autocompletado en línea."
source: "91502b212057"
anchors: ["usage","quick-start","pick","yesno","autocomplete","keyboard-controls","customizing"]
---

## Uso

Opción 1: importar directamente

```python
from connectonion import pick, yes_no, autocomplete
```

Opción 2: copiar y personalizar

```bash
co copy terminal
```

```python
from tools.terminal import pick, yes_no, autocomplete  # Your local copy
```

## Inicio rápido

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

¿Quieres personalizarlo? Ejecuta [`co copy terminal`](/cli) para obtener una copia editable.

## pick()

Menú de selección única con navegación por teclado.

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

Confirmación sencilla de sí o no.

```python
ok = yes_no("Delete this file?")
# Press y → True, n → False
```

## autocomplete()

Menú desplegable en línea con navegación por flechas sobre una lista que tú proporcionas. Es un componente puramente visual: el filtrado y la búsqueda quedan a cargo de quien lo llama.

```python
selected = autocomplete(["agent.py", "main.py", "utils.py"], max_visible=5)
# Arrow keys to navigate, Enter to select
# Returns the chosen string, or None if cancelled (Esc)
```

Combínalo con `connectonion.tui.Input` para tener un campo de texto con autocompletado de archivos integrado, que se activa con `@`.

## Controles de teclado

| Tecla | Acción |
| --- | --- |
| ↑/↓ | Moverse por las opciones (pick, autocomplete) |
| 1-9 / letras | Selección rápida por tecla (pick, opciones en lista o diccionario) |
| Enter | Confirmar la selección |
| Esc | Cancelar (solo autocomplete; pick() no gestiona Esc, usa Ctrl+C) |
| Ctrl+C / Ctrl+D | Cancelar con KeyboardInterrupt (pick, yes_no) |
| y / n | Responder directamente (yes_no) |

## Personalización

¿Necesitas modificar las utilidades de terminal? Copia el código fuente en tu proyecto:

```bash
co copy terminal
```

Después impórtalas desde tu copia local:

```python
# from connectonion import pick, yes_no  # Before
from tools.terminal import pick, yes_no   # After - customize freely!
```
