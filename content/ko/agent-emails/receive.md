---
title: "Python으로 에이전트 이메일 받기 | ConnectOnion"
description: "get_emails(unread=True)를 호출해 읽지 않은 메시지를 가져오고, 보낸 사람, 제목, 본문을 에이전트에서 처리하세요."
heading: "이메일 받기"
lead: "코드 한 줄로 받은편지함을 확인하세요. 이메일을 안전하고 간단하게 처리합니다."
source: "0eb09c457b15"
anchors: ["usage","quick-start","core-concept","setup","common-patterns","check-for-new-emails","get-latest-email","reply-to-emails","api-reference","getemailslast10-unreadfalse","markreademailid","markunreademailid","email-agent-example","why-no-auto-mark","the-problem-with-auto-marking","our-safe-approach","philosophy"]
---

## 사용법

방법 1: 바로 import하기

```python
from connectonion import get_emails, mark_read

agent = Agent("assistant", tools=[get_emails, mark_read])
```

방법 2: 복사해서 수정하기

```bash
co copy get_emails
```

```python
from tools.get_emails import get_emails, mark_read  # Your local copy
```

## 빠른 시작

10초면 됩니다

```python
from connectonion import get_emails, send_email, mark_read

# Get your emails
emails = get_emails()
```

이게 전부입니다. 이메일을 가져왔습니다.

## 핵심 개념

함수 세 개, 그게 전부입니다.

```python
get_emails(last=10, unread=False)  # Get emails
send_email(to, subject, message)   # Send email (already done)
mark_read(email_id)                # Mark as read after processing
```

중요: 이메일은 자동으로 읽음 처리되지 않습니다. 언제 읽음으로 표시할지는 직접 정합니다.

## 설정

설정은 필요 없습니다. 에이전트의 이메일은 자동으로 만들어집니다.

```bash
co init
co auth
```

에이전트는 `0x{your_key}@mail.openonion.ai`로 이메일을 받습니다. 이 주소는 `~/.co/keys.env`에 `AGENT_EMAIL`로 저장됩니다.

## 자주 쓰는 패턴

### 새 이메일 확인하기

```python
from connectonion import get_emails, mark_read

# Get unread emails
new_emails = get_emails(unread=True)

for email in new_emails:
    print(f"New from {email['from']}: {email['subject']}")

    # Process the email
    if process_email(email):
        mark_read(email['id'])  # Only mark if processed successfully
```

### 최신 이메일 가져오기

```python
# Get just the most recent email
emails = get_emails(last=1)
if emails:
    latest = emails[0]
    print(f"Latest: {latest['subject']}")
```

### 이메일에 답장하기

```python
from connectonion import get_emails, send_email, mark_read

# Check and reply pattern
for email in get_emails(unread=True):
    if "urgent" in email["subject"].lower():
        # Send reply
        send_email(
            email["from"],
            f"Re: {email['subject']}",
            "I'm on it!"
        )
        # Mark as handled
        mark_read(email['id'])
```

## API 레퍼런스

### get_emails(last=10, unread=False)

받은편지함에서 이메일을 가져옵니다.

`last` - 가져올 이메일 수(기본값: 10)

`unread` - 읽지 않은 이메일만 가져오기(기본값: False)

이메일 dict의 목록을 반환합니다.

```python
[
    {
        'id': 'msg_123',
        'from': 'alice@example.com',
        'subject': 'Project Update',
        'message': 'The new feature is ready...',
        'timestamp': '2024-01-15T10:30:00Z',
        'read': False
    }
]
```

### mark_read(email_id)

이메일을 읽음으로 표시합니다.

`email_id` - get_emails()에서 얻은 이메일 ID

### mark_unread(email_id)

이메일을 읽지 않음으로 표시합니다.

`email_id` - get_emails()에서 얻은 이메일 ID

## 이메일 에이전트 예제

```python
from connectonion import Agent, get_emails, send_email, mark_read

def check_inbox() -> str:
    """Check inbox for new emails."""
    emails = get_emails(unread=True)
    if not emails:
        return "No new emails"
    return f"Found {len(emails)} unread emails:\n" + "\n".join(
        f"- {e['from']}: {e['subject']}" for e in emails
    )

def reply_to_email(email_id: str, message: str) -> str:
    """Reply to an email by ID."""
    emails = get_emails(last=50)
    email = next((e for e in emails if e['id'] == email_id), None)
    if not email:
        return "Email not found"

    send_email(email['from'], f"Re: {email['subject']}", message)
    mark_read(email_id)
    return f"Replied to {email['from']}"

agent = Agent(
    name="email-assistant",
    tools=[check_inbox, reply_to_email],
    system_prompt="You help manage emails. Check inbox and reply as needed."
)

agent.input("Check my inbox and summarize what's there")
```

## 왜 자동으로 읽음 처리하지 않나요?

### 자동 읽음 처리의 문제

```python
# BAD: Auto-mark on fetch
emails = get_emails(unread=True)  # Server marks as read
process_emails(emails)            # Crashes!
# Emails lost forever - marked read but not processed!
```

### 우리의 안전한 방식

```python
# GOOD: Explicit marking
emails = get_emails(unread=True)  # Stays unread
process_emails(emails)            # Process them
mark_read([e['id'] for e in emails])  # Mark only after success
```

라벨, 검색, CRM 같은 Gmail의 모든 기능이 필요하다면 [Gmail](/gmail)을 참고하세요.

## 철학

이메일에 필요한 모든 일을 함수 세 개로 합니다.

- `get_emails()` - 이메일 읽기
- `send_email()` - 이메일 보내기
- `mark_read()` - 처리 완료로 표시

복잡하지 않습니다. 헷갈리지 않습니다. 그냥 이메일입니다.

간단한 것은 간단하게.
