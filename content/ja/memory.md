---
title: "AI エージェントに長期記憶を持たせる Memory ツール | ConnectOnion"
description: "ConnectOnion の Memory ツールを使うと、エージェントがセッションをまたいで記憶を保てます。事実、好み、文脈を Markdown ファイルに保存し、エージェントがツールとして自動で読み書きします。"
heading: "メモリシステム"
lead: "Markdown ベースの保存領域で、エージェントに長く残る記憶を持たせます。"
source: "20a727c7b375"
anchors: ["quick-start","what-is-memory","storage-strategy","installation","basic-usage","creating-a-memory-instance","adding-memory-to-an-agent","memory-methods","writememory","readmemory","listmemories","searchmemory","examples","example-1-customer-notes","example-2-project-tracker","example-3-research-assistant","example-4-multi-agent-shared-memory","advanced-patterns","memory-with-different-tools","custom-file-organization","regex-search-patterns","file-format","single-file-default","alice-notes","bob-notes","auto-split-to-directory","best-practices","1-use-descriptive-keys","2-structure-your-content","3-keep-memories-updated","4-search-before-creating","5-use-consistent-naming","limitations","storage","concurrency","search-performance","troubleshooting","memory-not-found","invalid-key-name","memory-file-not-created","customizing","related-documentation"]
---

## クイックスタート

```python
from connectonion import Agent, Memory

memory = Memory()
agent = Agent(
    name="assistant",
    system_prompt="You are a helpful assistant with memory.",
    tools=[memory]
)

# Agent can now remember things
agent.input("Remember that Alice prefers email communication")
agent.input("What do I know about Alice?")
```

## Memory とは？

Memory は、ファイルに保存するシンプルな記憶の仕組みです。エージェントは次のことができるようになります。

- **永続的な保存**：セッションをまたいで情報を保存する
- **キーによる取得**：特定のキーで情報を取り出す
- **正規表現での検索**：パターンを使ってすべての記憶を検索する
- **Markdown 形式**：人が読める形で知識を整理する

### 保存の仕組み

記憶は、最初は 1 つの `memory.md` ファイルに保存されます。ファイルが 3000 行を超えると、記憶のキーごとに `.md` ファイルを分けたディレクトリ構成へ自動で分割されます。

## インストール

Memory は ConnectOnion に含まれています。

```bash
pip install connectonion
```

## 基本的な使い方

### Memory のインスタンスを作る

```python
from connectonion import Memory

# Default (creates memory.md)
memory = Memory()

# Custom file path
memory = Memory(memory_file="agent_knowledge.md")

# Legacy: directory structure (creates directory immediately)
memory = Memory(memory_dir="agent_knowledge")
```

### エージェントに Memory を追加する

```python
from connectonion import Agent, Memory

memory = Memory()
agent = Agent("assistant", tools=[memory])
```

これで、エージェントが 4 つの記憶用メソッドを使えるようになります。

- write_memory(key, content) - 情報を保存または更新する
- read_memory(key) - 情報を取り出す
- list_memories() - 保存した記憶をすべて表示する
- search_memory(pattern) - 正規表現で検索する

## Memory のメソッド

### write_memory

情報を記憶に保存します。

```python
memory.write_memory("alice-notes", "Alice prefers email\nAlice works at TechCorp")
# Returns: "Memory saved: alice-notes"
```

**キーは整形されます：** 使えるのは英数字、ハイフン、アンダースコアだけで、小文字に変換されます。

### read_memory

保存した情報を取り出します。

```python
memory.read_memory("alice-notes")
# Returns:
# Memory: alice-notes
#
# Alice prefers email
# Alice works at TechCorp
```

### list_memories

保存した記憶をすべて表示します。

```python
memory.list_memories()
# Returns:
# Stored Memories (3):
# 1. alice-notes (85 bytes)
# 2. bob-notes (62 bytes)
# 3. project-x (120 bytes)
```

### search_memory

正規表現ですべての記憶を検索します。

```python
# Simple text search (case-sensitive by default)
memory.search_memory("email")

# Case-insensitive search with (?i) flag
memory.search_memory("(?i)email")

# Regex patterns
memory.search_memory(r"\w+@\w+\.\w+")  # Find email addresses
memory.search_memory(r"Project [A-Z]")  # Find project names
```

## 例

### 例 1：顧客メモ

```python
from connectonion import Agent, Memory

memory = Memory(memory_dir="customer_notes")
agent = Agent(
    name="sales-assistant",
    system_prompt="You help track customer information.",
    tools=[memory]
)

# Save customer info
agent.input("Remember that Alice from TechCorp is interested in our API product and prefers email contact")

# Later, recall the information
agent.input("What do I know about Alice?")
# Agent will use read_memory() to retrieve Alice's info
```

### 例 2：プロジェクト管理

```python
from connectonion import Agent, Memory

memory = Memory(memory_dir="projects")
agent = Agent(
    name="project-manager",
    system_prompt="You track project status and notes.",
    tools=[memory]
)

# Save project updates
agent.input("Remember: Project Alpha is 80% complete, needs final testing")
agent.input("Remember: Project Beta is blocked, waiting on API keys")

# Search for blocked projects
agent.input("Which projects are blocked?")
# Agent will use search_memory("blocked") to find relevant projects
```

### 例 3：リサーチアシスタント

```python
from connectonion import Agent, Memory

def web_search(query: str) -> str:
    """Search the web for information."""
    # Your search implementation
    return f"Results for {query}"

memory = Memory(memory_dir="research")
agent = Agent(
    name="researcher",
    system_prompt="You research topics and save key findings.",
    tools=[web_search, memory]
)

# Research and save
agent.input("Research the history of Python programming and save key points")
# Agent will search, then use write_memory() to save findings

# Later, recall research
agent.input("What did I learn about Python's history?")
```

### 例 4：複数のエージェントで記憶を共有する

同じ Memory インスタンスを複数のエージェントに渡すと、知識を共有できます。

```python
from connectonion import Agent, Memory

# Shared memory between agents
shared_memory = Memory(memory_dir="shared_knowledge")

researcher = Agent(
    name="researcher",
    system_prompt="You research and document findings.",
    tools=[shared_memory]
)

writer = Agent(
    name="writer",
    system_prompt="You write articles based on research.",
    tools=[shared_memory]
)

# Researcher saves findings
researcher.input("Research AI trends and save the findings")

# Writer uses the same memory
writer.input("Write an article based on AI trends research")
```

## 高度なパターン

### ほかのツールと組み合わせる

Memory は、ほかのどのツールとも併用できます。

```python
from connectonion import Agent, Memory

def calculate(expression: str) -> float:
    """Calculate math expressions."""
    return eval(expression)

def send_email(to: str, subject: str, body: str) -> str:
    """Send an email."""
    # Implementation
    return "Email sent"

memory = Memory()

agent = Agent(
    name="multi-tool-agent",
    tools=[calculate, send_email, memory]
)
```

### ファイルを使い分ける

目的ごとに別の Memory ファイルを使います。

```python
# Separate memory files for different purposes
customer_memory = Memory(memory_file="data/customers.md")
project_memory = Memory(memory_file="data/projects.md")
research_memory = Memory(memory_file="data/research.md")

agent = Agent(
    name="organized-agent",
    tools=[customer_memory, project_memory, research_memory]
)
```

### 正規表現の検索パターン

保存したすべての記憶を対象に、強力なパターン検索ができます。

```python
# Find email addresses
memory.search_memory(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b")

# Find phone numbers
memory.search_memory(r"\d{3}-\d{3}-\d{4}")

# Find dates (YYYY-MM-DD)
memory.search_memory(r"\d{4}-\d{2}-\d{2}")

# Find URLs
memory.search_memory(r"https?://[^\s]+")

# Case-insensitive keyword with word boundaries
memory.search_memory(r"(?i)\bproject\b")
```

## ファイル形式

### 単一ファイル（デフォルト）

記憶は、最初は 1 つの `memory.md` ファイルに、見出しで区切って保存されます。

## alice-notes

Alice prefers email communication Works at TechCorp

## bob-notes

Bob from Marketing Prefers phone calls

### ディレクトリへの自動分割

`memory.md` が 3000 行を超えると、自動で移行されます。

- memory/
- ├── alice-notes.md
- ├── bob-notes.md
- └── project-x.md

## ベストプラクティス

### 1. わかりやすいキーを使う

```python
# Good
memory.write_memory("alice-techcorp-contact-info", content)

# Bad
memory.write_memory("note1", content)
```

### 2. 内容を構造化する

Markdown の書式を使うと整理しやすくなります。

```python
content = """# Alice - TechCorp

## Contact Info
- Email: alice@techcorp.com

## Projects
- Interested in API product
"""
memory.write_memory("alice-techcorp", content)
```

### 3. 記憶を最新に保つ

古くなったメモは、定期的に削除または更新します。

```python
# Update or overwrite outdated memories
agent.input("Review and update any memories older than 6 months")
```

### 4. 作る前に検索する

先に確認して、重複を防ぎます。

```python
# Check if similar memory exists
agent.input("Do we have any notes about Alice?")
# Agent will search before creating duplicate memory
```

### 5. 名前の付け方をそろえる

キーのプレフィックスの付け方を決めて、それを守ります。

```python
memory.write_memory("customer-alice-techcorp", ...)
memory.write_memory("customer-bob-acmecorp", ...)
memory.write_memory("project-alpha", ...)
memory.write_memory("project-beta", ...)
```

## 制限事項

### 保存容量

検索時にはすべての記憶が読み込まれます。非常に大きな保存領域（1000 ファイル超、または 100MB 超）では、データベースのバックエンドを検討してください。

### 同時実行

ファイルベースの保存は、多数の同時アクセスに最適化されていません。複数のエージェントが同じ記憶に書き込むと、競合する可能性があります。

### 検索の性能

正規表現の検索は先頭から順に走査します。大規模な検索には、Elasticsearch などを検討してください。

## トラブルシューティング

### “Memory not found”

キーは整形されて保存されます。保存した記憶をすべて一覧にして、実際のキーを確認してください。

```python
print(memory.list_memories())
```

### “Invalid key name”

英数字、ハイフン、アンダースコアだけを使ってください。

```python
# Good
memory.write_memory("alice-notes", content)

# Bad — will be rejected or sanitized
memory.write_memory("alice@notes!", content)
```

### 記憶のファイルが作られない

ファイルが作られるのは、インスタンスの作成時ではなく、最初の書き込み時です。

```python
import os
memory = Memory()
memory.write_memory("test", "content")
print(os.path.exists("memory.md"))  # True
```

## カスタマイズ

Memory の動作を変えたいときは、ソースをプロジェクトにコピーし、そこからインポートします。

```bash
co copy memory
```

```python
# from connectonion import Memory  # Before
from tools.memory import Memory      # After — customize freely
```

## 関連ドキュメント

- [エージェントの基本](/agents)
- [ツール](/tools)
- [プラグイン](/plugins)
