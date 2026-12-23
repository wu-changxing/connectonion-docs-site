---
title: "Composants TUI Python pour applications CLI | ConnectOnion"
description: "Créez une interface de terminal en Python avec connectonion.tui. Essayez des exemples prêts à lancer : menus au clavier, autocomplétion, barres d’état et chat interactif avec un agent."
heading: "Composants TUI"
lead: "Créez des applications Python interactives en ligne de commande avec connectonion.tui. Commencez par un menu au clavier, ajoutez l’autocomplétion à une saisie ou lancez un chat avec un agent."
source: "38aa57426a5d"
anchors: ["quick-start","architecture","input-components","chat","pick","input","dropdown","display-components","statusbar","footer","divider","utilities","fuzzy-matching","keyboard-input","autocomplete-providers","quick-reference"]
---

## Démarrage rapide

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

## Architecture

# flux de données

```
User Input → TUI Component → Terminal (Rich) → User
     ↑                              ↓
     └──── Keyboard Events ────────┘
```

Les composants utilisent **Rich** pour le rendu dans le terminal, le **mode brut** pour capturer le clavier et des **codes ANSI** pour le style.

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

`Dropdown(items, max_visible=5)`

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
