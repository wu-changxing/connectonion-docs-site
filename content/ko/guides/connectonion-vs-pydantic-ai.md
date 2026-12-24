---
title: "ConnectOnion과 PydanticAI 비교 | ConnectOnion"
description: "PydanticAI는 구조화된 출력과 의존성 주입을 갖춘 타입 기반 Python 에이전트 루프입니다. ConnectOnion은 co CLI 하네스이고, SDK는 일반 함수를 도구로 바꿔 줍니다. 각각 언제 고르면 좋은지 설명합니다."
heading: "ConnectOnion과 PydanticAI 비교"
lead: "PydanticAI는 구조화된 출력과 의존성 주입을 갖춘 타입 기반 Python 에이전트 루프입니다. ConnectOnion은 co CLI 하네스이고, SDK는 일반 함수를 도구로 바꿔 줍니다. 각각 언제 고르면 좋은지 설명합니다."
source: "fb58923695a5"
anchors: ["what-pydanticai-centers","what-connectonion-centers","tools-on-the-connectonion-side","structured-output","when-to-pick-which","faq","does-connectonion-replace-pydantic","do-both-turn-functions-into-tools-without-a-wrapper-class","which-has-dependency-injection","is-there-a-scoreboard","related"]
---

PydanticAI와 ConnectOnion은 둘 다 Python 함수를 도구로 쓸 수 있지만, 그래도 서로 다른 제품입니다. PydanticAI 문서는 타입 기반 에이전트 루프를 설명합니다. 지시문, 함수 도구, 구조화된 출력 타입, 의존성 주입이 있고, 모델은 문자열로 고릅니다. ConnectOnion 안정 버전 1.9.8은 첫째로 Gmail, 로그인된 브라우저, 채팅 앱, 파일을 위한 `co` CLI 하네스이고, 둘째로 `Agent(..., tools=[fn])`가 일반 함수를 받고 `llm_do(..., output=Model)`이 Pydantic 모델을 반환하는 Python SDK입니다. 작성하는 프로그램이 바로 그런 타입 기반 에이전트이고 결과 타입이 설계의 중심이라면 PydanticAI를 쓰세요. 기존 에이전트가 `co`를 실행해야 하거나, 그 SDK와 서비스 명령어를 함께 원한다면 ConnectOnion을 쓰세요.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. PydanticAI가 중심에 두는 것

[PydanticAI 개요](https://pydantic.dev/docs/ai/overview/)는 이를 타입 기반 Python 에이전트 루프라고 부릅니다. 구조화된 출력, 타입이 있는 도구, 의존성 주입이 있고, 모델은 이름만 바꿔 교체할 수 있습니다. [에이전트](https://pydantic.dev/docs/ai/core-concepts/agent/)는 지시문, 도구, 출력 타입, 의존성 타입, 모델을 담습니다. 도구는 `Agent`에 넘기는 일반 함수이거나, `@agent.tool`과 `@agent.tool_plain`으로 등록한 것일 수 있습니다.

## 2. ConnectOnion이 중심에 두는 것

이 사이트의 빠른 시작은 셸 명령 세 개입니다. 설치, `co init`, 그리고 서비스 명령어입니다. CLI는 Claude Code, Codex, Cursor가 Gmail(`co gmail`), 실제 Chrome 프로필(`co browser`), 채팅 앱에 접근하는 방법입니다. Python SDK는 에이전트를 직접 만들 때 씁니다.

```bash
pip install connectonion
co init
co browser go_to https://example.com
```

## 3. ConnectOnion 쪽의 도구

도구는 타입 힌트와 docstring이 있는 함수입니다. [도구](/tools) 문서는 시그니처가 스키마가 되고 docstring이 모델이 보는 설명이 된다고 안내합니다. 함수 자체를 넘기면 됩니다. 이 기본 방식에는 데코레이터가 없습니다.

```python
from connectonion import Agent

def search(query: str) -> str:
    """Search for a query."""
    return query

agent = Agent("helper", tools=[search])
```

## 4. 구조화된 출력

ConnectOnion의 [llm_do](/llm_do)는 `output`으로 Pydantic 모델을 받아 인스턴스를 반환합니다. 이것은 한 번만 호출하는 것이지 에이전트 루프가 아닙니다. PydanticAI의 에이전트는 의존성 타입과 출력 타입에 대한 제네릭이므로, 루프 전체가 하나의 모델을 반환해야 한다면 타입 면에서 더 강력합니다. ConnectOnion 문서에는 그런 제네릭 에이전트 타입이 없습니다.

## 5. 언제 무엇을 고를까

타입이 정해진 결과, 주입된 의존성, 함수 실행 전에 검증되는 도구를 계약으로 삼는 Python 서비스를 만든다면 PydanticAI를 고르세요. 메일함, Gmail, Outlook, WhatsApp, 명령 사이에 로그인이 유지되는 브라우저처럼 할 일이 프로세스 밖에 있다면 ConnectOnion을 고르세요. 둘은 나란히 쓸 수 있습니다. PydanticAI 도구에서 `co`를 실행할 수 있습니다.

## 자주 묻는 질문

### ConnectOnion이 Pydantic을 대체하나요?

아니요. `llm_do`는 한 번짜리 구조화된 출력에 Pydantic 모델을 씁니다. PydanticAI는 Pydantic 프로젝트에서 만든 별도의 에이전트 프레임워크입니다. ConnectOnion을 설치해도 그 프레임워크가 설치되지는 않으며, 이 페이지는 API 호환성을 주장하지 않습니다.

### 둘 다 래퍼 클래스 없이 함수를 도구로 바꾸나요?

ConnectOnion 문서에 나온 방식은 `tools=[function]`입니다. PydanticAI 문서도 `tools` 인수로 일반 함수를 넘길 수 있게 하고, 함수에 실행 컨텍스트가 필요할 때 쓰는 `@agent.tool`도 추가로 설명합니다. 설계할 때 고려할 차이는 제품의 나머지 부분입니다. CLI 하네스인지, 타입 기반 에이전트 루프인지입니다.

### 의존성 주입은 어느 쪽에 있나요?

PydanticAI 문서에는 도구와 지시문에서 쓸 수 있는 에이전트의 의존성 타입이 나와 있습니다. ConnectOnion의 Agent 페이지에는 그런 패턴이 없습니다. 함수에 필요한 것은 일반 Python 인수로 넘기거나 클로저로 감싸세요.

### 점수표가 있나요?

아니요. 이 페이지는 PydanticAI와 비교한 정확도, 지연 시간, 비용을 보고하지 않습니다.

## 관련 문서

- [ConnectOnion과 MCP 비교](/guides/cli-vs-mcp)
- [llm_do](/llm_do)
- [도구](/tools)
- [ConnectOnion과 OpenAI Agents SDK 비교](/guides/connectonion-vs-openai-agents-sdk)

2026-12-18 업데이트. ConnectOnion에 관한 내용은 이 사이트의 1.9.8 문서와 대조해 확인했습니다. 상대 프레임워크는 이 페이지에 링크한 공개 문서를 바탕으로 설명했습니다. 이 페이지는 정확도, 지연 시간, 비용을 비교하지 않습니다.
