---
title: "Avaliar e depurar prompts de agentes de IA | ConnectOnion"
description: "Adicione o plugin eval para avaliar o resultado das tarefas e inspecionar o comportamento de prompts e ferramentas durante o desenvolvimento do agente."
heading: "eval"
lead: "Depure e teste os prompts e as ferramentas do seu agente"
source: "5aed505e096b"
anchors: ["what-it-does","generate-expected-afteruserinput","evaluate-oncomplete","quick-start","combined-with-react","one-evaluation-per-turn","how-it-works","1-generate-expected","2-evaluate-completion","events-used","use-cases","source"]
---

A avaliação é opcional. As sessões comuns do `co ai` mantêm registros limitados para depuração recente, mas não fazem chamadas de pontuação. Use `co ai --eval` para ativar a pontuação de conclusão.

## O que ele faz

O plugin `eval` ajuda você a depurar agentes durante o desenvolvimento:

### Gerar o esperado (after_user_input)

Gera uma vez, para cada turno do usuário, o que deve acontecer, a menos que outro plugin já tenha definido isso para o turno.

### Avaliar (on_complete)

Depois que o agente termina, avalia se a tarefa foi realmente concluída.

## Início rápido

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

Quer personalizar? Execute [`co copy eval`](/cli) para ter uma cópia editável.

## Junto com re_act

Use `re_act` para a intenção e a reflexão e deixe o `eval` julgar o turno concluído de forma independente:

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act, eval

agent = Agent("assistant", tools=[search], plugins=[re_act, eval])

agent.input("Search for Python tutorials")
# re_act: Understands the request and reflects after tools
# eval: Generates this turn's expected outcome and evaluates completion
```

## Uma avaliação por turno

Uma sessão continuada mantém as mensagens e as entradas de trace anteriores como contexto da conversa. As evidências da avaliação são mais restritas: começam na entrada `user_input` do turno atual e incluem só os resultados das ferramentas e a resposta final daquele turno.

O resultado esperado e o veredito também são refeitos a cada nova entrada do usuário. Por isso, uma ferramenta usada em um pedido anterior não pode gerar uma falsa aprovação ou reprovação no seguinte.

## Como funciona

### 1. Gerar o esperado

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

### 2. Avaliar a conclusão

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

## Eventos usados

| Evento | Manipulador | Finalidade |
| --- | --- | --- |
| `after_user_input` | generate_expected | Definir o resultado esperado |
| `on_complete` | evaluate_completion | Avaliar se a tarefa foi concluída |

## Casos de uso

- **Desenvolvimento:** verificar se seu agente conclui as tarefas corretamente
- **Testes:** avaliação automática das respostas do agente
- **Depuração:** identificar uso incompleto ou incorreto de ferramentas

## Código-fonte

`connectonion/useful_plugins/eval.py`

```python
# The plugin is just a list of event handlers
eval = [generate_expected, evaluate_completion]
```
