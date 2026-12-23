---
title: "에이전트용 Gmail 승인 및 CRM 플러그인 | ConnectOnion"
description: "gmail_plugin을 추가하면 Gmail 작업에 승인을 요구하고, 이메일 활동을 CRM 워크플로와 동기화합니다."
heading: "gmail_plugin"
lead: "Gmail 작업을 위한 이메일 승인과 CRM 동기화"
source: "f309e5d195e8"
anchors: ["what-it-does","email-approval-beforeeachtool","crm-sync-aftereachtool","quick-start","approval-options","for-new-emails","for-replies","crm-integration","events-used","related","source"]
---

## 하는 일

gmail_plugin은 Gmail을 쓰는 에이전트에 두 가지 기능을 제공합니다.

### 이메일 승인(before_each_tool)

이메일을 보내기 전에 미리 보기를 보여 주고 확인을 요청합니다.

### CRM 동기화(after_each_tool)

이메일을 보낸 뒤 CRM에서 연락처의 `last_contact` 날짜를 업데이트합니다.

## 빠른 시작

```python
from connectonion import Agent, Gmail
from connectonion.useful_plugins import gmail_plugin

gmail = Gmail()  # Requires OAuth setup: co auth google

agent = Agent("email_assistant", tools=[gmail], plugins=[gmail_plugin])

agent.input("Send an email to john@example.com about the meeting tomorrow")
```

```text
┌─ Email to Send ────────────────────────┐
│ To: john@example.com                   │
│ Subject: Meeting Tomorrow              │
│                                        │
│ Hi John,                               │
│                                        │
│ This is a reminder about our meeting   │
│ scheduled for tomorrow...              │
└────────────────────────────────────────┘
Send this email?
> Yes, send it
> Auto approve emails to 'john@example.com'
> Auto approve all emails this session

[Sending...]
CRM updated: john@example.com
```

원하는 대로 수정하고 싶으신가요? [`co copy gmail_plugin`](/cli)을 실행해 편집할 수 있는 사본을 받으세요.

## 승인 옵션

### 새 이메일

- **Yes, send it**: 이 이메일만 보냅니다
- **Auto approve emails to '{recipient}'**: 이 세션 동안 이 수신자에게 보내는 모든 이메일을 자동 승인합니다
- **Auto approve all emails this session**: 모든 이메일에서 승인을 건너뜁니다(주의해서 사용하세요)

### 답장

스레드에 답장할 때는 비슷한 옵션과 함께 "Auto approve all replies this session"이 나옵니다.

## CRM 연동

이메일을 보내는 데 성공할 때마다 플러그인이 연락처의 CRM 데이터를 자동으로 업데이트합니다.

```python
@after_each_tool
def sync_crm_after_send(agent):
    trace = agent.current_session['trace'][-1]
    if trace['type'] != 'tool_result':
        return

    # Only after successful email sends
    if trace['name'] not in ('send', 'reply'):
        return
    if trace['status'] != 'success':
        return

    to = trace['args'].get('to', '')
    if not to:
        return

    # Access Gmail instance via agent.tools.gmail
    gmail = agent.tools.gmail
    today = datetime.now().strftime('%Y-%m-%d')

    # Update last_contact date, clear next_contact_date
    gmail.update_contact(to, last_contact=today, next_contact_date='')
```

## 사용하는 이벤트

| 이벤트 | 핸들러 | 목적 |
| --- | --- | --- |
| `before_each_tool` | check_email_approval | 이메일 미리 보기와 승인 |
| `after_each_tool` | sync_crm_after_send | 보낸 뒤 CRM 업데이트 |

## 관련 문서

**Gmail 도구**

Gmail 도구 자체를 알아보세요

**캘린더 플러그인**

캘린더 일정을 위한 비슷한 승인 절차

## 소스

`connectonion/useful_plugins/gmail_plugin.py`

```python
# Bundle both handlers as plugin
gmail_plugin = [
    check_email_approval,
    sync_crm_after_send,
]
```
