---
title: "Interface de chat en terminal pour agents IA | ConnectOnion"
description: "Créez Chat(agent=agent) et appelez chat.run() pour discuter dans le terminal, avec des commandes slash et l’état du modèle affiché en direct."
heading: "Chat"
lead: "Une interface de chat complète en terminal pour agents IA"
source: "478f6e2345ca"
anchors: ["quick-start","installation","parameters","thinking-indicator","autocomplete-triggers","status-bar","customizing","example-gmail-agent","included-widgets"]
---

## Démarrage rapide

```python
from connectonion import Agent
from connectonion.tui import Chat

agent = Agent("assistant", tools=[search, analyze])

chat = Chat(agent=agent)
chat.run()
```

```text
🤖 Assistant    ● Ready    co/gpt-4o  0 tok  $0.0000

Welcome! How can I help?

┌─────────────────────────────────────────┐
│ Type a message... (/ for commands)      │
└─────────────────────────────────────────┘
/ commands  •  Enter send  •  Ctrl+D quit
```

## Installation

```bash
pip install connectonion[tui]
# or
pip install textual textual-autocomplete
```

## Paramètres

| Paramètre | Type | Description |
| --- | --- | --- |
| agent | Agent | Instance d’agent ConnectOnion |
| handler | Callable | Gestionnaire de messages personnalisé (à la place d’agent) |
| title | str | Titre de la fenêtre |
| welcome | str | Message d’accueil (Markdown accepté) |
| hints | list[str] | Astuces du pied de page |
| triggers | dict | Déclencheurs d’autocomplétion (/, @) |
| on_error | Callable | Gestionnaire d’erreurs personnalisé |

## Indicateur de réflexion

Affiche la progression en temps réel pendant les appels au LLM et l’exécution des outils :

Pendant que le LLM réfléchit :

```
⠹ Thinking... 5s (usually 3-10s)
```

Pendant l’exécution d’un outil :

```
⠹ Search emails in inbox
  └─ search_emails("aaron")
```

Affiche une description (ce qui se passe) et l’appel de fonction (le détail technique).

## Déclencheurs d’autocomplétion

```python
from connectonion.tui import Chat, CommandItem
from textual_autocomplete import DropdownItem

chat = Chat(
    agent=agent,
    triggers={
        "/": [
            CommandItem(main="/help", prefix="?", id="/help"),
            CommandItem(main="/clear", prefix="⌫", id="/clear"),
            CommandItem(main="/quit", prefix="→", id="/quit"),
        ],
        "@": [
            DropdownItem(main="John", id="@john@example.com"),
            DropdownItem(main="Jane", id="@jane@example.com"),
        ],
    }
)
```

## Barre d’état

Affiche des informations en temps réel sur trois colonnes :

```
🤖 Assistant    ◐ Thinking (1/10)    co/gpt-4o  1,234 tok  $0.0012
```

- **À gauche :** nom de l’agent
- **Au centre :** état actuel et itération
- **À droite :** modèle, nombre de tokens, coût

## Personnaliser

Copiez et modifiez le composant Chat :

```bash
# Copy to ./tui/chat.py
co copy chat

# Then customize
from tui.chat import Chat, ThinkingIndicator

class MyThinkingIndicator(ThinkingIndicator):
    frames = ["◐", "◓", "◑", "◒"]  # Custom spinner
```

## Exemple : agent Gmail

```python
from connectonion import Agent
from connectonion.tui import Chat, CommandItem
from connectonion.useful_tools import Gmail

gmail = Gmail()
agent = Agent("gmail-agent", tools=[gmail])

chat = Chat(
    agent=agent,
    title="Gmail Agent",
    welcome="**Gmail Assistant**\n\nI can search, read, and send emails.",
    hints=["/ commands", "@ mentions", "Enter send"],
    triggers={
        "/": [
            CommandItem(main="/inbox", prefix="📥", id="/inbox"),
            CommandItem(main="/sent", prefix="📤", id="/sent"),
            CommandItem(main="/compose", prefix="✏️", id="/compose"),
        ]
    }
)

chat.run()
```

## Widgets inclus

| Widget | But |
| --- | --- |
| ChatStatusBar | Barre d’état en haut |
| HintsFooter | Astuces en bas |
| WelcomeMessage | Message d’accueil initial |
| UserMessage | Bulle de message de l’utilisateur |
| AssistantMessage | Réponse de l’agent |
| ThinkingIndicator | Animation pendant le traitement |
| TriggerAutoComplete | Autocomplétion par déclencheurs |

```python
from connectonion.tui import (
    Chat,
    ChatStatusBar,
    ThinkingIndicator,
    TriggerAutoComplete,
)
```
