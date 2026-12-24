---
title: "Depuração automática de exceções em Python | ConnectOnion"
description: "Ative auto_debug_exception() para inspecionar variáveis em tempo de execução e analisar travamentos não tratados, exceções lançadas e asserções que falharam."
heading: "Depuração automática de exceções"
lead: "Depurador com IA para exceções não tratadas, com inspeção em tempo de execução"
source: "6ef76ed44739"
anchors: ["quick-start","when-this-crashes-the-ai-will","what-makes-this-special","live-runtime-access","verified-solutions","precise-analysis","runtime-inspection-tools","executeinframecode","inspectobjectname","testfixoriginal-fixed","validateassumptionhypothesis","tracevariablevarname","real-world-examples","1-empty-collection-crash","2-nested-dictionary-access","3-debugging-logic-errors-with-assert","what-it-debugs","debugs-these","doesnt-debug-these","configuration","choose-ai-model","disable-temporarily","philosophy"]
---

Depura SOMENTE exceções não tratadas

Este recurso só funciona com exceções não tratadas: travamentos, exceções lançadas e asserções que falharam. Para erros de lógica que não travam o programa, use `raise` ou `assert` para convertê-los em exceções.

## Início rápido

30 segundos até a depuração com IA

Uma linha para ativar. Análise automática com IA quando algo trava.

```python
from connectonion import auto_debug_exception

# Enable AI debugging for exceptions
auto_debug_exception()

# Your code - any uncaught exception triggers AI analysis
data = {"users": []}
average = sum(u["age"] for u in data["users"]) / len(data["users"])  # Crashes!
```

### Quando isto travar, a IA vai:

- Mostrar primeiro o traceback normal do Python
- Executar código no contexto do travamento para entender o que aconteceu
- Testar possíveis correções com seus dados reais
- Entregar uma solução que funciona, pronta para copiar e colar

## O que torna isto especial

### Acesso ao estado em tempo de execução

A IA não está só lendo seu código: ela tem acesso ao estado real do programa no momento do travamento. Pode executar qualquer expressão Python com suas variáveis e ver os valores reais que causaram o problema.

### Soluções verificadas

Toda correção é testada com seus dados reais antes de ser sugerida. Chega de "isto talvez funcione": só soluções comprovadas, que realmente funcionam com seus dados.

### Análise precisa

A IA pode explorar suas estruturas de dados, verificar tipos, validar suposições e seguir variáveis pela pilha de chamadas até encontrar a causa raiz.

## Ferramentas de inspeção em tempo de execução

A IA tem acesso a ferramentas poderosas para investigar o estado do travamento:

### execute_in_frame(code)

Executa qualquer código Python no contexto da exceção. Verifique variáveis, teste expressões, explore o estado.

### inspect_object(name)

Examina qualquer objeto a fundo: tipo, atributos, métodos e valores.

### test_fix(original, fixed)

Testa uma possível correção com os dados reais da execução antes de sugeri-la a você.

### validate_assumption(hypothesis)

Testa hipóteses sobre a causa do travamento executando código no contexto em que ele ocorreu.

### trace_variable(var_name)

Mostra como o valor de uma variável mudou ao longo da pilha de chamadas até o travamento.

## Exemplos do mundo real

### 1. Travamento com coleção vazia

```python
from connectonion import auto_debug_exception
auto_debug_exception()

def calculate_metrics(scores):
    return {
        'average': sum(scores) / len(scores),  # Crashes if empty!
        'maximum': max(scores),
        'minimum': min(scores)
    }

result = calculate_metrics([])  # 💥 Multiple issues!
```

Análise da IA em tempo de execução:

O que encontrei:

- Executado: len(scores) → 0
- Executado: sum(scores) → 0
- A divisão 0/0 causa ZeroDivisionError
- Também testado: max([]) lança ValueError

Por que falhou:

A lista vazia causa divisão por zero e faz max()/min() falhar

Correção verificada (testada com seus dados):

```python
def calculate_metrics(scores):
    if not scores:
        return {
            'average': 0,
            'maximum': None,
            'minimum': None
        }
    return {
        'average': sum(scores) / len(scores),
        'maximum': max(scores),
        'minimum': min(scores)
    }
```

### 2. Acesso a dicionários aninhados

```python
from connectonion import auto_debug_exception
auto_debug_exception()

# API response with unexpected structure
response = {
    'data': {
        'user': {
            'profile': {'name': 'Alice'}
            # Missing 'settings' key!
        }
    }
}

# Try to access nested key
theme = response['data']['user']['settings']['theme']  # 💥 KeyError!
```

Análise da IA em tempo de execução:

O que encontrei:

- Executado: response['data']['user'].keys() → ['profile']
- Chave ausente: 'settings' não está no dicionário user
- Disponível: só existe 'profile'

Correção verificada:

```python
# Use .get() with default value
theme = response.get('data', {}).get('user', {}).get('settings', {}).get('theme', 'light')

# Or check existence first
if 'settings' in response['data']['user']:
    theme = response['data']['user']['settings']['theme']
else:
    theme = 'light'  # Default
```

### 3. Depurar erros de lógica com assert

Para erros de lógica que não travam o programa, use `assert` para acionar a depuração com IA:

```python
from connectonion import auto_debug_exception, Agent
auto_debug_exception()

# Create a sentiment analyzer
agent = Agent("sentiment", system_prompt="Analyze sentiment. Return ONLY 'positive', 'negative', or 'neutral'.")

text = "This product is terrible!"
result = agent.input(text)

# Validate output with assertion
valid_sentiments = ["positive", "negative", "neutral"]
actual = result.strip().lower()

assert actual in valid_sentiments, f"Invalid sentiment: '{actual}'"
assert actual == "negative", f"Wrong sentiment for '{text}': got '{actual}'"  # 💥 Triggers if wrong!
```

💡 Dica:

Use instruções `assert` para pegar erros de lógica e saídas erradas da IA. Quando uma asserção falha, auto_debug_exception entra em ação com acesso total ao estado em tempo de execução e ajuda você a entender o que deu errado.

## O que ele depura

### Depura

- ✓ Travamentos: KeyError, TypeError, ZeroDivisionError etc.
- ✓ Exceções lançadas: raise ValueError("invalid")
- ✓ Asserções que falharam: assert x > 0, "must be positive"
- ✓ Qualquer exceção não tratada que chegue a sys.excepthook

### Não depura

- ✗ Erros de lógica que não lançam exceções
- ✗ Saídas erradas (a menos que você verifique com assert)
- ✗ Problemas de desempenho (código lento que roda sem erro)
- ✗ Loops infinitos (código que nunca lança uma exceção)

Solução:

Para depurar erros de lógica, converta-os em exceções com `raise` ou `assert`. Isso aciona o auto_debug_exception e dá a você uma análise da IA com inspeção em tempo de execução.

## Configuração

### Escolher o modelo de IA

```python
# Default: o4-mini (fast and cheap)
auto_debug_exception()

# Use a more powerful model
auto_debug_exception(model="gpt-4o")

# Use Claude for complex analysis
auto_debug_exception(model="claude-sonnet-4")
```

### Desativar temporariamente

Defina a variável de ambiente para desativar:

```bash
# In your .env file
CONNECTONION_AUTO_DEBUG=false

# Or in terminal
export CONNECTONION_AUTO_DEBUG=false
```

## Filosofia

Chega de adivinhar. Receba soluções verificadas.

As ferramentas tradicionais de depuração mostram *o que* quebrou. Nós mostramos *por que* quebrou e *como* corrigir, com teste feito nos seus dados reais.

A IA tem acesso ao estado do seu programa em tempo de execução. Ela pode executar código, inspecionar objetos e testar correções antes de sugeri-las. Cada solução é verificada para funcionar com seus dados.

Do travamento à solução em segundos.
