---
title: "Python AI エージェントと Gmail の連携 | ConnectOnion"
description: "エージェントのツールとして Gmail のメールを読み、検索し、整理し、分析できます。実装をプロジェクトにコピーしてカスタマイズすることもできます。"
heading: "Gmail"
lead: "エージェントに Gmail のすべての操作を任せられます。メールの閲覧、検索、整理、分析に対応します。"
source: "b0cba9d448ca"
anchors: ["usage","quick-start","setup","from-the-terminal","agent-methods","reading-emails","readinboxlast10-unreadfalse","listinboxlast10-unreadfalse","getsentemailsmaxresults10","getallemailsmaxresults50","getemailbodyemailid","getemailattachmentsemailid","search","listsearchquery-maxresults10","searchemailsquery-maxresults10","actions","markreademailid","markunreademailid","archiveemailemailid","staremailemailid","labels","getlabels","addlabelemailid-label","getemailswithlabellabel-maxresults10","stats","countunread","crm-features","getallcontactsmaxemails500","analyzecontactemail-maxemails50","complete-example","customizing","troubleshooting","missing-gmailreadonly-scope","credentials-not-found"]
---

## 使い方

方法 1：そのままインポートする

```python
from connectonion import Gmail

agent = Agent("assistant", tools=[Gmail()])
```

方法 2：コピーしてカスタマイズする

```bash
co copy gmail
```

```python
from tools.gmail import Gmail  # Your local copy
```

## クイックスタート

```python
from connectonion import Agent, Gmail

gmail = Gmail()
agent = Agent("assistant", tools=[gmail])

agent.input("Show me my recent emails")
agent.input("Find emails from alice@example.com")
```

## セットアップ

Google で認証します。

```bash
co auth google
```

これで、エージェントが Gmail を読んだり管理したりできるようになります。

**アカウントを切り替えるには？** `co auth google` をもう一度実行し、別の Google アカウントと連携します。

## ターミナルから使う

同じアカウントをコマンドひとつで使えます。[co gmail](/cli/gmail) はこのツールをラップしたものなので、エージェントを書かなくても、メールの閲覧、返信、送信、検索ができます。

```bash
co gmail
co gmail read 3
co gmail reply 3 "Sounds good."
co gmail search "from:alice@example.com is:unread"
```

一覧には番号が付きます。番号は、最後に表示した一覧のものを指します。パイプで渡した出力には、メッセージ ID が省略されずに含まれます。

## エージェントのメソッド

### メールを読む

#### read_inbox(last=10, unread=False)

受信トレイのメールを読みます

- `last` - メールの件数（デフォルト：10）
- `unread` - 未読メールだけ（デフォルト：False）

#### list_inbox(last=10, unread=False)

取得する内容は `read_inbox` と同じですが、整形済みのテキストではなく**辞書**のリスト（id、sender、subject、date、unread）を返します。`co gmail` が表を描くときに使う形式で、表示ではなく処理をしたいときに向いています。

- `last` - メールの件数（デフォルト：10）
- `unread` - 未読メールだけ（デフォルト：False）

#### get_sent_emails(max_results=10)

自分が送ったメールを取得します

#### get_all_emails(max_results=50)

すべてのフォルダ（受信トレイ、送信済み、アーカイブ）のメールを取得します

#### get_email_body(email_id)

メールの全文を取得します

#### get_email_attachments(email_id)

添付ファイルを一覧にします（ファイル名、サイズ）

### 検索

#### list_search(query, max_results=10)

`search_emails` と同じ Gmail の検索構文を使いますが、**辞書**のリスト（id、sender、subject、date、unread）を返します。構造化された結果なので、絞り込みや並べ替えができ、そのまま `get_email_body()` に渡せます。

#### search_emails(query, max_results=10)

Gmail の検索構文で検索します

検索の例：

- "from:alice@example.com"
- "subject:meeting"
- "is:unread has:attachment"
- "after:2024/01/01 before:2024/06/01"

### 操作

#### mark_read(email_id)

メールを既読にします

#### mark_unread(email_id)

メールを未読にします

#### archive_email(email_id)

メールをアーカイブします（受信トレイから外します）

#### star_email(email_id)

メールにスターを付けます

### ラベル

#### get_labels()

Gmail のラベルをすべて一覧にします

#### add_label(email_id, label)

メールにラベルを付けます

#### get_emails_with_label(label, max_results=10)

特定のラベルが付いたメールを取得します

### 統計

#### count_unread()

未読メールを数えます

### CRM 機能

#### get_all_contacts(max_emails=500)

メールから、重複のない連絡先をすべて抽出します

- 正規表現による高速な抽出
- メールアドレスと名前を含む連絡先のリストを返す

#### analyze_contact(email, max_emails=50)

LLM を使って特定の連絡先を分析します

- 関係性、話題、傾向、タグがわかる
- 例：`gmail.analyze_contact("alice@example.com")`

## 完全な例

```python
from connectonion import Agent, Gmail, Memory

gmail = Gmail()
memory = Memory()

agent = Agent(
    name="email-assistant",
    tools=[gmail, memory],
    system_prompt="You help manage emails and remember important info."
)

# Various tasks your agent can now do:
agent.input("Check unread emails and save important deadlines to memory")
agent.input("Archive all newsletter emails from this week")
agent.input("Find all emails from alice@example.com about the project")
agent.input("Who are my top 10 most frequent contacts?")
agent.input("Analyze my relationship with bob@company.com")
```

## カスタマイズ

Gmail の動作を変えたいときは、ソースをプロジェクトにコピーします。

```bash
co copy gmail
```

次に、ローカルのコピーからインポートします。

```python
# from connectonion import Gmail  # Before
from tools.gmail import Gmail      # After - customize freely!
```

## トラブルシューティング

#### gmail.readonly スコープがない

`co auth google` を実行します

#### 認証情報が見つからない

`co auth google` を実行します
