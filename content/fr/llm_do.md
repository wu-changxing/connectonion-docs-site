---
title: "llm_do() : un appel LLM unique en Python | ConnectOnion"
description: "llm_do() fait un seul appel LLM sans créer d’agent complet. À utiliser pour la classification, l’extraction ou la génération. Prend en charge la sortie structurée, tous les fournisseurs et les clés gérées co/."
heading: "Appels LLM uniques"
lead: "Appelez directement un LLM, avec une sortie structurée facultative. Prend en charge les modèles OpenAI, Google Gemini et Anthropic avec une interface unifiée."
source: "2839bdcd3959"
anchors: ["quick-start","with-structured-output","real-examples","extract-data-from-text","use-custom-prompts","quick-analysis-tool","supported-models","structured-output-compatibility","parameters","what-you-get","common-patterns","data-extraction","quick-decisions","format-conversion","validation","tips","comparison-with-agent","error-handling","next-steps","learn-about-agents","explore-tools","see-xray"]
---

## Démarrage rapide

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

C’est tout ! Une seule fonction pour n’importe quelle tâche LLM, chez plusieurs fournisseurs.

## Avec une sortie structurée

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

## Exemples concrets

### Extraire des données d’un texte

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

### Utiliser des prompts personnalisés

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

### Outil d’analyse rapide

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

## Modèles pris en charge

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

## Compatibilité de la sortie structurée

Quand vous utilisez `output=` avec des modèles Pydantic, tenez compte de ces différences de compatibilité :

| Fournisseur | Prise en charge de la sortie structurée |
| --- | --- |
| **OpenAI** | Tous les modèles |
| **Google Gemini** | Tous les modèles |
| **Anthropic Claude** | Uniquement les séries 4.5/4.1 (claude-sonnet-4-5, claude-opus-4-5, claude-opus-4-1, claude-haiku-4-5) |

**Remarque :** les anciens modèles Claude (claude-sonnet-4, claude-opus-4) ne prennent PAS en charge la sortie structurée. Pour ces tâches, utilisez les séries Claude 4.5 ou 4.1.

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

## Paramètres

| Paramètre | Type | Par défaut | Description |
| --- | --- | --- | --- |
| `input` | str | obligatoire | Le texte ou la question en entrée |
| `output` | BaseModel | None | Modèle Pydantic pour la sortie structurée |
| `prompt` | str\|Path | None | Prompt système (chaîne ou chemin de fichier) |
| `model` | str | "co/gemini-3.7-flash" | Modèle à utiliser (OpenAI, Gemini et Claude pris en charge) |
| `temperature` | float | 0.1 | Part de hasard (0 = déterministe, 2 = créatif) |

## Ce que vous obtenez

- Exécution unique : un seul tour de LLM, pas de boucle
- Sûreté des types : autocomplétion complète dans l’IDE avec Pydantic
- Prompts souples : chaînes directes ou fichiers externes
- Valeurs par défaut judicieuses : modèle rapide, température basse
- Erreurs claires : des messages compréhensibles quand quelque chose échoue

## Patterns courants

### Extraction de données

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

### Décisions rapides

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

### Conversion de format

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

### Validation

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

## Conseils

1. **Utilisez une température basse (0-0.3) pour des résultats constants**
2. **Donnez des exemples dans votre prompt pour plus de précision**
3. **Utilisez des modèles Pydantic pour tout ce qui est structuré**
4. **Gardez vos prompts dans des fichiers pour les réutiliser**

## Comparaison avec Agent

| Fonctionnalité | llm_do() | Agent() |
| --- | --- | --- |
| But | Appels uniques | Workflows en plusieurs étapes |
| Outils | Non | Oui |
| Itérations | Toujours 1 | Jusqu’à max_iterations |
| État | Sans état | Conserve l’historique |
| Idéal pour | Les tâches rapides | L’automatisation complexe |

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

## Gestion des erreurs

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

## Prochaines étapes

### Découvrir les agents

Pour les workflows en plusieurs étapes

### Explorer les outils

Pour étendre les agents

### Voir @xray

Pour le débogage
