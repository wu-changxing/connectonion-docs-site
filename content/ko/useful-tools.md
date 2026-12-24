---
title: "내장 도구 | ConnectOnion"
description: "ConnectOnion 내장 도구: Gmail, Shell, FileTools, BrowserAutomation, Memory, WebFetch, DiffWriter 등. co copy <name>으로 원하는 도구를 복사해 프로젝트에 맞게 수정하세요."
heading: "유용한 도구"
lead: "connectonion.useful_tools에 미리 만들어 둔 도구"
source: "3bfbb0f505d2"
anchors: ["quick-usage","email","gmail","outlook","agent-emails","calendar","google-calendar","microsoft-calendar","memory-storage","memory","web","webfetch","system","shell","terminal","productivity","todo-list","developer","filetools","readfile","diff-writer","slash-command","codex","customizing-built-in-tools","building-custom-tools"]
---

## 간단한 사용법

```python
from connectonion import Agent, Gmail, Memory, WebFetch

gmail = Gmail()
memory = Memory()
web_fetch = WebFetch()

agent = Agent(
    "assistant",
    tools=[gmail, memory, web_fetch]
    # Each public method (search_emails, send, write_memory, fetch, ...) becomes a tool
)

agent.input("Search my emails for invoices from last week")
```

### 이메일

여러 서비스를 통해 이메일을 보내고 받습니다

### Gmail

OAuth를 사용하는 완전한 Gmail 연동

### Outlook

Microsoft 365 이메일 연동

### 에이전트 이메일

범용 SMTP/IMAP 이메일

### 캘린더

회의를 잡고 캘린더를 관리합니다

### Google Calendar

Google Calendar 연동

### Microsoft Calendar

Outlook 캘린더 연동

### 메모리와 저장소

지속되는 메모리와 지식 저장소

### Memory

RAG 기반의 지속 메모리

### 웹

웹 콘텐츠를 가져오고 상호작용합니다

### WebFetch

웹 페이지를 가져와 파싱합니다

### 시스템

시스템과 터미널 작업

### Shell

셸 명령을 실행합니다

### Terminal

대화형 터미널 세션

### 생산성

작업 관리와 생산성 도구

### Todo List

에이전트를 위한 작업 관리

### 개발자

개발과 코드 도구

### FileTools

안전 추적 기능으로 파일을 읽고 편집합니다

### read_file

텍스트, 이미지, PDF, PPTX, DOCX, 오디오, 비디오 등 모든 파일을 읽습니다

### Diff Writer

코드 diff를 작성합니다

### Slash Command

사용자 지정 CLI 명령

### Codex

네이티브 app-server로 OpenAI Codex를 조작합니다. 세션 재개와 동작별 승인을 지원합니다

## 내장 도구 수정하기

내장 도구를 고쳐야 하나요? 프로젝트로 복사하세요.

```bash
# Copy a tool to your project
co copy shell

# Copy multiple tools
co copy shell memory gmail
```

```text
✓ Copied: ./tools/shell.py
✓ Copied: ./tools/memory.py
✓ Copied: ./tools/gmail.py
```

그런 다음 로컬 사본을 import해서 수정하세요.

```python
# Before (from package)
from connectonion import Shell

# After (from your copy)
from tools.shell import Shell  # Customize freely!
```

자세한 내용은 [co copy](/cli)를 참고하세요.

## 나만의 도구 만들기

모든 Python 함수가 도구가 될 수 있습니다. Agent에 넘기기만 하면 됩니다.

```python
def my_custom_tool(query: str) -> str:
    """Search my database for relevant information."""
    return database.search(query)

agent = Agent("assistant", tools=[my_custom_tool])
```

자세한 내용은 [도구 문서](/tools)를 참고하세요.
