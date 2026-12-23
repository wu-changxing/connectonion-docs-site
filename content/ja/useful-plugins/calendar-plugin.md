---
title: "calendar_plugin：予定変更の承認プラグイン | ConnectOnion"
description: "エージェントのプラグインのリストに calendar_plugin を追加すると、カレンダーを変更する前にユーザーの承認を求めるようになります。"
heading: "calendar_plugin"
lead: "カレンダーの変更に承認を求めます"
source: "1bf766f4f82e"
anchors: ["what-it-does","create-events","update-events","delete-events","create-meetings","quick-start","protected-operations","approval-options","how-it-works","events-used","related","source"]
---

## 機能

このプラグインは、カレンダーを変更する前に必ずプレビューを表示し、確認を求めます。

### 予定の作成

タイトル、時刻、参加者（招待が届く相手）を表示します

### 予定の更新

変更される内容（時刻、参加者など）を表示します

### 予定の削除

削除すると元に戻せないことを警告します

### 会議の作成

Google Meet の会議と、通知が届く参加者を表示します

## クイックスタート

```python
from connectonion import Agent, GoogleCalendar
from connectonion.useful_plugins import calendar_plugin

calendar = GoogleCalendar()  # Requires OAuth: co auth google

agent = Agent("scheduler", tools=[calendar], plugins=[calendar_plugin])

agent.input("Schedule a meeting with John tomorrow at 2pm")
```

```text
┌─ Create Event ─────────────────────────┐
│ Title: Meeting with John               │
│ Start: 2024-01-15 14:00                │
│ End: 2024-01-15 15:00                  │
│ Attendees: john@example.com            │
│            (will receive invite!)      │
└────────────────────────────────────────┘
Proceed with create event?
> Yes, create event
> Auto approve all calendar actions this session
> No, tell agent what I want
```

カスタマイズしたいときは、[`co copy calendar_plugin`](/cli) を実行すると、編集できるコピーが手に入ります。

## 保護される操作

次のカレンダーのメソッドには承認が必要です。

| メソッド | 操作 | プレビューの内容 |
| --- | --- | --- |
| `create_event` | カレンダーの予定を作成 | タイトル、時刻、参加者、場所 |
| `create_meet` | Google Meet を作成 | タイトル、時刻、参加者 |
| `update_event` | 既存の予定を変更 | 予定の ID、変更される項目 |
| `delete_event` | 予定を削除 | 予定の ID、警告メッセージ |

`list_events`、`get_event`、`search_events` のような読み取り専用の操作は、自動で許可されます。

## 承認の選択肢

- **Yes, {action}**：この操作だけを実行する
- **Auto approve all calendar actions this session**：すべてのカレンダー操作の承認を省略する
- **No, tell agent what I want**：拒否して、代わりの指示を出す

## 仕組み

```python
WRITE_METHODS = ('create_event', 'create_meet', 'update_event', 'delete_event')

@before_each_tool
def check_calendar_approval(agent):
    pending = agent.current_session.get('pending_tool')
    if not pending:
        return

    tool_name = pending['name']
    if tool_name not in WRITE_METHODS:
        return

    # Skip if all actions auto-approved
    if agent.current_session.get('calendar_approve_all', False):
        return

    args = pending['arguments']

    # Build preview based on action type
    preview = Text()
    if tool_name == 'create_event':
        preview.append(f"Title: {args.get('title')}\n")
        preview.append(f"Start: {args.get('start_time')}\n")
        if args.get('attendees'):
            preview.append(f"Attendees: {args['attendees']} (will receive invite!)\n")
        # ...

    # Show preview and get choice
    console.print(Panel(preview, title=f"[yellow]{action}[/yellow]"))

    choice = pick(f"Proceed with {action}?", options)

    if choice == "No, tell agent what I want":
        feedback = input("What do you want instead? ")
        raise ValueError(f"User feedback: {feedback}")
```

## 使うイベント

| イベント | ハンドラー | 目的 |
| --- | --- | --- |
| `before_each_tool` | check_calendar_approval | カレンダーの変更をプレビューし、承認を求める |

## 関連項目

**Google カレンダーツール**

GoogleCalendar ツールについて学ぶ

**Gmail プラグイン**

メール向けの同じような承認の流れ

## ソース

`connectonion/useful_plugins/calendar_plugin.py`

```python
# Bundle as plugin
calendar_plugin = [
    check_calendar_approval,
]
```
