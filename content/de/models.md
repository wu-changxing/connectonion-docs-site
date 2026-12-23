---
title: "Modelle: OpenAI, Claude und Gemini nutzen | ConnectOnion"
description: "ConnectOnion unterstützt OpenAI (GPT-4o), Anthropic (Claude), Google (Gemini) und verwaltete co/-Schlüssel. Nutze co/gemini-3.7-flash ganz ohne API-Schlüssel. Vergleiche Preise und wechsle das Modell in einer Zeile."
heading: "Modelle"
lead: "Nutze die neuesten KI-Modelle von OpenAI, Google, Anthropic und Mistral über eine einzige Schnittstelle."
source: "ee9781060125"
anchors: ["quick-start-60-seconds","easiest-way-use-managed-keys","alternative-bring-your-own-keys","model-comparison","default-models","agent-default","llmdo-default","available-models","gpt-5-series","reasoning-models","model-selection-guide","best-for-coding","fast-responses","cost-optimized","multimodal","two-ways-to-use-models","option-1-managed-keys","option-2-your-own-keys","smart-model-selection","fallback-chain","key-benefits"]
---

## Schnellstart (60 Sekunden)

### Der einfachste Weg: verwaltete Schlüssel

Du musst keinen API-Schlüssel einrichten! Melde dich einmal an und bekomme zum Start 100K Gratis-Tokens.

```bash
co auth
```

```python
from connectonion import Agent

# Add co/ prefix - that's it!
agent = Agent("assistant", model="co/gpt-5")
response = agent.input("Explain quantum computing")
```

```text
Quantum computing harnesses quantum mechanical phenomena...
```

⭐ **Bonus:** [Gib unserem Repo einen Stern](https://github.com/openonion/connectonion) und bekomme weitere 100K Tokens!

### Alternative: eigene Schlüssel mitbringen

Für die Produktion oder große Mengen nimmst du deine eigenen API-Schlüssel und rechnest direkt ab.

```bash
export OPENAI_API_KEY="sk-..."
```

```python
from connectonion import Agent

# Use model names directly
agent = Agent("assistant", model="gpt-5")
response = agent.input("Explain quantum computing")
```

```text
Quantum computing harnesses quantum mechanical phenomena...
```

## Modelle im Vergleich

| Modell | Anbieter | Kontext | Stärken |
| --- | --- | --- | --- |
| `gpt-5` | OpenAI | 200K | Am besten für Programmieren und Agenten-Aufgaben |
| `gemini-3.8-flash` | Google | 1M | Standardmodell, neuestes schnelles Gemini |
| `gemini-3-pro-preview` | Google | 1M | Reasoning auf dem neuesten Stand |
| `gemini-2.5-pro` | Google | 2M | Multimodal, riesiger Kontext |
| `claude-opus-4-5` | Anthropic | 200K | Das leistungsfähigste Claude |
| `mistral/mistral-large-latest` | Mistral | 128K | Leistungsstarkes europäisches Modell |

## Standardmodelle

Wenn du kein Modell angibst, nutzt ConnectOnion co/gemini-3.8-flash. Dein Guthaben ist aufgebraucht? co status nennt dir die kostenlosen Modelle co/gemma und co/llama. Oder du nimmst ein lokales Modell als ollama/<model>:

### Standard für Agent

Für die Klasse `Agent()`

```python
# Default: co/gemini-3.8-flash
agent = Agent("assistant")

# Same as:
agent = Agent("assistant", model="co/gemini-3.8-flash")

# Free when your credits run out: model="co/gemma" or model="ollama/llama3.2"
```

Am besten für Agenten-Aufgaben mit Tool-Aufrufen und komplexem Reasoning

### Standard für llm_do

Für die Funktion `llm_do()`

```python
from connectonion import llm_do

# Default: co/gemini-3.7-flash
result = llm_do("Summarize this text...")

# Same as:
result = llm_do("...", model="co/gemini-3.7-flash")
```

Schnell und günstig für einfache LLM-Aufrufe

**Hinweis:** Für die Standardmodelle musst du dich mit `co auth` anmelden. Willst du eigene API-Schlüssel ohne das Präfix `co/` nutzen, setz die Umgebungsvariable `GEMINI_API_KEY`.

## Verfügbare Modelle

### GPT-5-Reihe

- `gpt-5` Am besten für Programmieren und Agenten-Aufgaben in allen Bereichen
- `gpt-5-mini` Schnellere, günstigere Version für klar umrissene Aufgaben
- `gpt-5-nano` Schnellste und günstigste Version

### Reasoning-Modelle

`o4-mini` Das neueste Reasoning-Modell von OpenAI

## Das richtige Modell wählen

### Am besten zum Programmieren

```python
agent = Agent("coder", model="gpt-5")
# Alternative: claude-sonnet-4-5
```

### Schnelle Antworten

```python
agent = Agent("quick", model="gpt-5-nano")
# Alternative: gemini-3.7-flash
```

### Möglichst günstig

```python
agent = Agent("budget", model="gpt-5-nano")
# Alternative: gemini-3.7-flash
```

### Multimodal

```python
agent = Agent("vision", model="gemini-3.7-flash")
# Supports: audio, video, images, PDF
```

## Zwei Wege, Modelle zu nutzen

### Möglichkeit 1: verwaltete Schlüssel

Empfohlen für den Einstieg

```bash
co auth
```

```python
# Use any model with co/ prefix
agent = Agent("assistant", model="co/gpt-5")
agent = Agent("assistant", model="co/gemini-3.7-flash")
agent = Agent("assistant", model="co/claude-opus-4-5")
```

- ✓ 100K Gratis-Tokens zum Start
- ✓ Zugriff auf alle Anbieter
- ✓ Keine API-Schlüssel zu verwalten
- [Preise ansehen →](/models/pricing)

### Möglichkeit 2: deine eigenen Schlüssel

Für die Produktion oder große Mengen

```bash
export OPENAI_API_KEY="sk-..."
export GEMINI_API_KEY="AIza..."
export ANTHROPIC_API_KEY="sk-ant-..."
export MISTRAL_API_KEY="..."
```

```python
# Use models without co/ prefix
agent = Agent("assistant", model="gpt-5")
agent = Agent("assistant", model="gemini-3.7-flash")
agent = Agent("assistant", model="claude-opus-4-5")
```

- ✓ Deployments in der Produktion
- ✓ Direkte Abrechnung
- ✓ Vorhandene Infrastruktur

## Modelle klug auswählen

Wähle automatisch das beste Modell für deinen Bedarf:

```python
def select_model(task_type: str, speed_priority: bool = False) -> str:
    """Select optimal model based on requirements."""

    if speed_priority:
        return {
            "code": "gpt-5-mini",
            "chat": "gpt-5-nano",
            "analysis": "gemini-3.7-flash"
        }.get(task_type, "gpt-5-nano")
    else:
        return {
            "code": "gpt-5",
            "reasoning": "o4-mini",
            "analysis": "claude-opus-4-5"
        }.get(task_type, "gpt-5")

# Use appropriate model
model = select_model("code", speed_priority=False)
agent = Agent("coder", model=model)
```

```text
Selected model: gpt-5
```

## Ausweichkette

Probier mehrere Modelle, wenn eines ausfällt:

```python
def create_agent_with_fallback(name: str):
    """Try multiple models if one fails."""

    model_chain = [
        "gpt-5",           # Best overall
        "claude-opus-4-5", # Strong alternative
        "gemini-3.7-flash", # Fast Gemini option
        "gpt-5-mini"       # Faster fallback
    ]

    for model in model_chain:
        try:
            return Agent(name, model=model)
        except Exception as e:
            print(f"Failed with {model}: {e}")
            continue

    raise Exception("No models available")

# Will use best available model
agent = create_agent_with_fallback("assistant")
```

```text
Using model: gpt-5
```

### Die wichtigsten Vorteile

- **Start in 60 Sekunden** mit verwalteten Schlüsseln (co auth)
- **100K Gratis-Tokens** plus Bonusguthaben, wenn du unserem Repo einen Stern gibst
- **Dieselben Preise wie bei den offiziellen APIs**, siehe [vollständige Preistabelle](/models/pricing) oder [Guthaben aufladen](https://o.openonion.ai/purchase)
- **Derselbe Code funktioniert überall.** Ändere nur den Modellnamen oder setz bzw. entferne das Präfix co/
- **Tool-Unterstützung identisch** bei allen Modellen und Anbietern
- **Einfacher Wechsel** von verwalteten zu eigenen Schlüsseln, sobald du in die Produktion gehst
