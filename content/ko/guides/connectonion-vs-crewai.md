---
title: "ConnectOnion과 CrewAI 비교 | ConnectOnion"
description: "CrewAI는 작업을 역할 기반 에이전트와 태스크로 이루어진 크루로 모델링합니다. ConnectOnion은 co CLI 하네스이며, 일반 함수를 도구로 쓰는 Python Agent도 제공합니다. 각각 언제 고르면 좋은지 설명합니다."
heading: "ConnectOnion과 CrewAI 비교"
lead: "CrewAI는 작업을 역할 기반 에이전트와 태스크로 이루어진 크루로 모델링합니다. ConnectOnion은 co CLI 하네스이며, 일반 함수를 도구로 쓰는 Python Agent도 제공합니다. 각각 언제 고르면 좋은지 설명합니다."
source: "ed4b173b6e1f"
anchors: ["what-crewai-asks-you-to-write","what-connectonion-asks-you-to-run","a-connectonion-agent-is-not-a-crew","when-connectonion-does-use-more-than-one-agent","choose-by-the-thing-you-want-to-maintain","faq","is-a-connectonion-sub-agent-the-same-as-a-crewai-agent","does-connectonion-assign-tasks-sequentially-or-hierarchically","which-one-should-a-coding-agent-use-to-reach-gmail","are-there-benchmark-numbers-on-this-page","related"]
---

CrewAI와 ConnectOnion은 출발점이 다릅니다. CrewAI 문서는 에이전트를 역할, 목표, 배경 이야기로 정의하고, 에이전트들을 순차적으로 또는 계층적으로 실행되는 태스크의 크루로 묶습니다. ConnectOnion 안정 버전 1.9.8은 `co` CLI입니다. 명령어 하나로 Gmail, Outlook, 로그인된 브라우저, 채팅 앱, 파일에 접근하고, 셸이 있는 에이전트라면 무엇이든 실행할 수 있습니다. Python SDK는 일반 함수를 도구로 쓰는 `Agent` 하나이며, 역할을 적은 크루 파일이 아닙니다. 만들려는 프로그램이 바로 그 크루라면 CrewAI를 쓰세요. 이미 쓰고 있는 에이전트에 이런 서비스가 필요하거나, 역할과 태스크 모델 없이 작은 Python 에이전트를 원한다면 ConnectOnion을 쓰세요.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. CrewAI에서 작성하는 것

CrewAI의 [agents](https://docs.crewai.com/en/concepts/agents) 문서는 역할, 목표, 배경 이야기를 가진 자율적인 단위를 설명합니다. [crew](https://docs.crewai.com/en/concepts/crews)는 에이전트와 태스크를 담고, 프로세스는 순차적이거나 계층적입니다. `crewai create crew`로 만든 새 프로젝트는 크루 파일과 에이전트 파일로 구성됩니다. 이것은 애플리케이션 구조입니다. 크루가 곧 프로그램입니다.

## 2. ConnectOnion에서 실행하는 것

패키지를 설치하고(Python 3.11+), `co init`을 실행하고, 명령어를 쓰면 됩니다. `co commands`는 명령어를 나열하고, `co skills link`는 Claude Code와 Codex에 어떤 명령어를 실행해야 하는지 가르쳐 줍니다. 셸을 쓰지 않고 에이전트를 직접 작성할 수도 있습니다.

```bash
pip install connectonion
co init
co gmail inbox
```

## 3. ConnectOnion 에이전트는 크루가 아닙니다

Python [Agent](/agent)는 이름과 함수 목록을 받습니다. 이 생성자에는 역할, 목표, 배경 이야기 필드가 없습니다. 플러그인은 `plugins`로 넘기는 이벤트 핸들러 목록입니다. 이것이 [플러그인](/plugin)에 문서화된 확장 지점이며, 크루 프로세스가 아닙니다.

```python
from connectonion import Agent

def search(query: str) -> str:
    """Search for a query."""
    return query

agent = Agent("helper", tools=[search])
```

## 4. ConnectOnion이 에이전트를 둘 이상 쓸 때

이 문서에서 설명하는 방식은 네 가지이며, 어느 것도 CrewAI의 크루가 아닙니다. [subagents](/useful-plugins/subagents) 플러그인을 쓰면 부모가 `task(prompt, agent_type)`을 호출해 자기만의 도구, 모델, 시스템 프롬프트를 가진 에이전트로부터 결과를 받습니다. [connect()](/connect)는 원격 에이전트에 대한 프록시를 만듭니다. [host()](/host)는 [trust](/features/trust)(`open`, `careful`, `strict`)와 함께 내가 게시한 에이전트를 누가 호출할 수 있는지 정합니다. `co call`은 원격 에이전트에서 명령 하나를 실행합니다.

## 5. 유지 관리하고 싶은 대상을 기준으로 고르기

역할, 태스크, 프로세스를 원하고 그 크루를 제품으로 유지 관리해도 좋다면 CrewAI를 고르세요. 유지 관리하고 싶은 것이 Claude Code, Codex, Cursor, 내 스크립트가 실행할 수 있는 셸 명령 모음(그리고 필요하면 함수를 담은 Python 파일 하나)이라면 ConnectOnion을 고르세요. 크루에 Gmail이나 브라우저가 필요하면 CrewAI 도구에서 `co`를 호출할 수 있습니다.

## 자주 묻는 질문

### ConnectOnion의 하위 에이전트는 CrewAI의 에이전트와 같은 것인가요?

아니요. 여기서 하위 에이전트는 부모가 subagents 플러그인으로 시작하는, 자기만의 도구와 프롬프트를 가진 위임 호출입니다. CrewAI의 에이전트는 목표와 배경 이야기를 가진 크루 안의 역할이며, 태스크가 에이전트 사이에서 일을 전달합니다. 양쪽 문서가 설명하는 대상이 서로 다릅니다.

### ConnectOnion은 태스크를 순차적으로 배정하나요, 계층적으로 배정하나요?

크루 프로세스로서는 어느 쪽도 아닙니다. 그 용어는 CrewAI의 것입니다. ConnectOnion의 에이전트 루프는 모델이 스스로 멈추거나 `max_iterations`에 도달할 때까지 도구를 호출하는 방식입니다(Agent 페이지에 기본값 100이 나와 있습니다). 여러 원격 에이전트 사이의 작업 순서는 `connect()`나 `co call`을 써서 직접 작성합니다.

### 코딩 에이전트가 Gmail에 접근하려면 무엇을 써야 하나요?

이 사이트의 명령어를 쓰세요. `co auth google`을 실행한 다음 `co gmail`을 쓰면 됩니다. `co skills link`가 그 사용법을 Claude Code와 Codex에 넣어 줍니다. 그 일에 크루는 필요 없습니다.

### 이 페이지에 벤치마크 수치가 있나요?

아니요. 품질, 속도, 비용을 CrewAI와 비교해 공개한 자료는 여기에 없습니다.

## 관련 문서

- [ConnectOnion과 MCP 비교](/guides/cli-vs-mcp)
- [ConnectOnion과 LangChain 비교](/guides/connectonion-vs-langchain)
- [subagents 플러그인](/useful-plugins/subagents)
- [ConnectOnion과 PydanticAI 비교](/guides/connectonion-vs-pydantic-ai)

2026-12-18 업데이트. ConnectOnion에 관한 내용은 이 사이트의 1.9.8 문서와 대조해 확인했습니다. 상대 프레임워크는 이 페이지에 링크한 공개 문서를 바탕으로 설명했습니다. 이 페이지는 정확도, 지연 시간, 비용을 비교하지 않습니다.
