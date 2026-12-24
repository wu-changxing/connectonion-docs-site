---
title: "Microsoft 連携：Outlook と予定表 | ConnectOnion"
description: "AI エージェントから Outlook でメールを送り、カレンダーの予定を読めます。設定は 30 秒です。ConnectOnion での Microsoft 連携を、Python の例と設定方法とあわせて説明します。"
heading: "Microsoft 連携"
source: "bcd92e695031"
anchors: ["quick-start","what-happens","prerequisites","what-gets-saved","security-notes","permissions-requested","privacy-first","using-microsoft-oauth-in-agents","send-email-via-outlook","read-calendar-events","outlook-tool-methods","microsoft-calendar-tool-methods","troubleshooting","not-authenticated-with-openonion","authorization-timeout","credentials-not-working","revoke-access","google-vs-microsoft"]
---

AI エージェントから Outlook でメールを送り、カレンダーの予定を読めます。設定は 30 秒です。

## クイックスタート

```bash
co auth microsoft
```

### 実行すると起きること

1. 一時的な暗号鍵を使って、`127.0.0.1` に一時的なコールバックを立ち上げます
2. ブラウザで Microsoft の OAuth 同意画面を開きます
3. メールとカレンダーの権限を許可します
4. 暗号化された結果が CLI に直接返ります。成功した場合に限り、認証情報がローカルの `.env` とグローバルの `~/.co/keys.env` に保存されます
5. Outlook とカレンダーのツールがすぐに使えます

これだけです。エージェントが Outlook でメールを送り、Microsoft カレンダーを読めるようになりました。

## 前提条件

`co auth microsoft` を実行する前に、OpenOnion の認証が必要です。

```bash
co auth
```

これにより、Microsoft の OAuth に必要な `OPENONION_API_KEY` が作られます。

## 保存される内容

認証に成功すると、`.env` ファイルには次の内容が入ります。

```bash
# Microsoft OAuth Credentials
MICROSOFT_ACCESS_TOKEN=eyJ0eXAi...
MICROSOFT_REFRESH_TOKEN=0.ATcA...
MICROSOFT_TOKEN_EXPIRES_AT=2025-12-31T23:59:59
MICROSOFT_SCOPES=Mail.Read,Mail.Send,Calendars.Read,Calendars.ReadWrite
MICROSOFT_EMAIL=your.email@outlook.com
```

### セキュリティに関する注意

- 認証情報は、ローカルの `.env` と `~/.co/keys.env` の両方に保存されます
- Unix 系のシステムでは、ファイルの権限が `0600`（所有者だけが読み書き可能）に設定されます
- oo-api は、Microsoft のトークンも、暗号化された認証情報のデータも保存しません
- 更新にはステートレスなバックエンドのプロキシを使い、更新されたトークンは CLI がローカルの env ファイルに保存します
- アクセス権は、Microsoft アカウントの設定からいつでも取り消せます

## 要求する権限

`co auth microsoft` を実行すると、次の Microsoft Graph API のスコープを要求します。

| スコープ | 目的 | エージェントができること |
| --- | --- | --- |
| Mail.Read | ユーザーのメールを読む | 受信トレイの閲覧、メールの検索 |
| Mail.Send | ユーザーに代わってメールを送る | Outlook でのメール送信 |
| Calendars.Read | カレンダーの予定を読む | カレンダーを読んで空き状況を確認 |
| Calendars.ReadWrite | 予定を作成・変更する | カレンダーの予定の作成と更新 |
| User.Read | プロフィールを取得する | 連携中の Microsoft アカウントの確認 |

### プライバシー優先

必要な権限だけを要求します。次のことはできません。

- ✕ メールの削除
- ✕ OneDrive などほかのサービスへのアクセス
- ✕ 基本プロフィールを超える連絡先へのアクセス

## エージェントで Microsoft の OAuth を使う

認証が済むと、エージェントは Microsoft のサービスを使うツールを利用できます。

### Outlook でメールを送る

```python
from connectonion import Agent, Outlook

outlook = Outlook()

agent = Agent(
    "Outlook Assistant",
    tools=[outlook]
)

agent.input("Send an email to alice@example.com saying hello")
```

### カレンダーの予定を読む

```python
from connectonion import Agent, MicrosoftCalendar

calendar = MicrosoftCalendar()

agent = Agent(
    "Calendar Assistant",
    tools=[calendar]
)

agent.input("What's on my calendar this week?")
```

## Outlook ツールのメソッド

`Outlook` ツールでは、次のことができます。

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

## Microsoft カレンダーツールのメソッド

`MicrosoftCalendar` ツールでは、次のことができます。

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

## トラブルシューティング

### "Not authenticated with OpenOnion"

先に `co auth` を実行して、`OPENONION_API_KEY` を取得してください。

```bash
co auth
co auth microsoft
```

### 認可のタイムアウト

ブラウザでの認可が 5 分以内に終わらなかった場合：

```bash
co auth microsoft
```

このコマンドは、localhost に立てた一時的なコールバックで待機します。バックエンドは、あとからポーリングで取得できるように結果を保存することはありません。

### 認証情報が使えない

認証情報が正しく保存されているか確認します。

```bash
# Check local .env
cat .env | grep MICROSOFT_

# Check global keys
cat ~/.co/keys.env | grep MICROSOFT_
```

認証情報があるのに使えない場合は、もう一度認証してください。

```bash
co auth microsoft
```

### アクセス権を取り消す

Microsoft アカウントとの連携を解除するには：

- 1.[Microsoft アカウントの権限](https://account.live.com/consent/Manage)を開く
- 2."OpenOnion" を見つけて "Remove" をクリックする

## Google と Microsoft の比較

どちらの連携も、CLI の使い方は同じです。

| 項目 | Google | Microsoft |
| --- | --- | --- |
| コマンド | co auth google | co auth microsoft |
| メール | Gmail | Outlook |
| カレンダー | Google カレンダー | Microsoft カレンダー |
| API | Google APIs | Microsoft Graph API |
