---
title: "xray.trace(): trazas de agentes de IA en Python | ConnectOnion"
description: "Trazas visuales de la ejecución de los agentes de ConnectOnion: tiempos, entradas, salidas y errores de un vistazo."
heading: "xray.trace()"
lead: "Trazas visuales de la ejecución de los agentes de ConnectOnion: tiempos, entradas, salidas y errores de un vistazo."
source: "9c09ae54709b"
anchors: ["key-features","visual-flow","performance","smart-display","error-tracking","progressive-examples","1-simple-single-tool","2-multiple-tool-chain","3-error-handling-recovery","4-performance-bottleneck-analysis","5-ide-breakpoint-debugging","visual-format-reference","status-indicators","data-flow","timing-display"]
---

## Funciones clave

### Flujo visual

Mira todas las llamadas a herramientas en orden

### Rendimiento

Tiempo de ejecución de cada paso

### Presentación inteligente

Recorte inteligente de los datos

### Seguimiento de errores

Errores y detalles mostrados con claridad

## Ejemplos paso a paso

Aprende xray.trace() de lo sencillo a lo avanzado con estos ejemplos. Cada uno se apoya en los conceptos anteriores.

1

### 1. Una sola herramienta

Ejemplo mínimo con una llamada a una herramienta

Código Python

```python
from connectonion import Agent, xray

@xray
def greet(name: str) -> str:
    """Simple greeting function."""
    return f"Hello, {name}!"

# Create agent
agent = Agent("greeter", tools=[greet])
result = agent.input("Say hello to Alice")

# View execution trace
xray.trace()
```

Salida de la traza

Task: "Say hello to Alice" [1] 12ms greet(name="Alice") IN → name: "Alice" OUT ← "Hello, Alice!" Total: 12ms 1 step 1 iteration

2

### 2. Cadena de varias herramientas

El agente usa varias herramientas en secuencia

Código Python

```python
from connectonion import Agent, xray

@xray
def analyze_text(text: str) -> dict:
    """Analyze text and return metrics."""
    return {
        'word_count': len(text.split()),
        'char_count': len(text),
        'sentiment': 'neutral'
    }

@xray
def generate_summary(text: str, max_words: int = 10) -> str:
    """Generate a summary of the text."""
    words = text.split()[:max_words]
    return f"Summary: {' '.join(words)}..."

# Create and run agent
agent = Agent(
    name="text_processor",
    tools=[analyze_text, generate_summary]
)

result = agent.input("Analyze this sample text and create a summary")

# View the execution trace
xray.trace()
```

Salida de la traza

Task: "Analyze this sample text and create a summary" [1] 45ms analyze_text(text="Analyze this sample text and create a summary") IN → text: "Analyze this sample text and create a summary" OUT ← {'word_count': 11, 'char_count': 51, 'sentiment': 'neutral'} [2] 23ms generate_summary(text="Analyze this sample text and create a summary", max_words=10) IN → text: "Analyze this sample text and create a summary" IN → max_words: 10 OUT ← "Summary: Analyze this sample text and create..." Total: 68ms 2 steps 1 iteration

3

### 3. Gestión de errores y recuperación

Cómo muestra la traza los errores y la recuperación del agente

Código Python

```python
from connectonion import Agent, xray

@xray
def validate_email(email: str) -> dict:
    """Validate email format."""
    if '@' not in email:
        raise ValueError("Invalid email: missing @ symbol")
    parts = email.split('@')
    if len(parts) != 2 or not parts[0] or not parts[1]:
        raise ValueError("Invalid email format")
    return {"email": email, "valid": True}

@xray
def send_notification(email_data: dict) -> str:
    """Send notification to validated email."""
    if not email_data.get("valid"):
        return "❌ Cannot send to invalid email"
    return f"✅ Notification sent to {email_data['email']}"

@xray
def fallback_contact(message: str) -> str:
    """Fallback contact method when email fails."""
    return f"📞 Fallback: {message} (via phone/SMS)"

# Create agent
agent = Agent(
    name="notification_agent",
    tools=[validate_email, send_notification, fallback_contact]
)

result = agent.input("Send notification to user at bad-email-format")

# View trace showing error handling
xray.trace()
```

Salida de la traza

Task: "Send notification to user at bad-email-format" [1] ERROR validate_email(email="bad-email-format") IN → email: "bad-email-format" ERR ✗ ValueError: Invalid email: missing @ symbol [2] 18ms fallback_contact(message="Send notification to user at bad-email-format") IN → message: "Send notification to user at bad-email-format" OUT ← "📞 Fallback: Send notification to user at bad-email-format (via phone/SMS)" Total: 18ms 2 steps 1 iteration 1 error

4

### 4. Análisis de cuellos de botella

Identifica las operaciones lentas y qué se puede optimizar

Código Python

```python
from connectonion import Agent, xray
import time
import random

@xray
def fetch_user_data(user_id: str) -> dict:
    """Fast database lookup."""
    time.sleep(0.05)  # 50ms DB query
    return {"user_id": user_id, "name": "John Doe", "tier": "premium"}

@xray
def complex_calculation(data: dict) -> dict:
    """CPU intensive calculation."""
    time.sleep(1.2)  # 1.2s processing
    score = random.randint(750, 850)
    return {"score": score, "calculation_time": "1.2s", "tier": data["tier"]}

@xray
def external_api_call(user_data: dict, score_data: dict) -> dict:
    """Slow external API call."""
    time.sleep(0.8)  # 800ms network call
    return {
        "recommendation": f"Premium package for {user_data['name']}",
        "api_response_time": "800ms",
        "confidence": 0.95
    }

@xray
def format_response(user_data: dict, score_data: dict, recommendation: dict) -> str:
    """Fast formatting step."""
    time.sleep(0.01)  # 10ms formatting
    return f"""
    🎯 Analysis Complete:
    User: {user_data['name']} (ID: {user_data['user_id']})
    Score: {score_data['score']} ({score_data['tier']} tier)
    Recommendation: {recommendation['recommendation']}
    Confidence: {recommendation['confidence']*100:.0f}%
    """

# Create agent
agent = Agent(
    name="analytics_engine",
    tools=[fetch_user_data, complex_calculation, external_api_call, format_response]
)

result = agent.input("Generate analytics report for user ID 12345")

# Analyze performance bottlenecks
xray.trace()
```

Salida de la traza

Task: "Generate analytics report for user ID 12345" [1] 52ms fetch_user_data(user_id="12345") IN → user_id: "12345" OUT ← {"user_id": "12345", "name": "John Doe", "tier": "premium"} [2] 1.2s complex_calculation(data={...}) ⚠️ SLOW IN → data: {"user_id": "12345", "name": "John Doe", "tier": "premium"} OUT ← {"score": 823, "calculation_time": "1.2s", "tier": "premium"} [3] 803ms external_api_call(user_data={...}, score_data={...}) ⚠️ SLOW IN → user_data: {"user_id": "12345", "name": "John Doe", "tier": "premium"} IN → score_data: {"score": 823, "calculation_time": "1.2s", "tier": "premium"} OUT ← {"recommendation": "Premium package for John Doe", "api_response_time": "800ms", "confidence": 0.95} [4] 11ms format_response(user_data={...}, score_data={...}, recommendation={...}) IN → user_data: {"user_id": "12345", "name": "John Doe", "tier": "premium"} IN → score_data: {"score": 823, "calculation_time": "1.2s", "tier": "premium"} IN → recommendation: {"recommendation": "Premium package for John Doe", ... (2 more)} OUT ← "🎯 Analysis Complete:\nUser: John Doe (ID: 12345)\nScore: 823 (premium tier)..." Total: 2.07s 4 steps 1 iteration ⚠️ ⚠️ Performance Issues Detected: Step 2: complex_calculation (1.2s) - Consider caching or async processing Step 3: external_api_call (803ms) - Implement timeout/retry logic

5

### 5. Depuración con puntos de interrupción en el IDE

Depuración avanzada con puntos de interrupción en el IDE e inspección del contexto en vivo

Código Python

```python
from connectonion import Agent, xray

@xray
def process_order(order_data: dict) -> dict:
    """Process customer order with validation."""
    # 🔴 SET BREAKPOINT HERE - Debug order validation
    # In IDE debugger console:
    # >>> xray.trace()  # See current execution state
    # >>> xray.agent.name  # Current agent name
    # >>> xray.task  # Original user request
    # >>> order_data  # Inspect current parameters
    
    if not order_data.get("items"):
        return {"error": "No items in order", "status": "failed"}
    
    # Calculate totals
    total = sum(item.get("price", 0) * item.get("qty", 1) 
                for item in order_data["items"])
    
    # 🔴 BREAKPOINT OPPORTUNITY - Check calculations
    # >>> xray.trace()  # Updated trace
    # >>> total  # Inspect calculated total
    
    return {
        "order_id": f"ORD-{hash(str(order_data)) % 10000:04d}",
        "total": total,
        "status": "validated",
        "items_count": len(order_data["items"])
    }

@xray
def apply_discounts(validated_order: dict) -> dict:
    """Apply business rules and discounts."""
    # 🔴 BREAKPOINT - Discount logic debugging
    # >>> xray.trace()  # See previous tool results
    # >>> validated_order  # Inspect order from previous step
    
    if validated_order.get("error"):
        return validated_order  # Pass through errors
    
    total = validated_order["total"]
    discount = 0
    
    # Business rules
    if total > 100:
        discount = total * 0.1  # 10% discount for orders > $100
    if validated_order["items_count"] >= 5:
        discount = max(discount, total * 0.15)  # 15% for bulk orders
    
    # 🔴 BREAKPOINT - Final calculations
    # >>> discount  # Check discount amount
    # >>> xray.trace()  # See full execution flow
    
    final_total = total - discount
    
    return {
        **validated_order,
        "original_total": total,
        "discount": discount,
        "final_total": final_total,
        "discount_percent": (discount / total * 100) if total > 0 else 0
    }

@xray
def generate_invoice(order: dict) -> str:
    """Generate final invoice."""
    # 🔴 FINAL BREAKPOINT - Invoice generation
    # >>> xray.trace()  # Complete execution trace
    # >>> order  # Final order data
    
    if order.get("error"):
        return f"❌ Order failed: {order['error']}"
    
    return f"""
    🧾 INVOICE #{order['order_id']}
    ═══════════════════════════
    Items: {order['items_count']}
    Subtotal: ${order['original_total']:.2f}
    Discount ({order['discount_percent']:.1f}%): -${order['discount']:.2f}
    ───────────────────────────
    TOTAL: ${order['final_total']:.2f}
    """

# Create agent for step-by-step debugging
agent = Agent(
    name="order_processor",
    tools=[process_order, apply_discounts, generate_invoice]
)

# Complex order to debug
order_data = {
    "customer": "Alice Smith",
    "items": [
        {"name": "Laptop", "price": 899.99, "qty": 1},
        {"name": "Mouse", "price": 29.99, "qty": 2},
        {"name": "Keyboard", "price": 79.99, "qty": 1},
        {"name": "Monitor", "price": 299.99, "qty": 2},
        {"name": "Cables", "price": 15.99, "qty": 3}
    ]
}

# Run with IDE breakpoints set at marked locations
result = agent.input(f"Process this order: {order_data}")

# Final comprehensive trace
xray.trace()
```

Salida de la traza

💻 IDE Debugging Session - Order Processing: 🔴 Breakpoint 1: process_order() - Line 8 >>> xray.trace() Task: "Process this order: {'customer': 'Alice Smith', 'items': [...]}" [Starting] process_order(order_data={...}) IN → order_data: {"customer": "Alice Smith", "items": [...] (5 items)} Context: agent='order_processor', iteration=1 Variables: order_data={'customer': 'Alice Smith', 'items': [5 items]} 🔴 Breakpoint 2: process_order() - Line 20 >>> total 1385.93 >>> xray.trace() [1] process_order(order_data={...}) [IN PROGRESS] IN → order_data: {"customer": "Alice Smith", "items": [...] (5 items)} Progress: Calculated total=1385.93, processing... 🔴 Breakpoint 3: apply_discounts() - Line 35 >>> validated_order {'order_id': 'ORD-3847', 'total': 1385.93, 'status': 'validated', 'items_count': 5} >>> xray.trace() [1] ✓ 156ms process_order(order_data={...}) IN → order_data: {"customer": "Alice Smith", "items": [...] (5 items)} OUT ← {"order_id": "ORD-3847", "total": 1385.93, "status": "validated", "items_count": 5} [2] apply_discounts(validated_order={...}) [IN PROGRESS] IN → validated_order: {"order_id": "ORD-3847", "total": 1385.93, ... (3 more)} 🔴 Breakpoint 4: apply_discounts() - Line 47 >>> discount 207.89 >>> xray.trace() [1] ✓ 156ms process_order(order_data={...}) OUT ← {"order_id": "ORD-3847", "total": 1385.93, "status": "validated", "items_count": 5} [2] apply_discounts(validated_order={...}) [IN PROGRESS] Progress: Applied 15% bulk discount (5+ items), discount=207.89 🔴 Breakpoint 5: generate_invoice() - Line 60 >>> order {'order_id': 'ORD-3847', 'original_total': 1385.93, 'discount': 207.89, 'final_total': 1178.04, 'discount_percent': 15.0} >>> xray.trace() [1] ✓ 156ms process_order(order_data={...}) OUT ← {"order_id": "ORD-3847", "total": 1385.93, "status": "validated", "items_count": 5} [2] ✓ 89ms apply_discounts(validated_order={...}) OUT ← {"order_id": "ORD-3847", "original_total": 1385.93, "discount": 207.89, "final_total": 1178.04, "discount_percent": 15.0, ... (4 more)} [3] generate_invoice(order={...}) [IN PROGRESS] IN → order: {"order_id": "ORD-3847", "original_total": 1385.93, ... (6 more)} 🎯 Final Complete Trace: [1] ✓ 156ms process_order(order_data={...}) IN → order_data: {"customer": "Alice Smith", "items": [...] (5 items)} OUT ← {"order_id": "ORD-3847", "total": 1385.93, "status": "validated", "items_count": 5} [2] ✓ 89ms apply_discounts(validated_order={...}) IN → validated_order: {"order_id": "ORD-3847", "total": 1385.93, ... (3 more)} OUT ← {"order_id": "ORD-3847", "original_total": 1385.93, "discount": 207.89, "final_total": 1178.04, ... (6 more)} [3] ✓ 23ms generate_invoice(order={...}) IN → order: {"order_id": "ORD-3847", "original_total": 1385.93, "discount": 207.89, ... (6 more)} OUT ← "🧾 INVOICE #ORD-3847\n═══════════════════════════\nItems: 5\nSubtotal: $1385.93..." Total: 268ms 3 steps 1 iteration 🧠 🧠 Debugging Insights: Order validation: 5 items totaling $1385.93 Discount logic: 15% bulk discount applied (items >= 5) Final total: $1178.04 (saved $207.89) Use breakpoints to inspect variables at each step xray.trace() shows live execution state during debugging

## Referencia del formato visual

#### Indicadores de estado

- Ejecución correcta
- ERROR Ejecución fallida
- ...Pendiente/en curso

#### Flujo de datos

- IN →Parámetros de entrada
- OUT ←Valores de retorno
- ERR ✗Mensajes de error

#### Formato de los tiempos

- 0.03ms Menos de un milisegundo
- 45ms Operaciones habituales
- 2.3s Operaciones más largas
