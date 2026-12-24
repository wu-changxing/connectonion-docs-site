---
title: "Menus e prompts interativos no terminal em Python | ConnectOnion"
description: "Crie menus de seleção, perguntas de sim ou não e autocompletar inline com os utilitários de Terminal disponíveis para agentes."
heading: "Terminal"
lead: "Utilitários interativos de terminal: menus de seleção, perguntas de sim ou não e autocompletar inline."
source: "91502b212057"
anchors: ["usage","quick-start","pick","yesno","autocomplete","keyboard-controls","customizing"]
---

## Uso

Opção 1: importar diretamente

```python
from connectonion import pick, yes_no, autocomplete
```

Opção 2: copiar e personalizar

```bash
co copy terminal
```

```python
from tools.terminal import pick, yes_no, autocomplete  # Your local copy
```

## Início rápido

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

Quer personalizar? Execute [`co copy terminal`](/cli) para ter uma cópia editável.

## pick()

Menu de seleção única com navegação pelo teclado.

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

Confirmação simples de sim ou não.

```python
ok = yes_no("Delete this file?")
# Press y → True, n → False
```

## autocomplete()

Menu suspenso inline, com navegação pelas setas em uma lista que você fornece. É só um componente de interface: a filtragem e a busca ficam por conta de quem chama.

```python
selected = autocomplete(["agent.py", "main.py", "utils.py"], max_visible=5)
# Arrow keys to navigate, Enter to select
# Returns the chosen string, or None if cancelled (Esc)
```

Combine com `connectonion.tui.Input` para ter um campo de texto com autocompletar de arquivos já integrado, acionado por `@`.

## Controles do teclado

| Tecla | Ação |
| --- | --- |
| ↑/↓ | Navegar pelas opções (pick, autocomplete) |
| 1-9 / letras | Seleção rápida por tecla (pick, opções em lista ou dict) |
| Enter | Confirmar a seleção |
| Esc | Cancelar (só autocomplete: pick() não trata Esc, use Ctrl+C) |
| Ctrl+C / Ctrl+D | Cancelar com KeyboardInterrupt (pick, yes_no) |
| y / n | Responder diretamente (yes_no) |

## Personalização

Precisa modificar os utilitários de terminal? Copie o código-fonte para o seu projeto:

```bash
co copy terminal
```

Depois importe da sua cópia local:

```python
# from connectonion import pick, yes_no  # Before
from tools.terminal import pick, yes_no   # After - customize freely!
```
