---
title: "ulw: KI-Agenten selbstständig arbeiten lassen | ConnectOnion"
description: "Mit ulw läuft ein Agent Runde für Runde bis zu einem Checkpoint oder Rundenlimit, mit klar festgelegtem selbstständigem Verhalten."
heading: "ulw"
lead: "Ultra Light Work: ein selbstständiger Modus, in dem der Agent Runde für Runde ohne Freigabefragen weiterarbeitet, bis er einen Checkpoint erreicht."
source: "505cae23a5a5"
anchors: ["usage","triggering-ulw-mode","from-the-web-ui","programmatically","turn-checkpoints","updating-goal-mid-session","events-used"]
---

Sag dem Agenten „mach einfach“: keine Freigabefragen, keine Unterbrechungen. Der Agent arbeitet, bis er fertig ist oder das Rundenlimit erreicht.

## Verwendung

```python
from connectonion import Agent
from connectonion.useful_plugins import tool_approval, ulw

# ulw requires tool_approval to work
agent = Agent("worker", plugins=[tool_approval, ulw], model="co/claude-opus-4-5")
```

Der ULW-Modus setzt das Flag `skip_tool_approval`. Es sagt dem Plugin `tool_approval`, dass es alle Prüfungen überspringen soll.

## ULW-Modus starten

### In der Web-Oberfläche

Wechsle in `co ai` über die Modusauswahl in den ULW-Modus. Das Frontend sendet:

```json
{ "type": "mode_change", "mode": "ulw", "turns": 10 }
```

### Im Code

```python
from connectonion.useful_plugins.ulw import handle_ulw_mode_change

handle_ulw_mode_change(agent, turns=10)
agent.input("Refactor all Python files to use type annotations")
```

## Checkpoints nach Runden

Wenn der Agent `ulw_turns` erreicht, hält er an, und das Frontend bekommt:

```json
{ "type": "ulw_turns_reached", "turns_used": 10, "max_turns": 10 }
```

Der Nutzer kann so antworten:

`{ "action": "continue", "turns": 10 }`

Um N weitere Runden verlängern und weitermachen

`{ "action": "switch_mode", "mode": "safe" }`

Zurück in den sicheren Modus (Freigabefragen sind wieder an)

## Ziel während der Sitzung ändern

Sende eine `prompt_update`-Nachricht, um den Agenten bei der Arbeit zu lenken:

```json
{ "type": "prompt_update", "prompt": "Focus on the authentication module" }
```

Wird vor jedem LLM-Aufruf in den System-Prompt eingefügt. Der Agent behält das neue Ziel für alle folgenden Runden.

## Verwendete Events

| Event | Handler | Zweck |
| --- | --- | --- |
| `on_complete` | ulw_keep_working | Nächste Runde starten, wenn noch Runden übrig sind |
| `before_iteration` | poll_prompt_update | Prüfen, ob das Frontend ein neues Ziel gesendet hat |
| `before_llm` | inject_ulw_prompt | Aktuelles Ziel in den System-Prompt einfügen |
