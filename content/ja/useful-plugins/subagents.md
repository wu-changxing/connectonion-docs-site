---
title: "subagents：サブエージェントにタスクを任せる | ConnectOnion"
description: "専門のサブエージェントを起動して、特定のタスクを任せます。専用のツール、モデル、システムプロンプトを持つエージェントに作業を振り分けられます。"
heading: "subagents"
lead: "専門のサブエージェントを起動して、特定のタスクを任せます。専用のツール、モデル、システムプロンプトを持つエージェントに作業を振り分けられます。"
source: "d692a5758387"
anchors: ["quick-start","agentmd-format","agent-discovery","events-used"]
---

親エージェントが `task(prompt, agent_type)` を呼び出す → サブエージェントが動いて結果を返す。組み込みのエージェントも用意されています。

## クイックスタート

```python
from connectonion import Agent
from connectonion.useful_plugins import subagents

agent = Agent("main", plugins=[subagents], model="co/gemini-3.7-flash")

# The agent can now delegate to sub-agents
agent.input("explore the codebase and explain the architecture")
```

```text
[agent] Delegating to explore sub-agent...
[sub-explore] Reading project structure...
[sub-explore] Found: agent.py, llm.py, tool_executor.py...

Architecture summary:
- agent.py: Main orchestrator with event system
- llm.py: Multi-provider LLM abstraction
- tool_executor.py: Tool execution with xray context
...
```

## AGENT.md の形式

`.co/agents/name/AGENT.md` にファイルを作ります。

```yaml
---
name: reviewer
description: Code reviewer that checks for bugs and style issues
model: co/claude-opus-4-5
max_iterations: 10
tools:
  - glob
  - grep
  - read_file
---

You are a code reviewer. Find bugs, style issues, and improvements.
Return a structured report with findings and line numbers.
```

| フィールド | 必須 | 説明 |
| --- | --- | --- |
| name | はい | エージェントの識別子（task() の呼び出しで使う） |
| description | はい | 親エージェントがサブエージェントを選ぶときに表示される |
| model | いいえ | デフォルト：co/gemini-3.7-flash |
| max_iterations | いいえ | デフォルト：10 |
| tools | いいえ | サブエージェントに渡すツール名のリスト |

使えるツール名：

glob, grep, read_file, edit, multi_edit, write, bash, WebFetch, Memory, Browser

## エージェントの検出

エージェントは、次の優先順位で検出されます。

```bash
.co/agents/{name}/AGENT.md      # Project-level (highest priority)
~/.co/agents/{name}/AGENT.md    # User-level
builtin/{name}/AGENT.md         # Built-in agents (lowest priority)
```

プロジェクト単位のエージェントは、組み込みのエージェントより優先されます。組み込みのエージェントは `co ai` に付属し、コードベースの調査や計画といったよくあるタスクに使えます。

## 使うイベント

| イベント | ハンドラー | 目的 |
| --- | --- | --- |
| `on_agent_ready` | initialize_subagents | エージェントを検出し、task() ツールを登録する |
