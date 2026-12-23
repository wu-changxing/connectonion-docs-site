---
title: "Prompts von KI-Agenten testen und bewerten: eval | ConnectOnion"
description: "Füge das Plugin eval hinzu, um bei der Entwicklung Ergebnisse von Aufgaben zu bewerten und das Verhalten von Prompts und Tools zu untersuchen."
heading: "eval"
lead: "Debugge und teste die Prompts und Tools deines Agenten"
source: "5aed505e096b"
anchors: ["what-it-does","generate-expected-afteruserinput","evaluate-oncomplete","quick-start","combined-with-react","one-evaluation-per-turn","how-it-works","1-generate-expected","2-evaluate-completion","events-used","use-cases","source"]
---

Die Bewertung ist freiwillig. Normale Sitzungen mit `co ai` behalten eine begrenzte Zahl von Aufzeichnungen zum Debuggen der letzten Läufe, rufen aber kein Modell zur Bewertung auf. Mit `co ai --eval` schaltest du die Bewertung des Abschlusses ein.

## Was es macht

Das Plugin `eval` hilft dir beim Debuggen von Agenten während der Entwicklung:

### Erwartung erzeugen (after_user_input)

Erzeugt einmal pro Nutzerrunde, was passieren sollte, außer ein anderes Plugin hat es für diese Runde bereits festgelegt.

### Bewerten (on_complete)

Bewertet, wenn der Agent fertig ist, ob die Aufgabe wirklich erledigt wurde.

## Schnellstart

```python
from connectonion import Agent
from connectonion.useful_plugins import eval

def calculate(expression: str) -> str:
    """Calculate a math expression."""
    return str(eval(expression))

agent = Agent("assistant", tools=[calculate], plugins=[eval])

agent.input("What is 25 * 4?")
```

```text
[Expected: Should calculate 25 * 4 and return 100]
[Tool: calculate("25 * 4")]
Result: 100
/evaluating...
✓ Task complete: Calculated 25 * 4 = 100, which matches the expected result.
```

Du willst es anpassen? Mit [`co copy eval`](/cli) bekommst du eine Kopie, die du bearbeiten kannst.

## Zusammen mit re_act

Nutze `re_act` für Absicht und Reflexion und lass `eval` die abgeschlossene Runde unabhängig beurteilen:

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act, eval

agent = Agent("assistant", tools=[search], plugins=[re_act, eval])

agent.input("Search for Python tutorials")
# re_act: Understands the request and reflects after tools
# eval: Generates this turn's expected outcome and evaluates completion
```

## Eine Bewertung pro Runde

Eine fortgesetzte Sitzung behält ihre früheren Nachrichten und Trace-Einträge als Gesprächskontext. Die Belege für die Bewertung sind enger gefasst: Sie beginnen beim `user_input`-Eintrag der aktuellen Runde und umfassen nur die Tool-Ergebnisse und die abschließende Antwort dieser Runde.

Auch das erwartete Ergebnis und das Urteil werden bei jeder neuen Nutzereingabe erneuert. Ein Tool aus einer früheren Anfrage kann in der nächsten also weder ein falsches Bestehen noch ein falsches Scheitern verursachen.

## So funktioniert es

### 1. Erwartung erzeugen

```python
@after_user_input
def generate_expected(agent):
    # Eval first refreshes its transient state for this Agent turn.
    # Preserve an expected outcome another plugin set for this turn.
    if agent.current_session.get('expected'):
        return

    user_prompt = agent.current_session.get('user_prompt', '')
    tool_names = agent.tools.names()

    expected = llm_do(
        f"User request: {user_prompt}\nTools: {tool_names}\nWhat should happen?",
        model="co/gemini-3.7-flash"
    )

    agent.current_session['expected'] = expected
```

### 2. Abschluss bewerten

```python
@on_complete
def evaluate_completion(agent):
    user_prompt = agent.current_session.get('user_prompt', '')
    result = agent.current_session.get('result', '')
    expected = agent.current_session.get('expected', '')
    trace = current_turn_trace(agent)

    # Summarize actions taken
    actions = [f"- {t['name']}: {t['result'][:100]}"
               for t in trace if t['type'] == 'tool_result']

    evaluation = llm_do(
        f"Request: {user_prompt}\nExpected: {expected}\n"
        f"Actions: {actions}\nResult: {result}\n"
        f"Is this complete?",
        model="co/gemini-3.7-flash"
    )

    agent.current_session['evaluation'] = evaluation
    agent.logger.print(f"✓ {evaluation}")
```

## Verwendete Events

| Event | Handler | Zweck |
| --- | --- | --- |
| `after_user_input` | generate_expected | Erwartetes Ergebnis festlegen |
| `on_complete` | evaluate_completion | Bewerten, ob die Aufgabe erledigt ist |

## Anwendungsfälle

- **Entwicklung:** Prüfen, ob dein Agent Aufgaben richtig erledigt
- **Tests:** Antworten des Agenten automatisch bewerten
- **Debuggen:** Unvollständigen oder falschen Tool-Einsatz erkennen

## Quellcode

`connectonion/useful_plugins/eval.py`

```python
# The plugin is just a list of event handlers
eval = [generate_expected, evaluate_completion]
```
