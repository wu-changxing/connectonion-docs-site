---
title: "Depuración interactiva de agentes de IA | ConnectOnion"
description: "Depura tus agentes de IA como si fueran código. Haz pausas en puntos de interrupción, inspecciona el estado, modifica variables y explora escenarios hipotéticos."
heading: "Depuración interactiva"
lead: "Depura tus agentes de IA como si fueran código. Haz pausas en puntos de interrupción, inspecciona el estado, modifica variables y explora escenarios hipotéticos."
source: "4c4da9bdf8c1"
anchors: ["60-second-quick-start","the-interactive-menu","method-1-arrow-keys-beginner-friendly","method-2-shortcuts-power-user","available-features","continue-execution","edit-variables-python-repl","ask-why-the-agent-chose-this-tool","complete-user-journey","best-practices","1-strategic-xray-placement","2-test-edge-cases-in-python-mode","when-to-use","perfect-for","not-for","frequently-asked-questions","how-do-i-continue-execution","can-i-still-use-agentinput-directly","is-this-slow","works-in-jupyter-notebooks","ready-to-debug-like-a-pro"]
---

Estado de las funciones

**Disponible:** Continuar, Editar variables (REPL de Python), Por qué esta herramienta, Salir, Mostrar el código fuente

**Lo más importante:** usa las flechas para moverte por los menús o pulsa `c` para continuar. ¡Con eso ya puedes empezar!

## Inicio rápido en 60 segundos

Añade `@xray` a las herramientas que quieras inspeccionar y luego llama a `agent.auto_debug()`:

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

## El menú interactivo

En cada punto de interrupción de `@xray` verás este menú:

```
What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Why this tool? 🤔          [w]
    Quit debugging 🚫          [q]
>
```

### Método 1: flechas (para principiantes)

- ↑ ↓ Mueve la selección hacia arriba y hacia abajo
- Enter Selecciona la opción resaltada

### Método 2: atajos (para usuarios avanzados)

- `c` Continuar la ejecución
- `e` Editar variables
- `w` Preguntar por qué se eligió esta herramienta
- `q` Salir de la depuración

**Los dos métodos hacen exactamente lo mismo**: ¡usa el que te resulte más natural!

## Funciones disponibles

### Continuar la ejecución

Disponible

La acción más habitual: solo tienes que pulsar `c` o `Enter` para continuar:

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

### Editar variables (REPL de Python)

Disponible

Modifica variables para probar escenarios hipotéticos. Es un REPL de Python completo con acceso a todas las variables:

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

**Prueba cualquier escenario:** resultados vacíos, conjuntos de datos grandes, errores, casos límite… ¡Solo tienes que modificar las variables y ver cómo responde tu agente!

### Preguntar por qué el agente eligió esta herramienta

Pulsa `w`. Un modelo lee el prompt, los argumentos y el resultado, y explica la elección. Consume crédito de modelo.

## Recorrido completo

Veamos una sesión de depuración completa:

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

## Buenas prácticas

### 1. Coloca @xray de forma estratégica

Añade `@xray` a:

- Llamadas a API y operaciones de base de datos
- Lógica de negocio compleja
- Herramientas que fallan a menudo o tienen efectos secundarios importantes

Omite las utilidades sencillas y las funciones puras.

### 2. Prueba casos límite en el modo Python

>>> # Resultados vacíos >>> result = [] >>> # Conjunto de datos grande >>> result = [item for item in range(10000)] >>> # Respuestas de error >>> result = {"error": "API timeout", "retry_after": 60} >>> # Unicode/caracteres especiales >>> result = {"name": "用户名", "emoji": "🎉"}

**Depuración con viajes en el tiempo:** cambia una variable y observa cómo cambia el comportamiento de todo el agente.

## Cuándo usarlo

### Perfecto para

- ✓ Desarrollo: crear y probar agentes
- ✓ Depuración: encontrar comportamientos inesperados
- ✓ Aprendizaje: entender las decisiones del agente
- ✓ Probar casos límite: escenarios hipotéticos
- ✓ Ingeniería de prompts: descubrir qué funciona

### No sirve para

- ✗ Producción: requiere interacción humana
- ✗ Pruebas automatizadas: usa aserciones en su lugar
- ✗ Pipelines de CI/CD: no funciona de forma no interactiva
- ✗ Scripts sencillos: es excesivo para tareas básicas

## Preguntas frecuentes

### ¿Cómo continúo la ejecución?

Pulsa 'c' o Enter en el menú, o escribe '/continue' desde cualquier modo.

### ¿Puedo seguir usando agent.input() directamente?

Sí: .auto_debug() es opcional. Úsalo solo cuando necesites depuración interactiva.

### ¿Es lento?

No: la velocidad de ejecución es la misma. Las pausas solo se producen en los puntos de interrupción.

### ¿Funciona en notebooks de Jupyter?

¡Sí! Funciona en cualquier entorno de Python con soporte de terminal.

## ¿Listo para depurar como un profesional?

¡Solo tienes que llamar a `agent.auto_debug()` y explorar!

Los consejos te irán guiando: no hace falta memorizar nada. 🔍
