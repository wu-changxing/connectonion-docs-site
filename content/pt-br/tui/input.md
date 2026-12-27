---
title: "Input: entrada de texto no terminal em Python | ConnectOnion"
description: "Entrada de texto inteligente, com autocompletar acionado por gatilhos. Aprenda a usar o Input no ConnectOnion com exemplos em Python e orientações de configuração."
heading: "Input"
lead: "Entrada de texto inteligente, com autocompletar acionado por gatilhos"
source: "579b220b1cbe"
anchors: ["quick-start","features","trigger-autocomplete","hints-and-tips","api","styles","modern","minimal","classic","related"]
---

## Início rápido

```python
from connectonion.tui import Input

# Simple input
text = Input().run()

# With file autocomplete
from connectonion.tui import FileProvider
text = Input(triggers={"@": FileProvider()}).run()
```

## Recursos

### Autocompletar por gatilho

Digite um caractere de gatilho para ativar o autocompletar de um provedor:

```python
from connectonion.tui import Input, FileProvider, StaticProvider

# @ triggers file browser
text = Input(triggers={"@": FileProvider()}).run()
# User types: "edit @src/" → shows file dropdown

# / triggers command palette
commands = StaticProvider([("/today", "/today"), ("/inbox", "/inbox")])
text = Input(triggers={"/": commands}).run()
```

### Dicas e orientações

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

Prompt magenta, visual limpo

### minimal

Só o essencial, sem decoração

### classic

Estilo de entrada tradicional

## Relacionados

**Provedores**

Conheça FileProvider e StaticProvider

**Dropdown**

O componente de menu suspenso usado pelo Input
