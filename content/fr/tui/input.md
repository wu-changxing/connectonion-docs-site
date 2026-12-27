---
title: "Input : saisie avec autocomplétion en Python | ConnectOnion"
description: "Saisie de texte intelligente, avec autocomplétion par déclencheurs. Apprenez à utiliser Input dans ConnectOnion, avec des exemples Python et des conseils de configuration."
heading: "Input"
lead: "Saisie de texte intelligente, avec autocomplétion par déclencheurs"
source: "579b220b1cbe"
anchors: ["quick-start","features","trigger-autocomplete","hints-and-tips","api","styles","modern","minimal","classic","related"]
---

## Démarrage rapide

```python
from connectonion.tui import Input

# Simple input
text = Input().run()

# With file autocomplete
from connectonion.tui import FileProvider
text = Input(triggers={"@": FileProvider()}).run()
```

## Fonctionnalités

### Autocomplétion par déclencheur

Tapez un caractère déclencheur pour activer l’autocomplétion d’un fournisseur :

```python
from connectonion.tui import Input, FileProvider, StaticProvider

# @ triggers file browser
text = Input(triggers={"@": FileProvider()}).run()
# User types: "edit @src/" → shows file dropdown

# / triggers command palette
commands = StaticProvider([("/today", "/today"), ("/inbox", "/inbox")])
text = Input(triggers={"/": commands}).run()
```

### Astuces et conseils

```python
text = Input(
    hints=["/ commands", "@ files", "Enter submit"],
    tips=["Try /today for briefing", "Join Discord!"],
    divider=True,
).run()
```

## API

```python
Input(
    prompt: str = None,       # Custom prompt text
    triggers: dict = None,    # {char: Provider} for autocomplete
    hints: list[str] = None,  # Always-visible hints
    tips: list[str] = None,   # Rotating tips
    divider: bool = False,    # Add horizontal dividers
    max_visible: int = 8,     # Max dropdown items
    console: Console = None,
    style: str = "modern",    # "modern", "minimal", "classic"
    on_special_key: Callable = None,  # Called on Shift+Tab; return True to consume
).run() -> str
```

## Styles

### modern

Invite magenta, design épuré

### minimal

Le strict minimum, sans décoration

### classic

Style de saisie traditionnel

## Voir aussi

**Providers**

Découvrir FileProvider et StaticProvider

**Dropdown**

Le composant de liste déroulante utilisé par Input
