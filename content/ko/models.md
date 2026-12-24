---
title: "지원 AI 모델: GPT, Claude, Gemini | ConnectOnion"
description: "ConnectOnion은 OpenAI(GPT-4o), Anthropic(Claude), Google(Gemini)과 관리형 co/ 키를 지원합니다. API 키 설정 없이 co/gemini-3.7-flash를 쓰세요. 요금을 비교하고 코드 한 줄로 모델을 바꿀 수 있습니다."
heading: "모델"
lead: "OpenAI, Google, Anthropic, Mistral의 최신 AI 모델을 하나의 인터페이스로 사용하세요."
source: "ee9781060125"
anchors: ["quick-start-60-seconds","easiest-way-use-managed-keys","alternative-bring-your-own-keys","model-comparison","default-models","agent-default","llmdo-default","available-models","gpt-5-series","reasoning-models","model-selection-guide","best-for-coding","fast-responses","cost-optimized","multimodal","two-ways-to-use-models","option-1-managed-keys","option-2-your-own-keys","smart-model-selection","fallback-chain","key-benefits"]
---

## 빠른 시작(60초)

### 가장 쉬운 방법: 관리형 키 쓰기

API 키를 설정할 필요가 없습니다! 한 번만 인증하면 무료 토큰 10만 개로 시작할 수 있습니다.

```bash
co auth
```

```python
from connectonion import Agent

# Add co/ prefix - that's it!
agent = Agent("assistant", model="co/gpt-5")
response = agent.input("Explain quantum computing")
```

```text
Quantum computing harnesses quantum mechanical phenomena...
```

⭐ **보너스:** [저장소에 스타를 누르면](https://github.com/openonion/connectonion) 토큰 10만 개를 더 드립니다!

### 다른 방법: 내 키 쓰기

프로덕션이나 대량으로 사용한다면 본인의 API 키로 제공업체에 직접 비용을 내세요.

```bash
export OPENAI_API_KEY="sk-..."
```

```python
from connectonion import Agent

# Use model names directly
agent = Agent("assistant", model="gpt-5")
response = agent.input("Explain quantum computing")
```

```text
Quantum computing harnesses quantum mechanical phenomena...
```

## 모델 비교

| 모델 | 제공업체 | 컨텍스트 | 강점 |
| --- | --- | --- | --- |
| `gpt-5` | OpenAI | 200K | 코딩과 에이전트 작업에 최적 |
| `gemini-3.8-flash` | Google | 1M | 기본 모델, 최신 고속 Gemini |
| `gemini-3-pro-preview` | Google | 1M | 최고 수준의 추론 |
| `gemini-2.5-pro` | Google | 2M | 멀티모달, 매우 큰 컨텍스트 |
| `claude-opus-4-5` | Anthropic | 200K | 가장 뛰어난 Claude |
| `mistral/mistral-large-latest` | Mistral | 128K | 고성능 유럽 모델 |

## 기본 모델

모델을 지정하지 않으면 ConnectOnion은 co/gemini-3.8-flash를 사용합니다. 크레딧이 떨어졌나요? co status가 무료인 co/gemma와 co/llama를 알려 줍니다. ollama/<model>로 로컬 모델을 쓸 수도 있습니다.

### Agent 기본값

`Agent()` 클래스용

```python
# Default: co/gemini-3.8-flash
agent = Agent("assistant")

# Same as:
agent = Agent("assistant", model="co/gemini-3.8-flash")

# Free when your credits run out: model="co/gemma" or model="ollama/llama3.2"
```

도구 호출과 복잡한 추론이 필요한 에이전트 작업에 적합합니다

### llm_do 기본값

`llm_do()` 함수용

```python
from connectonion import llm_do

# Default: co/gemini-3.7-flash
result = llm_do("Summarize this text...")

# Same as:
result = llm_do("...", model="co/gemini-3.7-flash")
```

간단한 LLM 호출에 빠르고 경제적입니다

**참고:** 기본 모델을 쓰려면 `co auth`로 인증해야 합니다. `co/` 접두사 없이 본인의 API 키를 쓰려면 `GEMINI_API_KEY` 환경 변수를 설정하세요.

## 사용할 수 있는 모델

### GPT-5 시리즈

- `gpt-5` 여러 분야의 코딩과 에이전트 작업에 최적
- `gpt-5-mini` 범위가 명확한 작업에 알맞은, 더 빠르고 저렴한 버전
- `gpt-5-nano` 가장 빠르고 가장 저렴한 버전

### 추론 모델

`o4-mini` OpenAI의 최신 추론 모델

## 모델 선택 가이드

### 코딩에 최적

```python
agent = Agent("coder", model="gpt-5")
# Alternative: claude-sonnet-4-5
```

### 빠른 응답

```python
agent = Agent("quick", model="gpt-5-nano")
# Alternative: gemini-3.7-flash
```

### 비용 최적화

```python
agent = Agent("budget", model="gpt-5-nano")
# Alternative: gemini-3.7-flash
```

### 멀티모달

```python
agent = Agent("vision", model="gemini-3.7-flash")
# Supports: audio, video, images, PDF
```

## 모델을 쓰는 두 가지 방법

### 방법 1: 관리형 키

처음 시작할 때 권장

```bash
co auth
```

```python
# Use any model with co/ prefix
agent = Agent("assistant", model="co/gpt-5")
agent = Agent("assistant", model="co/gemini-3.7-flash")
agent = Agent("assistant", model="co/claude-opus-4-5")
```

- ✓ 무료 토큰 10만 개로 시작
- ✓ 모든 제공업체 사용 가능
- ✓ API 키 관리 불필요
- [요금 보기 →](/models/pricing)

### 방법 2: 내 키

프로덕션이나 대량 사용에 적합

```bash
export OPENAI_API_KEY="sk-..."
export GEMINI_API_KEY="AIza..."
export ANTHROPIC_API_KEY="sk-ant-..."
export MISTRAL_API_KEY="..."
```

```python
# Use models without co/ prefix
agent = Agent("assistant", model="gpt-5")
agent = Agent("assistant", model="gemini-3.7-flash")
agent = Agent("assistant", model="claude-opus-4-5")
```

- ✓ 프로덕션 배포
- ✓ 제공업체에 직접 결제
- ✓ 기존 인프라 활용

## 스마트 모델 선택

필요에 따라 가장 알맞은 모델을 자동으로 고르세요.

```python
def select_model(task_type: str, speed_priority: bool = False) -> str:
    """Select optimal model based on requirements."""

    if speed_priority:
        return {
            "code": "gpt-5-mini",
            "chat": "gpt-5-nano",
            "analysis": "gemini-3.7-flash"
        }.get(task_type, "gpt-5-nano")
    else:
        return {
            "code": "gpt-5",
            "reasoning": "o4-mini",
            "analysis": "claude-opus-4-5"
        }.get(task_type, "gpt-5")

# Use appropriate model
model = select_model("code", speed_priority=False)
agent = Agent("coder", model=model)
```

```text
Selected model: gpt-5
```

## 폴백 체인

하나가 실패하면 다른 모델을 차례로 시도하세요.

```python
def create_agent_with_fallback(name: str):
    """Try multiple models if one fails."""

    model_chain = [
        "gpt-5",           # Best overall
        "claude-opus-4-5", # Strong alternative
        "gemini-3.7-flash", # Fast Gemini option
        "gpt-5-mini"       # Faster fallback
    ]

    for model in model_chain:
        try:
            return Agent(name, model=model)
        except Exception as e:
            print(f"Failed with {model}: {e}")
            continue

    raise Exception("No models available")

# Will use best available model
agent = create_agent_with_fallback("assistant")
```

```text
Using model: gpt-5
```

### 주요 장점

- 관리형 키(co auth)로 **60초 만에 시작**
- **무료 토큰 10만 개**와 저장소에 스타를 누르면 받는 보너스 크레딧
- **공식 API와 같은 요금** - [전체 요금표](/models/pricing)를 보거나 [크레딧을 추가](https://o.openonion.ai/purchase)하세요
- **어디서나 같은 코드로 동작** - 모델 이름을 바꾸거나 co/ 접두사를 붙이고 떼기만 하면 됩니다
- 모든 모델과 제공업체에서 **도구 지원이 동일**
- 프로덕션 준비가 되면 관리형 키에서 내 키로 **손쉽게 전환**
