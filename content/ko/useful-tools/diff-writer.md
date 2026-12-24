---
title: "DiffWriter: 파일 diff 표시와 사용자 승인 | ConnectOnion"
description: "DiffWriter로 제안된 파일 변경을 보여 주고, 쓰기 전에 승인을 받으세요. co copy diff_writer로 로컬 사본을 만들 수 있습니다."
heading: "DiffWriter"
lead: "diff를 보여 주고 승인을 받는, 사람이 참여하는 파일 쓰기 도구입니다."
source: "bc80122dad8d"
anchors: ["installation","api","writeagent-path-content","diffpath-content","readpath","approval-options","modes","mode","use-with-agent","feedback-flow","common-use-cases","customizing"]
---

## 설치

```python
from connectonion import DiffWriter

writer = DiffWriter()
```

원하는 대로 수정하고 싶으신가요? [`co copy diff_writer`](/cli)를 실행해 편집할 수 있는 사본을 받으세요.

## API

### write(agent, path, content)

diff를 보여 주고 사용자 승인을 받아 파일에 내용을 씁니다. 에이전트 도구로 쓰면 `agent`는 자동으로 주입되며, LLM에는 이 매개변수가 보이지 않습니다.

```python
result = writer.write(agent, "hello.py", "print('hello')")
# Sends a diff preview + approval prompt over agent.io (WebSocket)
# If no io channel is attached, auto-approves and writes immediately
# Returns: "Wrote 15 bytes to hello.py" or a rejection + feedback message
```

### diff(path, content)

쓰지 않고 diff만 보여 줍니다(미리 보기 모드).

```python
diff_text = writer.diff("hello.py", "print('hello')")
# Returns the diff string without writing
```

### read(path)

파일 내용을 읽습니다.

```python
content = writer.read("hello.py")
# Returns: "print('hello')"
```

## 승인 옵션

`mode="normal"`에서 파일 변경이 제안되면 DiffWriter는 `agent.io`(WebSocket 채널)로 diff 미리 보기와 승인 질문을 보냅니다. 내장된 터미널 프롬프트는 없습니다. 프런트엔드는 다음 세 가지 옵션을 원하는 UI로 표시하면 됩니다.

| 옵션 | 효과 |
| --- | --- |
| "Yes, apply this change" | 이 변경을 적용하고 다음 변경 때 다시 묻습니다 |
| "Yes to all (auto-approve)" | 이 변경을 적용하고 남은 세션 동안 `auto` 모드로 전환합니다 |
| "No, reject and give feedback" | 거부하고, 에이전트가 다시 시도하도록 피드백을 줍니다 |

연결된 `io` 채널이 없으면(예: 호스팅/웹 세션 밖에서 실행할 때) 묻지 않고 자동으로 승인합니다.

## 모드

### mode

Claude Code의 Shift+Tab 전환처럼 권한 모드가 세 가지 있습니다.

```python
# Prompt for every edit (default)
writer = DiffWriter(mode="normal")

# Auto-approve all writes, no prompting
writer = DiffWriter(mode="auto")

# Read-only: preview what would happen, never write
writer = DiffWriter(mode="plan")

# Also configurable: preview_limit (max chars in diff preview, default 2000)
writer = DiffWriter(mode="normal", preview_limit=5000)
```

## 에이전트에서 사용하기

```python
from connectonion import Agent, DiffWriter

writer = DiffWriter()  # mode="normal" by default
agent = Agent("coder", tools=[writer])

agent.input("create a hello.py file with a hello world function")
# Agent calls write(agent, path, content) — the tool executor injects "agent"
# User sees a diff preview and approves, auto-approves, or rejects with feedback
```

## 피드백 흐름

사용자가 변경을 거부하면:

1. 사용자에게 묻습니다: "What should the agent do instead for hello.py?"
2. 사용자가 피드백을 입력합니다. 예: "use snake_case for function names"
3. 에이전트가 받는 내용: `"User rejected changes to hello.py. Feedback: use snake_case for function names"`
4. 에이전트가 피드백을 반영해 다시 시도할 수 있습니다

## 자주 쓰는 사례

```python
# Interactive coding with approval
writer = DiffWriter(mode="normal")
agent = Agent("coder", tools=[writer])

# CI/CD automation - skip prompts
writer = DiffWriter(mode="auto")
agent = Agent("automation", tools=[writer])

# Preview changes only, no writes
diff = writer.diff("config.py", new_config)
print(diff)
```

## 원하는 대로 수정하기

DiffWriter의 동작을 바꾸고 싶으신가요? 소스를 프로젝트에 복사하세요.

```bash
co copy diff_writer
```

그런 다음 복사한 파일에서 import하세요.

```python
# from connectonion import DiffWriter  # Before
from tools.diff_writer import DiffWriter  # After - customize freely!
```
