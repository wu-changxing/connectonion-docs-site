---
title: "gmail_plugin：メール送信の承認と CRM 同期 | ConnectOnion"
description: "gmail_plugin を追加すると、Gmail の操作に承認を求め、メールのやり取りを CRM のワークフローと同期できます。"
heading: "gmail_plugin"
lead: "Gmail の操作に、メールの承認と CRM の同期を加えます"
source: "f309e5d195e8"
anchors: ["what-it-does","email-approval-beforeeachtool","crm-sync-aftereachtool","quick-start","approval-options","for-new-emails","for-replies","crm-integration","events-used","related","source"]
---

## 機能

gmail_plugin は、Gmail を使うエージェントに 2 つの機能を加えます。

### メールの承認（before_each_tool）

メールを送る前に必ずプレビューを表示し、確認を求めます。

### CRM の同期（after_each_tool）

送信後に、CRM にある連絡先の `last_contact` の日付を更新します。

## クイックスタート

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

カスタマイズしたいときは、[`co copy gmail_plugin`](/cli) を実行すると、編集できるコピーが手に入ります。

## 承認の選択肢

### 新規メールの場合

- **Yes, send it**：このメールだけを送る
- **Auto approve emails to '{recipient}'**：このセッションの間、この宛先へのメールをすべて自動で承認する
- **Auto approve all emails this session**：すべてのメールの承認を省略する（注意して使ってください）

### 返信の場合

スレッドに返信するときは、同じような選択肢に "Auto approve all replies this session" が加わります。

## CRM との連携

メールの送信に成功するたびに、プラグインが連絡先の CRM データを自動で更新します。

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

## 使うイベント

| イベント | ハンドラー | 目的 |
| --- | --- | --- |
| `before_each_tool` | check_email_approval | メールをプレビューし、承認を求める |
| `after_each_tool` | sync_crm_after_send | 送信後に CRM を更新する |

## 関連項目

**Gmail ツール**

Gmail ツールそのものについて学ぶ

**カレンダープラグイン**

カレンダーの予定向けの同じような承認の流れ

## ソース

`connectonion/useful_plugins/gmail_plugin.py`

```python
# Bundle both handlers as plugin
gmail_plugin = [
    check_email_approval,
    sync_crm_after_send,
]
```
