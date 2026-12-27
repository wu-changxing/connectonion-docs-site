---
title: "TUI-Komponenten für Terminal- und CLI-Apps | ConnectOnion"
description: "Python-Komponenten für Terminal-Oberflächen aus connectonion.tui: Tastaturmenüs, Eingaben mit Autovervollständigung, Statusleisten und Agenten-Chat, mit lauffähigen Beispielen."
heading: "Komponenten für Terminal-Oberflächen (TUI)"
lead: "connectonion.tui ist ein Python-Paket für interaktive Terminal-Apps. Es enthält Tastaturmenüs, Texteingaben mit Autovervollständigung, Statusleisten und eine Chat-Oberfläche für deinen Agenten."
source: "6a50ab8b26e6"
anchors: ["install","quick-start","menu-input-and-status-bar","chat-with-an-agent","architecture","input-components","chat","pick","input","dropdown","display-components","statusbar","footer","divider","utilities","fuzzy-matching","keyboard-input","autocomplete-providers","quick-reference","typescript-tui"]
---

## Installation

```bash
pip install connectonion
```

Benötigt Python 3.11 oder neuer. Rich und Textual werden mitinstalliert.

## Schnellstart

### Menü, Eingabe und Statusleiste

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

### Mit einem Agenten chatten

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

Der Agent ruft ein Modell auf. Richte deshalb zuerst mit dem [Schnellstart](/quickstart) den Modellzugang ein. Um die Oberfläche ohne Modell auszuprobieren, übergib statt eines Agenten eine `handler`-Funktion:

```python
from connectonion.tui import Chat

Chat(handler=lambda text: f"You said: {text}", title="Echo").run()
```

## Architektur

# Datenfluss

```
User Input → TUI Component → Terminal (Rich / Textual) → User
     ↑                                    ↓
     └────────── Keyboard Events ─────────┘
```

`Chat` ist eine **Textual**-App. Textual zeichnet den ganzen Bildschirm und verarbeitet die Tastaturereignisse.

`Input`, `pick`, `Dropdown`, `StatusBar`, `Footer` und `Divider` werden mit **Rich** dargestellt. `Input` und `pick` lesen Tasten über `read_key`, das das Terminal in den **Raw Mode** versetzt.

## Eingabekomponenten

Interaktive Elemente für Eingaben

### Chat

`Chat`

Vollständige Chat-Oberfläche mit Anbindung an einen Agenten

`Chat(agent=agent).run()`

### pick

`pick`

Einfachauswahl mit Bedienung über die Tastatur

`pick("Select model", ["gpt-4", "claude-3"])`

### Input

`Input`

Kluges Textfeld mit Autovervollständigung über Auslösezeichen

`Input(triggers={"@": FileProvider()}).run()`

### Dropdown

`Dropdown`

Auswahlliste für Menüs zur Autovervollständigung

`Dropdown(max_visible=5)`

## Anzeigekomponenten

Sichtbare Layoutelemente

### StatusBar

`StatusBar`

Statusleiste im Powerline-Stil mit farbigen Segmenten

`StatusBar([("model", "gpt-4", "magenta")])`

### Footer

`Footer`

Einfache Fußzeile für Tipps und Hinweise

`Footer(["? help", "/ commands"])`

### Divider

`Divider`

Einfache waagerechte Trennlinie

`Divider(width=40)`

## Hilfsmittel

Hilfsfunktionen und Provider

### Unscharfe Suche

`fuzzy_match`

Unscharfer Abgleich für die Autovervollständigung

`fuzzy_match("gp", "gpt-4")`

### Tastatureingabe

`getch / read_key`

Grundbausteine für Tastatureingaben auf niedriger Ebene

`key = read_key() # "up", "down", etc.`

### Provider für Autovervollständigung

`Providers`

Datenquellen für die Autovervollständigung (FileProvider, StaticProvider)

`FileProvider(root="src/")`

## Kurzreferenz

| Komponente | Zweck | Import |
| --- | --- | --- |
| [Chat](/tui/chat) | Vollständige Chat-Oberfläche mit Agent | `from connectonion.tui import Chat` |
| [Input](/tui/input) | Texteingabe mit Autovervollständigung | `from connectonion.tui import Input` |
| [pick](/tui/pick) | Menü mit Einfachauswahl | `from connectonion.tui import pick` |
| [Dropdown](/tui/dropdown) | Dropdown-Menüs | `from connectonion.tui import Dropdown` |
| [StatusBar](/tui/status-bar) | Status im Powerline-Stil | `from connectonion.tui import StatusBar` |
| [Footer](/tui/footer) | Fußzeile mit Hilfetext | `from connectonion.tui import Footer` |
| [Divider](/tui/divider) | Sichtbare Trennlinien | `from connectonion.tui import Divider` |
| [fuzzy](/tui/fuzzy) | Unscharfe Suche | `from connectonion.tui import fuzzy_match` |
| [keys](/tui/keys) | Tastatureingabe | `from connectonion.tui import getch` |
| [providers](/tui/providers) | Datenquellen für Autovervollständigung | `from connectonion.tui import FileProvider` |

## Suchst du eine TUI für TypeScript?

ConnectOnion bietet keine an. Die Komponenten auf dieser Seite gibt es nur für Python.

Wenn du eine Terminal-Oberfläche in TypeScript bauen willst, sieh dir [Ink](https://github.com/vadimdemedes/ink) oder [OpenTUI](https://opentui.com) an. Beide sind eigenständige Projekte.

ConnectOnion hat aber ein [TypeScript SDK](https://github.com/openonion/connectonion-ts). Es verbindet TypeScript-Apps mit Agenten, die in Python geschrieben sind, und enthält keine Terminal-Komponenten. Wie du es verwendest, zeigt die [Seite zu connect()](/connect).
