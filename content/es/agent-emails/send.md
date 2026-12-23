---
title: "Enviar correo desde un agente de IA | ConnectOnion"
description: "Envía desde el buzón de tu agente con errores rastreables y reintentos seguros. Aprende a enviar correo en ConnectOnion con ejemplos en Python y consejos de configuración."
heading: "Enviar correo"
lead: "Envía desde el buzón de tu agente con errores rastreables y reintentos seguros."
source: "96ff9a8192cd"
anchors: ["usage","quick-debug","quick-start","core-concept","what-you-get","the-function-signature","examples","basic-notification","verification-code","status-update","html-content-automatic","your-email-address","check-your-email-address","email-activation-lifecycle","two-ways-to-activate","want-a-custom-name","return-values","success","failure","common-errors","using-with-an-agent","real-world-monitoring-example","complete-example","the-details","quotas","rate-limiting","content-types","from-address","behind-the-scenes","troubleshooting","check-the-effective-credential-source","check-for-errors","sent-mailbox-says-it-is-unavailable","philosophy"]
---

## Uso

Opción 1: importar directamente

```python
from connectonion import send_email

agent = Agent("assistant", tools=[send_email])
```

Opción 2: copiar y personalizar

```bash
co copy send_email
```

```python
from tools.send_email import send_email  # Your local copy
```

## Depuración rápida

Comprueba qué fuente de credenciales se está usando y luego prueba la misma ruta de la CLI que ejecutan los usuarios:

```bash
# 1. Shows which project/global credential source wins, without printing secrets
co doctor

# 2. Test the managed agent mailbox
co email send your@email.com "Test" "It works"

# 3. Confirm the accepted send after the oo-api Sent endpoint is deployed
co email sent
```

Si un envío agota el tiempo de espera o devuelve una respuesta 5xx, conserva la clave de reintento seguro que se imprime y reutilízala con `--idempotency-key`. No reintentes con una clave nueva: puede que la primera solicitud ya se haya aceptado.

## Inicio rápido

30 segundos hasta tu primer correo

Una línea. Eso es todo.

```python
from connectonion import send_email

send_email("alice@example.com", "Welcome!", "Thanks for joining us!")
```

Ejecútalo:

Código

```python
>>> send_email("alice@example.com", "Welcome!", "Thanks for joining us!")
```

Resultado

```
{'success': True, 'message_id': 'msg_123', 'from': '0x1234abcd@mail.openonion.ai'}
```

Correo enviado. Listo.

## Concepto básico

### Qué obtienes:

- **Función sencilla**: `send_email(to, subject, message)`
- **Credenciales gestionadas**: autentícate una sola vez con `co auth`
- **Tu propio correo**: una dirección única para cada agente
- **Entrega profesional**: buena reputación y fiabilidad

### La firma de la función

```python
def send_email(
    to: str,
    subject: str,
    message: str,
    idempotency_key: str | None = None,
) -> dict:
    """Send an email and return correlation data for safe retries."""
```

Tres parámetros. Nada más.

## Ejemplos

### Notificación básica

Código

```python
send_email("user@example.com", "Order shipped", "Track it: ABC123")
```

Resultado

```
{'success': True, 'message_id': 'msg_124'}
```

### Código de verificación

Código

```python
send_email("bob@example.com", "Your code: 456789", "Verify your account")
```

Resultado

```
{'success': True, 'message_id': 'msg_125'}
```

### Actualización de estado

Código

```python
send_email("team@example.com", "Build passed", "All tests green")
```

Resultado

```
{'success': True, 'message_id': 'msg_126'}
```

### Contenido HTML (automático)

Código

```python
send_email(
    "alice@example.com",
    "Weekly Report",
    "<h1>Progress</h1><p>3 features shipped!</p>"
)
```

Resultado

```
{'success': True, 'message_id': 'msg_127'}
```

## Tu dirección de correo

Cada agente recibe automáticamente una dirección de correo:

0x1234abcd@mail.openonion.ai

- Se basa en tu clave pública (los primeros 10 caracteres)
- Dominio profesional con buena reputación
- Se genera durante `co init`
- Se activa con `co auth`

### Consulta tu dirección de correo

Usa `co doctor` para ver si se está usando la fuente del proyecto o la global, sin imprimir las credenciales:

```bash
co doctor
# Reports the effective agent email and whether email is active
```

### Ciclo de activación del correo

- **Generado**: la dirección de correo se crea durante `co init`
- **Solicitud de activación**: se te pedirá que actives el correo de tu agente
- **Activo**: el correo funciona por completo después de la autenticación

#### Dos formas de activarlo:

Opción 1: activación inmediata (recomendada)

```bash
co init
```

```
Agent email: 0x1234abcd@mail.openonion.ai (inactive) Your agent can send emails! Would you like to activate your agent's email now? [Y/n]: y Email activated! Your agent can now send emails.
```

Opción 2: activarlo más tarde

```bash
co auth
```

### ¿Quieres un nombre personalizado?

Pásate a un correo personalizado por $0.99:

- mybot@mail.openonion.ai
- ai-assistant@mail.openonion.ai
- support@mail.openonion.ai

## Valores de retorno

### ✓ Éxito

```python
{
    'success': True,
    'message_id': 'msg_123',
    'from': '0x1234abcd@mail.openonion.ai',
    'request_id': 'send-7f6c...',
    'idempotency_key': 'send-7f6c...'
}
```

### ✗ Error

```python
{
    'success': False,
    'error': 'Request timed out. Retry with the same idempotency key.',
    'request_id': 'send-7f6c...',
    'idempotency_key': 'send-7f6c...'
}
```

### Errores comunes:

- `"Rate limit exceeded"` - Alcanzaste tu cuota
- `"Invalid email address"` - Revisa el destinatario
- `"Authentication failed"` - El token caducó, ejecuta `co auth`
- `"Email not activated"` - Ejecuta `co auth` para activarlo

## Uso con un agente

Dale a tu agente la capacidad de enviar correos:

```python
from connectonion import Agent, send_email

# Create an agent with email capability
agent = Agent(
    "customer_support",
    tools=[send_email],
    system_prompt="You help users and send them email confirmations"
)

# The agent can now send emails autonomously
response = agent.input("Send a welcome email to alice@example.com")
# Agent sends: send_email("alice@example.com", "Welcome!", "Thanks for joining...")
```

### Ejemplo real de monitorización

```python
from connectonion import Agent, send_email
import time

def check_system_status() -> dict:
    """Check if the system is running properly."""
    cpu_usage = 95  # Simulated high CPU
    return {"status": "warning", "cpu": cpu_usage}

# Create monitoring agent
monitor = Agent(
    "system_monitor",
    tools=[check_system_status, send_email],
    system_prompt="Monitor system health and alert admin@example.com if issues"
)

# Agent checks system and sends alerts
monitor.input("Check the system and alert if there are problems")
# Agent will:
# 1. Call check_system_status() 
# 2. See high CPU (95%)
# 3. Call send_email("admin@example.com", "Alert: High CPU", "CPU at 95%...")
```

## Ejemplo completo

Este es un ejemplo real que envía distintos tipos de correo:

```python
from connectonion import send_email

# Welcome email
result = send_email(
    "new_user@example.com",
    "Welcome to our platform!",
    "We're excited to have you. Check out our docs to get started."
)
print(f"Welcome email: {result['success']}")

# Alert notification
result = send_email(
    "admin@example.com",
    "🚨 High CPU usage detected",
    "Server CPU at 95% for the last 5 minutes"
)
print(f"Alert sent: {result['success']}")

# Daily report with HTML
result = send_email(
    "team@example.com",
    "Daily Summary",
    """
    <h2>Today's Metrics</h2>
    <ul>
        <li>Users: 1,234</li>
        <li>Revenue: $5,678</li>
        <li>Uptime: 99.9%</li>
    </ul>
    """
)
print(f"Report sent: {result['success']}")
```

## Los detalles

### Cuotas

- Plan gratuito: 100 correos/mes
- Plan Plus: 10 000 correos/mes
- Plan Pro: 50 000 correos/mes

### Límite de envíos

El límite automático evita los abusos:

- Devuelve un error cuando se supera el límite
- Se restablece cada mes
- No hace falta configurar nada

### Tipos de contenido

- Texto sin formato
  Basta con enviar una cadena
- HTML
  Se detecta automáticamente por las etiquetas
- Mixto
  HTML con alternativa en texto sin formato

### Dirección del remitente

- Plan gratuito:
  0x{key_prefix}@mail.openonion.ai
- Nombre personalizado:
  yourname@mail.openonion.ai

### Qué ocurre por dentro

- La autenticación se hace con `co auth`
- `co doctor` informa de la prioridad de las credenciales de forma segura
- Usa la API de Resend para la entrega
- Los reintentos son idempotentes si se reutiliza la misma clave
- Devuelve Request ID para el soporte y el seguimiento
- SPF/DKIM configurados

## Solución de problemas

### Comprueba qué fuente de credenciales se usa

```bash
co doctor
# Reports project/global precedence and email activation without exposing tokens
```

Si faltan credenciales o han caducado, ejecuta `co auth` y vuelve a ejecutar doctor.

### Comprueba si hay errores

```python
result = send_email("test@example.com", "Test", "Testing")
if not result['success']:
    print(f"Error: {result['error']}")
    print(f"Request ID: {result['request_id']}")
    print(f"Safe retry key: {result['idempotency_key']}")
```

Dale el Request ID al equipo de soporte. Reutiliza la misma clave de idempotencia solo cuando reintentes ese mismo mensaje exacto.

### El buzón de enviados dice que no está disponible

Enviar correo y listar los enviados son dos capacidades distintas del backend. Durante un despliegue escalonado, puede que el envío funcione mientras `co email sent` informa de que su endpoint todavía no está desplegado.

```bash
co email sent
# If unavailable, deploy the matching oo-api release before the client release.
```

## Filosofía

Una función, un propósito: enviar un correo

Sin plantillas que aprender. Sin archivos de configuración. Sin API complejas.

Solo `send_email(to, subject, message)`.

Que lo sencillo siga siendo sencillo.
