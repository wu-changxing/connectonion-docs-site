---
title: "Chat-Oberfläche im Terminal für KI-Agenten | ConnectOnion"
description: "Erstelle Chat(agent=agent) und ruf chat.run() auf: ein Gespräch im Terminal mit Slash-Befehlen und laufender Statusanzeige des Modells."
heading: "Chat"
lead: "Voll ausgestattete Chat-Oberfläche im Terminal für KI-Agenten"
source: "478f6e2345ca"
anchors: ["quick-start","installation","parameters","thinking-indicator","autocomplete-triggers","status-bar","customizing","example-gmail-agent","included-widgets"]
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

## Parameter

| Parameter | Typ | Beschreibung |
| --- | --- | --- |
| agent | Agent | Instanz eines ConnectOnion-Agenten |
| handler | Callable | Eigener Handler für Nachrichten (statt agent) |
| title | str | Fenstertitel |
| welcome | str | Begrüßung (Markdown möglich) |
| hints | list[str] | Hinweise in der Fußzeile |
| triggers | dict | Auslösezeichen für Autovervollständigung (/, @) |
| on_error | Callable | Eigener Handler für Fehler |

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

## Statusleiste

Zeigt Informationen in Echtzeit, aufgeteilt auf drei Spalten:

```
🤖 Assistant    ◐ Thinking (1/10)    co/gpt-4o  1,234 tok  $0.0012
```

- **Links:** Name des Agenten
- **Mitte:** Aktueller Status mit Iteration
- **Rechts:** Modell, Anzahl der Tokens, Kosten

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
