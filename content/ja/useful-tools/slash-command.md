---
title: "SlashCommand：Markdown で書くスラッシュコマンド | ConnectOnion"
description: "SlashCommand で Markdown ファイルから独自のコマンドを読み込み、使い回せるワークフローを Python のエージェントで使えるようにします。"
heading: "SlashCommand"
lead: "Markdown ファイルから独自のコマンドを読み込み、実行します。"
source: "3dbf8a46a52a"
anchors: ["usage","quick-start","command-file-format","yaml-frontmatter","tool-filtering","locations","api","customizing"]
---

## 使い方

方法 1：そのままインポートする

```python
from connectonion import SlashCommand

cmd = SlashCommand.load("today")
```

方法 2：コピーしてカスタマイズする

```bash
co copy slash_command
```

```python
from tools.slash_command import SlashCommand  # Your local copy
```

## クイックスタート

```python
from connectonion import SlashCommand

# Load command
cmd = SlashCommand.load("today")

# Get prompt
prompt = cmd.prompt

# List all commands
commands = SlashCommand.list_all()
```

カスタマイズしたいときは、[`co copy slash_command`](/cli) を実行すると、編集できるコピーが手に入ります。

## コマンドファイルの形式

`.co/commands/today.md` を作ります。

```markdown
---
name: today
description: Daily email briefing
tools:
  - Gmail.search_emails
  - WebFetch
---
Summarize my important emails from today.
Focus on:
- Urgent requests
- Meeting invites
- Follow-ups needed
```

## YAML フロントマター

| フィールド | 必須 | 説明 |
| --- | --- | --- |
| name | はい | コマンド名 |
| description | はい | 短い説明 |
| tools | いいえ | 許可するツール（省略するとすべて） |

## ツールの絞り込み

コマンドが使えるツールを制限します。

```yaml
tools:
  - Gmail.search_emails    # Specific method
  - WebFetch               # Whole class
  - my_function            # Standalone function
```

## 保存場所

コマンドは次の場所から読み込まれます。

1. `.co/commands/*.md`（ユーザーのコマンド、優先）
2. `commands/*.md`（組み込みのコマンド）

## API

```python
# Load single command
cmd = SlashCommand.load("today")
cmd.name          # "today"
cmd.description   # "Daily email briefing"
cmd.prompt        # "Summarize my important..."
cmd.tools         # ["Gmail.search_emails", "WebFetch"]

# Filter tools for command
filtered = cmd.filter_tools(all_tools)

# List all available commands (returns Dict[str, SlashCommand])
commands = SlashCommand.list_all()
for cmd in commands.values():
    print(f"/{cmd.name} - {cmd.description}")
```

## カスタマイズ

SlashCommand の動作を変えたいときは、ソースをプロジェクトにコピーします。

```bash
co copy slash_command
```

次に、ローカルのコピーからインポートします。

```python
# from connectonion import SlashCommand  # Before
from tools.slash_command import SlashCommand  # After - customize freely!
```
