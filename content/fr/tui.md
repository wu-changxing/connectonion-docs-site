---
title: "Composants TUI pour applications terminal et CLI | ConnectOnion"
description: "Composants Python d’interface de terminal de connectonion.tui : menus au clavier, saisie avec autocomplétion, barres d’état et chat avec un agent, avec des exemples prêts à lancer."
heading: "Composants d’interface de terminal (TUI)"
lead: "connectonion.tui est un paquet Python pour créer des applications de terminal interactives. Il fournit des menus au clavier, une saisie de texte avec autocomplétion, des barres d’état et un écran de chat pour votre agent."
source: "6a50ab8b26e6"
anchors: ["install","quick-start","menu-input-and-status-bar","chat-with-an-agent","architecture","input-components","chat","pick","input","dropdown","display-components","statusbar","footer","divider","utilities","fuzzy-matching","keyboard-input","autocomplete-providers","quick-reference","typescript-tui"]
---

## Installation

```bash
pip install connectonion
```

Nécessite Python 3.11 ou une version ultérieure. Rich et Textual sont installés avec le paquet.

## Démarrage rapide

### Menu, saisie et barre d’état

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

### Discuter avec un agent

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

L’agent appelle un modèle : configurez d’abord l’accès au modèle avec le [démarrage rapide](/quickstart). Pour essayer l’écran sans modèle, passez une fonction `handler` à la place d’un agent :

```python
from connectonion.tui import Chat

Chat(handler=lambda text: f"You said: {text}", title="Echo").run()
```

## Architecture

# flux de données

```
User Input → TUI Component → Terminal (Rich / Textual) → User
     ↑                                    ↓
     └────────── Keyboard Events ─────────┘
```

`Chat` est une application **Textual**. Textual dessine tout l’écran et gère ses événements clavier.

`Input`, `pick`, `Dropdown`, `StatusBar`, `Footer` et `Divider` s’affichent avec **Rich**. `Input` et `pick` lisent les touches avec `read_key`, qui met le terminal en **mode brut**.

## Composants de saisie

Éléments de saisie interactifs

### Chat

`Chat`

Interface de chat complète, avec intégration d’un agent

`Chat(agent=agent).run()`

### pick

`pick`

Menu à choix unique avec navigation au clavier

`pick("Select model", ["gpt-4", "claude-3"])`

### Input

`Input`

Saisie de texte intelligente, avec autocomplétion par déclencheurs

`Input(triggers={"@": FileProvider()}).run()`

### Dropdown

`Dropdown`

Liste de sélection pour les menus d’autocomplétion

`Dropdown(max_visible=5)`

## Composants d’affichage

Éléments visuels de mise en page

### StatusBar

`StatusBar`

Barre d’état de style Powerline, avec segments colorés

`StatusBar([("model", "gpt-4", "magenta")])`

### Footer

`Footer`

Pied de page simple qui affiche des astuces

`Footer(["? help", "/ commands"])`

### Divider

`Divider`

Simple ligne de séparation horizontale

`Divider(width=40)`

## Utilitaires

Fonctions d’aide et fournisseurs

### Recherche approximative

`fuzzy_match`

Utilitaires de recherche approximative pour l’autocomplétion

`fuzzy_match("gp", "gpt-4")`

### Saisie clavier

`getch / read_key`

Primitives de bas niveau pour lire le clavier

`key = read_key() # "up", "down", etc.`

### Fournisseurs d’autocomplétion

`Providers`

Fournisseurs de données pour l’autocomplétion (FileProvider, StaticProvider)

`FileProvider(root="src/")`

## Aide-mémoire

| Composant | But | Import |
| --- | --- | --- |
| [Chat](/tui/chat) | Interface de chat complète avec un agent | `from connectonion.tui import Chat` |
| [Input](/tui/input) | Saisie de texte avec autocomplétion | `from connectonion.tui import Input` |
| [pick](/tui/pick) | Menu à choix unique | `from connectonion.tui import pick` |
| [Dropdown](/tui/dropdown) | Menus déroulants | `from connectonion.tui import Dropdown` |
| [StatusBar](/tui/status-bar) | Barre d’état de style Powerline | `from connectonion.tui import StatusBar` |
| [Footer](/tui/footer) | Pied de page avec texte d’aide | `from connectonion.tui import Footer` |
| [Divider](/tui/divider) | Séparateurs visuels | `from connectonion.tui import Divider` |
| [fuzzy](/tui/fuzzy) | Recherche approximative | `from connectonion.tui import fuzzy_match` |
| [keys](/tui/keys) | Saisie clavier | `from connectonion.tui import getch` |
| [providers](/tui/providers) | Sources de données d’autocomplétion | `from connectonion.tui import FileProvider` |

## Vous cherchez une TUI en TypeScript ?

ConnectOnion n’en propose pas. Les composants de cette page sont réservés à Python.

Pour créer une interface de terminal en TypeScript, regardez du côté d’[Ink](https://github.com/vadimdemedes/ink) ou d’[OpenTUI](https://opentui.com). Ce sont deux projets indépendants.

ConnectOnion a en revanche un [SDK TypeScript](https://github.com/openonion/connectonion-ts). Il connecte des applications TypeScript à des agents écrits en Python et ne contient aucun composant de terminal. La [page connect()](/connect) montre comment l’utiliser.
