---
title: "이메일 보내기 | ConnectOnion"
description: "에이전트 메일함에서 이메일을 보내세요. 실패 원인을 추적할 수 있고 안전하게 재시도할 수 있습니다. ConnectOnion에서 이메일을 보내는 방법을 Python 예제와 설정 안내로 알아보세요."
heading: "이메일 보내기"
lead: "에이전트 메일함에서 이메일을 보내세요. 실패 원인을 추적할 수 있고 안전하게 재시도할 수 있습니다."
source: "96ff9a8192cd"
anchors: ["usage","quick-debug","quick-start","core-concept","what-you-get","the-function-signature","examples","basic-notification","verification-code","status-update","html-content-automatic","your-email-address","check-your-email-address","email-activation-lifecycle","two-ways-to-activate","want-a-custom-name","return-values","success","failure","common-errors","using-with-an-agent","real-world-monitoring-example","complete-example","the-details","quotas","rate-limiting","content-types","from-address","behind-the-scenes","troubleshooting","check-the-effective-credential-source","check-for-errors","sent-mailbox-says-it-is-unavailable","philosophy"]
---

## 사용법

방법 1: 바로 import하기

```python
from connectonion import send_email

agent = Agent("assistant", tools=[send_email])
```

방법 2: 복사해서 수정하기

```bash
co copy send_email
```

```python
from tools.send_email import send_email  # Your local copy
```

## 빠른 디버깅

실제로 적용되는 자격 증명의 출처를 확인한 다음, 사용자가 실행하는 것과 같은 CLI 경로를 테스트하세요.

```bash
# 1. Shows which project/global credential source wins, without printing secrets
co doctor

# 2. Test the managed agent mailbox
co email send your@email.com "Test" "It works"

# 3. Confirm the accepted send after the oo-api Sent endpoint is deployed
co email sent
```

전송이 시간 초과되거나 5xx 응답이 돌아오면, 출력된 안전 재시도 키를 보관해 두었다가 `--idempotency-key`로 다시 사용하세요. 새 키로 재시도하지 마세요. 첫 번째 요청이 이미 접수되었을 수 있습니다.

## 빠른 시작

30초 만에 첫 이메일 보내기

코드 한 줄, 그게 전부입니다.

```python
from connectonion import send_email

send_email("alice@example.com", "Welcome!", "Thanks for joining us!")
```

실행해 보세요.

코드

```python
>>> send_email("alice@example.com", "Welcome!", "Thanks for joining us!")
```

결과

```
{'success': True, 'message_id': 'msg_123', 'from': '0x1234abcd@mail.openonion.ai'}
```

이메일을 보냈습니다. 끝입니다.

## 핵심 개념

### 제공되는 것

- **간단한 함수**: `send_email(to, subject, message)`
- **관리형 자격 증명**: `co auth`로 한 번만 인증
- **나만의 이메일**: 에이전트마다 고유한 주소
- **믿을 수 있는 전송**: 좋은 발신 평판과 안정성

### 함수 시그니처

```python
def send_email(
    to: str,
    subject: str,
    message: str,
    idempotency_key: str | None = None,
) -> dict:
    """Send an email and return correlation data for safe retries."""
```

매개변수는 세 개뿐입니다.

## 예제

### 기본 알림

코드

```python
send_email("user@example.com", "Order shipped", "Track it: ABC123")
```

결과

```
{'success': True, 'message_id': 'msg_124'}
```

### 인증 코드

코드

```python
send_email("bob@example.com", "Your code: 456789", "Verify your account")
```

결과

```
{'success': True, 'message_id': 'msg_125'}
```

### 상태 업데이트

코드

```python
send_email("team@example.com", "Build passed", "All tests green")
```

결과

```
{'success': True, 'message_id': 'msg_126'}
```

### HTML 콘텐츠(자동)

코드

```python
send_email(
    "alice@example.com",
    "Weekly Report",
    "<h1>Progress</h1><p>3 features shipped!</p>"
)
```

결과

```
{'success': True, 'message_id': 'msg_127'}
```

## 내 이메일 주소

모든 에이전트에는 이메일 주소가 자동으로 생깁니다.

0x1234abcd@mail.openonion.ai

- 공개 키의 앞 10자를 기반으로 생성
- 평판이 좋은 전문적인 도메인
- `co init`을 실행할 때 생성
- `co auth`로 활성화

### 이메일 주소 확인하기

`co doctor`를 실행하면 자격 증명을 출력하지 않고도 프로젝트와 전역 중 어느 출처가 실제로 적용되는지 볼 수 있습니다.

```bash
co doctor
# Reports the effective agent email and whether email is active
```

### 이메일 활성화 과정

- **생성됨**: `co init`을 실행할 때 이메일 주소가 만들어집니다
- **활성화 안내**: 에이전트 이메일을 활성화할지 묻습니다
- **활성**: 인증을 마치면 이메일의 모든 기능을 쓸 수 있습니다

#### 활성화하는 두 가지 방법

방법 1: 바로 활성화하기(권장)

```bash
co init
```

```
Agent email: 0x1234abcd@mail.openonion.ai (inactive) Your agent can send emails! Would you like to activate your agent's email now? [Y/n]: y Email activated! Your agent can now send emails.
```

방법 2: 나중에 활성화하기

```bash
co auth
```

### 원하는 이름을 쓰고 싶다면

$0.99에 맞춤 이메일로 업그레이드하세요.

- mybot@mail.openonion.ai
- ai-assistant@mail.openonion.ai
- support@mail.openonion.ai

## 반환값

### ✓ 성공

```python
{
    'success': True,
    'message_id': 'msg_123',
    'from': '0x1234abcd@mail.openonion.ai',
    'request_id': 'send-7f6c...',
    'idempotency_key': 'send-7f6c...'
}
```

### ✗ 실패

```python
{
    'success': False,
    'error': 'Request timed out. Retry with the same idempotency key.',
    'request_id': 'send-7f6c...',
    'idempotency_key': 'send-7f6c...'
}
```

### 자주 발생하는 오류

- `"Rate limit exceeded"` - 할당량을 모두 썼습니다
- `"Invalid email address"` - 받는 사람 주소를 확인하세요
- `"Authentication failed"` - 토큰이 만료되었습니다. `co auth`를 실행하세요
- `"Email not activated"` - `co auth`를 실행해 활성화하세요

## 에이전트와 함께 쓰기

에이전트가 이메일을 보낼 수 있게 해 주세요.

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

### 실제 모니터링 예제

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

## 전체 예제

여러 종류의 이메일을 보내는 실제 예제입니다.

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

## 세부 사항

### 할당량

- 무료 등급: 월 이메일 100통
- Plus 등급: 월 이메일 10,000통
- Pro 등급: 월 이메일 50,000통

### 전송 제한

남용을 막기 위해 자동으로 제한이 적용됩니다.

- 한도를 넘으면 오류를 반환합니다
- 매월 초기화됩니다
- 설정할 필요가 없습니다

### 콘텐츠 유형

- 일반 텍스트
  문자열을 그대로 보내면 됩니다
- HTML
  태그를 보고 자동으로 감지합니다
- 혼합
  HTML과 대체용 일반 텍스트를 함께 보냅니다

### 보내는 주소

- 무료 등급:
  0x{key_prefix}@mail.openonion.ai
- 맞춤 이름:
  yourname@mail.openonion.ai

### 내부 동작

- `co auth`로 인증합니다
- `co doctor`가 자격 증명의 우선순위를 안전하게 알려 줍니다
- 전송에는 Resend API를 사용합니다
- 같은 키를 다시 쓰면 재시도해도 중복 전송되지 않습니다(멱등성)
- 지원과 추적을 위해 Request ID를 반환합니다
- SPF/DKIM이 설정되어 있습니다

## 문제 해결

### 실제로 적용되는 자격 증명 출처 확인하기

```bash
co doctor
# Reports project/global precedence and email activation without exposing tokens
```

자격 증명이 없거나 만료되었다면 `co auth`를 실행한 뒤 doctor를 다시 실행하세요.

### 오류 확인하기

```python
result = send_email("test@example.com", "Test", "Testing")
if not result['success']:
    print(f"Error: {result['error']}")
    print(f"Request ID: {result['request_id']}")
    print(f"Safe retry key: {result['idempotency_key']}")
```

지원팀에 Request ID를 알려 주세요. 같은 멱등성 키는 정확히 같은 메시지를 재시도할 때만 다시 쓰세요.

### 보낸편지함을 사용할 수 없다고 나올 때

보내기와 보낸 메일 목록 조회는 백엔드에서 서로 다른 기능입니다. 단계적으로 배포하는 동안에는 전송은 성공해도 `co email sent`가 해당 엔드포인트가 아직 배포되지 않았다고 알릴 수 있습니다.

```bash
co email sent
# If unavailable, deploy the matching oo-api release before the client release.
```

## 철학

함수 하나에 목적 하나: 이메일 보내기

배워야 할 템플릿도, 설정 파일도, 복잡한 API도 없습니다.

`send_email(to, subject, message)`만 있으면 됩니다.

간단한 것은 간단하게.
