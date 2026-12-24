---
title: "처리되지 않은 Python 예외 자동 디버깅 | ConnectOnion"
description: "auto_debug_exception()을 켜면 런타임 변수를 살펴보고, 처리되지 않은 크래시, 발생한 예외, 실패한 단언문을 AI로 분석할 수 있습니다."
heading: "예외 자동 디버깅"
lead: "런타임 상태를 들여다보며 처리되지 않은 예외를 분석하는 AI 디버거"
source: "6ef76ed44739"
anchors: ["quick-start","when-this-crashes-the-ai-will","what-makes-this-special","live-runtime-access","verified-solutions","precise-analysis","runtime-inspection-tools","executeinframecode","inspectobjectname","testfixoriginal-fixed","validateassumptionhypothesis","tracevariablevarname","real-world-examples","1-empty-collection-crash","2-nested-dictionary-access","3-debugging-logic-errors-with-assert","what-it-debugs","debugs-these","doesnt-debug-these","configuration","choose-ai-model","disable-temporarily","philosophy"]
---

처리되지 않은 예외만 디버깅합니다

이 기능은 처리되지 않은 예외, 즉 크래시, 발생한 예외, 실패한 단언문에서만 동작합니다. 크래시가 나지 않는 논리 오류는 `raise`나 `assert`로 예외로 바꾸세요.

## 빠른 시작

30초 만에 시작하는 AI 디버깅

코드 한 줄로 켜면, 크래시가 날 때 AI가 자동으로 분석합니다.

```python
from connectonion import auto_debug_exception

# Enable AI debugging for exceptions
auto_debug_exception()

# Your code - any uncaught exception triggers AI analysis
data = {"users": []}
average = sum(u["age"] for u in data["users"]) / len(data["users"])  # Crashes!
```

### 크래시가 나면 AI가 하는 일

- 먼저 일반적인 Python 트레이스백을 보여 줍니다
- 크래시가 난 컨텍스트에서 코드를 실행해 무슨 일이 있었는지 파악합니다
- 실제 데이터로 수정 후보를 테스트합니다
- 복사해서 붙여 넣을 수 있는, 동작하는 해결책을 제시합니다

## 무엇이 특별한가요?

### 실시간 런타임 접근

AI는 코드만 읽는 것이 아니라 크래시가 난 순간의 실제 런타임 상태에 접근합니다. 여러분의 변수로 어떤 Python 표현식이든 실행하고, 문제를 일으킨 실제 값을 볼 수 있습니다.

### 검증된 해결책

모든 수정안은 제안하기 전에 실제 데이터로 테스트합니다. "아마 될 거예요"가 아니라, 여러분의 데이터에서 실제로 동작하는 것이 확인된 해결책만 제시합니다.

### 정밀한 분석

AI는 데이터 구조를 탐색하고, 타입을 확인하고, 가정을 검증하고, 콜 스택을 따라 변수를 추적해 근본 원인을 찾아냅니다.

## 런타임 검사 도구

AI는 크래시 상태를 조사하는 강력한 도구를 쓸 수 있습니다.

### execute_in_frame(code)

예외가 발생한 컨텍스트에서 어떤 Python 코드든 실행합니다. 변수를 확인하고, 표현식을 시험하고, 상태를 살펴봅니다.

### inspect_object(name)

객체를 깊이 들여다봅니다. 타입, 속성, 메서드, 값을 볼 수 있습니다.

### test_fix(original, fixed)

수정안을 제안하기 전에 실제 런타임 데이터로 테스트합니다.

### validate_assumption(hypothesis)

크래시가 난 컨텍스트에서 코드를 실행해 원인에 대한 가설을 검증합니다.

### trace_variable(var_name)

크래시에 이르기까지 콜 스택을 거치며 변수의 값이 어떻게 바뀌었는지 보여 줍니다.

## 실제 예제

### 1. 빈 컬렉션 크래시

```python
from connectonion import auto_debug_exception
auto_debug_exception()

def calculate_metrics(scores):
    return {
        'average': sum(scores) / len(scores),  # Crashes if empty!
        'maximum': max(scores),
        'minimum': min(scores)
    }

result = calculate_metrics([])  # 💥 Multiple issues!
```

AI 런타임 디버그 분석:

확인한 내용:

- 실행: len(scores) → 0
- 실행: sum(scores) → 0
- 0/0 나눗셈이 ZeroDivisionError를 일으킵니다
- 추가 테스트: max([])는 ValueError를 발생시킵니다

실패한 이유:

빈 리스트 때문에 0으로 나누게 되고 max()/min()도 실패합니다

검증된 수정안(실제 데이터로 테스트함):

```python
def calculate_metrics(scores):
    if not scores:
        return {
            'average': 0,
            'maximum': None,
            'minimum': None
        }
    return {
        'average': sum(scores) / len(scores),
        'maximum': max(scores),
        'minimum': min(scores)
    }
```

### 2. 중첩된 딕셔너리 접근

```python
from connectonion import auto_debug_exception
auto_debug_exception()

# API response with unexpected structure
response = {
    'data': {
        'user': {
            'profile': {'name': 'Alice'}
            # Missing 'settings' key!
        }
    }
}

# Try to access nested key
theme = response['data']['user']['settings']['theme']  # 💥 KeyError!
```

AI 런타임 디버그 분석:

확인한 내용:

- 실행: response['data']['user'].keys() → ['profile']
- 없는 키: user dict에 'settings'가 없습니다
- 사용 가능: 'profile'만 있습니다

검증된 수정안:

```python
# Use .get() with default value
theme = response.get('data', {}).get('user', {}).get('settings', {}).get('theme', 'light')

# Or check existence first
if 'settings' in response['data']['user']:
    theme = response['data']['user']['settings']['theme']
else:
    theme = 'light'  # Default
```

### 3. assert로 논리 오류 디버깅하기

크래시가 나지 않는 논리 오류는 `assert`로 AI 디버깅을 실행시키세요.

```python
from connectonion import auto_debug_exception, Agent
auto_debug_exception()

# Create a sentiment analyzer
agent = Agent("sentiment", system_prompt="Analyze sentiment. Return ONLY 'positive', 'negative', or 'neutral'.")

text = "This product is terrible!"
result = agent.input(text)

# Validate output with assertion
valid_sentiments = ["positive", "negative", "neutral"]
actual = result.strip().lower()

assert actual in valid_sentiments, f"Invalid sentiment: '{actual}'"
assert actual == "negative", f"Wrong sentiment for '{text}': got '{actual}'"  # 💥 Triggers if wrong!
```

💡 팁:

`assert` 문으로 논리 오류와 잘못된 AI 출력을 잡아내세요. 단언문이 실패하면 auto_debug_exception이 런타임에 완전히 접근할 수 있는 상태로 실행되어 무엇이 잘못되었는지 파악하도록 도와줍니다.

## 디버깅 대상

### 디버깅하는 것

- ✓크래시: KeyError, TypeError, ZeroDivisionError 등
- ✓발생시킨 예외: raise ValueError("invalid")
- ✓실패한 단언문: assert x > 0, "must be positive"
- ✓sys.excepthook에 도달하는 모든 처리되지 않은 예외

### 디버깅하지 않는 것

- ✗예외를 일으키지 않는 논리 오류
- ✗잘못된 출력(assert로 올바른지 확인하지 않는 한)
- ✗성능 문제(느리지만 정상 실행되는 코드)
- ✗무한 루프(예외를 전혀 일으키지 않는 코드)

해결책:

논리 오류를 디버깅하려면 `raise`나 `assert`로 예외로 바꾸세요. 그러면 auto_debug_exception이 실행되어 런타임 검사를 바탕으로 한 AI 분석을 받을 수 있습니다.

## 설정

### AI 모델 선택하기

```python
# Default: o4-mini (fast and cheap)
auto_debug_exception()

# Use a more powerful model
auto_debug_exception(model="gpt-4o")

# Use Claude for complex analysis
auto_debug_exception(model="claude-sonnet-4")
```

### 일시적으로 끄기

환경 변수를 설정하면 꺼집니다.

```bash
# In your .env file
CONNECTONION_AUTO_DEBUG=false

# Or in terminal
export CONNECTONION_AUTO_DEBUG=false
```

## 철학

더는 추측하지 마세요. 검증된 해결책을 받으세요.

기존 디버깅 도구는 *무엇이* 크래시를 냈는지 보여 줍니다. ConnectOnion은 *왜* 크래시가 났고 *어떻게* 고칠지를 실제 데이터로 테스트해서 보여 줍니다.

AI는 프로그램의 런타임 상태에 실시간으로 접근합니다. 코드를 실행하고, 객체를 살펴보고, 수정안을 제안하기 전에 테스트할 수 있습니다. 모든 해결책은 여러분의 데이터에서 동작하는지 검증을 거칩니다.

크래시에서 해결까지 몇 초면 됩니다.
