---
title: "AI 에이전트 시스템 프롬프트 작성법 | ConnectOnion"
description: "에이전트의 성격과 행동, 작업에 접근하는 방식을 정하세요. ConnectOnion에서 시스템 프롬프트를 쓰는 방법을 Python 예제와 설정 안내로 알아보세요."
heading: "시스템 프롬프트"
source: "4e09fb650969"
anchors: ["recommended-keep-prompts-in-markdown-files","quick-start","markdown-filerecommended","path-object","direct-stringfor-quick-demos","iteration-control-maxiterations","supported-file-formats","whats-next","prompt-examples","examples"]
---

에이전트의 성격과 행동, 작업에 접근하는 방식을 정하세요.

## 권장: 프롬프트를 마크다운 파일에 보관하기

버전 관리되는 `.md` 파일에 프롬프트를 저장하세요. 코드가 깔끔해지고, 수정과 리뷰가 쉬워지며, 여러 도구에서 그대로 쓸 수 있습니다.

- 읽기 쉽고 diff로 비교하기 좋습니다
- 여러 에이전트에서 다시 쓸 수 있습니다
- 테스트하고 개선하기 간단합니다

프로젝트 구조

```bash
prompts/
  assistant.md
  expert/
    researcher.md
```

prompts/assistant.md

```markdown
# Assistant
You are a helpful, concise assistant. When answering:

- Be direct and use simple language
- Prefer bullet points over long paragraphs
- Ask one clarifying question if necessary before acting

Output format:
- Start with a one-sentence summary
- Then provide numbered steps if applicable
```

load_markdown.py

```python
from connectonion import Agent

agent = Agent(
    name="assistant",
    system_prompt="prompts/assistant.md",  # Recommended: Markdown file
    tools=[...]
)

print(agent.input("Summarize the key points of our meeting notes."))
```

긴 프롬프트 문자열을 코드에 직접 넣지 마세요. diff가 지저분해지고 협업이 어려워집니다. `.md` 파일에 두고 에이전트에서 참조하는 편이 좋습니다.

## 빠른 시작

ConnectOnion은 시스템 프롬프트를 주는 방법을 세 가지 제공합니다. 마크다운 파일을 권장합니다.

1

#### 마크다운 파일(권장)

prompts/*.md에 프롬프트를 저장하고 경로로 참조하세요. 협업, 리뷰, 재사용에 가장 좋습니다.

2

#### Path 객체

파일이 있는지 명시적으로 확인해야 할 때는 pathlib.Path를 쓰세요.

3

#### 문자열 직접 입력(빠른 데모용)

작은 데모나 Jupyter 노트북에서는 괜찮지만, 프로덕션 프롬프트는 마크다운 파일에 보관하세요.

quick_start.py

```python
from connectonion import Agent

# Method 1 (Recommended): Load from Markdown file
agent = Agent(
    name="expert",
    system_prompt="prompts/expert.md",  # Versioned prompt content
    tools=[...]
)

# Method 2: Path object
from pathlib import Path
agent = Agent(
    name="specialist",
    system_prompt=Path("prompts/specialist.txt"),
    tools=[...]
)
```

## 반복 제어(max_iterations)

에이전트에 기본 반복 한도를 설정하고, 특정 작업에서는 다른 값으로 덮어쓸 수 있습니다.

iterations.py

```python
from connectonion import Agent

# Set a global limit for this agent
agent = Agent(
    name="helper",
    system_prompt="You are precise and concise.",
    tools=[...],
    max_iterations=15  # default limit for this agent
)

# For one-off complex tasks, override per call
result = agent.input(
    "Plan a 3-step workflow using the available tools",
    max_iterations=25
)
```

## 지원하는 파일 형식

- **.md**: 마크다운. 사람이 읽기 쉬운 구조화된 프롬프트
- **.yaml**: YAML. 메타데이터가 있는 구조화된 데이터
- **.json**: JSON. 스키마가 있는, 기계가 읽기 쉬운 형식
- **.txt**: 일반 텍스트. 간단한 텍스트 프롬프트
- **(없음)**: 확장자 없음. 어떤 텍스트 파일이든 됩니다

## 다음 단계

### 프롬프트 예제

여러 역할과 분야의 실제 프롬프트 예제를 살펴보세요.

### 예제

여러 역할과 분야의 실제 프롬프트 예제를 둘러보세요.
