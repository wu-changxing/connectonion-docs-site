---
title: "subagents 플러그인: 하위 에이전트 | ConnectOnion"
description: "특정 작업을 처리하는 전문 하위 에이전트를 띄우세요. 자체 도구, 모델, 시스템 프롬프트를 갖춘 전담 에이전트에 일을 맡길 수 있습니다."
heading: "subagents"
lead: "특정 작업을 처리하는 전문 하위 에이전트를 띄우세요. 자체 도구, 모델, 시스템 프롬프트를 갖춘 전담 에이전트에 일을 맡길 수 있습니다."
source: "d692a5758387"
anchors: ["quick-start","agentmd-format","agent-discovery","events-used"]
---

상위 에이전트가 `task(prompt, agent_type)`을 호출하면 → 하위 에이전트가 실행되어 결과를 반환합니다. 내장 에이전트가 포함되어 있습니다.

## 빠른 시작

```python
from connectonion import Agent
from connectonion.useful_plugins import subagents

agent = Agent("main", plugins=[subagents], model="co/gemini-3.7-flash")

# The agent can now delegate to sub-agents
agent.input("explore the codebase and explain the architecture")
```

```text
[agent] Delegating to explore sub-agent...
[sub-explore] Reading project structure...
[sub-explore] Found: agent.py, llm.py, tool_executor.py...

Architecture summary:
- agent.py: Main orchestrator with event system
- llm.py: Multi-provider LLM abstraction
- tool_executor.py: Tool execution with xray context
...
```

## AGENT.md 형식

`.co/agents/name/AGENT.md`에 파일을 만드세요.

```yaml
---
name: reviewer
description: Code reviewer that checks for bugs and style issues
model: co/claude-opus-4-5
max_iterations: 10
tools:
  - glob
  - grep
  - read_file
---

You are a code reviewer. Find bugs, style issues, and improvements.
Return a structured report with findings and line numbers.
```

| 필드 | 필수 | 설명 |
| --- | --- | --- |
| name | 예 | 에이전트 식별자(task() 호출에서 사용) |
| description | 예 | 상위 에이전트가 하위 에이전트를 고를 때 보이는 설명 |
| model | 아니요 | 기본값: co/gemini-3.7-flash |
| max_iterations | 아니요 | 기본값: 10 |
| tools | 아니요 | 하위 에이전트에 줄 도구 이름 목록 |

쓸 수 있는 도구 이름:

glob, grep, read_file, edit, multi_edit, write, bash, WebFetch, Memory, Browser

## 에이전트 탐색

다음 우선순위로 에이전트를 찾습니다.

```bash
.co/agents/{name}/AGENT.md      # Project-level (highest priority)
~/.co/agents/{name}/AGENT.md    # User-level
builtin/{name}/AGENT.md         # Built-in agents (lowest priority)
```

프로젝트 수준의 에이전트가 내장 에이전트보다 우선합니다. 내장 에이전트는 코드베이스 탐색이나 계획 수립 같은 흔한 작업을 위해 `co ai`에 함께 들어 있습니다.

## 사용하는 이벤트

| 이벤트 | 핸들러 | 목적 |
| --- | --- | --- |
| `on_agent_ready` | initialize_subagents | 에이전트를 찾고 task() 도구 등록 |
