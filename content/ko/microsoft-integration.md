---
title: "AI 에이전트 Microsoft 연동 | ConnectOnion"
description: "AI 에이전트에서 Outlook으로 이메일을 보내고 캘린더 일정을 읽으세요. 설정은 30초면 끝납니다. ConnectOnion에서 Microsoft 연동을 쓰는 방법을 Python 예제와 설정 안내로 알아보세요."
heading: "Microsoft 연동"
source: "bcd92e695031"
anchors: ["quick-start","what-happens","prerequisites","what-gets-saved","security-notes","permissions-requested","privacy-first","using-microsoft-oauth-in-agents","send-email-via-outlook","read-calendar-events","outlook-tool-methods","microsoft-calendar-tool-methods","troubleshooting","not-authenticated-with-openonion","authorization-timeout","credentials-not-working","revoke-access","google-vs-microsoft"]
---

AI 에이전트에서 Outlook으로 이메일을 보내고 캘린더 일정을 읽으세요. 설정은 30초면 끝납니다.

## 빠른 시작

```bash
co auth microsoft
```

### 실행하면 일어나는 일

1. 임시 암호화 키와 함께 임시 `127.0.0.1` 콜백을 시작합니다
2. 브라우저에서 Microsoft OAuth 동의 화면을 엽니다
3. 메일과 캘린더 권한을 승인합니다
4. 암호화된 결과가 CLI로 바로 돌아옵니다. 성공한 뒤에만 로컬 `.env`와 전역 `~/.co/keys.env`에 자격 증명을 저장합니다
5. Outlook과 캘린더 도구를 바로 쓸 수 있습니다

이게 전부입니다. 이제 에이전트가 Outlook으로 이메일을 보내고 Microsoft 캘린더를 읽을 수 있습니다.

## 사전 준비

`co auth microsoft`를 실행하기 전에 먼저 OpenOnion에 인증해야 합니다.

```bash
co auth
```

그러면 Microsoft OAuth에 필요한 `OPENONION_API_KEY`가 만들어집니다.

## 저장되는 내용

인증에 성공하면 `.env` 파일에 다음 내용이 들어갑니다.

```bash
# Microsoft OAuth Credentials
MICROSOFT_ACCESS_TOKEN=eyJ0eXAi...
MICROSOFT_REFRESH_TOKEN=0.ATcA...
MICROSOFT_TOKEN_EXPIRES_AT=2025-12-31T23:59:59
MICROSOFT_SCOPES=Mail.Read,Mail.Send,Calendars.Read,Calendars.ReadWrite
MICROSOFT_EMAIL=your.email@outlook.com
```

### 보안 참고 사항

- 자격 증명은 로컬 `.env`와 `~/.co/keys.env` 양쪽에 저장됩니다
- Unix 시스템에서는 파일 권한이 `0600`(소유자만 읽기/쓰기)으로 설정됩니다
- oo-api는 Microsoft 토큰이나 암호화된 자격 증명 데이터를 저장하지 않습니다
- 갱신할 때는 상태를 저장하지 않는 백엔드 프록시를 거치며, 새로 발급된 토큰은 CLI가 로컬 env 파일에 저장합니다
- Microsoft 계정 설정에서 언제든지 접근 권한을 취소할 수 있습니다

## 요청하는 권한

`co auth microsoft`를 실행하면 다음 Microsoft Graph API 스코프를 요청합니다.

| 스코프 | 목적 | 에이전트가 할 수 있는 일 |
| --- | --- | --- |
| Mail.Read | 사용자 이메일 읽기 | 받은편지함 읽기, 이메일 검색 |
| Mail.Send | 사용자를 대신해 이메일 보내기 | Outlook으로 이메일 보내기 |
| Calendars.Read | 캘린더 일정 읽기 | 캘린더를 읽어 가능한 시간 확인 |
| Calendars.ReadWrite | 일정 만들기/수정 | 캘린더 일정 만들기와 업데이트 |
| User.Read | 프로필 가져오기 | 어떤 Microsoft 계정이 연결되었는지 확인 |

### 개인정보 우선

필요한 권한만 요청합니다. 다음은 할 수 없습니다.

- ✕이메일 삭제
- ✕OneDrive나 다른 서비스 접근
- ✕기본 프로필을 넘어서는 연락처 접근

## 에이전트에서 Microsoft OAuth 쓰기

인증을 마치면 에이전트가 Microsoft 기반 도구를 쓸 수 있습니다.

### Outlook으로 이메일 보내기

```python
from connectonion import Agent, Outlook

outlook = Outlook()

agent = Agent(
    "Outlook Assistant",
    tools=[outlook]
)

agent.input("Send an email to alice@example.com saying hello")
```

### 캘린더 일정 읽기

```python
from connectonion import Agent, MicrosoftCalendar

calendar = MicrosoftCalendar()

agent = Agent(
    "Calendar Assistant",
    tools=[calendar]
)

agent.input("What's on my calendar this week?")
```

## Outlook 도구 메서드

`Outlook` 도구는 다음 기능을 제공합니다.

```python
from connectonion import Outlook

outlook = Outlook()

# Reading emails
outlook.read_inbox(last=10, unread=False)  # Get recent inbox emails
outlook.get_sent_emails(max_results=10)    # Get sent emails
outlook.search_emails("quarterly report")   # Search all emails
outlook.get_email_body(email_id)           # Get full email content

# Sending emails
outlook.send(to="alice@example.com", subject="Hello", body="Hi there!")
outlook.send(to="alice@example.com", subject="Hello", body="Hi!", cc="bob@example.com")
outlook.reply(email_id, body="Thanks for your message")

# Actions
outlook.mark_read(email_id)     # Mark email as read
outlook.mark_unread(email_id)   # Mark email as unread
outlook.archive_email(email_id) # Move to archive folder

# Stats
outlook.count_unread()          # Count unread emails in inbox
outlook.get_my_email()          # Get connected Microsoft email address
```

## Microsoft Calendar 도구 메서드

`MicrosoftCalendar` 도구는 다음 기능을 제공합니다.

```python
from connectonion import MicrosoftCalendar

calendar = MicrosoftCalendar()

# Reading events
calendar.list_events(days_ahead=7, max_results=20)  # Get upcoming events
calendar.get_today_events()                          # Get today's events
calendar.get_event(event_id)                         # Get event details

# Creating events
calendar.create_event(
    title="Team Meeting",
    start_time="2025-01-15 14:00",
    end_time="2025-01-15 15:00",
    description="Weekly sync",
    attendees="alice@example.com,bob@example.com",
    location="Conference Room A"
)

# Create Teams meeting (with auto-generated meeting link)
calendar.create_teams_meeting(
    title="Project Sync",
    start_time="2025-01-15 14:00",
    end_time="2025-01-15 15:00",
    attendees="alice@example.com,bob@example.com"
)

# Updating & deleting
calendar.update_event(event_id, title="Updated Title")
calendar.delete_event(event_id)

# Meetings & availability
calendar.get_upcoming_meetings(days_ahead=7)   # Get events with attendees
calendar.find_free_slots("2025-01-15", duration_minutes=60)  # Find free time
calendar.check_availability("2025-01-15 14:00")  # Check if specific time is free
```

## 문제 해결

### "Not authenticated with OpenOnion"

먼저 `co auth`를 실행해 `OPENONION_API_KEY`를 받아야 합니다.

```bash
co auth
co auth microsoft
```

### 승인 시간 초과

브라우저 창에서 5분 안에 승인이 끝나지 않으면 다음을 실행하세요.

```bash
co auth microsoft
```

이 명령은 임시 localhost 콜백에서 기다립니다. 백엔드는 나중에 조회할 수 있도록 결과를 저장하지 않습니다.

### 자격 증명이 동작하지 않을 때

자격 증명이 제대로 저장되었는지 확인하세요.

```bash
# Check local .env
cat .env | grep MICROSOFT_

# Check global keys
cat ~/.co/keys.env | grep MICROSOFT_
```

자격 증명이 있는데도 동작하지 않으면 다시 인증하세요.

```bash
co auth microsoft
```

### 접근 권한 취소하기

Microsoft 계정 연결을 끊으려면 다음과 같이 하세요.

- 1.[Microsoft 계정 권한](https://account.live.com/consent/Manage)으로 이동하세요
- 2."OpenOnion"을 찾아 "제거"를 클릭하세요

## Google과 Microsoft 비교

두 연동 모두 CLI 사용 방식이 같습니다.

| 기능 | Google | Microsoft |
| --- | --- | --- |
| 명령어 | co auth google | co auth microsoft |
| 이메일 | Gmail | Outlook |
| 캘린더 | Google Calendar | Microsoft Calendar |
| API | Google APIs | Microsoft Graph API |
