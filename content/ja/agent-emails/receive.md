---
title: "Python でエージェントのメールを受信する | ConnectOnion"
description: "get_emails(unread=True) で未読メールを取得し、差出人、件名、本文をエージェントで処理する方法を説明します。"
heading: "メールを受け取る"
lead: "1 行で受信トレイを確認し、メールを安全に処理します。仕組みはシンプルなままです。"
source: "0eb09c457b15"
anchors: ["usage","quick-start","core-concept","setup","common-patterns","check-for-new-emails","get-latest-email","reply-to-emails","api-reference","getemailslast10-unreadfalse","markreademailid","markunreademailid","email-agent-example","why-no-auto-mark","the-problem-with-auto-marking","our-safe-approach","philosophy"]
---

## 使い方

方法 1：そのままインポートする

```python
from connectonion import get_emails, mark_read

agent = Agent("assistant", tools=[get_emails, mark_read])
```

方法 2：コピーしてカスタマイズする

```bash
co copy get_emails
```

```python
from tools.get_emails import get_emails, mark_read  # Your local copy
```

## クイックスタート

10 秒

```python
from connectonion import get_emails, send_email, mark_read

# Get your emails
emails = get_emails()
```

これだけで、メールを取得できます。

## 基本の考え方

関数は 3 つだけです。

```python
get_emails(last=10, unread=False)  # Get emails
send_email(to, subject, message)   # Send email (already done)
mark_read(email_id)                # Mark as read after processing
```

重要：メールが自動で既読になることはありません。いつ既読にするかは自分で決めます。

## セットアップ

設定は不要です。エージェントのメールアドレスは自動で用意されます。

```bash
co init
co auth
```

エージェントは `0x{your_key}@mail.openonion.ai` でメールを受け取ります。このアドレスは `~/.co/keys.env` に `AGENT_EMAIL` として保存されます。

## よくあるパターン

### 新着メールを確認する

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

### 最新のメールを取得する

```python
# Get just the most recent email
emails = get_emails(last=1)
if emails:
    latest = emails[0]
    print(f"Latest: {latest['subject']}")
```

### メールに返信する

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

## API リファレンス

### get_emails(last=10, unread=False)

受信トレイからメールを取得します。

`last` - 取得するメールの件数（デフォルト：10）

`unread` - 未読メールだけを取得する（デフォルト：False）

メールの辞書のリストを返します。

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

メールを既読にします。

`email_id` - get_emails() で取得したメール ID

### mark_unread(email_id)

メールを未読にします。

`email_id` - get_emails() で取得したメール ID

## メールエージェントの例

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

## 自動で既読にしない理由

### 自動で既読にすると起きる問題

```python
# BAD: Auto-mark on fetch
emails = get_emails(unread=True)  # Server marks as read
process_emails(emails)            # Crashes!
# Emails lost forever - marked read but not processed!
```

### 安全なやり方

```python
# GOOD: Explicit marking
emails = get_emails(unread=True)  # Stays unread
process_emails(emails)            # Process them
mark_read([e['id'] for e in emails])  # Mark only after success
```

Gmail の全機能（ラベル、検索、CRM）が必要なら、[Gmail](/gmail) をご覧ください。

## 設計思想

メールに関することは、3 つの関数ですべてできます。

- `get_emails()` - メールを読む
- `send_email()` - メールを送る
- `mark_read()` - 処理済みにする

複雑さも、迷いもありません。ただメールを扱うだけです。

簡単なことは簡単なままに。
