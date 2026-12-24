---
title: "llm_do(): chamadas avulsas de LLM em Python | ConnectOnion"
description: "llm_do() faz uma única chamada de LLM sem criar um agente completo. Use para classificação, extração ou geração. Aceita saída estruturada, todos os provedores e chaves gerenciadas co/."
heading: "Chamadas avulsas de LLM"
lead: "Chame LLMs diretamente, com saída estruturada opcional. Funciona com modelos da OpenAI, do Google Gemini e da Anthropic por uma interface unificada."
source: "2839bdcd3959"
anchors: ["quick-start","with-structured-output","real-examples","extract-data-from-text","use-custom-prompts","quick-analysis-tool","supported-models","structured-output-compatibility","parameters","what-you-get","common-patterns","data-extraction","quick-decisions","format-conversion","validation","tips","comparison-with-agent","error-handling","next-steps","learn-about-agents","explore-tools","see-xray"]
---

## Início rápido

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

É só isso! Uma função para qualquer tarefa de LLM, em vários provedores.

## Com saída estruturada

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

## Exemplos reais

### Extrair dados de um texto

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

### Usar prompts personalizados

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

### Ferramenta de análise rápida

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

## Modelos compatíveis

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

## Compatibilidade da saída estruturada

Ao usar `output=` com modelos Pydantic, observe estas diferenças de compatibilidade:

| Provedor | Suporte a saída estruturada |
| --- | --- |
| **OpenAI** | Todos os modelos |
| **Google Gemini** | Todos os modelos |
| **Anthropic Claude** | Só as séries 4.5/4.1 (claude-sonnet-4-5, claude-opus-4-5, claude-opus-4-1, claude-haiku-4-5) |

**Nota:** os modelos Claude legados (claude-sonnet-4, claude-opus-4) NÃO aceitam saída estruturada. Para essas tarefas, use as séries Claude 4.5 ou 4.1.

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

## Parâmetros

| Parâmetro | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `input` | str | obrigatório | O texto ou a pergunta de entrada |
| `output` | BaseModel | None | Modelo Pydantic para saída estruturada |
| `prompt` | str\|Path | None | Prompt de sistema (string ou caminho de arquivo) |
| `model` | str | "co/gemini-3.7-flash" | Modelo a usar (aceita OpenAI, Gemini, Claude) |
| `temperature` | float | 0.1 | Aleatoriedade (0=determinístico, 2=criativo) |

## O que você recebe

- Execução única: uma só rodada de LLM, sem loops
- Segurança de tipos: autocompletar completo no IDE com Pydantic
- Prompts flexíveis: strings no código ou arquivos externos
- Bons padrões: modelo rápido, temperatura baixa
- Erros claros: mensagens fáceis de entender quando algo dá errado

## Padrões comuns

### Extração de dados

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

### Decisões rápidas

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

### Conversão de formato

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

### Validação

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

## Dicas

1. **Use temperatura baixa (0-0.3) para resultados consistentes**
2. **Dê exemplos no prompt para mais precisão**
3. **Use modelos Pydantic para tudo o que for estruturado**
4. **Guarde os prompts em arquivos para reutilizá-los**

## Comparação com o Agent

| Recurso | llm_do() | Agent() |
| --- | --- | --- |
| Finalidade | Chamadas avulsas | Fluxos de várias etapas |
| Ferramentas | Não | Sim |
| Iterações | Sempre 1 | Até max_iterations |
| Estado | Sem estado | Mantém o histórico |
| Melhor para | Tarefas rápidas | Automação complexa |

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

## Tratamento de erros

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

## Próximos passos

### Conheça os agentes

Para fluxos de várias etapas

### Explore as ferramentas

Para ampliar os agentes

### Veja @xray

Para depurar
