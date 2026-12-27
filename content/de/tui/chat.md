---
title: "Chat-Oberfläche im Terminal für KI-Agenten | ConnectOnion"
description: "Erstelle Chat(agent=agent) und ruf chat.run() auf: ein Gespräch im Terminal mit Slash-Befehlen und laufender Statusanzeige des Modells."
heading: "Chat"
lead: "Voll ausgestattete Chat-Oberfläche im Terminal für KI-Agenten"
source: "fb5a623da0d0"
anchors: ["quick-start","installation","parameters","thinking-indicator","autocomplete-triggers","custom-commands","status-bar","customizing","example-gmail-agent","included-widgets"]
---

## Schnellstart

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

Textual und textual-autocomplete werden mitinstalliert.

## Parameter

| Parameter | Typ | Beschreibung |
| --- | --- | --- |
| agent | Agent | Instanz eines ConnectOnion-Agenten |
| handler | Callable | Eigener Handler für Nachrichten (statt agent) |
| title | str | Titel der App. Ohne Agent auch der Name in der Statusleiste |
| subtitle | str | Untertitel der App. Standardmäßig das Modell des Agenten |
| welcome | str | Begrüßung (Markdown möglich) |
| hints | list[str] | Hinweise in der Fußzeile |
| triggers | dict | Auslösezeichen für Autovervollständigung (/, @) |
| on_error | Callable | Nimmt die Exception entgegen und gibt die anzuzeigende Meldung zurück |
| status_segments | list | Veraltete Option. Die Leiste zeigt stattdessen Agentenname, Status und Modell |

## Anzeige beim Nachdenken

Zeigt den Fortschritt von LLM-Aufrufen und Tool-Ausführungen in Echtzeit:

Während das LLM nachdenkt:

```
⠹ Thinking... 5s (usually 3-10s)
```

Während ein Tool läuft:

```
⠹ Search emails in inbox
  └─ search_emails("aaron")
```

Zeigt eine Beschreibung (was gerade passiert) und den Funktionsaufruf (technisches Detail).

## Auslöser für Autovervollständigung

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

## Eigene Befehle

Auslösezeichen fügen nur den Text ein. Registriere für jeden Slash-Befehl einen Handler, sonst antwortet Chat mit "Unknown command". `/quit`, `/exit` und `/q` sind eingebaut.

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

## Statusleiste

Zeigt Informationen in Echtzeit, aufgeteilt auf drei Spalten:

```
🤖 assistant    ◐ Thinking (1/100)    gpt-4o  1,234 tok (234 new · 1,000 cached)  $0.0012
```

- **Links:** Name des Agenten
- **Mitte:** Aktueller Status mit Iteration
- **Rechts:** Modell, nach dem ersten Modellaufruf auch Anzahl der Tokens und Kosten

## Anpassen

Kopiere die Chat-Komponente und ändere sie:

```bash
# Copy to ./tui/chat.py
co copy chat

# Then customize
from tui.chat import Chat, ThinkingIndicator

class MyThinkingIndicator(ThinkingIndicator):
    frames = ["◐", "◓", "◑", "◒"]  # Custom spinner
```

## Beispiel: Gmail-Agent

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

## Enthaltene Widgets

| Widget | Zweck |
| --- | --- |
| ChatStatusBar | Statusleiste oben |
| HintsFooter | Hinweise unten |
| WelcomeMessage | Begrüßung am Anfang |
| UserMessage | Sprechblase des Nutzers |
| AssistantMessage | Antwort des Agenten |
| ThinkingIndicator | Animation während der Verarbeitung |
| TriggerAutoComplete | Autovervollständigung über Auslösezeichen |

```python
from connectonion.tui import (
    Chat,
    ChatStatusBar,
    ThinkingIndicator,
    TriggerAutoComplete,
)
```
