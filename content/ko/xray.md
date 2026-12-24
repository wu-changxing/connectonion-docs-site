---
title: "@xray로 AI 에이전트 디버깅하기 | ConnectOnion"
description: "ConnectOnion의 @xray 데코레이터는 디버깅을 위해 도구에 런타임 컨텍스트를 주입합니다. 도구 안에서 xray.agent, xray.task, xray.messages, xray.iteration에 접근하고, xray.trace()로 에이전트 실행을 시각화하세요."
heading: "@xray 디버깅"
lead: "AI 에이전트가 무슨 생각을 하는지 확인하세요. 데코레이터 하나만 붙이면 강력한 디버깅 기능을 쓸 수 있습니다."
source: "7a45ede3f327"
anchors: ["how-xray-works","examples","basic-usage","execution-trace","ide-debug","what-you-can-access","xray-context-object","xrayagent","xraytask","xraymessages","xrayiteration","xrayprevioustools","xraytrace","practical-use-cases","understand-context","adaptive-behavior","debug-complex-flows","pro-tips","development-only","combine-with-ide","use-trace","check-context","ready-to-debug-like-a-pro"]
---

### @xray의 동작 방식

- 내 함수
- @xray 데코레이터
- 에이전트 컨텍스트
- 완전한 가시성

## 예제

### 기본 사용법

@xray 데코레이터를 붙여 에이전트의 생각을 들여다보세요. 에이전트 이름, 작업, 반복 횟수에 접근할 수 있습니다.

```python
from connectonion import xray

@xray
def my_tool(text: str) -> str:
    """Process some text."""

    # Now you can see inside the agent's mind!
    print(xray.agent.name)    # "my_assistant"
    print(xray.task)          # "Process this document"
    print(xray.iteration)     # 1, 2, 3...

    return f"Processed: {text}"
```

```text
my_assistant
Process this document
1

Processed: sample data
```

### 실행 트레이스

xray.trace()를 호출해 에이전트의 전체 실행 흐름을 확인하세요. 여러 단계로 된 과정을 이해하는 데 딱 맞습니다.

```python
@xray
def analyze_data(text: str) -> str:
    """Analyze data and show execution trace."""

    # Show what happened so far
    xray.trace()

    return "Analysis complete"
```

```text
Task: "Find Python tutorials and summarize them"

[1] • 89ms • search_database(query="Python tutorials")
    IN  → query: "Python tutorials"
    OUT ← "Found 5 results for Python tutorials"

[2] • 234ms • summarize_text(text="Found 5 results...", max_words=50)
    IN  → text: "Found 5 results..."
          max_words: 50
    OUT ← "5 Python tutorials found covering basics to advanced topics"

Total: 323ms • 2 steps • 1 iteration

Analysis complete
```

### IDE 디버깅

IDE에서 중단점을 설정하고 xray 컨텍스트를 살펴보세요. 메시지와 이전 도구 호출을 포함한 에이전트의 전체 상태에 접근할 수 있습니다.

```python
@xray
def analyze_sentiment(text: str) -> str:
    # Set breakpoint on next line
    sentiment = "positive"  # When stopped here in debugger:
                           # >>> xray
                           # <XrayContext active>
                           #   agent: 'my_bot'
                           #   task: 'How do people feel about Python?'

    return sentiment
```

```text
🔴 Breakpoint hit at line 3

>>> xray
<XrayContext active>
  agent: 'my_bot'
  task: 'How do people feel about Python?'

>>> xray.messages
[{'role': 'user', 'content': 'How do people feel about Python?'}, ...]

>>> xray.previous_tools
['search_web', 'analyze_results']

positive
```

## 접근할 수 있는 정보

### xray 컨텍스트 객체

- **xray.agent**: 에이전트 인스턴스
- **xray.task**: 사용자 요청
- **xray.messages**: 채팅 기록

### xray.agent

이 도구를 호출하는 Agent 인스턴스

### xray.task

사용자의 원래 요청

### xray.messages

전체 대화 기록

### xray.iteration

몇 번째 도구 호출 라운드인지(1-10)

### xray.previous_tools

이 도구 전에 호출된 도구

### xray.trace()

시각적 실행 트레이스

## 실전 활용 사례

### 컨텍스트 이해하기

도구가 왜 호출되었고 무엇이 그 호출로 이어졌는지 확인하세요

```python
@xray
def emergency_shutdown():
    print(f"Shutdown: {xray.task}")
    print(f"After: {xray.previous_tools}")

    if xray.iteration == 1:
        return "Try restarting first"

    return "System shutdown complete"
```

```text
Shutdown: Server is not responding, please help
After: ['check_server_status', 'restart_service']

System shutdown complete
```

### 상황에 맞게 동작 바꾸기

실행 컨텍스트에 따라 도구의 동작을 바꾸세요

```python
@xray
def fetch_data(source: str) -> str:
    # Use cache on repeated calls
    if "fetch_data" in xray.previous_tools:
        return "Using cached data"

    # Fresh fetch on first call
    return f"Fresh data from {source}"
```

```text
# First call:
Fresh data from database

# Second call (same agent session):
Using cached data
```

### 복잡한 흐름 디버깅하기

여러 단계로 된 에이전트 과정을 빠짐없이 살펴보세요

```python
@xray
def process_order(order_id: str) -> str:
    if xray.agent:
        print(f"Agent: {xray.agent.name}")
        print(f"Request: {xray.task}")
        print(f"Messages: {len(xray.messages)}")

    return f"Order {order_id} processed"
```

```text
Agent: sales_assistant
Request: Process order ABC123 for customer
Messages: 5

Order ABC123 processed
```

## 팁

#### 개발 중에만 쓰기

최고의 성능을 내려면 프로덕션에서는 @xray를 제거하세요

#### IDE와 함께 쓰기

중단점을 설정해 대화형으로 디버깅하세요

#### trace() 쓰기

실행한 뒤 xray.trace()를 호출해 전체 흐름을 확인하세요

#### 컨텍스트 확인하기

사용하기 전에 항상 xray.agent가 있는지 확인하세요

## 전문가처럼 디버깅할 준비가 되셨나요?
