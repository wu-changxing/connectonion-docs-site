---
title: "llm_do(): einzelne LLM-Aufrufe in Python | ConnectOnion"
description: "llm_do() ruft ein LLM einmal auf, ohne einen ganzen Agenten zu erstellen. Für Klassifizierung, Extraktion oder Texterzeugung. Mit strukturierter Ausgabe, allen Anbietern und verwalteten co/-Schlüsseln."
heading: "Einzelne LLM-Aufrufe"
lead: "Ruf LLMs direkt auf, auf Wunsch mit strukturierter Ausgabe. Unterstützt Modelle von OpenAI, Google Gemini und Anthropic über eine einheitliche Schnittstelle."
source: "2839bdcd3959"
anchors: ["quick-start","with-structured-output","real-examples","extract-data-from-text","use-custom-prompts","quick-analysis-tool","supported-models","structured-output-compatibility","parameters","what-you-get","common-patterns","data-extraction","quick-decisions","format-conversion","validation","tips","comparison-with-agent","error-handling","next-steps","learn-about-agents","explore-tools","see-xray"]
---

## Schnellstart

```python
from connectonion import llm_do

# OpenAI (default)
answer = llm_do("What's 2+2?")
print(answer)

# Google Gemini
answer = llm_do("What's 2+2?", model="gemini-3.7-flash")

# Anthropic Claude
answer = llm_do("What's 2+2?", model="claude-haiku-4-5")
```

```text
>>> answer = llm_do("What's 2+2?")
>>> print(answer)
4
```

Das war's! Eine Funktion für jede LLM-Aufgabe, bei mehreren Anbietern.

## Mit strukturierter Ausgabe

```python
from pydantic import BaseModel

class Analysis(BaseModel):
    sentiment: str
    confidence: float
    keywords: list[str]

result = llm_do(
    "I absolutely love this product! Best purchase ever!",
    output=Analysis
)
print(result.sentiment)
print(result.confidence)
print(result.keywords)
```

```text
>>> print(result.sentiment)
'positive'
>>> print(result.confidence)
0.98
>>> print(result.keywords)
['love', 'best', 'ever']
```

## Praktische Beispiele

### Daten aus Text auslesen

```python
from pydantic import BaseModel

class Invoice(BaseModel):
    invoice_number: str
    total_amount: float
    due_date: str

invoice_text = """
Invoice #INV-2024-001
Total: $1,234.56
Due: January 15, 2024
"""

invoice = llm_do(invoice_text, output=Invoice)
print(invoice.total_amount)
```

```text
>>> print(invoice.total_amount)
1234.56
```

### Eigene Prompts verwenden

```python
# With prompt file
summary = llm_do(
    long_article,
    system_prompt="prompts/summarizer.md"  # Loads from file
)

# With inline prompt
translation = llm_do(
    "Hello world",
    system_prompt="You are a translator. Translate to Spanish only."
)
print(translation)
```

```text
>>> print(translation)
Hola mundo
```

### Schnelles Analyse-Tool

```python
def analyze_feedback(text: str) -> str:
    """Analyze customer feedback with structured output."""

    class FeedbackAnalysis(BaseModel):
        category: str  # bug, feature, praise, complaint
        priority: str  # high, medium, low
        summary: str
        action_required: bool

    analysis = llm_do(text, output=FeedbackAnalysis)

    if analysis.action_required:
        return f"🚨 {analysis.priority.upper()}: {analysis.summary}"
    return f"📝 {analysis.category}: {analysis.summary}"

# Use in an agent
from connectonion import Agent
agent = Agent("support", tools=[analyze_feedback])
```

```text
>>> result = analyze_feedback("The app crashes when I try to upload files!")
>>> print(result)
🚨 HIGH: Application crashes during file upload process
```

## Unterstützte Modelle

```python
# OpenAI models
llm_do("Hello", model="gpt-5")
llm_do("Hello", model="gpt-5-mini")
llm_do("Hello", model="gpt-5-nano")

# Google Gemini models
llm_do("Hello", model="gemini-3.7-flash")
llm_do("Hello", model="gemini-3-pro-preview")

# Anthropic Claude models
llm_do("Hello", model="claude-sonnet-4-5")
llm_do("Hello", model="claude-haiku-4-5")
llm_do("Hello", model="claude-opus-4-5")
```

```text
>>> llm_do("Hello", model="gpt-5")
'Hello! How can I assist you today?'

>>> llm_do("Hello", model="gemini-3.7-flash")
'Hello there! How can I help you?'

>>> llm_do("Hello", model="claude-haiku-4-5")
'Hello! How may I assist you today?'
```

## Kompatibilität der strukturierten Ausgabe

Wenn du `output=` mit Pydantic-Modellen verwendest, beachte diese Unterschiede:

| Anbieter | Unterstützung für strukturierte Ausgabe |
| --- | --- |
| **OpenAI** | Alle Modelle |
| **Google Gemini** | Alle Modelle |
| **Anthropic Claude** | Nur die Reihen 4.5/4.1 (claude-sonnet-4-5, claude-opus-4-5, claude-opus-4-1, claude-haiku-4-5) |

**Hinweis:** Ältere Claude-Modelle (claude-sonnet-4, claude-opus-4) unterstützen KEINE strukturierten Ausgaben. Nimm dafür Claude der Reihe 4.5 oder 4.1.

```python
from pydantic import BaseModel

class Answer(BaseModel):
    result: int

# Works with all providers
llm_do("What is 2+2?", output=Answer, model="co/gpt-4o-mini")       # ✅
llm_do("What is 2+2?", output=Answer, model="co/gemini-3.7-flash")  # ✅
llm_do("What is 2+2?", output=Answer, model="co/claude-sonnet-4-5") # ✅

# Legacy Claude models do NOT support structured output
# llm_do("What is 2+2?", output=Answer, model="co/claude-sonnet-4-5") # ❌
```

```text
>>> llm_do("What is 2+2?", output=Answer, model="co/claude-sonnet-4-5")
Answer(result=4)
```

## Parameter

| Parameter | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `input` | str | erforderlich | Der Eingabetext oder die Frage |
| `output` | BaseModel | None | Pydantic-Modell für die strukturierte Ausgabe |
| `prompt` | str\|Path | None | System-Prompt (String oder Dateipfad) |
| `model` | str | "co/gemini-3.7-flash" | Modell, das verwendet wird (unterstützt OpenAI, Gemini, Claude) |
| `temperature` | float | 0.1 | Zufälligkeit (0=deterministisch, 2=kreativ) |

## Das bekommst du

- Einmalige Ausführung: eine LLM-Runde, keine Schleifen
- Typsicherheit: volle Autovervollständigung in der IDE dank Pydantic
- Flexible Prompts: direkt als String oder aus externen Dateien
- Sinnvolle Standardwerte: schnelles Modell, niedrige temperature
- Klare Fehler: verständliche Meldungen, wenn etwas schiefgeht

## Häufige Muster

### Daten auslesen

```python
from pydantic import BaseModel

class Person(BaseModel):
    name: str
    age: int
    occupation: str

person = llm_do("John Doe, 30, software engineer", output=Person)
print(f"Name: {person.name}")
print(f"Age: {person.age}")
print(f"Job: {person.occupation}")
```

```text
>>> print(f"Name: {person.name}")
Name: John Doe
>>> print(f"Age: {person.age}")
Age: 30
>>> print(f"Job: {person.occupation}")
Job: software engineer
```

### Schnelle Entscheidungen

```python
is_urgent = llm_do("Customer says: My server is down!")
if "urgent" in is_urgent.lower():
    escalate()
```

```text
>>> is_urgent = llm_do("Customer says: My server is down!")
>>> print(is_urgent)
This appears to be an urgent issue that requires immediate attention.
```

### Formate umwandeln

```python
class JSONData(BaseModel):
    data: dict

json_result = llm_do("Convert to JSON: name=John age=30", output=JSONData)
print(json_result.data)
```

```text
>>> print(json_result.data)
{'name': 'John', 'age': 30}
```

### Prüfen

```python
def validate_input(user_text: str) -> bool:
    result = llm_do(
        f"Is this valid SQL? Reply yes/no only: {user_text}",
        temperature=0  # Maximum consistency
    )
    return result.strip().lower() == "yes"
```

```text
>>> validate_input("SELECT * FROM users WHERE id = 1")
True
>>> validate_input("DROP TABLE; DELETE everything")
False
```

## Tipps

1. 1.**Nimm eine niedrige temperature (0-0.3) für gleichbleibende Ergebnisse**
2. 2.**Gib im Prompt Beispiele für mehr Genauigkeit**
3. 3.**Nimm Pydantic-Modelle für alles Strukturierte**
4. 4.**Leg Prompts in Dateien ab, damit du sie wiederverwenden kannst**

## Vergleich mit Agent

| Merkmal | llm_do() | Agent() |
| --- | --- | --- |
| Zweck | Einzelne Aufrufe | Abläufe mit mehreren Schritten |
| Tools | Nein | Ja |
| Iterationen | Immer 1 | Bis zu max_iterations |
| Zustand | Zustandslos | Behält den Verlauf |
| Ideal für | Schnelle Aufgaben | Komplexe Automatisierung |

```python
# Use llm_do() for simple tasks
answer = llm_do("What's the capital of France?")

# Use Agent for multi-step workflows
agent = Agent("assistant", tools=[search, calculate])
result = agent.input("Find the population and calculate density")
```

```text
>>> answer = llm_do("What's the capital of France?")
>>> print(answer)
The capital of France is Paris.

>>> result = agent.input("Find the population and calculate density")
>>> print(result)
I'll help you find the population and calculate the density. Let me search for the current data...
```

## Fehler behandeln

```python
from connectonion import llm_do
from pydantic import ValidationError

try:
    result = llm_do("Analyze this", output=ComplexModel)
except ValidationError as e:
    print(f"Output didn't match model: {e}")
except Exception as e:
    print(f"LLM call failed: {e}")
```

```text
>>> try:
...     result = llm_do("Analyze this", output=ComplexModel)
... except ValidationError as e:
...     print(f"Output didn't match model: {e}")
Output didn't match model: 2 validation errors for ComplexModel...
```

## Nächste Schritte

### Mehr über Agenten

Für Abläufe mit mehreren Schritten

### Tools kennenlernen

Um Agenten zu erweitern

### @xray ansehen

Zum Debuggen
