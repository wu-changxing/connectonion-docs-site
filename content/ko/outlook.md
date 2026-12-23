---
title: "Python AI 에이전트 Outlook 연동 | ConnectOnion"
description: "Microsoft Graph 기반 Outlook 도구로 Python 에이전트에서 메시지를 읽고, 검색하고, 보내고, 관리하세요."
heading: "Outlook"
lead: "Microsoft Graph API로 에이전트가 Outlook의 모든 기능을 쓰게 하세요. 이메일을 읽고, 검색하고, 보내고, 관리합니다."
source: "6bf2d1bf3be1"
anchors: ["usage","quick-start","setup","cli-co-outlook","send-options","-cc-bcc","-attach-a","-at","message-","manage-scheduled-sends","agent-methods","reading-emails","readinboxlast10-unreadfalse","getsentemailsmaxresults10","getemailbodyemailid","search","searchemailsquery-maxresults10","sending-emails","sendto-subject-body-ccnone-bccnone","replyemailid-body","actions","markreademailid","markunreademailid","archiveemailemailid","stats","countunread","getmyemail","complete-example","customizing","troubleshooting","missing-microsoft-mail-scopes","credentials-not-found","token-expired","related","microsoft-integration","gmail"]
---

## 사용법

방법 1: 바로 import하기

```python
from connectonion import Outlook

agent = Agent("assistant", tools=[Outlook()])
```

방법 2: 복사해서 수정하기

```bash
co copy outlook
```

```python
from tools.outlook import Outlook  # Your local copy
```

## 빠른 시작

```python
from connectonion import Agent, Outlook

outlook = Outlook()
agent = Agent("assistant", tools=[outlook])

agent.input("Show me my recent emails")
agent.input("Send an email to alice@example.com saying hello")
```

## 설정

Microsoft로 인증하세요.

```bash
co auth microsoft
```

이제 에이전트가 Outlook 이메일을 읽고 관리할 수 있습니다.

**계정을 바꾸고 싶으신가요?** `co auth microsoft`를 다시 실행해 다른 Microsoft 계정을 연결하세요.

## CLI: co outlook

메일함을 쓰는 데 에이전트가 꼭 필요하지는 않습니다. 같은 Outlook 연결로 CLI도 동작합니다. `co auth microsoft`를 실행한 뒤 터미널에서 바로 이메일을 다루세요.

```bash
co outlook
```

```bash
co outlook inbox --unread
co outlook inbox --last 25
```

```bash
co outlook read 3
```

```bash
co outlook send alice@example.com "Quarterly report" "Draft attached, feedback welcome."
```

```bash
co outlook reply 3 "Sounds good, see you then."
```

```bash
co outlook sent
co outlook search "invoice"
```

### 보내기 옵션

#### --cc, --bcc

참조/숨은 참조 수신자(여러 명이면 쉼표로 구분)

#### --attach, -a

이미지, 스크린샷, PDF 같은 로컬 파일을 첨부합니다. 파일이 여러 개면 플래그를 반복해서 쓰세요. Microsoft Graph는 전체 크기를 약 3MB로 제한합니다.

#### --at

예약 전송: `+30m`, `+2h`, 또는 `2026-07-06T15:30:00Z` 같은 UTC ISO 시각을 씁니다. Exchange의 지연 전송을 사용하므로 컴퓨터가 오프라인이 되어도 이메일은 서버에서 대기합니다.

#### message = '-'

이메일 본문을 stdin에서 읽습니다. 명령 출력이나 파일을 파이프로 넘기세요.

```bash
co outlook send alice@example.com "Screenshots" "See attached" --cc bob@example.com --attach shot1.png --attach shot2.png --at +2h
```

### 예약 전송 관리하기

예약한 이메일은 전송 시각까지 초안 폴더에 있습니다. 대기 중인 이메일을 확인하고, Exchange가 보내기 전에 취소할 수 있습니다.

```bash
co outlook scheduled
```

```bash
co outlook cancel 1
```

`cancel`은 대기 중인 메시지를 삭제해 전송되지 않게 합니다. 일부 Exchange 회사/학교 테넌트는 삭제를 403으로 거부합니다. 그럴 때는 Outlook 자체의 "Cancel Send"를 쓰세요. 개인 outlook.com 계정에서는 취소가 정상적으로 동작합니다.

## 에이전트 메서드

### 이메일 읽기

#### read_inbox(last=10, unread=False)

받은편지함의 이메일을 읽습니다

- `last` - 이메일 수(기본값: 10)
- `unread` - 읽지 않은 이메일만(기본값: False)

#### get_sent_emails(max_results=10)

내가 보낸 이메일을 가져옵니다

#### get_email_body(email_id)

헤더를 포함한 이메일 전체 내용을 가져옵니다

### 검색

#### search_emails(query, max_results=10)

Microsoft Graph 검색으로 이메일을 찾습니다

검색어 예시:

- "quarterly report"
- "meeting notes"
- "invoice"

### 이메일 보내기

#### send(to, subject, body, cc=None, bcc=None)

Microsoft Graph API로 이메일을 보냅니다

- `to` - 받는 사람 이메일(여러 명이면 쉼표로 구분)
- `subject` - 이메일 제목
- `body` - 이메일 본문(일반 텍스트)
- `cc` - 참조 수신자(선택)
- `bcc` - 숨은 참조 수신자(선택)

#### reply(email_id, body)

기존 이메일에 답장합니다

### 작업

#### mark_read(email_id)

이메일을 읽음으로 표시합니다

#### mark_unread(email_id)

이메일을 읽지 않음으로 표시합니다

#### archive_email(email_id)

이메일을 보관 폴더로 옮깁니다

### 통계

#### count_unread()

받은편지함의 읽지 않은 이메일 수를 셉니다

#### get_my_email()

연결된 Microsoft 이메일 주소를 가져옵니다

## 전체 예제

```python
from connectonion import Agent, Outlook, Memory

outlook = Outlook()
memory = Memory()

agent = Agent(
    name="email-assistant",
    tools=[outlook, memory],
    system_prompt="You help manage Outlook emails and remember important info."
)

# Various tasks your agent can now do:
agent.input("Check unread emails and summarize them")
agent.input("Send an email to alice@example.com about the project update")
agent.input("Find all emails about the quarterly report")
agent.input("How many unread emails do I have?")
```

## 원하는 대로 수정하기

Outlook의 동작을 바꾸고 싶으신가요? 소스를 프로젝트에 복사하세요.

```bash
co copy outlook
```

그런 다음 복사한 파일에서 import하세요.

```python
# from connectonion import Outlook  # Before
from tools.outlook import Outlook    # After - customize freely!
```

## 문제 해결

#### Microsoft 메일 스코프가 없을 때

`co auth microsoft`를 실행하세요

#### 자격 증명을 찾을 수 없을 때

`co auth microsoft`를 실행하세요

#### 토큰이 만료되었을 때

토큰은 자동으로 갱신됩니다. 문제가 계속되면 `co auth microsoft`를 다시 실행하세요.

## 관련 문서

#### Microsoft 연동

전체 OAuth 설정과 캘린더 연동

#### Gmail

Google 사용자를 위한 Gmail 연동
