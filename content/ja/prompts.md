---
title: "AI エージェントのシステムプロンプトの書き方 | ConnectOnion"
description: "エージェントの性格、振る舞い、タスクへの取り組み方を決めます。ConnectOnion でのシステムプロンプトの使い方を、Python の例と設定方法とあわせて説明します。"
heading: "システムプロンプト"
source: "4e09fb650969"
anchors: ["recommended-keep-prompts-in-markdown-files","quick-start","markdown-filerecommended","path-object","direct-stringfor-quick-demos","iteration-control-maxiterations","supported-file-formats","whats-next","prompt-examples","examples"]
---

エージェントの性格、振る舞い、タスクへの取り組み方を決めます。

## おすすめ：プロンプトは Markdown ファイルに保存する

プロンプトは、バージョン管理された `.md` ファイルに保存しましょう。コードがすっきりし、編集やレビューがしやすく、どのツールでも使えます。

- 読みやすく、差分もわかりやすい
- 複数のエージェントで使い回せる
- 簡単に試して改善できる

プロジェクトの構成

```bash
prompts/
  assistant.md
  expert/
    researcher.md
```

prompts/assistant.md

```markdown
# Assistant
You are a helpful, concise assistant. When answering:

- Be direct and use simple language
- Prefer bullet points over long paragraphs
- Ask one clarifying question if necessary before acting

Output format:
- Start with a one-sentence summary
- Then provide numbered steps if applicable
```

load_markdown.py

```python
from connectonion import Agent

agent = Agent(
    name="assistant",
    system_prompt="prompts/assistant.md",  # Recommended: Markdown file
    tools=[...]
)

print(agent.input("Summarize the key points of our meeting notes."))
```

長いプロンプトの文字列をコードに直接埋め込むのは避けてください。差分が読みにくくなり、共同作業もしづらくなります。`.md` ファイルに書いて、エージェントから参照しましょう。

## クイックスタート

ConnectOnion では、システムプロンプトを 3 つの方法で渡せます。おすすめは Markdown ファイルです。

1

#### Markdown ファイル（おすすめ）

プロンプトを prompts/*.md に保存し、パスで参照します。共同作業、レビュー、再利用に最適です。

2

#### Path オブジェクト

ファイルが存在するかを明示的に確認したいときは、pathlib.Path を使います。

3

#### 文字列を直接渡す（簡単なデモ向け）

小さなデモやノートブックなら問題ありませんが、本番用のプロンプトは Markdown ファイルに保存してください。

quick_start.py

```python
from connectonion import Agent

# Method 1 (Recommended): Load from Markdown file
agent = Agent(
    name="expert",
    system_prompt="prompts/expert.md",  # Versioned prompt content
    tools=[...]
)

# Method 2: Path object
from pathlib import Path
agent = Agent(
    name="specialist",
    system_prompt=Path("prompts/specialist.txt"),
    tools=[...]
)
```

## イテレーションの制御（max_iterations）

エージェントにイテレーションのデフォルトの上限を設定し、特定のタスクでは上書きできます。

iterations.py

```python
from connectonion import Agent

# Set a global limit for this agent
agent = Agent(
    name="helper",
    system_prompt="You are precise and concise.",
    tools=[...],
    max_iterations=15  # default limit for this agent
)

# For one-off complex tasks, override per call
result = agent.input(
    "Plan a 3-step workflow using the available tools",
    max_iterations=25
)
```

## 対応するファイル形式

- **.md**：Markdown。人が読みやすい、構造化されたプロンプト
- **.yaml**：YAML。メタデータ付きの構造化データ
- **.json**：JSON。機械で読み取れ、スキーマを使える
- **.txt**：プレーンテキスト。シンプルなテキストのプロンプト
- **（なし）**：拡張子なし。どんなテキストファイルでも使える

## 次に読むもの

### プロンプトの例

さまざまな役割や分野の、実践的なプロンプトの例を見る

### 例

さまざまな役割や分野の、実践的なプロンプトの例を探す
