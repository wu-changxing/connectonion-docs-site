# Terminal UI (TUI) Components

connectonion.tui is a Python package for building interactive terminal apps. It has keyboard menus, text input with autocomplete, status bars and a chat screen for your agent.

## Install

```bash
pip install connectonion
```

Requires Python 3.11 or later. Rich and Textual are installed with it.

## Quick Start

### Menu, input and status bar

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

### Chat with an agent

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

The agent calls a model, so set up model access with the [quickstart](/quickstart) first. To try the screen without a model, pass a `handler` function instead of an agent:

```python
from connectonion.tui import Chat

Chat(handler=lambda text: f"You said: {text}", title="Echo").run()
```

## Architecture

```
User Input → TUI Component → Terminal (Rich / Textual) → User
     ↑                                    ↓
     └────────── Keyboard Events ─────────┘
```

`Chat` is a **Textual** app. Textual draws the full screen and handles its keyboard events.

`Input`, `pick`, `Dropdown`, `StatusBar`, `Footer` and `Divider` render with **Rich**. `Input` and `pick` read keys through `read_key`, which puts the terminal in **raw mode**.

## Input Components

Interactive input elements

### Chat

Full chat interface with agent integration

**Usage**: `Chat(agent=agent).run()`

**Import**: `from connectonion.tui import Chat`

### pick

Single-select menu with keyboard navigation

**Usage**: `pick("Select model", ["gpt-4", "claude-3"])`

**Import**: `from connectonion.tui import pick`

### Input

Smart text input with trigger-based autocomplete

**Usage**: `Input(triggers={"@": FileProvider()}).run()`

**Import**: `from connectonion.tui import Input`

### Dropdown

Selection list component for autocomplete menus

**Usage**: `Dropdown(max_visible=5)`

**Import**: `from connectonion.tui import Dropdown`

## Display Components

Visual layout elements

### StatusBar

Powerline-style status bar with colored segments

**Usage**: `StatusBar([("model", "gpt-4", "magenta")])`

**Import**: `from connectonion.tui import StatusBar`

### Footer

Simple footer with tips/hints display

**Usage**: `Footer(["? help", "/ commands"])`

**Import**: `from connectonion.tui import Footer`

### Divider

Simple horizontal line separator

**Usage**: `Divider(width=40)`

**Import**: `from connectonion.tui import Divider`

## Utilities

Helper functions and providers

### fuzzy_match

Fuzzy matching utilities for autocomplete

**Usage**: `fuzzy_match("gp", "gpt-4")`

**Import**: `from connectonion.tui import fuzzy_match`

### getch / read_key

Low-level keyboard input primitives

**Usage**: `key = read_key()  # "up", "down", etc.`

**Import**: `from connectonion.tui import getch, read_key`

### Providers

Data providers for autocomplete (FileProvider, StaticProvider)

**Usage**: `FileProvider(root="src/")`

**Import**: `from connectonion.tui import FileProvider, StaticProvider`

## Quick Reference

| Component | Purpose | Import |
|-----------|---------|--------|
| [Chat](/tui/chat) | Full chat interface with agent | `from connectonion.tui import Chat` |
| [Input](/tui/input) | Text input with autocomplete | `from connectonion.tui import Input` |
| [pick](/tui/pick) | Single-select menu | `from connectonion.tui import pick` |
| [Dropdown](/tui/dropdown) | Dropdown menus | `from connectonion.tui import Dropdown` |
| [StatusBar](/tui/status-bar) | Powerline-style status | `from connectonion.tui import StatusBar` |
| [Footer](/tui/footer) | Footer with help text | `from connectonion.tui import Footer` |
| [Divider](/tui/divider) | Visual dividers | `from connectonion.tui import Divider` |
| [fuzzy](/tui/fuzzy) | Fuzzy matching | `from connectonion.tui import fuzzy_match` |
| [keys](/tui/keys) | Keyboard input | `from connectonion.tui import getch` |
| [providers](/tui/providers) | Autocomplete data sources | `from connectonion.tui import FileProvider` |

<a id="typescript-tui"></a>

## Looking for a TypeScript TUI?

ConnectOnion does not ship one. The components on this page are Python only.

To build a terminal UI in TypeScript, look at [Ink](https://github.com/vadimdemedes/ink) or [OpenTUI](https://opentui.com). Both are separate projects. The [TypeScript TUI guide](/guides/typescript-tui) covers those libraries and the npm connectonion client.

ConnectOnion does have a [TypeScript SDK](https://github.com/openonion/connectonion-ts). It connects TypeScript apps to agents written in Python and has no terminal components. The [connect() page](/connect) shows how to use it.
