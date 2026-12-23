---
title: "KI-Agenten interaktiv debuggen | ConnectOnion"
description: "Debugge deine KI-Agenten wie Code. Halte an Breakpoints an, sieh dir den Zustand an, ändere Variablen und spiel Was-wäre-wenn-Szenarien durch."
heading: "Interaktives Debuggen"
lead: "Debugge deine KI-Agenten wie Code. Halte an Breakpoints an, sieh dir den Zustand an, ändere Variablen und spiel Was-wäre-wenn-Szenarien durch."
source: "0d1fbbde1478"
anchors: ["60-second-quick-start","the-interactive-menu","method-1-arrow-keys-beginner-friendly","method-2-shortcuts-power-user","available-features","continue-execution","edit-variables-python-repl","ask-ai-for-help","view-execution-trace","toggle-step-mode","complete-user-journey","best-practices","1-strategic-xray-placement","2-test-edge-cases-in-python-mode","3-use-step-mode-for-complex-workflows","when-to-use","perfect-for","not-for","frequently-asked-questions","how-do-i-continue-execution","whats-the-difference-between-xray-and-step-mode","can-i-still-use-agentinput-directly","is-this-slow","works-in-jupyter-notebooks","ready-to-debug-like-a-pro"]
---

Stand der Funktionen: v0.3.2+

**Verfügbar:** Fortsetzen, Variablen bearbeiten (Python REPL), Beenden, Quellcode anzeigen

**In Arbeit:** KI fragen, Trace ansehen, Schrittmodus, überall gültige Befehle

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
    Quit debugging 🚫          [q]

💡 Coming soon (by Nov 2): Ask AI [a], View trace [v], Step mode [s]
>
```

## Das interaktive Menü

An jedem Breakpoint mit `@xray` siehst du dieses Menü:

```
What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Quit debugging 🚫          [q]

💡 Coming soon (by Nov 2): Ask AI [a], View trace [v], Step mode [s]
>
```

### Weg 1: Pfeiltasten (für den Einstieg)

- ↑ ↓ Auswahl nach oben und unten bewegen
- Enter Markierte Option auswählen

### Weg 2: Tastenkürzel (für Geübte)

- `c` Ausführung fortsetzen
- `e` Variablen bearbeiten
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

### Die KI um Hilfe bitten

🚧 Kommt am 2. November

Hol dir von der KI Hilfe, die zur aktuellen Lage passt. Sie kennt deinen Code, den Zustand der Ausführung und den Verlauf:

```
> a

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
AI Help Mode - Ask questions about execution
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ai> why did it only find 1 email?

🤖 AI: The search used query="John" which is broad.
The API might be limiting results, or there's actually
only 1 email from someone named John.

You can test with modified results to see how the
agent handles multiple emails.

ai> how can I test with more emails?

🤖 AI: Switch to Python mode and modify:
result = ["email1@ex.com", "email2@ex.com", "email3@ex.com"]

ai> /menu    [Back to menu]
ai> /continue [Resume execution]
```

### Trace der Ausführung ansehen

🚧 Kommt am 2. November

Sieh dir den gesamten Ausführungsverlauf an, mit Zeitachse, Nachrichten und Zustand des Agenten:

```
Timeline:
  [0] user_input: "Send email to John"
  [1] llm_call: 234ms → 2 tool calls requested
  [2] tool: search_emails ✓ 123ms ← YOU ARE HERE
  [3] (pending) tool: send_email

Total: 323ms • 2 steps • 1 iteration
```

### Schrittmodus umschalten

🚧 Kommt am 2. November

Halte bei **JEDEM Tool** an, nicht nur bei Tools mit `@xray`:

Zum Einschalten drückst du im Menü `s`:

```
✓ Step mode enabled - will pause at EVERY tool

→ Tool: validate_input(...)    [No @xray, but pauses!]
← Result: Valid
[BREAKPOINT]

→ Tool: fetch_data(...)
← Result: 50 records
[BREAKPOINT]
```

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

Einfache Hilfsfunktionen und reine Funktionen kannst du auslassen. Oder du nimmst den Schrittmodus und siehst alles!

### 2. Grenzfälle im Python-Modus testen

>>> # Empty results >>> result = [] >>> # Large dataset >>> result = [item for item in range(10000)] >>> # Error responses >>> result = {"error": "API timeout", "retry_after": 60} >>> # Unicode/special characters >>> result = {"name": "用户名", "emoji": "🎉"}

**Debuggen wie auf Zeitreise:** Ändere eine Variable und sieh zu, wie sich das gesamte Verhalten des Agenten ändert.

### 3. Den Schrittmodus für komplexe Abläufe nutzen

Wenn du nicht weißt, welches Tool Probleme macht:

# Normal: Only @xray breakpoints agent.auto_debug() # Deep dive: See every tool agent.auto_debug(step=True) # Or toggle during session > s [Enable step mode] > s [Disable step mode]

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

### Was ist der Unterschied zwischen @xray und dem Schrittmodus?

Breakpoints mit @xray halten nur bei markierten Tools an (gezielt). Der Schrittmodus hält bei JEDEM Tool an (vollständig).

### Kann ich agent.input() weiterhin direkt verwenden?

Ja, .auto_debug() ist optional. Nutze es nur, wenn du interaktiv debuggen willst.

### Ist das langsam?

Nein, die Ausführung ist genauso schnell. Angehalten wird nur an Breakpoints.

### Funktioniert es in Jupyter Notebooks?

Ja! Es funktioniert in jeder Python-Umgebung mit Terminal-Unterstützung.

## Bereit, wie ein Profi zu debuggen?

Ruf einfach `agent.auto_debug()` auf und probier es aus!

Die Tipps führen dich durch. Auswendig lernen musst du nichts. 🔍
