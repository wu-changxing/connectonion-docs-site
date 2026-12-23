---
title: "Agente calculadora en Python | ConnectOnion"
description: "Aprende a validar entradas, gestionar errores y aplicar buenas prácticas de seguridad creando una calculadora matemática segura."
heading: "Agente calculadora"
source: "ef6c92e4d286"
anchors: ["what-youll-learn","input-validation","error-handling","multiple-tools","system-prompts","basic-calculator","complete-example-with-security","expected-output","security-features","input-validation-2","safe-evaluation","error-handling-2","advanced-features","try-it-yourself"]
---

Aprende a validar entradas, gestionar errores y aplicar buenas prácticas de seguridad creando una calculadora matemática segura.

## Qué aprenderás

### Validación de entradas

Filtrado y validación seguros de las entradas

### Gestión de errores

Tratamiento adecuado de los errores y mensajes claros

### Varias herramientas

Integrar varias herramientas en un solo agente

### Prompts de sistema

Guiar la elección de herramientas con prompts

### Calculadora básica

```python
from connectonion import Agent

def calculate(expression: str) -> str:
    """Safely evaluate basic math expressions."""
    try:
        # Only allow safe characters
        allowed = set('0123456789+-*/()., ')
        if not all(c in allowed for c in expression):
            return "Error: Only basic math operations allowed"
        
        result = eval(expression)
        return f"{expression} = {result}"
    except Exception as e:
        return f"Error: {str(e)}"

def get_help() -> str:
    """Get help about available math operations."""
    return """Available operations:
    + Addition
    - Subtraction  
    * Multiplication
    / Division
    () Parentheses for grouping
    
    Example: 2 + 3 * 4"""

# Create calculator agent
agent = Agent(
    name="calculator",
    tools=[calculate, get_help],
    max_iterations=5  # Math operations are straightforward
)

response = agent.input("What's 25 + 17 * 3?")
print(response)
```

### Ejemplo completo con seguridad

```python
# calculator_agent.py
import os
from connectonion import Agent

# Set your OpenAI API key
os.environ['OPENAI_API_KEY'] = 'your-api-key-here'

def calculate(expression: str) -> str:
    """Safely evaluate basic math expressions like 2+3*4."""
    try:
        # Input validation - only allow safe mathematical characters
        allowed_chars = set('0123456789+-*/()., ')
        if not all(c in allowed_chars for c in expression):
            return "Error: Only basic math operations (+, -, *, /, parentheses) are allowed"
        
        # Prevent empty expressions
        if not expression.strip():
            return "Error: Please provide a math expression"
            
        # Evaluate the expression safely
        result = eval(expression)
        return f"Calculation: {expression} = {result}"
    except ZeroDivisionError:
        return f"Error: Division by zero in expression '{expression}'"
    except Exception as e:
        return f"Math Error: {str(e)} in expression '{expression}'"

def get_help() -> str:
    """Get help about available math operations and examples."""
    return """🧮 Calculator Help
    
Available operations:
• Addition: +
• Subtraction: -  
• Multiplication: *
• Division: /
• Parentheses: () for grouping
• Decimals: . (like 3.14)

Examples:
• Simple: 2 + 3
• Complex: (10 + 5) * 2 / 3
• Decimals: 3.14 * 2.5
• Order of operations: 2 + 3 * 4 = 14 (not 20!)"""

def validate_expression(expression: str) -> str:
    """Check if a math expression is valid before calculating."""
    if not expression or not expression.strip():
        return "❌ Empty expression - please provide a math problem"
    
    allowed_chars = set('0123456789+-*/()., ')
    invalid_chars = [c for c in expression if c not in allowed_chars]
    
    if invalid_chars:
        return f"❌ Invalid characters found: {', '.join(set(invalid_chars))}. Only use: 0-9, +, -, *, /, (, ), ."
    
    # Check for basic syntax issues
    if expression.count('(') != expression.count(')'):
        return "❌ Mismatched parentheses"
    
    return "✅ Expression looks valid!"

# Create the calculator agent
agent = Agent(
    name="calculator",
    system_prompt="""You are a helpful calculator assistant. 
    Always use the calculate() function for math operations.
    If users ask for help or seem confused, use get_help().
    If they want to check an expression first, use validate_expression().""",
    tools=[calculate, get_help, validate_expression]
)

if __name__ == "__main__":
    print("=== Calculator Agent Demo ===\n")
    
    # Test various calculations
    test_cases = [
        "What's 25 + 17 * 3?",
        "Help me understand what operations are available",
        "Is '2 + 3 *' a valid expression?",
        "Calculate (100 - 25) / 5 + 10",
        "What's 22 / 7?"
    ]
    
    for i, test in enumerate(test_cases, 1):
        print(f"Test {i}: {test}")
        response = agent.input(test)
        print(f"Response: {response}\n")
        print("-" * 50)
```

### Salida esperada

```
=== Calculator Agent Demo ===

Test 1: What's 25 + 17 * 3?
Response: Calculation: 25 + 17 * 3 = 76

Test 2: Help me understand what operations are available
Response: 🧮 Calculator Help

Available operations:
• Addition: +
• Subtraction: -
• Multiplication: *
• Division: /
• Parentheses: () for grouping
• Decimals: . (like 3.14)

Test 3: Is '2 + 3 *' a valid expression?
Response: ❌ Expression looks invalid - incomplete operation

Test 4: Calculate (100 - 25) / 5 + 10
Response: Calculation: (100 - 25) / 5 + 10 = 25.0
```

### Funciones de seguridad

#### Validación de entradas

Solo permite caracteres matemáticos seguros (0-9, +, -, *, /, (, ), ., espacio).

#### Evaluación segura

Filtra la entrada antes de usar eval() para evitar la inyección de código.

#### 🚨 Gestión de errores

Captura las divisiones entre cero, los errores de sintaxis y las operaciones no válidas sin interrumpir el programa.

### Funciones avanzadas

Varias herramientas

- `calculate()` - Operaciones matemáticas básicas
- `get_help()` - Ayuda para el usuario
- `validate_expression()` - Comprobación de la entrada

Prompt de sistema

Indica al agente cuándo usar cada herramienta según lo que necesite el usuario.

### Pruébalo tú

[Descargar el ejemplo completo](data:text/plain;charset=utf-8,%23%20calculator_agent.py%0Aimport%20os%0Afrom%20connectonion%20import%20Agent%0A%0A%23%20Set%20your%20OpenAI%20API%20key%0Aos.environ%5B'OPENAI_API_KEY'%5D%20%3D%20'your-api-key-here'%0A%0Adef%20calculate(expression%3A%20str)%20-%3E%20str%3A%0A%20%20%20%20%22%22%22Safely%20evaluate%20basic%20math%20expressions%20like%202%2B3*4.%22%22%22%0A%20%20%20%20try%3A%0A%20%20%20%20%20%20%20%20%23%20Input%20validation%20-%20only%20allow%20safe%20mathematical%20characters%0A%20%20%20%20%20%20%20%20allowed_chars%20%3D%20set('0123456789%2B-*%2F().%2C%20')%0A%20%20%20%20%20%20%20%20if%20not%20all(c%20in%20allowed_chars%20for%20c%20in%20expression)%3A%0A%20%20%20%20%20%20%20%20%20%20%20%20return%20%22Error%3A%20Only%20basic%20math%20operations%20(%2B%2C%20-%2C%20*%2C%20%2F%2C%20parentheses)%20are%20allowed%22%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%23%20Prevent%20empty%20expressions%0A%20%20%20%20%20%20%20%20if%20not%20expression.strip()%3A%0A%20%20%20%20%20%20%20%20%20%20%20%20return%20%22Error%3A%20Please%20provide%20a%20math%20expression%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%23%20Evaluate%20the%20expression%20safely%0A%20%20%20%20%20%20%20%20result%20%3D%20eval(expression)%0A%20%20%20%20%20%20%20%20return%20f%22Calculation%3A%20%7Bexpression%7D%20%3D%20%7Bresult%7D%22%0A%20%20%20%20except%20ZeroDivisionError%3A%0A%20%20%20%20%20%20%20%20return%20f%22Error%3A%20Division%20by%20zero%20in%20expression%20'%7Bexpression%7D'%22%0A%20%20%20%20except%20Exception%20as%20e%3A%0A%20%20%20%20%20%20%20%20return%20f%22Math%20Error%3A%20%7Bstr(e)%7D%20in%20expression%20'%7Bexpression%7D'%22%0A%0Adef%20get_help()%20-%3E%20str%3A%0A%20%20%20%20%22%22%22Get%20help%20about%20available%20math%20operations%20and%20examples.%22%22%22%0A%20%20%20%20return%20%22%22%22%F0%9F%A7%AE%20Calculator%20Help%0A%20%20%20%20%0AAvailable%20operations%3A%0A%E2%80%A2%20Addition%3A%20%2B%0A%E2%80%A2%20Subtraction%3A%20-%20%20%0A%E2%80%A2%20Multiplication%3A%20*%0A%E2%80%A2%20Division%3A%20%2F%0A%E2%80%A2%20Parentheses%3A%20()%20for%20grouping%0A%E2%80%A2%20Decimals%3A%20.%20(like%203.14)%0A%0AExamples%3A%0A%E2%80%A2%20Simple%3A%202%20%2B%203%0A%E2%80%A2%20Complex%3A%20(10%20%2B%205)%20*%202%20%2F%203%0A%E2%80%A2%20Decimals%3A%203.14%20*%202.5%0A%E2%80%A2%20Order%20of%20operations%3A%202%20%2B%203%20*%204%20%3D%2014%20(not%2020!)%22%22%22%0A%0Adef%20validate_expression(expression%3A%20str)%20-%3E%20str%3A%0A%20%20%20%20%22%22%22Check%20if%20a%20math%20expression%20is%20valid%20before%20calculating.%22%22%22%0A%20%20%20%20if%20not%20expression%20or%20not%20expression.strip()%3A%0A%20%20%20%20%20%20%20%20return%20%22%E2%9D%8C%20Empty%20expression%20-%20please%20provide%20a%20math%20problem%22%0A%20%20%20%20%0A%20%20%20%20allowed_chars%20%3D%20set('0123456789%2B-*%2F().%2C%20')%0A%20%20%20%20invalid_chars%20%3D%20%5Bc%20for%20c%20in%20expression%20if%20c%20not%20in%20allowed_chars%5D%0A%20%20%20%20%0A%20%20%20%20if%20invalid_chars%3A%0A%20%20%20%20%20%20%20%20return%20f%22%E2%9D%8C%20Invalid%20characters%20found%3A%20%7B'%2C%20'.join(set(invalid_chars))%7D.%20Only%20use%3A%200-9%2C%20%2B%2C%20-%2C%20*%2C%20%2F%2C%20(%2C%20)%2C%20.%22%0A%20%20%20%20%0A%20%20%20%20%23%20Check%20for%20basic%20syntax%20issues%0A%20%20%20%20if%20expression.count('(')%20!%3D%20expression.count(')')%3A%0A%20%20%20%20%20%20%20%20return%20%22%E2%9D%8C%20Mismatched%20parentheses%22%0A%20%20%20%20%0A%20%20%20%20return%20%22%E2%9C%85%20Expression%20looks%20valid!%22%0A%0A%23%20Create%20the%20calculator%20agent%0Aagent%20%3D%20Agent(%0A%20%20%20%20name%3D%22calculator%22%2C%0A%20%20%20%20system_prompt%3D%22%22%22You%20are%20a%20helpful%20calculator%20assistant.%20%0A%20%20%20%20Always%20use%20the%20calculate()%20function%20for%20math%20operations.%0A%20%20%20%20If%20users%20ask%20for%20help%20or%20seem%20confused%2C%20use%20get_help().%0A%20%20%20%20If%20they%20want%20to%20check%20an%20expression%20first%2C%20use%20validate_expression().%22%22%22%2C%0A%20%20%20%20tools%3D%5Bcalculate%2C%20get_help%2C%20validate_expression%5D%0A)%0A%0Aif%20__name__%20%3D%3D%20%22__main__%22%3A%0A%20%20%20%20print(%22%3D%3D%3D%20Calculator%20Agent%20Demo%20%3D%3D%3D%5Cn%22)%0A%20%20%20%20%0A%20%20%20%20%23%20Test%20various%20calculations%0A%20%20%20%20test_cases%20%3D%20%5B%0A%20%20%20%20%20%20%20%20%22What's%2025%20%2B%2017%20*%203%3F%22%2C%0A%20%20%20%20%20%20%20%20%22Help%20me%20understand%20what%20operations%20are%20available%22%2C%0A%20%20%20%20%20%20%20%20%22Is%20'2%20%2B%203%20*'%20a%20valid%20expression%3F%22%2C%0A%20%20%20%20%20%20%20%20%22Calculate%20(100%20-%2025)%20%2F%205%20%2B%2010%22%2C%0A%20%20%20%20%20%20%20%20%22What's%2022%20%2F%207%3F%22%0A%20%20%20%20%5D%0A%20%20%20%20%0A%20%20%20%20for%20i%2C%20test%20in%20enumerate(test_cases%2C%201)%3A%0A%20%20%20%20%20%20%20%20print(f%22Test%20%7Bi%7D%3A%20%7Btest%7D%22)%0A%20%20%20%20%20%20%20%20response%20%3D%20agent.input(test)%0A%20%20%20%20%20%20%20%20print(f%22Response%3A%20%7Bresponse%7D%5Cn%22)%0A%20%20%20%20%20%20%20%20print(%22-%22%20*%2050))

Calculadora completa con funciones de seguridad y gestión de errores
