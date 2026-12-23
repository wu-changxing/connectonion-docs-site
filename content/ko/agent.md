---
title: "Agent 클래스 API 레퍼런스: Python AI 에이전트 | ConnectOnion"
description: "ConnectOnion Agent 클래스 API 레퍼런스입니다. 일반 Python 함수를 도구로 넘기고, 프롬프트·모델·플러그인과 이벤트 훅 12개를 설정한 뒤 agent.input()으로 작업을 실행합니다."
heading: "Agent"
lead: "ConnectOnion의 핵심입니다. 도구만 주면 나머지는 에이전트가 알아서 합니다."
source: "46906f9459cf"
anchors: ["quick-start","api-overview","creating-an-agent","using-your-agent","managing-tools","conversations-state","attributes-you-can-access","max-iterations","what-are-iterations","the-basics-90-of-cases","when-you-need-more-power","quick-override-for-one-task","when-to-adjust-maxiterations","best-practices","complete-docs","agents","system-prompts","tools","models","llm-function","event-system","plugin-system","examples","browser-agent","oo-chat","philosophy","simple-case","complex-case"]
---

## 빠른 시작(60초)

```python
from connectonion import Agent

# Define what your agent can do
def calculate(expression: str) -> str:
    """Do math calculations."""
    return str(eval(expression))

# Create agent
agent = Agent("math_bot", tools=[calculate])

# Use it
result = agent.input("What is 42 * 17?")
```

```text
To calculate 42 * 17, I'll use the calculator tool.
The result is 714.
```

이게 전부입니다. 코드 5줄로 첫 AI 에이전트를 만들었습니다.

## Agent로 할 수 있는 일: 전체 API 한눈에 보기

간단한 예제를 봤으니, 이제 Agent가 할 수 있는 모든 것을 살펴보겠습니다.

### 에이전트 만들기

```python
Agent(
    name="my_bot",                        # Required: agent identifier
    tools=[func1, func2],                 # Optional: functions agent can call
    system_prompt="You are helpful",      # Optional: personality/behavior
    model="co/gemini-3.7-flash",          # Optional: LLM model (default: co/gemini-3.7-flash)
    max_iterations=100,                   # Optional: max tool calls per turn (default: 100)
    api_key="sk-...",                     # Optional: override env var
    llm=custom_llm,                       # Optional: custom LLM instance
    on_events=[after_llm(handler)],       # Optional: event hooks for this agent
    plugins=[re_act, logger],             # Optional: reusable event handler bundles
    quiet=False,                          # Optional: suppress console output
    log=True                              # Optional: logging config (bool or file path)
)
```

### 에이전트 사용하기

```python
# Give it a task
result = agent.input("Do something")

# Execute a tool directly (for testing)
result = agent.execute_tool("tool_name", {"arg": "value"})
```

### 도구 관리하기

```python
agent.add_tool(new_function)    # Add tools after creation
agent.remove_tool("name")       # Remove tools
agent.list_tools()              # See available tools
```

### 대화와 상태

```python
agent.input("What is 10 + 5?")     # Turn 1: "15"
agent.input("Multiply that by 2")  # Turn 2: "30" (remembers!)

agent.reset_conversation()         # Start fresh
session = agent.current_session    # Access internal state
```

### 접근할 수 있는 속성

```python
agent.name                # str: Agent identifier
agent.tools               # ToolRegistry: All tools
agent.tools.names()       # list[str]: Tool names
agent.tools.get("name")   # Tool: Get by name
agent.system_prompt       # str: Personality
agent.current_session     # dict | None: Runtime state

# Token & cost tracking (after agent.input())
agent.context_percent     # float: Context window used (0-100)
agent.total_cost          # float: Total USD cost this session
agent.last_usage          # TokenUsage | None: Last call accounting

# Managed co/ models preserve the exact server-settled breakdown
agent.last_usage.input_tokens_uncached
agent.last_usage.cache_read_input_tokens
agent.last_usage.cache_write_input_tokens
agent.last_usage.cache_metadata_status
agent.last_usage.cost     # Final server cost, not a browser estimate
```

여기까지가 전체 API입니다.

이제 기능을 하나씩 자세히 살펴보겠습니다. 관심 있는 섹션으로 바로 이동해도 됩니다.

## max_iterations

**핵심 요약:** 기본값은 100회이며 대부분의 작업에 충분합니다. 에이전트별로도, 작업별로도 자유롭게 바꿀 수 있습니다.

### 반복(iteration)이란?

반복은 "시도 횟수"라고 생각하면 됩니다. 에이전트가 작업 하나를 끝내기 위해 도구를 몇 번까지 쓸 수 있는지를 뜻합니다.

```python
# Your agent tries to complete the task
# Iteration 1: "I need to search for info" -> calls search tool
# Iteration 2: "Now I'll calculate something" -> calls calculate tool
# Iteration 3: "Let me save the result" -> calls save tool
# Done! Task completed in 3 iterations
```

### 기본 사용법(90%의 경우)

```python
from connectonion import Agent

# Default: 100 iterations (works for most tasks!)
agent = Agent("my_bot", tools=[search, calculate])

# That's it! Just use it:
result = agent.input("What's 2+2?")  # Uses 1 iteration
result = agent.input("Search for Python tutorials")  # Uses 1-2 iterations
```

### 더 많은 반복이 필요할 때

```python
# Complex tasks need more iterations
research_agent = Agent(
    "researcher",
    tools=[search, analyze, summarize],
    max_iterations=25  # I need more attempts for complex research
)
```

### 작업 하나에만 값 바꾸기

```python
# Override max_iterations for a specific task
agent = Agent("assistant", tools=[search])  # Default: 100

# Most tasks use default
result = agent.input("Simple question")

# But this one needs more
result = agent.input(
    "Complex multi-step task",
    max_iterations=30  # Override just for this task
)
```

### max_iterations를 조정해야 할 때

**늘려야 하는 경우:**

- 에이전트가 여러 단계로 된 복잡한 워크플로를 실행할 때
- 조사나 분석처럼 도구를 여러 번 호출해야 하는 작업일 때
- 로그에 "reached max iterations"가 보일 때

**줄여야 하는 경우:**

- 에이전트가 불필요하게 반복할 때(같은 도구를 계속 호출)
- 디버깅 중이라 더 빨리 실패하기를 원할 때
- 금방 끝나야 하는 간단한 작업일 때

### 권장 사항

- **기본값(10)으로 시작하세요** - 대부분의 용도에 잘 맞습니다
- **로그를 확인하세요** - 작업이 실제로 몇 번 반복하는지 살펴보세요
- **전문 에이전트는 에이전트별로 설정하세요**(researcher=25, calculator=5)
- **작업별로 덮어쓰세요** - 특정 작업에 더 많거나 적은 반복이 필요하다는 것을 알 때

## 전체 문서

이 페이지는 Agent 클래스를 간단히 소개합니다. 다음 내용을 포함한 자세한 문서가 필요하다면,

- 에이전트 만들기
- 도구 관리하기
- 여러 턴에 걸친 대화
- 반복 제어
- 자주 쓰는 패턴
- 테스트 전략

위의 "복사" 버튼을 누르세요. 모든 세부 내용과 예제, 패턴이 담긴 전체 마크다운 문서를 가져올 수 있습니다.

## 에이전트

Agent 클래스로 할 수 있는 모든 것을 자세히 다룹니다.

### 시스템 프롬프트

에이전트에 성격과 행동 방식을 부여합니다

### 도구

에이전트가 호출할 수 있는 함수를 만듭니다

### 모델

GPT-4o, Gemini, Claude, 그리고 관리형 co/ 모델

### LLM 함수

에이전트 루프 없이 LLM을 직접 호출합니다

### 이벤트 시스템

에이전트 라이프사이클 훅: LLM 호출 전후, 도구, 오류

### 플러그인 시스템

에이전트에 재사용할 수 있는 이벤트 핸들러 묶음

## 실제 사례

ConnectOnion으로 만든 오픈소스 에이전트입니다.

### browser-agent

상태를 유지하는 웹 자동화. Playwright로 페이지를 이동하고, 스크린샷을 찍고, 데이터를 수집합니다

github.com/openonion ↗

### oo-chat

AI 에이전트를 위한 오픈소스 채팅 UI. React 기반이며 직접 호스팅할 수 있습니다

github.com/openonion ↗

## 철학

"간단한 것은 간단하게, 복잡한 것은 가능하게"

### 간단한 경우

```
agent = Agent("bot", tools=[search])
agent.input("Find Python docs")
```

### 복잡한 경우

```
trust_agent = Agent("verifier", ...)

agent = Agent(
    name="production",
    llm=custom_llm,
    tools=[deploy, rollback],
    system_prompt=Path("ops.md"),
    max_iterations=30,
    log="/var/log/production.log"
)

# Trust is configured when hosting, not on the Agent itself
host(lambda: agent, trust=trust_agent)
```

둘 다 올바른 방법입니다. 간단하게 시작하고, 필요할 때만 복잡도를 더하세요.

ConnectOnion: AI 에이전트 = 프롬프트 + 함수

이게 전부이고, 이것이 이 프레임워크입니다. 이제 쓸모 있는 것을 만들어 보세요.
