---
title: "co copy | ConnectOnion"
description: "내장 도구, 플러그인, 프롬프트 템플릿을 프로젝트로 복사해 수정하고, 구현을 배우고, 동작을 디버깅하세요."
heading: "co copy"
lead: "내장 도구, 플러그인, 프롬프트 템플릿을 프로젝트로 복사해 수정하고, 구현을 배우고, 동작을 디버깅하세요."
source: "7087fad52e72"
anchors: ["quick-start","why-copy","add-features","modify-behavior","learn","debug","usage","list-available-items","copy-a-tool","copy-a-plugin","copy-a-prompt-template","copy-multiple-items","custom-destination","force-overwrite","available-tools","available-plugins","plugins-with-prompts","after-copying","update-your-imports","customize-the-code","options","examples","customize-gmail-tool","create-custom-plugin","copy-all-email-tools","available-tui-components","available-prompts","available-trust-policies"]
---

**빠른 시작:** `co copy --list`로 복사할 수 있는 항목을 확인한 다음, `co copy Gmail`로 도구를 프로젝트에 넣으세요.

## 빠른 시작

```bash
# See what is available
co copy --list
# Copy a tool
co copy Gmail
# Copy a plugin
co copy re_act
# Copy a prompt template
co copy coding_agent
```

## 왜 복사하나요?

내장 도구는 그대로 써도 잘 동작합니다. 하지만 다음과 같은 일이 필요할 때가 있습니다.

### 기능 추가

내 용도에 맞게 기능을 확장합니다.

### 동작 변경

패키지 전체를 포크하지 않고 도구의 동작 방식을 바꿉니다.

### 학습

충분히 검증된 도구의 구현 패턴을 살펴봅니다.

### 디버깅

직접 관리하는 소스 안으로 들어가 문제를 추적합니다.

복사하면 소스 코드를 마음대로 다룰 수 있습니다.

## 사용법

### 복사할 수 있는 항목 보기

```bash
co copy --list
```

```text
                    Available Items to Copy
┏━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ Name                   ┃ Type   ┃ Path                      ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━━━━┩
│ gmail                  │ tool   │ gmail.py                  │
│ memory                 │ tool   │ memory.py                 │
│ shell                  │ tool   │ shell.py                  │
│ ...                    │        │                           │
│ re_act                 │ plugin │ re_act.py                 │
│ shell_approval         │ plugin │ shell_approval.py         │
│ coding_agent           │ prompt │ coding_agent/             │
└────────────────────────┴────────┴───────────────────────────┘
```

### 도구 복사

```bash
co copy Gmail
```

```text
Creates ./tools/gmail.py in your project.
```

### 플러그인 복사

```bash
co copy re_act
```

```text
Creates ./plugins/re_act.py in your project.
```

### 프롬프트 템플릿 복사

```bash
co copy coding_agent
```

```text
prompts/coding_agent/
├── prompts/
│   ├── main.md           # Core agent behavior
│   └── tools/            # Per-tool guidance
│       ├── shell.md
│       ├── read.md
│       ├── write.md
│       └── todo.md
├── assembler.py          # Prompt assembly utility
└── README.md
```

### 여러 항목 복사

```bash
co copy Gmail Shell memory re_act
```

### 복사할 위치 지정

```bash
co copy Gmail --path ./my_tools/
```

### 강제로 덮어쓰기

```bash
co copy Gmail --force
```

## 사용할 수 있는 도구

| 이름 | 파일 | 설명 |
| --- | --- | --- |
| ask_user | ask_user.py | 에이전트 실행 중 사용자에게 입력 요청 |
| bash | bash.py | Bash 명령 실행(Unix/Mac) |
| diff_writer | diff_writer.py | diff를 보여 주는 파일 편집 |
| get_emails | get_emails.py | 받은편지함에서 이메일 가져오기 |
| gmail | gmail.py | Gmail 연동(OAuth, 보내기/받기) |
| google_calendar | google_calendar.py | Google Calendar 일정 |
| memory | memory.py | 계속 유지되는 에이전트 메모리 |
| microsoft_calendar | microsoft_calendar.py | Microsoft Calendar |
| outlook | outlook.py | Outlook/Microsoft 이메일 |
| send_email | send_email.py | 이메일 보내기 |
| shell | shell.py | 셸 명령 실행(크로스 플랫폼) |
| slash_command | slash_command.py | 사용자 정의 명령 확장 |
| terminal | terminal.py | 대화형 터미널 세션 |
| todo_list | todo_list.py | 작업 목록 관리 |
| web_fetch | web_fetch.py | 웹 스크래핑 도구 |

## 사용할 수 있는 플러그인

| 이름 | 파일 | 설명 |
| --- | --- | --- |
| auto_compact | auto_compact.py | 한도에 가까워지면 컨텍스트 자동 압축 |
| calendar_plugin | calendar_plugin.py | Google Calendar 연동 |
| eval | eval.py | 작업 완료 평가 |
| gmail_plugin | gmail_plugin.py | Gmail OAuth 절차 |
| image_result_formatter | image_result_formatter.py | Base64 이미지 처리 |
| prefer_write_tool | prefer_write_tool.py | 셸보다 쓰기 도구를 우선하도록 에이전트 유도 |
| re_act | re_act.py | ReAct 프롬프팅 패턴 |
| shell_approval | shell_approval.py | 셸 명령에 대한 사용자 확인 |
| skills | skills.py | 스킬 자동 탐색 및 로드(.co/skills/, .claude/skills/) |
| subagents | subagents.py | 하위 에이전트에 작업 위임 |
| system_reminder | system_reminder.py | 도구 결과에 상황에 맞는 알림 삽입 |
| ui_stream | ui_stream.py | 에이전트 출력을 UI로 스트리밍 |
| ulw | ulw.py | Ultra Light Work: 자율 연속 실행 |

### 프롬프트가 포함된 플러그인

일부 플러그인에는 프롬프트 파일이 들어 있습니다. 이 파일도 자동으로 함께 복사됩니다.

```bash
co copy system_reminder
```

```text
./plugins/system_reminder.py
./prompts/system-reminders/
├── test-reminder.md
└── security-warning.md
```

## 복사한 다음

### import 바꾸기

```python
# Before (from package)
from connectonion import Gmail

# After (from your copy)
from tools.gmail import Gmail
```

### 코드 수정하기

이제 코드를 마음대로 고칠 수 있습니다.

```python
# tools/gmail.py — your copy, modify freely!

class Gmail:
    def send(self, to, subject, body):
        # Add your custom logic here
        self.log_to_my_system(to, subject)  # Your addition
        # ... rest of original code
```

## 옵션

| 옵션 | 짧은 형태 | 설명 |
| --- | --- | --- |
| --list | -l | 사용할 수 있는 도구와 플러그인 나열 |
| --path | -p | 복사할 경로 지정 |
| --force | -f | 기존 파일 덮어쓰기 |

## 예제

### Gmail 도구 수정하기

```bash
# Copy Gmail tool
co copy gmail

# Edit your copy at tools/gmail.py
```

```python
# agent.py
from tools.gmail import Gmail  # Use your customized version

agent = Agent("emailer", tools=[Gmail()])
```

### 나만의 플러그인 만들기

```bash
# Copy re_act as a starting point
co copy re_act

# Modify plugins/re_act.py for your needs
```

### 이메일 도구 모두 복사하기

```bash
co copy gmail outlook
```

## 사용할 수 있는 TUI 컴포넌트

| 이름 | 파일 | 설명 |
| --- | --- | --- |
| chat | chat.py | 채팅 인터페이스 컴포넌트 |
| divider | divider.py | 시각적 구분선 컴포넌트 |
| dropdown | dropdown.py | 드롭다운 선택기 |
| footer | footer.py | 하단 바 컴포넌트 |
| fuzzy | fuzzy.py | 퍼지 검색 컴포넌트 |
| input | input.py | 텍스트 입력 컴포넌트 |
| keys | keys.py | 키 바인딩 핸들러 |
| pick | pick.py | 항목 선택 컴포넌트 |
| providers | providers.py | 모델 제공자 선택기 |
| status_bar | status_bar.py | 상태 표시줄 컴포넌트 |

## 사용할 수 있는 프롬프트

| 이름 | 디렉터리 | 설명 |
| --- | --- | --- |
| coding_agent | coding_agent/ | 코딩 어시스턴트용 모듈식 프롬프트 템플릿 |
| cc_prompt | cc_prompt/ | Claude Code 시스템 프롬프트. 카테고리별로 정리한 프롬프트 조각 250개 |

## 사용할 수 있는 신뢰 정책

| 이름 | 파일 | 설명 |
| --- | --- | --- |
| trust/open | open.md | 개발용: 모든 요청 허용 |
| trust/careful | careful.md | 테스트용: 화이트리스트 + 모르는 상대는 LLM이 판단 |
| trust/strict | strict.md | 운영용: 화이트리스트만 허용 |

이전

CLI

co init

다음

CLI

co browser
