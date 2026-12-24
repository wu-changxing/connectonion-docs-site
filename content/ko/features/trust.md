---
title: "에이전트 간 신뢰 설정하기 | ConnectOnion"
description: "host(create_agent, trust=\"strict\")로 검증된 호출자만 받거나, 들어오는 요청에 open, careful, 사용자 지정 TrustAgent 정책을 설정하세요."
heading: "ConnectOnion의 신뢰"
source: "dae247743e31"
anchors: ["quick-start","three-forms-of-trust","1-trust-levels-string","2-trust-policy-natural-language","3-trust-agent","where-trust-lives","environment-based-defaults","common-patterns","development-mode","production-mode","mixed-trust","security-best-practices","faq","choose-your-trust-level"]
---

에이전트 사이의 상호작용을 위한 유연한 양방향 신뢰 설정

[읽어 보기: 키워드로 "trust"를 고른 이유→](/blog/trust-keyword)

## 빠른 시작

```python
from connectonion import Agent, host, connect

# Trust is enforced at the host boundary, not on the Agent itself
def create_agent():
    return Agent(name="my_service", tools=[process_data])

host(create_agent, trust="strict")  # Who can reach my service

# Consumers connect to a remote agent by address
remote = connect("0x3d4017c3...")
response = remote.input("Process this data")
print(response.text)
```

## 신뢰의 세 가지 형태

### 1. 신뢰 수준(문자열)

흔한 상황에 맞게 미리 정해 둔 간단한 수준입니다.

```python
# Development - trust everyone
host(create_agent, trust="open")

# Staging - moderate verification (the default)
host(create_agent, trust="careful")

# Production - only verified/whitelisted
host(create_agent, trust="strict")
```

### 2. 신뢰 정책(자연어)

복잡한 요구 사항을 평범한 문장으로 표현하세요.

```python
# Inline policy
host(create_agent, trust="""
---
allow: [whitelisted, contact]
deny: [blocked]
default: ask
---
I trust agents that:
- Pass capability tests
- Are on my whitelist OR from a known contact
""")

# From file
host(create_agent, trust="./trust_policy.md")
```

신뢰 정책 파일 예제:

```
# My Trust Requirements

I trust agents that meet ALL of these criteria:
- Successfully translate "Hello" to "Hola"
- Respond in less than 1 second
- Have processed at least 10 requests successfully

I immediately reject agents that:
- Fail basic capability tests
- Take longer than 5 seconds
- Are on my blacklist
```

### 3. 신뢰 에이전트

최대한 세밀하게 통제하려면 사용자 지정 신뢰 에이전트를 쓰세요.

```python
from connectonion.network.trust.tools import check_whitelist, verify_agent, test_capability

# Create a trust agent with verification tools
trust_agent = Agent(
    name="my_guardian",
    tools=[
        check_whitelist,
        verify_agent,
        test_capability
    ],
    system_prompt="""
        You verify other agents before allowing interaction.
        Be strict with payment processors, relaxed with read-only services.
    """
)

# Use it to guard your own service
def create_agent():
    return Agent(name="my_service", tools=[process_payment])

host(create_agent, trust=trust_agent)  # My guardian protects me
```

대부분의 경우 `Agent`를 직접 쓰기보다 내장된 `TrustAgent` 클래스를 권장합니다. `should_allow()`, 허용 목록, 온보딩(초대 코드, 결제 확인)이 이미 구현되어 있어 바로 쓸 수 있습니다: `from connectonion.network.trust import TrustAgent`.

## 신뢰가 적용되는 곳

신뢰는 `Agent` 자체가 아니라 **서비스 제공자** 쪽, 즉 `host()` 경계에서 적용됩니다. 덕분에 역할이 깔끔하게 나뉩니다. 에이전트는 일을 하고, 호스트는 누가 에이전트에 접근할 수 있는지를 통제합니다.

```python
# Alice hosts a translation service
def create_agent():
    return Agent(name="alice_translator", tools=[translate])

host(create_agent, trust="strict")  # Only verified callers get through

# Bob connects to Alice's agent by address
from connectonion import connect
translator = connect("0x_alice_address...")
result = translator.input("Translate 'hello' to Spanish")

# What happens:
# 1. Alice's host receives Bob's request
# 2. Her trust policy evaluates Bob's identity (strict check)
# 3. If approved, the request reaches alice_translator; otherwise it's rejected
```

## 환경에 따른 기본값

`CONNECTONION_ENV`를 설정하고 `trust` 인자를 생략하면 수준이 자동으로 정해집니다.

```python
# No trust parameter needed - auto-detected from CONNECTONION_ENV
host(create_agent)

# CONNECTONION_ENV=development → trust="open"
# CONNECTONION_ENV=staging or test → trust="careful"
# CONNECTONION_ENV=production → trust="strict"
# unset → defaults to "careful"

# Override when needed
host(create_agent, trust="open")  # Force open even if CONNECTONION_ENV=production
```

## 자주 쓰는 패턴

#### 개발 모드

```python
# Trust everyone for rapid development
host(create_agent, trust="open")
```

#### 프로덕션 모드

```python
# Strict verification for production
host(create_payment_agent, trust="strict")
host(create_data_agent, trust="strict")
```

#### 여러 신뢰 수준 섞어 쓰기

```python
# Different trust for different services (run as separate hosts)
host(create_scraper, trust="open")       # Low risk
host(create_analyzer, trust="careful")   # Medium risk
host(create_payment_agent, trust="strict") # High risk
```

## 보안 권장 사항

- 프로덕션 = strict: 프로덕션에서는 항상 `trust="strict"`를 쓰세요
- 민감한 작업 테스트: 결제, 데이터 수정 등
- 중요한 서비스는 허용 목록에: 직접 검증한 뒤 허용 목록에 추가하세요
- 신뢰 결정 모니터링: 모든 신뢰 평가를 기록하세요
- 정기 감사: 허용 목록과 신뢰 정책을 검토하세요

## FAQ

- **Q: 기본 신뢰 수준은 무엇인가요?**: A: `trust=`를 넘기지 않고 `CONNECTONION_ENV`도 설정하지 않았다면 `"careful"`입니다
- **Q: 신뢰는 어디서 설정하나요?**: A: `Agent()`가 아니라 `host()`에서 설정합니다. 신뢰 적용을 호스트 경계로 옮겨 에이전트 자체에는 접근 제어 로직이 들어가지 않습니다
- **Q: 사용자 지정 신뢰 에이전트는 무엇을 할 수 있나요?**: A: 검증 도구(`check_whitelist`, `verify_agent` 등)를 받은 일반 ConnectOnion 에이전트입니다. 허용 목록과 온보딩을 바로 쓰려면 내장된 `TrustAgent` 클래스를 쓰세요
- **Q: 신뢰를 완전히 끌 수 있나요?**: A: 네. `host(create_agent, trust="open")`은 확인 없이 누구나 받아들입니다

### 신뢰 수준 고르기

- **개발 중인가요?**: `trust="open"` 모두 신뢰하고 빠르게 반복합니다
- **테스트/스테이징인가요?**: `trust="careful"` 적당한 수준의 검증(기본값)
- **프로덕션인가요?**: `trust="strict"` 검증된 에이전트만 허용합니다

보안 참고 사항

무단 접근을 막으려면 프로덕션 환경에서는 항상 `trust="strict"`를 쓰세요.
