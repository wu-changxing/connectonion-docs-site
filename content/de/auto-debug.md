---
title: "KI-Agenten interaktiv debuggen | ConnectOnion"
description: "Debugge deine KI-Agenten wie Code. Halte an Breakpoints an, sieh dir den Zustand an, ändere Variablen und spiel Was-wäre-wenn-Szenarien durch."
heading: "Interaktives Debuggen"
lead: "Debugge deine KI-Agenten wie Code. Halte an Breakpoints an, sieh dir den Zustand an, ändere Variablen und spiel Was-wäre-wenn-Szenarien durch."
source: "4c4da9bdf8c1"
anchors: ["60-second-quick-start","the-interactive-menu","method-1-arrow-keys-beginner-friendly","method-2-shortcuts-power-user","available-features","continue-execution","edit-variables-python-repl","ask-why-the-agent-chose-this-tool","complete-user-journey","best-practices","1-strategic-xray-placement","2-test-edge-cases-in-python-mode","when-to-use","perfect-for","not-for","frequently-asked-questions","how-do-i-continue-execution","can-i-still-use-agentinput-directly","is-this-slow","works-in-jupyter-notebooks","ready-to-debug-like-a-pro"]
---

Stand der Funktionen

**Verfügbar:** Fortsetzen, Variablen bearbeiten (Python REPL), Grund für die Toolwahl, Beenden, Quellcode anzeigen

**Das Wichtigste:** Bewege dich mit den Pfeiltasten durch die Menüs oder drück `c`, um fortzufahren. Mehr musst du zum Start nicht wissen!

## Schnellstart in 60 Sekunden

Setz `@xray` vor die Tools, die du untersuchen willst, und ruf dann `agent.auto_debug()` auf:

```python
from connectonion import Agent, xray

@xray  # Tools with @xray become breakpoints
def search_emails(query: str):
    return api.search(query)

def send_email(to: str, body: str):
    return api.send(to, body)

agent = Agent(
    name="email_assistant",
    tools=[search_emails, send_email]
)

# Launch interactive debug session
agent.auto_debug()
```

```text
🔍 Interactive Debug Session Started
Agent: email_assistant | Tools: 2

💡 Quick Tips:
  - Tools with @xray will pause for inspection
  - Use arrow keys to navigate menus
  - Press '?' anytime for help

Type your message to the agent:
> Send email to John

────────────────────────────────────────────────────

Iteration 1/10
→ LLM Request (o4-mini)
← LLM Response (234ms): 2 tool calls

→ Tool: search_emails({"query": "John"})
← Result (123ms): Found 1 email from john@company.com

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
@xray BREAKPOINT: search_emails

Local Variables:
  query = "John"
  result = "Found 1 email from john@company.com"

Context:
  User: "Send email to John"
  Iteration: 1/10
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Why this tool? 🤔          [w]
    Quit debugging 🚫          [q]
>
```

## Das interaktive Menü

An jedem Breakpoint mit `@xray` siehst du dieses Menü:

```
What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Why this tool? 🤔          [w]
    Quit debugging 🚫          [q]
>
```

### Weg 1: Pfeiltasten (für den Einstieg)

- ↑ ↓ Auswahl nach oben und unten bewegen
- Enter Markierte Option auswählen

### Weg 2: Tastenkürzel (für Geübte)

- `c` Ausführung fortsetzen
- `e` Variablen bearbeiten
- `w` Fragen, warum dieses Tool gewählt wurde
- `q` Debuggen beenden

**Beide Wege tun genau dasselbe.** Nimm einfach den, der dir mehr liegt!

## Verfügbare Funktionen

### Ausführung fortsetzen

Verfügbar

Die häufigste Aktion. Drück einfach `c` oder `Enter`, um fortzufahren:

```python
What do you want to do?
  → Continue execution       [Enter or c]
    ...

> c
```

```text
→ Execution resumes...
→ Tool: send_email(...)
✓ Complete
```

### Variablen bearbeiten (Python REPL)

Verfügbar

Ändere Variablen, um Was-wäre-wenn-Szenarien zu testen. Das ist eine vollwertige Python REPL mit Zugriff auf alle Variablen:

```python
> e

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Python Editor - Modify variables to test scenarios
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Available variables: query, result, tool_args

>>> result
'Found 1 email from john@company.com'

>>> # Test: What if we found 3 emails?
>>> result = ["email1@ex.com", "email2@ex.com", "email3@ex.com"]

>>> result
['email1@ex.com', 'email2@ex.com', 'email3@ex.com']
```

```text
>>> # Test: What if we found no emails?
>>> result = []

>>> result
[]

>>> # Continue with modified value
>>> /continue

→ Resuming with modified variables...
✓ Complete
```

**Teste jedes Szenario:** leere Ergebnisse, große Datenmengen, Fehlerfälle, Grenzfälle. Ändere einfach die Variablen und sieh dir an, wie dein Agent damit umgeht!

### Fragen, warum der Agent dieses Tool gewählt hat

Drück `w`. Ein Modell liest Prompt, Argumente und Ergebnis und erklärt die Wahl. Das verbraucht Modellguthaben.

## Der ganze Ablauf an einem Beispiel

Gehen wir eine komplette Debug-Sitzung durch:

```python
@xray
def search_products(query: str):
    return api.search(query)

def filter_results(products: list, criteria: dict):
    return [p for p in products if matches(p, criteria)]

def rank_by_popularity(products: list):
    return sorted(products, key=lambda p: p['sales'], reverse=True)

agent = Agent(
    name="shop_assistant",
    tools=[search_products, filter_results, rank_by_popularity]
)

agent.auto_debug()
```

```text
Type your message to the agent:
> Find popular purple shoes under $100

────────────────────────────────────────────────────

→ Tool: search_products({"query": "purple shoes"})
← Result: Found 15 products

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
@xray BREAKPOINT: search_products

Local Variables:
  query = "purple shoes"
  result = [15 product objects]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Why this tool? 🤔          [w]
    Quit debugging 🚫          [q]

> e    [Test empty result scenario]

>>> result = []    [What if no products found?]

>>> /continue

→ Tool: filter_results({"products": [], "criteria": ...})
← Result: []

→ Tool: rank_by_popularity({"products": []})
← Result: []

Agent: "Sorry, no purple shoes under $100 are available."

✓ Task complete - Agent handled empty results correctly!
```

## Bewährte Vorgehensweisen

### 1. @xray gezielt einsetzen

Setz `@xray` vor:

- API-Aufrufe und Datenbankoperationen
- komplexe Geschäftslogik
- Tools, die oft fehlschlagen oder wichtige Nebenwirkungen haben

Einfache Hilfsfunktionen und reine Funktionen kannst du auslassen.

### 2. Grenzfälle im Python-Modus testen

>>> # Empty results >>> result = [] >>> # Large dataset >>> result = [item for item in range(10000)] >>> # Error responses >>> result = {"error": "API timeout", "retry_after": 60} >>> # Unicode/special characters >>> result = {"name": "用户名", "emoji": "🎉"}

**Debuggen wie auf Zeitreise:** Ändere eine Variable und sieh zu, wie sich das gesamte Verhalten des Agenten ändert.

## Wann du es einsetzt

### Bestens geeignet für

- ✓Entwicklung: Agenten bauen und testen
- ✓Debuggen: unerwartetes Verhalten finden
- ✓Lernen: Entscheidungen des Agenten verstehen
- ✓Grenzfälle testen: Was-wäre-wenn-Szenarien
- ✓Prompt Engineering: herausfinden, was funktioniert

### Nicht geeignet für

- ✗Produktion: braucht einen Menschen, der eingreift
- ✗Automatisierte Tests: Nimm stattdessen Assertions
- ✗CI/CD-Pipelines: läuft nicht ohne Interaktion
- ✗Einfache Skripte: zu viel Aufwand für einfache Aufgaben

## Häufige Fragen

### Wie setze ich die Ausführung fort?

Drück im Menü 'c' oder Enter, oder gib in einem beliebigen Modus '/continue' ein.

### Kann ich agent.input() weiterhin direkt verwenden?

Ja, .auto_debug() ist optional. Nutze es nur, wenn du interaktiv debuggen willst.

### Ist das langsam?

Nein, die Ausführung ist genauso schnell. Angehalten wird nur an Breakpoints.

### Funktioniert es in Jupyter Notebooks?

Ja! Es funktioniert in jeder Python-Umgebung mit Terminal-Unterstützung.

## Bereit, wie ein Profi zu debuggen?

Ruf einfach `agent.auto_debug()` auf und probier es aus!

Die Tipps führen dich durch. Auswendig lernen musst du nichts. 🔍
