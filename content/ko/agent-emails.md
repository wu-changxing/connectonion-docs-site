---
title: "Python 에이전트로 이메일 보내고 받기 | ConnectOnion"
description: "send_email()과 get_emails()로 Python에서 바로 메시지를 보내고 에이전트 메일함을 읽습니다."
heading: "에이전트 이메일"
lead: "간단한 함수로 이메일을 보내고 받으세요. 설정도, 복잡함도 없습니다."
source: "72b86cbbc72b"
anchors: ["quick-start","two-capabilities","send-email","receive-emails","all-functions","agent-emails-vs-gmail","agent-emails-this-page","gmail-oauth"]
---

## 빠른 시작

```python
from connectonion import send_email, get_emails

# Send an email
send_email("alice@example.com", "Hello!", "Welcome to our platform")

# Read your emails
emails = get_emails(unread=True)
for email in emails:
    print(f"{email['from']}: {email['subject']}")
```

## 두 가지 기능

### 이메일 보내기

아무 설정 없이 이메일을 보냅니다. 에이전트마다 고유한 이메일 주소가 자동으로 생깁니다.

`send_email(to, subject, message)`

### 이메일 받기

어떤 IMAP 받은편지함에서든 이메일을 읽습니다. Gmail, Outlook을 비롯한 모든 메일 서비스에서 동작합니다.

`get_emails(last=10, unread=False)`

## 전체 함수

```python
# Sending (via OpenOnion - zero config)
send_email(to, subject, message)     # Send an email

# Receiving (via IMAP - any provider)
get_emails(last=10, unread=False)    # Get emails from inbox
mark_read(email_id)                  # Mark as read
mark_unread(email_id)                # Mark as unread
```

## 에이전트 이메일과 Gmail 비교

### 에이전트 이메일(이 페이지)

- 간단한 함수: send_email, get_emails
- 모든 이메일 서비스에서 동작(IMAP)
- 보내기는 설정 불필요(OpenOnion)
- 간단한 자동화에 적합

### Gmail(OAuth)

- 메서드가 15개 이상인 완전한 Gmail 클래스
- 라벨, 보관, 별표, 휴지통
- 고급 검색과 CRM 기능
- Gmail을 깊이 활용하는 사용자에게 적합

기능이 더 필요하신가요? 받은편지함 전체를 관리하려면 [Gmail](/gmail)을 참고하세요.
