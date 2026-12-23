---
title: "llm_do(): llamadas únicas a un LLM en Python — ConnectOnion"
description: "llm_do() hace una sola llamada a un LLM sin crear un agente completo. Úsalo para clasificar, extraer datos o generar texto. Admite salida estructurada, todos los proveedores y claves gestionadas co/."
heading: "Llamadas únicas a un LLM"
lead: "Llama directamente a un LLM, con salida estructurada opcional. Admite modelos de OpenAI, Google Gemini y Anthropic con una interfaz unificada."
source: "2839bdcd3959"
anchors: ["quick-start","with-structured-output","real-examples","extract-data-from-text","use-custom-prompts","quick-analysis-tool","supported-models","structured-output-compatibility","parameters","what-you-get","common-patterns","data-extraction","quick-decisions","format-conversion","validation","tips","comparison-with-agent","error-handling","next-steps","learn-about-agents","explore-tools","see-xray"]
---

## Inicio rápido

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

¡Eso es todo! Una función para cualquier tarea con LLM, con varios proveedores.

## Con salida estructurada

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

## Ejemplos reales

### Extraer datos de un texto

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

### Usar prompts propios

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

### Herramienta de análisis rápido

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

## Modelos compatibles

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

## Compatibilidad con la salida estructurada

Cuando uses `output=` con modelos de Pydantic, ten en cuenta estas diferencias de compatibilidad:

| Proveedor | Compatibilidad con la salida estructurada |
| --- | --- |
| **OpenAI** | Todos los modelos |
| **Google Gemini** | Todos los modelos |
| **Anthropic Claude** | Solo las series 4.5/4.1 (claude-sonnet-4-5, claude-opus-4-5, claude-opus-4-1, claude-haiku-4-5) |

**Nota:** los modelos Claude anteriores (claude-sonnet-4, claude-opus-4) NO admiten salidas estructuradas. Usa las series Claude 4.5 o 4.1 para tareas con salida estructurada.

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

## Parámetros

| Parámetro | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `input` | str | obligatorio | El texto o la pregunta de entrada |
| `output` | BaseModel | None | Modelo de Pydantic para la salida estructurada |
| `prompt` | str\|Path | None | Prompt de sistema (cadena o ruta de archivo) |
| `model` | str | "co/gemini-3.7-flash" | Modelo que se usa (admite OpenAI, Gemini, Claude) |
| `temperature` | float | 0.1 | Aleatoriedad (0=determinista, 2=creativo) |

## Qué obtienes

- Ejecución única: una sola ronda con el LLM, sin bucles
- Seguridad de tipos: autocompletado completo en el IDE con Pydantic
- Prompts flexibles: cadenas en el código o archivos externos
- Buenos valores predeterminados: modelo rápido, temperatura baja
- Errores claros: mensajes comprensibles cuando algo sale mal

## Patrones comunes

### Extracción de datos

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

### Decisiones rápidas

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

### Conversión de formato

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

### Validación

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

## Consejos

1. 1.**Usa una temperatura baja (0-0.3) para obtener resultados consistentes**
2. 2.**Incluye ejemplos en tu prompt para mejorar la precisión**
3. 3.**Usa modelos de Pydantic para todo lo estructurado**
4. 4.**Guarda los prompts en archivos para reutilizarlos**

## Comparación con Agent

| Característica | llm_do() | Agent() |
| --- | --- | --- |
| Propósito | Llamadas únicas | Flujos de trabajo de varios pasos |
| Herramientas | No | Sí |
| Iteraciones | Siempre 1 | Hasta max_iterations |
| Estado | Sin estado | Mantiene el historial |
| Ideal para | Tareas rápidas | Automatización compleja |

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

## Gestión de errores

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

## Siguientes pasos

### Aprende sobre los agentes

Para flujos de trabajo de varios pasos

### Explora las herramientas

Para ampliar los agentes

### Consulta @xray

Para depurar
