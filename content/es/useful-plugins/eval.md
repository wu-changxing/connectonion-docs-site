---
title: "Evaluar y depurar prompts de agentes de IA | ConnectOnion"
description: "Añade el plugin eval para evaluar los resultados de las tareas e inspeccionar cómo se comportan los prompts y las herramientas mientras desarrollas un agente."
heading: "eval"
lead: "Depura y prueba los prompts y las herramientas de tu agente"
source: "5aed505e096b"
anchors: ["what-it-does","generate-expected-afteruserinput","evaluate-oncomplete","quick-start","combined-with-react","one-evaluation-per-turn","how-it-works","1-generate-expected","2-evaluate-completion","events-used","use-cases","source"]
---

La evaluación es opcional. Las sesiones normales de `co ai` guardan un número limitado de registros para depurar lo reciente, pero no hacen llamadas de puntuación. Usa `co ai --eval` para activar la puntuación al terminar.

## Qué hace

El plugin `eval` te ayuda a depurar agentes durante el desarrollo:

### Generar lo esperado (after_user_input)

Genera una vez por turno del usuario lo que debería ocurrir, salvo que otro plugin ya lo haya definido para ese turno.

### Evaluar (on_complete)

Cuando el agente termina, evalúa si la tarea se completó de verdad.

## Inicio rápido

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

¿Quieres personalizarlo? Ejecuta [`co copy eval`](/cli) para obtener una copia editable.

## Combinado con re_act

Usa `re_act` para la intención y la reflexión, y deja que `eval` juzgue de forma independiente el turno completado:

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act, eval

agent = Agent("assistant", tools=[search], plugins=[re_act, eval])

agent.input("Search for Python tutorials")
# re_act: Understands the request and reflects after tools
# eval: Generates this turn's expected outcome and evaluates completion
```

## Una evaluación por turno

Una sesión que continúa conserva los mensajes y las entradas de la traza anteriores como contexto de la conversación. Las pruebas para la evaluación son más acotadas: empiezan en la entrada `user_input` del turno actual e incluyen solo los resultados de las herramientas y la respuesta final de ese turno.

El resultado esperado y el veredicto también se renuevan con cada nueva entrada del usuario. Así, una herramienta usada en una solicitud anterior no puede provocar un falso éxito ni un falso fallo en la siguiente.

## Cómo funciona

### 1. Generar lo esperado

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

### 2. Evaluar si se completó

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

## Eventos que usa

| Evento | Manejador | Propósito |
| --- | --- | --- |
| `after_user_input` | generate_expected | Define el resultado esperado |
| `on_complete` | evaluate_completion | Evalúa si la tarea se completó |

## Casos de uso

- **Desarrollo:** comprueba que tu agente completa bien las tareas
- **Pruebas:** evaluación automatizada de las respuestas del agente
- **Depuración:** detecta un uso incompleto o incorrecto de las herramientas

## Código fuente

`connectonion/useful_plugins/eval.py`

```python
# The plugin is just a list of event handlers
eval = [generate_expected, evaluate_completion]
```
