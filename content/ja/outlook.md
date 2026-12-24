---
title: "Python AI エージェントと Outlook の連携 | ConnectOnion"
description: "Microsoft Graph を使う Outlook ツールで、Python のエージェントからメールの閲覧、検索、送信、管理ができます。"
heading: "Outlook"
lead: "Microsoft Graph API を通じて、エージェントに Outlook のすべての操作を任せられます。メールの閲覧、検索、送信、管理に対応します。"
source: "6bf2d1bf3be1"
anchors: ["usage","quick-start","setup","cli-co-outlook","send-options","-cc-bcc","-attach-a","-at","message-","manage-scheduled-sends","agent-methods","reading-emails","readinboxlast10-unreadfalse","getsentemailsmaxresults10","getemailbodyemailid","search","searchemailsquery-maxresults10","sending-emails","sendto-subject-body-ccnone-bccnone","replyemailid-body","actions","markreademailid","markunreademailid","archiveemailemailid","stats","countunread","getmyemail","complete-example","customizing","troubleshooting","missing-microsoft-mail-scopes","credentials-not-found","token-expired","related","microsoft-integration","gmail"]
---

## 使い方

方法 1：そのままインポートする

```python
from connectonion import Outlook

agent = Agent("assistant", tools=[Outlook()])
```

方法 2：コピーしてカスタマイズする

```bash
co copy outlook
```

```python
from tools.outlook import Outlook  # Your local copy
```

## クイックスタート

```python
from connectonion import Agent, Outlook

outlook = Outlook()
agent = Agent("assistant", tools=[outlook])

agent.input("Show me my recent emails")
agent.input("Send an email to alice@example.com saying hello")
```

## セットアップ

Microsoft で認証します。

```bash
co auth microsoft
```

これで、エージェントが Outlook のメールを読んだり管理したりできるようになります。

**アカウントを切り替えるには？** `co auth microsoft` をもう一度実行し、別の Microsoft アカウントと連携します。

## CLI：co outlook

メールボックスを使うのにエージェントは要りません。同じ Outlook 連携で CLI も動きます。`co auth microsoft` を済ませたら、ターミナルから直接メールを扱えます。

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

### 送信のオプション

#### --cc, --bcc

CC / BCC の宛先（複数の場合はカンマ区切り）

#### --attach, -a

手元のファイルを添付します。画像、スクリーンショット、PDF などです。複数のファイルを添付するときは、フラグを繰り返します。Microsoft Graph の上限により、合計は約 3 MB までです。

#### --at

送信を予約します。`+30m`、`+2h`、または `2026-07-06T15:30:00Z` のような UTC の ISO 形式の時刻を指定します。Exchange の遅延配信を使うので、手元のマシンがオフラインになっても、メールはサーバー側で送信時刻まで待機します。

#### message = '-'

メールの本文を標準入力から読み込みます。コマンドの出力やファイルをパイプで渡せます。

```bash
co outlook send alice@example.com "Screenshots" "See attached" --cc bob@example.com --attach shot1.png --attach shot2.png --at +2h
```

### 予約した送信を管理する

予約したメールは、送信時刻まで下書きに入っています。待機中のメールを確認し、Exchange が送信する前に取り消せます。

```bash
co outlook scheduled
```

```bash
co outlook cancel 1
```

`cancel` は送信待ちのメッセージを削除するので、メールが送られることはありません。職場や学校の Exchange テナントによっては、削除が 403 で拒否されることがあります。その場合は、Outlook の "Cancel Send" を使ってください。個人の outlook.com アカウントでは、取り消しは通常どおり動きます。

## エージェントのメソッド

### メールを読む

#### read_inbox(last=10, unread=False)

受信トレイのメールを読みます

- `last` - メールの件数（デフォルト：10）
- `unread` - 未読メールだけ（デフォルト：False）

#### get_sent_emails(max_results=10)

自分が送ったメールを取得します

#### get_email_body(email_id)

ヘッダーを含むメールの全文を取得します

### 検索

#### search_emails(query, max_results=10)

Microsoft Graph の検索でメールを探します

検索の例：

- "quarterly report"
- "meeting notes"
- "invoice"

### メールを送る

#### send(to, subject, body, cc=None, bcc=None)

Microsoft Graph API でメールを送ります

- `to` - 宛先のメールアドレス（複数の場合はカンマ区切り）
- `subject` - メールの件名
- `body` - メールの本文（プレーンテキスト）
- `cc` - CC の宛先（任意）
- `bcc` - BCC の宛先（任意）

#### reply(email_id, body)

受け取ったメールに返信します

### 操作

#### mark_read(email_id)

メールを既読にします

#### mark_unread(email_id)

メールを未読にします

#### archive_email(email_id)

メールをアーカイブフォルダに移動します

### 統計

#### count_unread()

受信トレイの未読メールを数えます

#### get_my_email()

連携中の Microsoft のメールアドレスを取得します

## 完全な例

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

## カスタマイズ

Outlook の動作を変えたいときは、ソースをプロジェクトにコピーします。

```bash
co copy outlook
```

次に、ローカルのコピーからインポートします。

```python
# from connectonion import Outlook  # Before
from tools.outlook import Outlook    # After - customize freely!
```

## トラブルシューティング

#### Microsoft のメールのスコープがない

`co auth microsoft` を実行します

#### 認証情報が見つからない

`co auth microsoft` を実行します

#### トークンの期限切れ

トークンは自動で更新されます。問題が続くときは、`co auth microsoft` をもう一度実行してください。

## 関連項目

#### Microsoft 連携

OAuth の詳しい設定とカレンダー連携

#### Gmail

Google を使っている人向けの Gmail 連携
