---
title: "Eingebaute Plugins für KI-Agenten | ConnectOnion"
description: "Eingebaute Plugins von ConnectOnion: skills (Slash-Befehle), tool_approval (Web-Oberfläche), re_act (ReAct-Denkmuster), eval, subagents, auto_compact und mehr. Mit plugins=[...] in jedem Agenten nutzbar."
heading: "Nützliche Plugins"
lead: "Fertige Plugins aus connectonion.useful_plugins"
source: "e5508367716c"
anchors: ["what-is-a-plugin","react-pattern","task-evaluation","image-result-formatter","gmail-plugin","calendar-plugin","shell-approval","watch-events","system-reminder","combining-plugins","customizing-plugins","build-your-own-plugin"]
---

## Was ist ein Plugin?

Ein Plugin ist eine wiederverwendbare Liste von Event-Handlern. Mit `plugins=[...]` gibst du jedem Agenten fertige Funktionen dazu.

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act, image_result_formatter

# Combine multiple plugins
agent = Agent(
    "assistant",
    tools=[search, screenshot],
    plugins=[re_act, image_result_formatter]
)
```

Wie du eigene Plugins baust, steht in der [Doku zum Plugin-System](/plugin).

### ReAct-Muster

`re_act`

Bestätigt die Anfrage des Nutzers, bevor es handelt, und überlegt nach jeder Gruppe von Tool-Aufrufen, was dabei herauskam

Wenn dein Agent Schritt für Schritt nachdenken soll, bevor er handelt. Verbessert die Genauigkeit bei Aufgaben mit mehreren Schritten.

- ohne Konfiguration
- after_user_input (acknowledge)
- after_tools (reflect)

### Aufgaben bewerten

`eval`

Erzeugt vor der Aufgabe ein erwartetes Ergebnis und lässt danach ein LLM beurteilen, ob der Agent es wirklich erreicht hat

Wenn du automatisch mit bestanden oder nicht bestanden bewerten willst, ob dein Agent die Aufgabe richtig erledigt hat.

- ohne Konfiguration
- after_user_input (generate_expected)
- on_complete (evaluate_completion)

### Bildergebnisse formatieren

`image_result_formatter`

Formatiert base64-Bilder in Tool-Ergebnissen automatisch für Vision-Modelle (GPT-4o usw.)

Wenn ein Tool einen Screenshot oder ein Bild zurückgibt und das Vision-Modell es wirklich sehen soll.

ohne Konfiguration after_tools

### Gmail-Plugin

`gmail_plugin`

Vorkonfigurierte Event-Handler für Abläufe mit Gmail

Wenn du einen E-Mail-Assistenten baust. Lesen, Antworten und Labels funktionieren sofort.

- braucht Gmail-Anmeldung
- before_each_tool (Freigabe)
- after_each_tool (CRM-Abgleich)

### Kalender-Plugin

`calendar_plugin`

Vorkonfigurierte Event-Handler für Abläufe rund um den Kalender

Wenn du einen Assistenten für die Terminplanung baust. Legt Termine an und prüft, wann jemand Zeit hat.

braucht Google-Anmeldung before_each_tool

### Shell-Freigabe

`shell_approval`

Verlangt zur Sicherheit eine Bestätigung des Nutzers, bevor Shell-Befehle ausgeführt werden

Unverzichtbar, wenn dein Agent in der Produktion Shell-Befehle ausführt. Verhindert versehentliche zerstörerische Aktionen.

ohne Konfiguration before_each_tool

### Events beobachten

`watch_events`

Gibt einem laufenden Agenten übernommene externe Events an den Grenzen zwischen Iterationen

Wenn ein aktiver Agent neue Event-Daten sehen soll, bevor sein Modell die nächste Entscheidung trifft.

- braucht eine Event-Quelle
- before_iteration
- after_iteration

### Systemhinweis

`system_reminder`

Fügt passende Hinweise in Tool-Ergebnisse ein, um das Verhalten des Agenten zu lenken

Wenn der Agent immer wieder denselben Fehler macht. Fügt nach jedem Tool-Aufruf eine Erinnerung zur Korrektur ein.

ohne Konfiguration after_each_tool

## Plugins kombinieren

Du kannst Plugins kombinieren und so starkes Agentenverhalten bauen:

```python
from connectonion import Agent
from connectonion.useful_plugins import (
    re_act,              # Planning + Reflection
    image_result_formatter,  # Vision support
    shell_approval       # Safety for shell commands
)

agent = Agent(
    "devops_assistant",
    tools=[run_command, screenshot, analyze],
    plugins=[re_act, image_result_formatter, shell_approval]
)

# Now the agent will:
# 1. Plan before acting (re_act)
# 2. Format images for vision models (image_result_formatter)
# 3. Ask for approval before shell commands (shell_approval)
# 4. Reflect after tool execution (re_act)
```

## Plugins anpassen

Du musst ein eingebautes Plugin ändern? Kopiere es in dein Projekt:

```bash
# Copy a plugin to your project
co copy re_act

# Copy multiple plugins
co copy re_act shell_approval eval
```

```text
✓ Copied: ./plugins/re_act.py
✓ Copied: ./plugins/shell_approval.py
✓ Copied: ./plugins/eval.py
```

Importiere dann deine lokale Kopie und pass sie an:

```python
# Before (from package)
from connectonion.useful_plugins import re_act

# After (from your copy)
from plugins.re_act import re_act  # Customize freely!
```

Alle Details stehen bei [co copy](/cli).

## Eigenes Plugin bauen

So baust du mit dem Event-System eigene Plugins

[Doku zum Plugin-System](/plugin)
