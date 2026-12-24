---
title: "TUI-Komponenten in Python für CLI-Apps | ConnectOnion"
description: "Bau mit connectonion.tui eine Terminal-Oberfläche in Python. Mit lauffähigen Beispielen für Tastaturmenüs, Autovervollständigung, Statusleisten und interaktiven Agenten-Chat."
heading: "TUI-Komponenten"
lead: "Bau mit connectonion.tui interaktive Kommandozeilen-Apps in Python. Fang mit einem Tastaturmenü an, gib einer Eingabe Autovervollständigung oder starte einen Chat mit einem Agenten."
source: "38aa57426a5d"
anchors: ["quick-start","architecture","input-components","chat","pick","input","dropdown","display-components","statusbar","footer","divider","utilities","fuzzy-matching","keyboard-input","autocomplete-providers","quick-reference"]
---

## Schnellstart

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

## Architektur

# Datenfluss

```
User Input → TUI Component → Terminal (Rich) → User
     ↑                              ↓
     └──── Keyboard Events ────────┘
```

Die Komponenten nutzen **Rich** für die Darstellung im Terminal, den **Raw Mode** zum Erfassen der Tastatur und **ANSI-Codes** für die Gestaltung.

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

`Dropdown(items, max_visible=5)`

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
