---
title: "Interface de chat en terminal pour agents IA | ConnectOnion"
description: "Créez Chat(agent=agent) et appelez chat.run() pour discuter dans le terminal, avec des commandes slash et l’état du modèle affiché en direct."
heading: "Chat"
lead: "Une interface de chat complète en terminal pour agents IA"
source: "fb5a623da0d0"
anchors: ["quick-start","installation","parameters","thinking-indicator","autocomplete-triggers","custom-commands","status-bar","customizing","example-gmail-agent","included-widgets"]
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
🤖 assistant    ● Ready    gpt-4o

┌─────────────────────────────────────────┐
│ Type a message... (/ for commands)      │
└─────────────────────────────────────────┘
Enter send  •  Ctrl+D quit
```

## Installation

```bash
pip install connectonion
```

Textual et textual-autocomplete sont installés avec le paquet.

## Paramètres

| Paramètre | Type | Description |
| --- | --- | --- |
| agent | Agent | Instance d’agent ConnectOnion |
| handler | Callable | Gestionnaire de messages personnalisé (à la place d’agent) |
| title | str | Titre de l’application. Sert aussi de nom dans la barre d’état en l’absence d’agent |
| subtitle | str | Sous-titre de l’application. Par défaut, le modèle de l’agent |
| welcome | str | Message d’accueil (Markdown accepté) |
| hints | list[str] | Astuces du pied de page |
| triggers | dict | Déclencheurs d’autocomplétion (/, @) |
| on_error | Callable | Reçoit l’exception et renvoie le message à afficher |
| status_segments | list | Ancienne option. La barre affiche à la place le nom de l’agent, l’état et le modèle |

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
            CommandItem(main="/model", prefix="*", id="/model"),
            CommandItem(main="/quit", prefix="→", id="/quit"),
        ],
        "@": [
            DropdownItem(main="John", id="@john@example.com"),
            DropdownItem(main="Jane", id="@jane@example.com"),
        ],
    }
)
```

## Commandes personnalisées

Les déclencheurs ne font que compléter le texte. Enregistrez un gestionnaire pour chaque commande slash, sinon Chat répond "Unknown command". `/quit`, `/exit` et `/q` sont intégrées.

```python
chat = Chat(agent=agent)

def show_help(text):
    return "Available commands: /help, /model"

def show_model(text):
    return f"Model: {agent.llm.model}"

chat.command("/help", show_help)
chat.command("/model", show_model)

chat.run()
```

## Barre d’état

Affiche des informations en temps réel sur trois colonnes :

```
🤖 assistant    ◐ Thinking (1/100)    gpt-4o  1,234 tok (234 new · 1,000 cached)  $0.0012
```

- **À gauche :** nom de l’agent
- **Au centre :** état actuel et itération
- **À droite :** modèle, puis nombre de tokens et coût après le premier appel au modèle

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
    hints=["/ commands", "Enter send"],
    triggers={
        "/": [
            CommandItem(main="/inbox", prefix="📥", id="/inbox"),
            CommandItem(main="/sent", prefix="📤", id="/sent"),
        ]
    }
)

chat.command("/inbox", lambda text: gmail.read_inbox())
chat.command("/sent", lambda text: gmail.get_sent_emails())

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
