---
title: "AI 에이전트 프롬프트 평가와 디버깅 | ConnectOnion"
description: "eval 플러그인을 추가해 에이전트를 개발하면서 작업 결과를 평가하고 프롬프트와 도구의 동작을 살펴보세요."
heading: "eval"
lead: "에이전트의 프롬프트와 도구를 디버깅하고 테스트하세요"
source: "5aed505e096b"
anchors: ["what-it-does","generate-expected-afteruserinput","evaluate-oncomplete","quick-start","combined-with-react","one-evaluation-per-turn","how-it-works","1-generate-expected","2-evaluate-completion","events-used","use-cases","source"]
---

평가는 직접 켜야 합니다. 일반 `co ai` 세션은 최근 디버깅용으로 제한된 기록만 남기고 채점을 위한 호출은 하지 않습니다. 완료 여부를 채점하려면 `co ai --eval`을 쓰세요.

## 하는 일

`eval` 플러그인은 개발 중에 에이전트를 디버깅하도록 도와줍니다.

### 기대 결과 생성(after_user_input)

사용자 턴마다 어떤 결과가 나와야 하는지 한 번 생성합니다. 다른 플러그인이 그 턴의 기대 결과를 이미 정했다면 생성하지 않습니다.

### 평가(on_complete)

에이전트가 끝나면 작업이 정말로 완료되었는지 평가합니다.

## 빠른 시작

```python
from connectonion import Agent
from connectonion.useful_plugins import eval

def calculate(expression: str) -> str:
    """Calculate a math expression."""
    return str(eval(expression))

agent = Agent("assistant", tools=[calculate], plugins=[eval])

agent.input("What is 25 * 4?")
```

```text
[Expected: Should calculate 25 * 4 and return 100]
[Tool: calculate("25 * 4")]
Result: 100
/evaluating...
✓ Task complete: Calculated 25 * 4 = 100, which matches the expected result.
```

원하는 대로 수정하고 싶으신가요? [`co copy eval`](/cli)을 실행해 편집할 수 있는 사본을 받으세요.

## re_act와 함께 쓰기

의도 파악과 되돌아보기에는 `re_act`를 쓰고, 완료된 턴은 `eval`이 독립적으로 판정하게 하세요.

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act, eval

agent = Agent("assistant", tools=[search], plugins=[re_act, eval])

agent.input("Search for Python tutorials")
# re_act: Understands the request and reflects after tools
# eval: Generates this turn's expected outcome and evaluates completion
```

## 턴마다 평가 한 번

이어서 진행하는 세션은 이전 메시지와 트레이스 항목을 대화 컨텍스트로 유지합니다. 평가 근거는 범위가 더 좁습니다. 현재 턴의 `user_input` 항목부터 시작해 그 턴의 도구 결과와 최종 응답만 포함합니다.

기대 결과와 판정도 사용자가 새로 입력할 때마다 새로 정해집니다. 따라서 이전 요청에서 쓴 도구 때문에 다음 요청이 잘못 통과하거나 실패하는 일은 없습니다.

## 동작 방식

### 1. 기대 결과 생성

```python
@after_user_input
def generate_expected(agent):
    # Eval first refreshes its transient state for this Agent turn.
    # Preserve an expected outcome another plugin set for this turn.
    if agent.current_session.get('expected'):
        return

    user_prompt = agent.current_session.get('user_prompt', '')
    tool_names = agent.tools.names()

    expected = llm_do(
        f"User request: {user_prompt}\nTools: {tool_names}\nWhat should happen?",
        model="co/gemini-3.7-flash"
    )

    agent.current_session['expected'] = expected
```

### 2. 완료 여부 평가

```python
@on_complete
def evaluate_completion(agent):
    user_prompt = agent.current_session.get('user_prompt', '')
    result = agent.current_session.get('result', '')
    expected = agent.current_session.get('expected', '')
    trace = current_turn_trace(agent)

    # Summarize actions taken
    actions = [f"- {t['name']}: {t['result'][:100]}"
               for t in trace if t['type'] == 'tool_result']

    evaluation = llm_do(
        f"Request: {user_prompt}\nExpected: {expected}\n"
        f"Actions: {actions}\nResult: {result}\n"
        f"Is this complete?",
        model="co/gemini-3.7-flash"
    )

    agent.current_session['evaluation'] = evaluation
    agent.logger.print(f"✓ {evaluation}")
```

## 사용하는 이벤트

| 이벤트 | 핸들러 | 목적 |
| --- | --- | --- |
| `after_user_input` | generate_expected | 기대 결과 설정 |
| `on_complete` | evaluate_completion | 작업이 완료되었는지 평가 |

## 활용 사례

- **개발:** 에이전트가 작업을 올바르게 끝내는지 확인
- **테스트:** 에이전트 응답을 자동으로 평가
- **디버깅:** 도구를 덜 쓰거나 잘못 쓴 부분 찾기

## 소스

`connectonion/useful_plugins/eval.py`

```python
# The plugin is just a list of event handlers
eval = [generate_expected, evaluate_completion]
```
