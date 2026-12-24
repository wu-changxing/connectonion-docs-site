---
title: "AI 에이전트 대화형 디버깅 | ConnectOnion"
description: "AI 에이전트를 코드처럼 디버깅하세요. 중단점에서 멈추고, 상태를 살펴보고, 변수를 바꾸고, '만약에' 시나리오를 시험할 수 있습니다."
heading: "대화형 디버깅"
lead: "AI 에이전트를 코드처럼 디버깅하세요. 중단점에서 멈추고, 상태를 살펴보고, 변수를 바꾸고, '만약에' 시나리오를 시험할 수 있습니다."
source: "0d1fbbde1478"
anchors: ["60-second-quick-start","the-interactive-menu","method-1-arrow-keys-beginner-friendly","method-2-shortcuts-power-user","available-features","continue-execution","edit-variables-python-repl","ask-ai-for-help","view-execution-trace","toggle-step-mode","complete-user-journey","best-practices","1-strategic-xray-placement","2-test-edge-cases-in-python-mode","3-use-step-mode-for-complex-workflows","when-to-use","perfect-for","not-for","frequently-asked-questions","how-do-i-continue-execution","whats-the-difference-between-xray-and-step-mode","can-i-still-use-agentinput-directly","is-this-slow","works-in-jupyter-notebooks","ready-to-debug-like-a-pro"]
---

기능 상태: v0.3.2+

**사용 가능:** 계속 실행, 변수 편집(Python REPL), 종료, 소스 표시

**개발 중:** AI에게 물어보기, 트레이스 보기, 스텝 모드, 공통 명령어

**가장 중요한 것:** 화살표 키로 메뉴를 이동하거나 `c`를 눌러 계속 진행하세요. 시작하는 데는 이것만 알면 됩니다!

## 60초 빠른 시작

살펴보고 싶은 도구에 `@xray`를 붙이고 `agent.auto_debug()`를 호출하세요.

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
    Quit debugging 🚫          [q]

💡 Coming soon (by Nov 2): Ask AI [a], View trace [v], Step mode [s]
>
```

## 대화형 메뉴

`@xray` 중단점마다 다음 메뉴가 나타납니다.

```
What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Quit debugging 🚫          [q]

💡 Coming soon (by Nov 2): Ask AI [a], View trace [v], Step mode [s]
>
```

### 방법 1: 화살표 키(초보자용)

- ↑ ↓ 선택 항목을 위아래로 이동
- Enter 강조된 항목 선택

### 방법 2: 단축키(숙련자용)

- `c` 계속 실행
- `e` 변수 편집
- `q` 디버깅 종료

**두 방법은 완전히 똑같이 동작합니다.** 더 편한 쪽을 쓰세요!

## 사용할 수 있는 기능

### 계속 실행

사용 가능

가장 자주 쓰는 동작입니다. `c`나 `Enter`만 누르면 계속 진행됩니다.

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

### 변수 편집(Python REPL)

사용 가능

변수를 바꿔 "만약에" 시나리오를 시험해 보세요. 모든 변수에 접근할 수 있는 완전한 Python REPL입니다.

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

**어떤 시나리오든 시험하세요:** 빈 결과, 대용량 데이터셋, 오류 상황, 엣지 케이스까지 변수만 바꾸면 에이전트가 어떻게 대처하는지 볼 수 있습니다!

### AI에게 도움 요청하기

🚧 11월 2일 출시 예정

지금 무슨 일이 일어나고 있는지 맥락을 아는 AI의 도움을 받으세요. AI는 코드와 실행 상태, 기록을 알고 있습니다.

```
> a

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
AI Help Mode - Ask questions about execution
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ai> why did it only find 1 email?

🤖 AI: The search used query="John" which is broad.
The API might be limiting results, or there's actually
only 1 email from someone named John.

You can test with modified results to see how the
agent handles multiple emails.

ai> how can I test with more emails?

🤖 AI: Switch to Python mode and modify:
result = ["email1@ex.com", "email2@ex.com", "email3@ex.com"]

ai> /menu    [Back to menu]
ai> /continue [Resume execution]
```

### 실행 트레이스 보기

🚧 11월 2일 출시 예정

타임라인, 메시지, 에이전트 상태가 담긴 전체 실행 기록을 봅니다.

```
Timeline:
  [0] user_input: "Send email to John"
  [1] llm_call: 234ms → 2 tool calls requested
  [2] tool: search_emails ✓ 123ms ← YOU ARE HERE
  [3] (pending) tool: send_email

Total: 323ms • 2 steps • 1 iteration
```

### 스텝 모드 전환

🚧 11월 2일 출시 예정

`@xray` 도구뿐 아니라 **모든 도구**에서 멈춥니다.

메뉴에서 `s`를 눌러 켜세요.

```
✓ Step mode enabled - will pause at EVERY tool

→ Tool: validate_input(...)    [No @xray, but pauses!]
← Result: Valid
[BREAKPOINT]

→ Tool: fetch_data(...)
← Result: 50 records
[BREAKPOINT]
```

## 전체 사용 과정

디버깅 세션 전체를 처음부터 끝까지 따라가 보겠습니다.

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

## 권장 사항

### 1. @xray를 전략적으로 배치하기

다음에 `@xray`를 붙이세요.

- API 호출과 데이터베이스 작업
- 복잡한 비즈니스 로직
- 자주 실패하거나 부작용이 중요한 도구

간단한 유틸리티와 순수 함수에는 붙이지 않아도 됩니다. 아니면 스텝 모드로 전부 볼 수도 있습니다!

### 2. Python 모드에서 엣지 케이스 테스트하기

>>> # Empty results >>> result = [] >>> # Large dataset >>> result = [item for item in range(10000)] >>> # Error responses >>> result = {"error": "API timeout", "retry_after": 60} >>> # Unicode/special characters >>> result = {"name": "用户名", "emoji": "🎉"}

**시간 여행 디버깅:** 변수 하나만 바꿔도 에이전트의 전체 동작이 달라지는 것을 볼 수 있습니다.

### 3. 복잡한 워크플로에는 스텝 모드 쓰기

어떤 도구가 문제를 일으키는지 모를 때 쓰세요.

# Normal: Only @xray breakpoints agent.auto_debug() # Deep dive: See every tool agent.auto_debug(step=True) # Or toggle during session > s [Enable step mode] > s [Disable step mode]

## 언제 쓰면 좋을까요?

### 잘 맞는 경우

- ✓개발 - 에이전트를 만들고 테스트할 때
- ✓디버깅 - 예상과 다른 동작을 찾을 때
- ✓학습 - 에이전트의 판단을 이해하고 싶을 때
- ✓엣지 케이스 테스트 - "만약에" 시나리오
- ✓프롬프트 엔지니어링 - 무엇이 통하는지 찾을 때

### 맞지 않는 경우

- ✗프로덕션 - 사람이 직접 조작해야 합니다
- ✗자동화 테스트 - 대신 단언문(assertion)을 쓰세요
- ✗CI/CD 파이프라인 - 비대화형으로 실행할 수 없습니다
- ✗간단한 스크립트 - 기본적인 작업에는 과합니다

## 자주 묻는 질문

### 실행을 계속하려면 어떻게 하나요?

메뉴에서 'c'나 Enter를 누르거나, 어떤 모드에서든 '/continue'를 입력하세요.

### @xray와 스텝 모드는 무엇이 다른가요?

@xray 중단점은 표시한 도구에서만 멈춥니다(선택적). 스텝 모드는 모든 도구에서 멈춥니다(전체).

### agent.input()을 그대로 써도 되나요?

네. .auto_debug()는 선택 사항입니다. 대화형 디버깅이 필요할 때만 쓰세요.

### 느려지나요?

아니요. 실행 속도는 같습니다. 중단점에서만 멈춥니다.

### Jupyter 노트북에서도 되나요?

네! 터미널을 지원하는 모든 Python 환경에서 동작합니다.

## 전문가처럼 디버깅할 준비가 되셨나요?

`agent.auto_debug()`를 호출하고 살펴보세요!

화면의 팁이 안내해 주므로 외울 필요가 없습니다. 🔍
