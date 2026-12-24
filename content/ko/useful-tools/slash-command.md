---
title: "Python 에이전트에서 마크다운 슬래시 명령 쓰기 | ConnectOnion"
description: "SlashCommand로 마크다운 파일에서 사용자 지정 명령을 불러와 Python 에이전트가 재사용 가능한 워크플로를 쓰게 하세요."
heading: "SlashCommand"
lead: "마크다운 파일에서 사용자 지정 명령을 불러와 실행합니다."
source: "3dbf8a46a52a"
anchors: ["usage","quick-start","command-file-format","yaml-frontmatter","tool-filtering","locations","api","customizing"]
---

## 사용법

방법 1: 바로 import하기

```python
from connectonion import SlashCommand

cmd = SlashCommand.load("today")
```

방법 2: 복사해서 수정하기

```bash
co copy slash_command
```

```python
from tools.slash_command import SlashCommand  # Your local copy
```

## 빠른 시작

```python
from connectonion import SlashCommand

# Load command
cmd = SlashCommand.load("today")

# Get prompt
prompt = cmd.prompt

# List all commands
commands = SlashCommand.list_all()
```

원하는 대로 수정하고 싶으신가요? [`co copy slash_command`](/cli)를 실행해 편집할 수 있는 사본을 받으세요.

## 명령 파일 형식

`.co/commands/today.md`를 만드세요.

```markdown
---
name: today
description: Daily email briefing
tools:
  - Gmail.search_emails
  - WebFetch
---
Summarize my important emails from today.
Focus on:
- Urgent requests
- Meeting invites
- Follow-ups needed
```

## YAML 프런트매터

| 필드 | 필수 | 설명 |
| --- | --- | --- |
| name | 예 | 명령 이름 |
| description | 예 | 짧은 설명 |
| tools | 아니요 | 허용할 도구(생략하면 모두 허용) |

## 도구 제한하기

명령이 쓸 수 있는 도구를 제한하세요.

```yaml
tools:
  - Gmail.search_emails    # Specific method
  - WebFetch               # Whole class
  - my_function            # Standalone function
```

## 위치

다음 위치에서 명령을 불러옵니다.

1. `.co/commands/*.md`(사용자 명령, 우선)
2. `commands/*.md`(내장 명령)

## API

```python
# Load single command
cmd = SlashCommand.load("today")
cmd.name          # "today"
cmd.description   # "Daily email briefing"
cmd.prompt        # "Summarize my important..."
cmd.tools         # ["Gmail.search_emails", "WebFetch"]

# Filter tools for command
filtered = cmd.filter_tools(all_tools)

# List all available commands (returns Dict[str, SlashCommand])
commands = SlashCommand.list_all()
for cmd in commands.values():
    print(f"/{cmd.name} - {cmd.description}")
```

## 원하는 대로 수정하기

SlashCommand의 동작을 바꾸고 싶으신가요? 소스를 프로젝트에 복사하세요.

```bash
co copy slash_command
```

그런 다음 복사한 파일에서 import하세요.

```python
# from connectonion import SlashCommand  # Before
from tools.slash_command import SlashCommand  # After - customize freely!
```
