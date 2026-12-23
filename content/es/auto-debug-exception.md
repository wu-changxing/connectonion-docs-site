---
title: "Depurar excepciones no capturadas en Python | ConnectOnion"
description: "Activa auto_debug_exception() para inspeccionar las variables en tiempo de ejecución y analizar fallos no capturados, excepciones lanzadas y aserciones fallidas."
heading: "Depuración automática de excepciones"
lead: "Depurador con IA para excepciones no capturadas, con inspección en tiempo de ejecución"
source: "6ef76ed44739"
anchors: ["quick-start","when-this-crashes-the-ai-will","what-makes-this-special","live-runtime-access","verified-solutions","precise-analysis","runtime-inspection-tools","executeinframecode","inspectobjectname","testfixoriginal-fixed","validateassumptionhypothesis","tracevariablevarname","real-world-examples","1-empty-collection-crash","2-nested-dictionary-access","3-debugging-logic-errors-with-assert","what-it-debugs","debugs-these","doesnt-debug-these","configuration","choose-ai-model","disable-temporarily","philosophy"]
---

SOLO depura excepciones no capturadas

Esta función solo sirve para excepciones no capturadas: cierres inesperados, excepciones lanzadas y aserciones fallidas. Para los errores de lógica que no interrumpen el programa, usa `raise` o `assert` para convertirlos en excepciones.

## Inicio rápido

30 segundos hasta la depuración con IA

Una línea para activarla. Análisis automático con IA cuando el programa falla.

```python
from connectonion import auto_debug_exception

# Enable AI debugging for exceptions
auto_debug_exception()

# Your code - any uncaught exception triggers AI analysis
data = {"users": []}
average = sum(u["age"] for u in data["users"]) / len(data["users"])  # Crashes!
```

### Cuando esto falle, la IA:

- Mostrará primero el traceback normal de Python
- Ejecutará código en el contexto del fallo para entender qué pasó
- Probará posibles correcciones con tus datos reales
- Te dará una solución que funciona, lista para copiar y pegar

## Qué la hace especial

### Acceso en vivo al tiempo de ejecución

La IA no se limita a leer tu código: tiene acceso al estado real de la ejecución en el momento del fallo. Puede ejecutar cualquier expresión de Python con tus variables y ver los valores reales que causaron el problema.

### Soluciones verificadas

Cada corrección se prueba con tus datos reales antes de proponértela. Se acabó el "esto podría funcionar": solo soluciones comprobadas que de verdad funcionan con tus datos.

### Análisis preciso

La IA puede explorar tus estructuras de datos, comprobar tipos, validar suposiciones y seguir variables por la pila de llamadas hasta encontrar la causa raíz.

## Herramientas de inspección en tiempo de ejecución

La IA dispone de herramientas potentes para investigar el estado en el momento del fallo:

### execute_in_frame(code)

Ejecuta cualquier código de Python en el contexto de la excepción. Comprueba variables, prueba expresiones y explora el estado.

### inspect_object(name)

Examina a fondo cualquier objeto: su tipo, atributos, métodos y valores.

### test_fix(original, fixed)

Prueba una posible corrección con los datos reales de la ejecución antes de proponértela.

### validate_assumption(hypothesis)

Pone a prueba hipótesis sobre la causa del fallo ejecutando código en el contexto donde ocurrió.

### trace_variable(var_name)

Muestra cómo cambió el valor de una variable a lo largo de la pila de llamadas hasta el fallo.

## Ejemplos reales

### 1. Fallo con una colección vacía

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

Análisis de depuración con IA en tiempo de ejecución:

Lo que encontré:

- Ejecutado: len(scores) → 0
- Ejecutado: sum(scores) → 0
- La división 0/0 provoca ZeroDivisionError
- También probado: max([]) lanza ValueError

Por qué falló:

La lista vacía provoca una división entre cero y hace que max()/min() fallen

Corrección verificada (probada con tus datos):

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

### 2. Acceso a un diccionario anidado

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

Análisis de depuración con IA en tiempo de ejecución:

Lo que encontré:

- Ejecutado: response['data']['user'].keys() → ['profile']
- Clave ausente: 'settings' no está en el diccionario user
- Disponible: solo existe 'profile'

Corrección verificada:

```python
# Use .get() with default value
theme = response.get('data', {}).get('user', {}).get('settings', {}).get('theme', 'light')

# Or check existence first
if 'settings' in response['data']['user']:
    theme = response['data']['user']['settings']['theme']
else:
    theme = 'light'  # Default
```

### 3. Depurar errores de lógica con assert

Para los errores de lógica que no interrumpen el programa, usa `assert` para activar la depuración con IA:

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

💡 Consejo:

Usa sentencias `assert` para detectar errores de lógica y salidas incorrectas de la IA. Cuando una aserción falla, auto_debug_exception entra en acción con acceso completo al tiempo de ejecución para ayudarte a entender qué salió mal.

## Qué depura

### Depura esto

- ✓ Fallos: KeyError, TypeError, ZeroDivisionError, etc.
- ✓ Excepciones lanzadas: raise ValueError("invalid")
- ✓ Aserciones fallidas: assert x > 0, "must be positive"
- ✓ Cualquier excepción no capturada que llegue a sys.excepthook

### No depura esto

- ✗ Errores de lógica que no lanzan excepciones
- ✗ Salidas incorrectas (salvo que compruebes con assert que son correctas)
- ✗ Problemas de rendimiento (código lento que funciona bien)
- ✗ Bucles infinitos (código que nunca lanza una excepción)

Solución:

Para depurar errores de lógica, conviértelos en excepciones con `raise` o `assert`. Eso activa auto_debug_exception y te da un análisis con IA e inspección en tiempo de ejecución.

## Configuración

### Elegir el modelo de IA

```python
# Default: o4-mini (fast and cheap)
auto_debug_exception()

# Use a more powerful model
auto_debug_exception(model="gpt-4o")

# Use Claude for complex analysis
auto_debug_exception(model="claude-sonnet-4")
```

### Desactivarla temporalmente

Define la variable de entorno para desactivarla:

```bash
# In your .env file
CONNECTONION_AUTO_DEBUG=false

# Or in terminal
export CONNECTONION_AUTO_DEBUG=false
```

## Filosofía

Se acabó adivinar. Obtén soluciones verificadas.

Las herramientas de depuración tradicionales te muestran *qué* falló. Nosotros te mostramos *por qué* falló y *cómo* arreglarlo, probado con tus datos reales.

La IA tiene acceso en vivo al estado de ejecución de tu programa. Puede ejecutar código, inspeccionar objetos y probar correcciones antes de proponértelas. Se verifica que cada solución funcione con tus datos.

Del fallo a la solución en segundos.
