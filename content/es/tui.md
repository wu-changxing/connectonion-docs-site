---
title: "Componentes TUI para apps de terminal y CLI | ConnectOnion"
description: "Componentes de interfaz de terminal en Python de connectonion.tui: menús de teclado, campos con autocompletado, barras de estado y chat con agentes, con ejemplos ejecutables."
heading: "Componentes de interfaz de terminal (TUI)"
lead: "connectonion.tui es un paquete de Python para crear aplicaciones de terminal interactivas. Incluye menús de teclado, campos de texto con autocompletado, barras de estado y una pantalla de chat para tu agente."
source: "6a50ab8b26e6"
anchors: ["install","quick-start","menu-input-and-status-bar","chat-with-an-agent","architecture","input-components","chat","pick","input","dropdown","display-components","statusbar","footer","divider","utilities","fuzzy-matching","keyboard-input","autocomplete-providers","quick-reference","typescript-tui"]
---

## Instalación

```bash
pip install connectonion
```

Requiere Python 3.11 o posterior. Rich y Textual se instalan con el paquete.

## Inicio rápido

### Menú, campo de texto y barra de estado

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

### Chatear con un agente

```python
from connectonion import Agent
from connectonion.tui import Chat

agent = Agent("assistant")

chat = Chat(
    agent=agent,
    title="Assistant",
    welcome="Ask me anything.",
    hints=["Enter send", "Ctrl+D quit"],
)
chat.run()
```

El agente llama a un modelo, así que primero configura el acceso con el [inicio rápido](/quickstart). Para probar la pantalla sin un modelo, pasa una función `handler` en lugar de un agente:

```python
from connectonion.tui import Chat

Chat(handler=lambda text: f"You said: {text}", title="Echo").run()
```

## Arquitectura

# flujo de datos

```
User Input → TUI Component → Terminal (Rich / Textual) → User
     ↑                                    ↓
     └────────── Keyboard Events ─────────┘
```

`Chat` es una aplicación de **Textual**. Textual dibuja la pantalla completa y gestiona sus eventos de teclado.

`Input`, `pick`, `Dropdown`, `StatusBar`, `Footer` y `Divider` se dibujan con **Rich**. `Input` y `pick` leen las teclas con `read_key`, que pone la terminal en **modo raw**.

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

`Dropdown(max_visible=5)`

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

## ¿Buscas una TUI para TypeScript?

ConnectOnion no ofrece ninguna. Los componentes de esta página son solo para Python.

Para crear una interfaz de terminal en TypeScript, echa un vistazo a [Ink](https://github.com/vadimdemedes/ink) u [OpenTUI](https://opentui.com). Ambos son proyectos independientes.

ConnectOnion sí tiene un [SDK de TypeScript](https://github.com/openonion/connectonion-ts). Conecta aplicaciones de TypeScript con agentes escritos en Python y no incluye componentes de terminal. La [página de connect()](/connect) explica cómo usarlo.
