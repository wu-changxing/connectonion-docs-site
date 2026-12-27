---
title: "Input: campo de texto con autocompletado en terminal | ConnectOnion"
description: "Campo de texto inteligente con autocompletado mediante caracteres de activación. Aprende a usar Input en ConnectOnion con ejemplos en Python y consejos de configuración."
heading: "Input"
lead: "Campo de texto inteligente con autocompletado mediante caracteres de activación"
source: "579b220b1cbe"
anchors: ["quick-start","features","trigger-autocomplete","hints-and-tips","api","styles","modern","minimal","classic","related"]
---

## Inicio rápido

```python
from connectonion.tui import Input

# Simple input
text = Input().run()

# With file autocomplete
from connectonion.tui import FileProvider
text = Input(triggers={"@": FileProvider()}).run()
```

## Funciones

### Autocompletado con activadores

Escribe un carácter de activación para abrir el autocompletado de un proveedor:

```python
from connectonion.tui import Input, FileProvider, StaticProvider

# @ triggers file browser
text = Input(triggers={"@": FileProvider()}).run()
# User types: "edit @src/" → shows file dropdown

# / triggers command palette
commands = StaticProvider([("/today", "/today"), ("/inbox", "/inbox")])
text = Input(triggers={"/": commands}).run()
```

### Pistas y consejos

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

## Estilos

### modern

Indicador en magenta, diseño limpio

### minimal

Lo mínimo, sin adornos

### classic

Estilo de entrada tradicional

## Relacionado

**Proveedores**

Conoce FileProvider y StaticProvider

**Dropdown**

El componente desplegable que usa Input
