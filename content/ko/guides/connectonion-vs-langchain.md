---
title: "ConnectOnion과 LangChain 비교 | ConnectOnion"
description: "ConnectOnion은 에이전트가 실행하는 co CLI 하네스입니다. LangChain은 에이전트를 만드는 Python 프레임워크이고, 워크플로가 상태 그래프라면 LangGraph를 씁니다. 각각 언제 고르면 좋은지 설명합니다."
heading: "ConnectOnion과 LangChain 비교"
lead: "ConnectOnion은 에이전트가 실행하는 co CLI 하네스입니다. LangChain은 에이전트를 만드는 Python 프레임워크이고, 워크플로가 상태 그래프라면 LangGraph를 씁니다. 각각 언제 고르면 좋은지 설명합니다."
source: "efeab896dc0c"
anchors: ["start-with-the-job-not-the-logo","how-a-tool-is-declared","where-the-capability-lives","connectonion39s-own-agent-loop","use-both-when-you-need-both","faq","does-this-page-rank-one-framework-faster-or-cheaper","is-langchain-a-cli-i-install-for-claude-code","which-python-version-does-connectonion-stable-use","can-i-keep-langgraph-and-still-use-connectonion","related"]
---

ConnectOnion과 LangChain은 서로 다른 계층입니다. ConnectOnion 안정 버전 1.9.8(Apache-2.0, Python 3.11+)은 `co` 명령어를 제공합니다. Claude Code, Codex, Cursor, 또는 직접 작성한 Python 에이전트가 Gmail, Outlook, 로그인된 브라우저, 채팅 앱, 파일을 다루는 평범한 셸 명령을 실행하고, 곧 실행할 명령의 `--help`만 읽습니다. LangChain 문서는 그 에이전트를 코드로 만드는 프레임워크를 설명합니다. `create_agent`가 모델, 도구, 프롬프트, 미들웨어를 조합하고, LangGraph는 상태 그래프를 명시적으로 다루고 지속 실행과 사람의 개입(human-in-the-loop)이 필요할 때 쓰는 더 낮은 수준의 런타임입니다. 이미 쓰고 있는 에이전트가 셸에서 이런 서비스를 써야 한다면 ConnectOnion을 쓰세요. 작성하는 프로그램이 바로 그 에이전트이고 이 프레임워크의 모델 통합이나 LangGraph 워크플로를 원한다면 LangChain을 쓰세요. LangChain 도구에서도 `co`를 실행할 수 있습니다.

## 1. 로고가 아니라 할 일부터 생각하기

할 일이 "Claude Code가 내 Gmail을 읽게 하기"나 "이 에이전트에 로그인이 유지되는 브라우저 주기"라면, 이 문서의 인터페이스는 셸 명령입니다. `pip install connectonion`, `co init`을 실행하고 `co gmail`이나 `co browser`를 쓰면 됩니다. 할 일이 "이 Python 서비스가 곧 에이전트이고, 루프를 직접 관리하고 싶다"라면, LangChain의 [개요](https://docs.langchain.com/oss/python/langchain/overview)는 `create_agent`에서 시작합니다.

## 2. 도구를 선언하는 방법

ConnectOnion의 Python SDK에서 도구는 일반 함수입니다. 타입 힌트가 인수가 되고 docstring이 설명이 되며, 함수를 감싸지 않고 `tools`에 넘깁니다. LangChain의 [tools](https://docs.langchain.com/oss/python/langchain/tools) 문서는 `@tool` 데코레이터를 씁니다. docstring이 설명이 되고, 모델이 스키마를 받을 수 있도록 타입 힌트가 필수입니다.

```python
from connectonion import Agent

def search(query: str) -> str:
    """Search for a query."""
    return query

agent = Agent("helper", tools=[search])
```

## 3. 기능이 있는 위치

`co` 명령어는 PATH에 있는 프로그램입니다. 에이전트가 `co gmail --help`나 `co gmail inbox`를 실행하기 전까지 Gmail에 관한 내용은 프롬프트에 전혀 없습니다. LangChain 도구는 배포한 Python 프로세스 안에서 실행됩니다. [상태 그래프 런타임](https://docs.langchain.com/oss/python/langgraph/overview)으로 문서화된 LangGraph는 체크포인트, 스트리밍, 사람을 기다리는 일시 중지를 더해 줍니다. ConnectOnion에는 이런 그래프 런타임이 없습니다.

## 4. ConnectOnion 자체의 에이전트 루프

셸을 거치지 않고 Python으로 에이전트를 만들 수도 있습니다. `Agent`는 이름, 도구, 시스템 프롬프트, 모델을 받습니다(문서에 나온 기본값은 `co/gemini-3.7-flash`이며, 내 OpenAI, Anthropic, Gemini 키도 쓸 수 있습니다). `llm_do`는 한 번만 호출하는 함수이고, `output`으로 Pydantic 모델을 받을 수 있습니다. 플러그인은 이벤트 핸들러 목록입니다. `host()`는 에이전트를 게시하며, trust(`open`, `careful`, `strict`)는 에이전트가 아니라 호스트에 설정합니다. [Agent](/agent), [도구](/tools), [llm_do](/llm_do), [플러그인](/plugin), [신뢰](/features/trust)를 참고하세요.

## 5. 둘 다 필요하면 둘 다 쓰기

둘은 배타적이지 않습니다. LangChain으로 작성한 에이전트가 셸 도구에서 `co gmail inbox`를 호출할 수 있습니다. ConnectOnion에는 이미 설정한 MCP 서버를 위한 `co mcp`도 있고, `co skills link`는 ConnectOnion 스킬을 Claude Code와 Codex에 넣어 줍니다. 대표 비교 문서는 [ConnectOnion과 MCP 비교](/guides/cli-vs-mcp)입니다. 이 페이지는 어떤 라이브러리 계층을 고를지만 다룹니다.

## 자주 묻는 질문

### 이 페이지는 어느 프레임워크가 더 빠르거나 싼지 순위를 매기나요?

아니요. 아키텍처와 일상적인 작업 방식을 비교합니다. 정확도, 지연 시간, 토큰 비용은 모델, 작업, 호스트에 따라 달라지며, 이 사이트는 LangChain과 직접 맞대어 측정한 결과를 공개하지 않습니다.

### LangChain은 Claude Code용으로 설치하는 CLI인가요?

LangChain의 [제품 안내](https://docs.langchain.com/oss/python/concepts/products)는 LangChain을 프레임워크(모델, 도구, 에이전트 루프)로, LangGraph를 런타임(지속 실행, 스트리밍, 사람의 개입)으로 설명합니다. ConnectOnion의 `co` 명령어는 그런 코딩 에이전트가 실행하는 하네스입니다.

### ConnectOnion 안정 버전은 어떤 Python 버전을 쓰나요?

1.9.8은 Python 3.11 이상이 필요합니다. `pip install connectonion`으로 그 안정 버전이 설치됩니다. 프리뷰에는 `--pre`나 정확한 버전 지정이 필요합니다.

### LangGraph를 유지하면서 ConnectOnion을 쓸 수 있나요?

네. 그래프와 체크포인트는 LangGraph가 맡으면 됩니다. 노드에 Gmail, 브라우저, 에이전트의 메일함이 필요하면 `co` 명령어를 실행하세요. 그 통합을 LangChain 도구로 다시 만들 필요가 없습니다.

## 관련 문서

- [ConnectOnion과 MCP 비교](/guides/cli-vs-mcp)
- [에이전트 CLI 하네스란?](/guides/what-is-an-agent-cli-harness)
- [Agent 클래스](/agent)
- [ConnectOnion과 CrewAI 비교](/guides/connectonion-vs-crewai)

2026-12-18 업데이트. ConnectOnion에 관한 내용은 이 사이트의 1.9.8 문서와 대조해 확인했습니다. 상대 프레임워크는 이 페이지에 링크한 공개 문서를 바탕으로 설명했습니다. 이 페이지는 정확도, 지연 시간, 비용을 비교하지 않습니다.
