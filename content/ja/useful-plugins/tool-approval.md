---
title: "tool_approval：危険なツールの Web 承認 | ConnectOnion"
description: "WebSocket を使い、危険なツールを Web 上で承認できます。ConnectOnion での tool_approval の使い方を、Python の例と設定方法とあわせて説明します。"
heading: "tool_approval"
lead: "WebSocket を使い、危険なツールを Web 上で承認できます"
source: "3bae4d0c8b78"
anchors: ["quick-start","lifecycle","rejection-modes","rejectsoft-skip","rejecthard-stop","tool-classification","safe-tools-no-approval","dangerous-tools-require-approval","unknown-tools","config-based-auto-approval","configuration-example","pattern-types","simple-tool-name","exact-bash-command","wildcard-bash-command","parameter-matching","priority-order","bash-command-chain-permissions","all-permitted","partial-permission","supported-syntax","security","client-protocol","server-sends","client-responds","approval-scopes","see-also","permissions-system","skills-plugin","shellapproval"]
---

## クイックスタート

```python
from connectonion import Agent, bash
from connectonion.useful_plugins import tool_approval

agent = Agent("assistant", tools=[bash], plugins=[tool_approval])
agent.io = my_websocket_io  # Required for web mode

agent.input("Install dependencies")
# → Client receives: {"type": "approval_needed", "tool": "bash", "arguments": {"command": "npm install"}}
# → Client responds: {"approved": true, "scope": "session"}
# ✓ bash approved (session)
```

## ライフサイクル

```
User sends prompt
    ↓
Agent calls LLM
    ↓
LLM returns tool_calls batch: [bash("npm install"), write("config.json"), bash("npm build")]
    ↓
tool_executor iterates sequentially:
    ↓
┌─ Tool #1: bash("npm install")
│   before_each_tool fires → check_approval()
│   → Is it safe? No (bash is DANGEROUS)
│   → Already approved for session? No
│   → Send to client:
│       {
│         "type": "approval_needed",
│         "tool": "bash",
│         "arguments": {"command": "npm install"},
│         "batch_remaining": [
│           {"tool": "write", "arguments": "{...}"},
│           {"tool": "bash", "arguments": "{\"command\": \"npm build\"}"}
│         ]
│       }
│   → BLOCK — wait for client response
│   ↓
│   Client responds: {"approved": true, "scope": "session"}
│   → Execute bash("npm install")
│   → Save "bash" as session-approved
│
├─ Tool #2: write("config.json")
│   before_each_tool fires → check_approval()
│   → Is it safe? No (write is DANGEROUS)
│   → Send approval_needed (batch_remaining: [bash(...)])
│   → Client responds: {"approved": false, "mode": "reject_soft"}
│   → Skip this tool, continue to next
│
├─ Tool #3: bash("npm build")
│   before_each_tool fires → check_approval()
│   → bash is session-approved → skip approval, execute immediately
│
└─ Done. Return results to LLM.
```

## 拒否のモード

クライアントがツールを拒否したとき、次に何が起きるかは `mode` フィールドで決まります。

### reject_soft（スキップ）

このツールを飛ばし、エージェントのループは続きます。LLM には、ユーザーの希望を尋ねるようヒントが渡されます。

```json
{"approved": false, "mode": "reject_soft", "feedback": "Don't write that file"}
```

- 現在のツールは飛ばされる（ValueError が発生）
- まとまりの次のツールは通常どおり進む
- LLM が受け取る内容："User rejected tool 'write'. Feedback: Don't write that file\n\n[System reminder: Ask the user...]"

### reject_hard（停止）

このツールと、まとまりに残っているすべてのツールを飛ばします。エージェントのループは止まり、ユーザーの新しい入力を待ちます。

```json
{"approved": false, "mode": "reject_hard", "feedback": "Wrong approach entirely"}
```

- 現在のツールは飛ばされる（ValueError が発生）
- セッションに `stop_signal` フラグが立つ
- まとまりに残っているツールは、すべて自動で拒否される
- エージェントのループが止まる。LLM に次のターンは回らない
- 続けるには、ユーザーが新しいメッセージを送る必要がある

`mode` が指定されていない場合のデフォルト：`reject_hard`

## ツールの分類

### 安全なツール（承認不要）

状態を変えない、読み取り専用の操作です。

read, read_file, glob, grep, search list_files, get_file_info, task, load_guide enter_plan_mode, exit_plan_mode, write_plan task_output, ask_user

### 危険なツール（承認が必要）

ファイルを変更したり、副作用を伴ったりする可能性のある操作です。

bash, shell, run, run_in_dir write, edit, multi_edit run_background, kill_task send_email, post, delete, remove

### 未知のツール

どちらのリストにもないツールは、安全なものとして扱われます（承認は不要）。

## 設定による自動承認

`host.yaml` の設定で、安全なコマンドを恒久的に自動承認できます。設定した権限に有効期限はなく、すべてのセッションに適用されます。

### 設定例

```yaml
# .co/host.yaml
permissions:
  # Simple tool name - matches any call
  "read_file":
    allowed: true
    source: config
    reason: safe read operation
    expires:
      type: never

  # Exact bash command
  "Bash(git status)":
    allowed: true
    source: config
    reason: safe git read
    expires:
      type: never

  # Wildcard - matches command prefix
  "Bash(git diff *)":
    allowed: true
    source: config
    reason: safe git diff
    expires:
      type: never

  # Parameter matching - file pattern
  "write":
    allowed: true
    source: config
    reason: safe doc edits
    when:
      file_path: "*.md"
    expires:
      type: never
```

### パターンの種類

#### ツール名のみ

そのツールのすべての呼び出しに一致

`"read_file"`

#### 完全一致の Bash コマンド

まったく同じコマンドだけに一致

`"Bash(git status)"`

#### ワイルドカードの Bash コマンド

コマンドの先頭部分に一致

`"Bash(git diff *)"`

#### 引数による一致

'when' フィールドで細かく制御

`when: {file_path: "*.md"}`

### 優先順位

1. 1.
   **安全なツール** - 常に承認（DANGEROUS_TOOLS に含まれないすべてのツール）
2. 2.
   **設定の権限** - host.yaml から読み込む（`source: config`）
3. 3.
   **スキルの権限** - 一時的で、ターン限り（`source: skill`）
4. 4.
   **セッションの承認** - ユーザーがセッション中の使用を承認（`source: user`）
5. 5.
   **実行時の承認** - ユーザーに尋ねる（上のどれにも当てはまらない場合）

## Bash のコマンドチェーンの権限

**bashlex** を使ってコマンドチェーンを解析し、検証します。すべてのコマンドが許可されている必要があります。

### すべて許可されている場合

```yaml
# Config:
permissions:
  "Bash(pwd)": {allowed: true}
  "Bash(ls *)": {allowed: true}

# Command:
pwd && ls -F

# Result: Auto-approved ⚡
```

### 一部だけ許可されている場合

```yaml
# Config:
permissions:
  "Bash(pwd)": {allowed: true}
  # rm is NOT whitelisted

# Command:
pwd && rm -rf /

# Result: Requires approval ⚠️
```

### 対応する構文

| 構文 | 例 | 取り出されるコマンド |
| --- | --- | --- |
| `&&` | `pwd && ls` | `["pwd", "ls"]` |
| `\|\|` | `test -f file \|\| echo no` | `["test", "echo"]` |
| `\|` | `cat file \| grep test` | `["cat", "grep"]` |
| `;` | `echo a; echo b` | `["echo", "echo"]` |

#### セキュリティ

**許可リスト優先：** 危険なコマンドが 1 つでもあれば、チェーン全体が拒否されます。

# ❌ pwd は安全でも拒否される pwd && rm -rf /

## クライアントのプロトコル

### サーバーが送るもの

```json
{
  "type": "approval_needed",
  "tool": "bash",
  "arguments": {"command": "npm install"},
  "batch_remaining": [{"tool": "write", "arguments": "..."}]
}
```

### クライアントの応答

```json
{"approved": true, "scope": "once"}
```

```json
{"approved": true, "scope": "session"}
```

```json
{"approved": false, "mode": "reject_soft", "feedback": "Use yarn instead"}
```

```json
{"approved": false, "mode": "reject_hard", "feedback": "Wrong approach"}
```

### 承認の範囲

| 範囲 | 動作 |
| --- | --- |
| `once` | この呼び出しだけを承認する |
| `session` | セッションが終わるまで承認する（メモリに保存） |

## 関連項目

### 権限システム

権限システムの全体像

### スキルプラグイン

範囲を限った権限付きの、用意済みのワークフロー

### shell_approval

ターミナルでのシェルコマンドの承認
