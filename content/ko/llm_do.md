---
title: "llm_do(): 한 번만 호출하는 LLM 함수 | ConnectOnion"
description: "llm_do()는 에이전트를 만들지 않고 LLM을 한 번만 호출합니다. 분류, 추출, 생성 작업에 쓰세요. 구조화된 출력과 모든 제공업체, co/ 관리형 키를 지원합니다."
heading: "LLM 한 번만 호출하기"
lead: "LLM을 직접 호출하고, 필요하면 구조화된 출력을 받으세요. OpenAI, Google Gemini, Anthropic 모델을 하나의 인터페이스로 지원합니다."
source: "2839bdcd3959"
anchors: ["quick-start","with-structured-output","real-examples","extract-data-from-text","use-custom-prompts","quick-analysis-tool","supported-models","structured-output-compatibility","parameters","what-you-get","common-patterns","data-extraction","quick-decisions","format-conversion","validation","tips","comparison-with-agent","error-handling","next-steps","learn-about-agents","explore-tools","see-xray"]
---

## 빠른 시작

```python
from connectonion import llm_do

# OpenAI (default)
answer = llm_do("What's 2+2?")
print(answer)

# Google Gemini
answer = llm_do("What's 2+2?", model="gemini-3.7-flash")

# Anthropic Claude
answer = llm_do("What's 2+2?", model="claude-haiku-4-5")
```

```text
>>> answer = llm_do("What's 2+2?")
>>> print(answer)
4
```

이게 전부입니다! 여러 제공업체의 모든 LLM 작업을 함수 하나로 처리합니다.

## 구조화된 출력 받기

```python
from pydantic import BaseModel

class Analysis(BaseModel):
    sentiment: str
    confidence: float
    keywords: list[str]

result = llm_do(
    "I absolutely love this product! Best purchase ever!",
    output=Analysis
)
print(result.sentiment)
print(result.confidence)
print(result.keywords)
```

```text
>>> print(result.sentiment)
'positive'
>>> print(result.confidence)
0.98
>>> print(result.keywords)
['love', 'best', 'ever']
```

## 실제 예제

### 텍스트에서 데이터 추출하기

```python
from pydantic import BaseModel

class Invoice(BaseModel):
    invoice_number: str
    total_amount: float
    due_date: str

invoice_text = """
Invoice #INV-2024-001
Total: $1,234.56
Due: January 15, 2024
"""

invoice = llm_do(invoice_text, output=Invoice)
print(invoice.total_amount)
```

```text
>>> print(invoice.total_amount)
1234.56
```

### 사용자 지정 프롬프트 쓰기

```python
# With prompt file
summary = llm_do(
    long_article,
    system_prompt="prompts/summarizer.md"  # Loads from file
)

# With inline prompt
translation = llm_do(
    "Hello world",
    system_prompt="You are a translator. Translate to Spanish only."
)
print(translation)
```

```text
>>> print(translation)
Hola mundo
```

### 빠른 분석 도구

```python
def analyze_feedback(text: str) -> str:
    """Analyze customer feedback with structured output."""

    class FeedbackAnalysis(BaseModel):
        category: str  # bug, feature, praise, complaint
        priority: str  # high, medium, low
        summary: str
        action_required: bool

    analysis = llm_do(text, output=FeedbackAnalysis)

    if analysis.action_required:
        return f"🚨 {analysis.priority.upper()}: {analysis.summary}"
    return f"📝 {analysis.category}: {analysis.summary}"

# Use in an agent
from connectonion import Agent
agent = Agent("support", tools=[analyze_feedback])
```

```text
>>> result = analyze_feedback("The app crashes when I try to upload files!")
>>> print(result)
🚨 HIGH: Application crashes during file upload process
```

## 지원 모델

```python
# OpenAI models
llm_do("Hello", model="gpt-5")
llm_do("Hello", model="gpt-5-mini")
llm_do("Hello", model="gpt-5-nano")

# Google Gemini models
llm_do("Hello", model="gemini-3.7-flash")
llm_do("Hello", model="gemini-3-pro-preview")

# Anthropic Claude models
llm_do("Hello", model="claude-sonnet-4-5")
llm_do("Hello", model="claude-haiku-4-5")
llm_do("Hello", model="claude-opus-4-5")
```

```text
>>> llm_do("Hello", model="gpt-5")
'Hello! How can I assist you today?'

>>> llm_do("Hello", model="gemini-3.7-flash")
'Hello there! How can I help you?'

>>> llm_do("Hello", model="claude-haiku-4-5")
'Hello! How may I assist you today?'
```

## 구조화된 출력 호환성

Pydantic 모델과 함께 `output=`을 쓸 때는 다음과 같은 호환성 차이가 있습니다.

| 제공업체 | 구조화된 출력 지원 |
| --- | --- |
| **OpenAI** | 모든 모델 |
| **Google Gemini** | 모든 모델 |
| **Anthropic Claude** | 4.5/4.1 시리즈만(claude-sonnet-4-5, claude-opus-4-5, claude-opus-4-1, claude-haiku-4-5) |

**참고:** 이전 Claude 모델(claude-sonnet-4, claude-opus-4)은 구조화된 출력을 지원하지 않습니다. 구조화된 출력이 필요한 작업에는 Claude 4.5 또는 4.1 시리즈를 쓰세요.

```python
from pydantic import BaseModel

class Answer(BaseModel):
    result: int

# Works with all providers
llm_do("What is 2+2?", output=Answer, model="co/gpt-4o-mini")       # ✅
llm_do("What is 2+2?", output=Answer, model="co/gemini-3.7-flash")  # ✅
llm_do("What is 2+2?", output=Answer, model="co/claude-sonnet-4-5") # ✅

# Legacy Claude models do NOT support structured output
# llm_do("What is 2+2?", output=Answer, model="co/claude-sonnet-4-5") # ❌
```

```text
>>> llm_do("What is 2+2?", output=Answer, model="co/claude-sonnet-4-5")
Answer(result=4)
```

## 매개변수

| 매개변수 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `input` | str | 필수 | 입력 텍스트/질문 |
| `output` | BaseModel | None | 구조화된 출력용 Pydantic 모델 |
| `prompt` | str\|Path | None | 시스템 프롬프트(문자열 또는 파일 경로) |
| `model` | str | "co/gemini-3.7-flash" | 사용할 모델(OpenAI, Gemini, Claude 지원) |
| `temperature` | float | 0.1 | 무작위성(0=결정적, 2=창의적) |

## 제공되는 것

- 한 번만 실행 - LLM을 한 번 호출하며 루프가 없습니다
- 타입 안전성 - Pydantic으로 IDE 자동 완성을 완벽하게 지원합니다
- 유연한 프롬프트 - 코드 안의 문자열이나 외부 파일
- 알맞은 기본값 - 빠른 모델, 낮은 temperature
- 깔끔한 오류 - 문제가 생기면 명확한 메시지를 보여 줍니다

## 자주 쓰는 패턴

### 데이터 추출

```python
from pydantic import BaseModel

class Person(BaseModel):
    name: str
    age: int
    occupation: str

person = llm_do("John Doe, 30, software engineer", output=Person)
print(f"Name: {person.name}")
print(f"Age: {person.age}")
print(f"Job: {person.occupation}")
```

```text
>>> print(f"Name: {person.name}")
Name: John Doe
>>> print(f"Age: {person.age}")
Age: 30
>>> print(f"Job: {person.occupation}")
Job: software engineer
```

### 빠른 판단

```python
is_urgent = llm_do("Customer says: My server is down!")
if "urgent" in is_urgent.lower():
    escalate()
```

```text
>>> is_urgent = llm_do("Customer says: My server is down!")
>>> print(is_urgent)
This appears to be an urgent issue that requires immediate attention.
```

### 형식 변환

```python
class JSONData(BaseModel):
    data: dict

json_result = llm_do("Convert to JSON: name=John age=30", output=JSONData)
print(json_result.data)
```

```text
>>> print(json_result.data)
{'name': 'John', 'age': 30}
```

### 검증

```python
def validate_input(user_text: str) -> bool:
    result = llm_do(
        f"Is this valid SQL? Reply yes/no only: {user_text}",
        temperature=0  # Maximum consistency
    )
    return result.strip().lower() == "yes"
```

```text
>>> validate_input("SELECT * FROM users WHERE id = 1")
True
>>> validate_input("DROP TABLE; DELETE everything")
False
```

## 팁

1. 1.**일관된 결과를 얻으려면 temperature를 낮게(0-0.3) 설정하세요**
2. 2.**정확도를 높이려면 프롬프트에 예시를 넣으세요**
3. 3.**구조화된 결과에는 항상 Pydantic 모델을 쓰세요**
4. 4.**다시 쓸 수 있도록 프롬프트를 파일에 저장하세요**

## Agent와 비교

| 기능 | llm_do() | Agent() |
| --- | --- | --- |
| 목적 | 한 번만 호출 | 여러 단계로 된 워크플로 |
| 도구 | 없음 | 있음 |
| 반복 횟수 | 항상 1회 | 최대 max_iterations회 |
| 상태 | 상태 없음 | 기록 유지 |
| 적합한 용도 | 빠른 작업 | 복잡한 자동화 |

```python
# Use llm_do() for simple tasks
answer = llm_do("What's the capital of France?")

# Use Agent for multi-step workflows
agent = Agent("assistant", tools=[search, calculate])
result = agent.input("Find the population and calculate density")
```

```text
>>> answer = llm_do("What's the capital of France?")
>>> print(answer)
The capital of France is Paris.

>>> result = agent.input("Find the population and calculate density")
>>> print(result)
I'll help you find the population and calculate the density. Let me search for the current data...
```

## 오류 처리

```python
from connectonion import llm_do
from pydantic import ValidationError

try:
    result = llm_do("Analyze this", output=ComplexModel)
except ValidationError as e:
    print(f"Output didn't match model: {e}")
except Exception as e:
    print(f"LLM call failed: {e}")
```

```text
>>> try:
...     result = llm_do("Analyze this", output=ComplexModel)
... except ValidationError as e:
...     print(f"Output didn't match model: {e}")
Output didn't match model: 2 validation errors for ComplexModel...
```

## 다음 단계

### 에이전트 알아보기

여러 단계로 된 워크플로가 필요할 때

### 도구 살펴보기

에이전트를 확장할 때

### @xray 보기

디버깅할 때
