---
title: "組み込みツール一覧 | ConnectOnion"
description: "ConnectOnion の組み込みツール一覧です。Gmail、Shell、FileTools、BrowserAutomation、Memory、WebFetch、DiffWriter などがあります。co copy <name> でコピーすれば、プロジェクトに合わせてカスタマイズできます。"
heading: "組み込みツール"
lead: "connectonion.useful_tools に用意されているツールです。"
source: "3bfbb0f505d2"
anchors: ["quick-usage","email","gmail","outlook","agent-emails","calendar","google-calendar","microsoft-calendar","memory-storage","memory","web","webfetch","system","shell","terminal","productivity","todo-list","developer","filetools","readfile","diff-writer","slash-command","codex","customizing-built-in-tools","building-custom-tools"]
---

## 簡単な使い方

```python
from connectonion import Agent, Gmail, Memory, WebFetch

gmail = Gmail()
memory = Memory()
web_fetch = WebFetch()

agent = Agent(
    "assistant",
    tools=[gmail, memory, web_fetch]
    # Each public method (search_emails, send, write_memory, fetch, ...) becomes a tool
)

agent.input("Search my emails for invoices from last week")
```

### メール

さまざまなプロバイダーでメールを送受信します

### Gmail

OAuth による Gmail の完全な連携

### Outlook

Microsoft 365 のメール連携

### エージェントのメール

汎用の SMTP/IMAP メール

### カレンダー

会議の予定を入れ、カレンダーを管理します

### Google カレンダー

Google カレンダーの連携

### Microsoft カレンダー

Outlook の予定表の連携

### メモリとストレージ

記憶と知識を永続的に保存します

### Memory

RAG を使った永続メモリ

### Web

Web のコンテンツを取得し、操作します

### WebFetch

Web ページを取得して解析します

### システム

システムとターミナルの操作

### シェル

シェルコマンドを実行します

### ターミナル

対話式のターミナルセッション

### 生産性

タスク管理など、作業を効率化するツール

### ToDo リスト

エージェント向けのタスク管理

### 開発

開発とコード用のツール

### FileTools

安全のための追跡付きで、ファイルを読み、編集します

### read_file

あらゆるファイルを読みます。テキスト、画像、PDF、PPTX、DOCX、音声、動画に対応します

### Diff Writer

コードの差分を書きます

### スラッシュコマンド

独自の CLI コマンド

### Codex

OpenAI Codex をネイティブの app-server 経由で操作します。セッションの再開と、操作ごとの承認に対応します

## 組み込みツールをカスタマイズする

組み込みツールを変更したいときは、プロジェクトにコピーします。

```bash
# Copy a tool to your project
co copy shell

# Copy multiple tools
co copy shell memory gmail
```

```text
✓ Copied: ./tools/shell.py
✓ Copied: ./tools/memory.py
✓ Copied: ./tools/gmail.py
```

そのうえで、ローカルのコピーからインポートしてカスタマイズします。

```python
# Before (from package)
from connectonion import Shell

# After (from your copy)
from tools.shell import Shell  # Customize freely!
```

詳しくは [co copy](/cli) をご覧ください。

## 独自のツールを作る

どんな Python 関数もツールになります。Agent に渡すだけです。

```python
def my_custom_tool(query: str) -> str:
    """Search my database for relevant information."""
    return database.search(query)

agent = Agent("assistant", tools=[my_custom_tool])
```

詳しくは[ツールのドキュメント](/tools)をご覧ください。
