---
title: "pick : un menu de sélection de terminal en Python | ConnectOnion"
description: "Menu à choix unique avec navigation au clavier. Apprenez à utiliser pick dans ConnectOnion, avec des exemples Python et des conseils de configuration."
heading: "pick"
lead: "Menu à choix unique avec navigation au clavier"
source: "d49e678727a7"
anchors: ["quick-start","options","simple-list","with-descriptions","with-other-option","keyboard-controls","api","example-output"]
---

## Démarrage rapide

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

## Options

### Liste simple

```python
choice = pick("Select model", ["gpt-4", "claude-3", "gemini"])
# Returns: "gpt-4" (selected string)
```

### Avec descriptions

```python
choice = pick("Send email?", [
    ("Yes, send it", "Send immediately"),
    ("Auto approve", "Skip approval for this recipient"),
    ("No", "Cancel"),
])
```

### Avec une option « Other »

```python
choice = pick("Continue?", ["Yes", "No"], other=True)
# Adds "Other..." option for custom text input
```

## Commandes au clavier

| Touche | Action |
| --- | --- |
| `↑/↓` | Monter/descendre |
| `1-9` | Aller directement à une option |
| `Enter` | Confirmer la sélection |
| `Ctrl+C` | Annuler (lève KeyboardInterrupt ; Échap n’est pas pris en charge) |

## API

```python
pick(
    title: str,           # Question to display
    options: list,        # Strings or (label, description) tuples
    other: bool = False,  # Add "Other..." option
    console: Console = None
) -> str                  # Returns selected label
```

## Exemple de résultat

```
Pick a color

  ❯ 1  Red
    2  Green
    3  Blue

↑↓ navigate  1-9 jump  Enter select
```
