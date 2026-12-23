---
title: "Python のエージェントでメールを送受信する | ConnectOnion"
description: "send_email() と get_emails() を使って、Python から直接メールを送り、エージェントのメールボックスを読む方法を説明します。"
heading: "エージェントのメール"
lead: "シンプルな関数でメールを送受信します。設定も、ややこしい手順もありません。"
source: "72b86cbbc72b"
anchors: ["quick-start","two-capabilities","send-email","receive-emails","all-functions","agent-emails-vs-gmail","agent-emails-this-page","gmail-oauth"]
---

## クイックスタート

```python
from connectonion import send_email, get_emails

# Send an email
send_email("alice@example.com", "Hello!", "Welcome to our platform")

# Read your emails
emails = get_emails(unread=True)
for email in emails:
    print(f"{email['from']}: {email['subject']}")
```

## できることは 2 つ

### メールを送る

設定なしでメールを送れます。エージェントには専用のメールアドレスが自動で割り当てられます。

`send_email(to, subject, message)`

### メールを受け取る

どの IMAP 受信トレイのメールも読めます。Gmail、Outlook など、プロバイダーを問いません。

`get_emails(last=10, unread=False)`

## すべての関数

```python
# Sending (via OpenOnion - zero config)
send_email(to, subject, message)     # Send an email

# Receiving (via IMAP - any provider)
get_emails(last=10, unread=False)    # Get emails from inbox
mark_read(email_id)                  # Mark as read
mark_unread(email_id)                # Mark as unread
```

## エージェントのメールと Gmail の比較

### エージェントのメール（このページ）

- シンプルな関数：send_email、get_emails
- どのメールプロバイダーでも使える（IMAP）
- 送信は設定不要（OpenOnion）
- 簡単な自動化に最適

### Gmail（OAuth）

- 15 以上のメソッドを備えた Gmail クラス
- ラベル、アーカイブ、スター、ゴミ箱
- 高度な検索と CRM 機能
- Gmail を使い込む人に最適

もっと機能が必要なら、受信トレイ全体を管理できる [Gmail](/gmail) をご覧ください。
