---
title: "Búsqueda aproximada en Python para terminal | ConnectOnion"
description: "Usa fuzzy_match(query, text) para obtener la puntuación y las posiciones de los caracteres que coinciden, y luego highlight_match para resaltarlos en el texto."
heading: "Búsqueda aproximada"
lead: "Utilidades de búsqueda aproximada para el autocompletado"
source: "29d0ce1626d1"
anchors: ["quick-start","fuzzymatch","scoring","examples","highlightmatch","api"]
---

## Inicio rápido

```python
from connectonion.tui import fuzzy_match, highlight_match

# Check if query matches text
matched, score, positions = fuzzy_match("gp", "gpt-4")
# matched: True
# score: 27 (higher = better)
# positions: [0, 1] (matched char indices)
```

## fuzzy_match

Compara la consulta con el texto y asigna una puntuación:

```python
from connectonion.tui import fuzzy_match

matched, score, positions = fuzzy_match(query, text)
```

### Puntuación

| Puntos extra | Descripción |
| --- | --- |
| +1 | Por cada carácter que coincide |
| +10 | Por caracteres consecutivos |
| +5 | Por inicio de palabra (después de `/_-.`) |

### Ejemplos

```python
fuzzy_match("gp", "gpt-4")     # (True, 27, [0, 1])
fuzzy_match("g4", "gpt-4")     # (True, 22, [0, 4])
fuzzy_match("xyz", "gpt-4")    # (False, 0, [])
fuzzy_match("", "anything")    # (True, 0, [])
```

## highlight_match

Resalta con Rich Text los caracteres que coinciden:

```python
from connectonion.tui import highlight_match
from rich.console import Console

console = Console()

# Get match positions
matched, score, positions = fuzzy_match("gp", "gpt-4")

# Create highlighted text
text = highlight_match("gpt-4", positions)
console.print(text)  # "gp" highlighted in magenta
```

## API

```python
fuzzy_match(query: str, text: str) -> tuple[bool, int, list[int]]
# Returns: (matched, score, positions)

highlight_match(text: str, positions: list[int]) -> Text
# Returns: Rich Text with matched chars highlighted
```
