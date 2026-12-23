---
title: "pick: menu de seleção no terminal em Python | ConnectOnion"
description: "Menu de seleção única com navegação pelo teclado. Aprenda a usar o pick no ConnectOnion com exemplos em Python e orientações de configuração."
heading: "pick"
lead: "Menu de seleção única com navegação pelo teclado"
source: "d49e678727a7"
anchors: ["quick-start","options","simple-list","with-descriptions","with-other-option","keyboard-controls","api","example-output"]
---

## Início rápido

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

## Opções

### Lista simples

```python
choice = pick("Select model", ["gpt-4", "claude-3", "gemini"])
# Returns: "gpt-4" (selected string)
```

### Com descrições

```python
choice = pick("Send email?", [
    ("Yes, send it", "Send immediately"),
    ("Auto approve", "Skip approval for this recipient"),
    ("No", "Cancel"),
])
```

### Com a opção "Other"

```python
choice = pick("Continue?", ["Yes", "No"], other=True)
# Adds "Other..." option for custom text input
```

## Controles do teclado

| Tecla | Ação |
| --- | --- |
| `↑/↓` | Navegar para cima/para baixo |
| `1-9` | Ir direto para a opção |
| `Enter` | Confirmar a seleção |
| `Ctrl+C` | Cancelar (lança KeyboardInterrupt; Esc não é tratado) |

## API

```python
pick(
    title: str,           # Question to display
    options: list,        # Strings or (label, description) tuples
    other: bool = False,  # Add "Other..." option
    console: Console = None
) -> str                  # Returns selected label
```

## Exemplo de saída

```
Pick a color

  ❯ 1  Red
    2  Green
    3  Blue

↑↓ navigate  1-9 jump  Enter select
```
