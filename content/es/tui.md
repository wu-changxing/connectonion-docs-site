---
title: "Componentes TUI en Python para apps de CLI | ConnectOnion"
description: "Crea una interfaz de terminal en Python con connectonion.tui. Prueba ejemplos ejecutables de menús de teclado, autocompletado, barras de estado y chat interactivo con agentes."
heading: "Componentes TUI"
lead: "Crea aplicaciones interactivas de línea de comandos en Python con connectonion.tui. Empieza con un menú de teclado, añade autocompletado a un campo de texto o abre un chat con un agente."
source: "38aa57426a5d"
anchors: ["quick-start","architecture","input-components","chat","pick","input","dropdown","display-components","statusbar","footer","divider","utilities","fuzzy-matching","keyboard-input","autocomplete-providers","quick-reference"]
---

## Inicio rápido

```python
from connectonion.tui import pick, Input, StatusBar
from rich.console import Console

console = Console()

# Single-select menu
choice = pick("Select model:", ["gpt-4", "claude-3", "gemini-pro"])

# Text input with file autocomplete
from connectonion.tui import FileProvider
text = Input(triggers={"@": FileProvider()}).run()

# Status bar
status = StatusBar([
    ("model", "gpt-4", "magenta"),
    ("tokens", "1.2k", "green"),
])
console.print(status.render())
```

## Arquitectura

# flujo de datos

```
User Input → TUI Component → Terminal (Rich) → User
     ↑                              ↓
     └──── Keyboard Events ────────┘
```

Los componentes usan **Rich** para dibujar en la terminal, el **modo raw** para capturar el teclado y los **códigos ANSI** para los estilos.

## Componentes de entrada

Elementos de entrada interactivos

### Chat

`Chat`

Interfaz de chat completa con integración de agentes

`Chat(agent=agent).run()`

### pick

`pick`

Menú de selección única con navegación por teclado

`pick("Select model", ["gpt-4", "claude-3"])`

### Input

`Input`

Campo de texto inteligente con autocompletado mediante caracteres de activación

`Input(triggers={"@": FileProvider()}).run()`

### Dropdown

`Dropdown`

Componente de lista de selección para menús de autocompletado

`Dropdown(items, max_visible=5)`

## Componentes de visualización

Elementos visuales de la interfaz

### StatusBar

`StatusBar`

Barra de estado al estilo Powerline con segmentos de color

`StatusBar([("model", "gpt-4", "magenta")])`

### Footer

`Footer`

Pie sencillo que muestra consejos y pistas

`Footer(["? help", "/ commands"])`

### Divider

`Divider`

Separador sencillo en forma de línea horizontal

`Divider(width=40)`

## Utilidades

Funciones auxiliares y proveedores

### Búsqueda aproximada

`fuzzy_match`

Utilidades de búsqueda aproximada para el autocompletado

`fuzzy_match("gp", "gpt-4")`

### Entrada de teclado

`getch / read_key`

Funciones de bajo nivel para leer el teclado

`key = read_key() # "up", "down", etc.`

### Proveedores de autocompletado

`Providers`

Proveedores de datos para el autocompletado (FileProvider, StaticProvider)

`FileProvider(root="src/")`

## Referencia rápida

| Componente | Propósito | Importación |
| --- | --- | --- |
| [Chat](/tui/chat) | Interfaz de chat completa con un agente | `from connectonion.tui import Chat` |
| [Input](/tui/input) | Campo de texto con autocompletado | `from connectonion.tui import Input` |
| [pick](/tui/pick) | Menú de selección única | `from connectonion.tui import pick` |
| [Dropdown](/tui/dropdown) | Menús desplegables | `from connectonion.tui import Dropdown` |
| [StatusBar](/tui/status-bar) | Barra de estado al estilo Powerline | `from connectonion.tui import StatusBar` |
| [Footer](/tui/footer) | Pie con texto de ayuda | `from connectonion.tui import Footer` |
| [Divider](/tui/divider) | Separadores visuales | `from connectonion.tui import Divider` |
| [fuzzy](/tui/fuzzy) | Búsqueda aproximada | `from connectonion.tui import fuzzy_match` |
| [keys](/tui/keys) | Entrada de teclado | `from connectonion.tui import getch` |
| [providers](/tui/providers) | Fuentes de datos para el autocompletado | `from connectonion.tui import FileProvider` |
