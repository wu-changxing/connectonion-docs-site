---
title: "Enviar e-mail com um agente em Python | ConnectOnion"
description: "Envie da caixa de e-mail do seu agente, com falhas rastreáveis e novas tentativas seguras. Aprenda a enviar e-mail no ConnectOnion com exemplos em Python e orientações de configuração."
heading: "Enviar e-mail"
lead: "Envie da caixa de e-mail do seu agente, com falhas rastreáveis e novas tentativas seguras."
source: "96ff9a8192cd"
anchors: ["usage","quick-debug","quick-start","core-concept","what-you-get","the-function-signature","examples","basic-notification","verification-code","status-update","html-content-automatic","your-email-address","check-your-email-address","email-activation-lifecycle","two-ways-to-activate","want-a-custom-name","return-values","success","failure","common-errors","using-with-an-agent","real-world-monitoring-example","complete-example","the-details","quotas","rate-limiting","content-types","from-address","behind-the-scenes","troubleshooting","check-the-effective-credential-source","check-for-errors","sent-mailbox-says-it-is-unavailable","philosophy"]
---

## Uso

Opção 1: importar diretamente

```python
from connectonion import send_email

agent = Agent("assistant", tools=[send_email])
```

Opção 2: copiar e personalizar

```bash
co copy send_email
```

```python
from tools.send_email import send_email  # Your local copy
```

## Depuração rápida

Veja qual fonte de credenciais está valendo e depois teste o mesmo caminho da CLI que os usuários executam:

```bash
# 1. Shows which project/global credential source wins, without printing secrets
co doctor

# 2. Test the managed agent mailbox
co email send your@email.com "Test" "It works"

# 3. Confirm the accepted send after the oo-api Sent endpoint is deployed
co email sent
```

Se um envio esgotar o tempo limite ou retornar uma resposta 5xx, guarde a chave de nova tentativa segura exibida e reutilize-a com `--idempotency-key`. Não tente de novo com uma chave nova: a primeira solicitação pode já ter sido aceita.

## Início rápido

30 segundos até o primeiro e-mail

Uma linha. É só isso.

```python
from connectonion import send_email

send_email("alice@example.com", "Welcome!", "Thanks for joining us!")
```

Execute:

Código

```python
>>> send_email("alice@example.com", "Welcome!", "Thanks for joining us!")
```

Resultado

```
{'success': True, 'message_id': 'msg_123', 'from': '0x1234abcd@mail.openonion.ai'}
```

E-mail enviado. Pronto.

## Conceito principal

### O que você recebe:

- **Função simples**: `send_email(to, subject, message)`
- **Credenciais gerenciadas**: autentique-se uma vez com `co auth`
- **E-mail próprio**: um endereço exclusivo para cada agente
- **Entrega profissional**: boa reputação e confiabilidade

### A assinatura da função

```python
def send_email(
    to: str,
    subject: str,
    message: str,
    idempotency_key: str | None = None,
) -> dict:
    """Send an email and return correlation data for safe retries."""
```

Três parâmetros. Nada mais.

## Exemplos

### Notificação básica

Código

```python
send_email("user@example.com", "Order shipped", "Track it: ABC123")
```

Resultado

```
{'success': True, 'message_id': 'msg_124'}
```

### Código de verificação

Código

```python
send_email("bob@example.com", "Your code: 456789", "Verify your account")
```

Resultado

```
{'success': True, 'message_id': 'msg_125'}
```

### Atualização de status

Código

```python
send_email("team@example.com", "Build passed", "All tests green")
```

Resultado

```
{'success': True, 'message_id': 'msg_126'}
```

### Conteúdo em HTML (automático)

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

## Seu endereço de e-mail

Todo agente recebe automaticamente um endereço de e-mail:

0x1234abcd@mail.openonion.ai

- Baseado na sua chave pública (primeiros 10 caracteres)
- Domínio profissional com boa reputação
- Gerado durante `co init`
- Ativado com `co auth`

### Confira seu endereço de e-mail

Use `co doctor` para ver a fonte que está valendo, do projeto ou global, sem exibir as credenciais:

```bash
co doctor
# Reports the effective agent email and whether email is active
```

### Ciclo de ativação do e-mail

- **Gerado**: o endereço de e-mail é criado durante `co init`
- **Pedido de ativação**: você será convidado a ativar o e-mail do seu agente
- **Ativo**: o e-mail funciona por completo depois da autenticação

#### Duas formas de ativar:

Opção 1: ativação imediata (recomendada)

```bash
co init
```

```
Agent email: 0x1234abcd@mail.openonion.ai (inactive) Your agent can send emails! Would you like to activate your agent's email now? [Y/n]: y Email activated! Your agent can now send emails.
```

Opção 2: ativar depois

```bash
co auth
```

### Quer um nome personalizado?

Passe para um e-mail personalizado por $0.99:

- mybot@mail.openonion.ai
- ai-assistant@mail.openonion.ai
- support@mail.openonion.ai

## Valores de retorno

### ✓ Sucesso

```python
{
    'success': True,
    'message_id': 'msg_123',
    'from': '0x1234abcd@mail.openonion.ai',
    'request_id': 'send-7f6c...',
    'idempotency_key': 'send-7f6c...'
}
```

### ✗ Falha

```python
{
    'success': False,
    'error': 'Request timed out. Retry with the same idempotency key.',
    'request_id': 'send-7f6c...',
    'idempotency_key': 'send-7f6c...'
}
```

### Erros comuns:

- `"Rate limit exceeded"` - Você atingiu sua cota
- `"Invalid email address"` - Confira o destinatário
- `"Authentication failed"` - O token expirou, execute `co auth`
- `"Email not activated"` - Execute `co auth` para ativar

## Uso com um agente

Dê ao seu agente a capacidade de enviar e-mails:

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

### Exemplo real de monitoramento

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

## Exemplo completo

Este exemplo do mundo real envia vários tipos de e-mail:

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

## Os detalhes

### Cotas

- Plano gratuito: 100 e-mails por mês
- Plano Plus: 10.000 e-mails por mês
- Plano Pro: 50.000 e-mails por mês

### Limite de envio

Um limite automático evita abusos:

- Retorna um erro quando o limite é ultrapassado
- É zerado todo mês
- Não precisa de configuração

### Tipos de conteúdo

- Texto simples
  Basta enviar uma string
- HTML
  Detectado automaticamente pelas tags
- Misto
  HTML com alternativa em texto simples

### Endereço do remetente

- Plano gratuito:
  0x{key_prefix}@mail.openonion.ai
- Nome personalizado:
  yourname@mail.openonion.ai

### Nos bastidores

- Autenticação com `co auth`
- `co doctor` informa com segurança a precedência das credenciais
- Usa a API do Resend para a entrega
- Novas tentativas idempotentes quando a mesma chave é reutilizada
- Retorna Request IDs para suporte e rastreamento
- SPF/DKIM configurados

## Solução de problemas

### Verifique qual fonte de credenciais está valendo

```bash
co doctor
# Reports project/global precedence and email activation without exposing tokens
```

Se faltarem credenciais ou elas tiverem expirado, execute `co auth` e depois o doctor de novo.

### Verifique se há erros

```python
result = send_email("test@example.com", "Test", "Testing")
if not result['success']:
    print(f"Error: {result['error']}")
    print(f"Request ID: {result['request_id']}")
    print(f"Safe retry key: {result['idempotency_key']}")
```

Informe o Request ID ao suporte. Reutilize a mesma chave de idempotência só ao tentar reenviar exatamente aquela mensagem.

### A caixa de enviados diz que está indisponível

Enviar e listar e-mails enviados são recursos separados do backend. Durante uma implantação gradual, o envio pode funcionar enquanto `co email sent` informa que o endpoint dele ainda não foi implantado.

```bash
co email sent
# If unavailable, deploy the matching oo-api release before the client release.
```

## Filosofia

Uma função, um propósito: enviar um e-mail

Nenhum modelo para aprender. Nenhum arquivo de configuração. Nenhuma API complexa.

Só `send_email(to, subject, message)`.

Mantenha simples o que é simples.
