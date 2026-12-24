---
title: "エージェントの権限管理：許可リストと承認 | ConnectOnion"
description: "エージェントが使えるツールとコマンドを制御します。許可・拒否リストと承認フローを備えた、ConnectOnion の統一された権限システムを説明します。"
heading: "権限"
lead: "統一された権限システムで、安全性と自動化を両立します"
source: "052c82cd3b2f"
anchors: ["permission-layers","quick-start","unified-permission-structure","config-files-use-bash-pattern","user-facing-config-cohostyaml","runtime-format-internal","tool-level-vs-granular-permissions","critical-difference","configskill-permissions-granular","user-approvals-tool-level","why-tool-level","security","snapshotrestore-preserving-user-approvals","turn-3-user-approves","turn-5-commit-skill","turn-6-continue","security-benefits","1-safe-tools-always-auto-approved","example","2-skills-temporary-scoped-permissions","turn-based","auto-cleanup","secure","4-session-memory-remember-user-decisions","related","skills-plugin","skills-concepts"]
---

## 権限のレイヤー

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Safe tools - Always auto-approved                        │
│    Any tool NOT in DANGEROUS_TOOLS (read, glob, grep, ls...) │
│    Classification is implicit — safety is the default        │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Config Permissions - Project-level auto-approve         │
│    host.yaml: Bash(git status), write(*.md), etc.          │
│    Stored as: source='config', expires='never'             │
│    Pattern: Bash() → 'bash' with when:{command: '...'}     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. Skills - Temporary scoped permissions (one turn)         │
│    /commit → auto-approve git commands for this turn only  │
│    Stored as: source='skill', expires='turn_end'           │
│    Preserves user approvals via snapshot/restore           │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. User Approvals - Tool-level session memory              │
│    User approves 'bash' once → ALL bash commands allowed   │
│    Stored as: source='user', expires='session_end'         │
│    TOOL-LEVEL: Approving "bash npm" = approve ALL bash     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│ 5. Tool Approval - Ask user for dangerous operations       │
│    bash, edit, write → require explicit user approval      │
│    If no permission in unified dict → ask user             │
└─────────────────────────────────────────────────────────────┘
```

## クイックスタート

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools
from connectonion.useful_plugins import skills, tool_approval

file_tools = FileTools()
agent = Agent(
    "assistant",
    tools=[file_tools],
    plugins=[skills, tool_approval]
)

# Safe tools - auto-approved
agent.input("Read the README")
# → read_file auto-approved ✓

# Skills - scoped permissions
# User types: /commit
# → git commands auto-approved for this turn only ✓
# → Turn ends, permissions cleared ✓
```

## 統一された権限の構造

すべての権限は同じ 4 つのフィールドからなり、`session['permissions']` に保存されます

- **allowed**：True/False - このツールを許可するか
- **source**："safe" | "skill" | "user"
- **reason**：人が読んでわかる説明
- **expires**："never" | "turn_end" | "session_end"

```python
# Unified permission format - all sources use same structure:
session['permissions'] = {
    "read_file": {
        "allowed": True,
        "source": "safe",
        "reason": "read-only operation",
        "expires": {"type": "never"}
    },
    "bash": {
        "allowed": True,
        "source": "skill",
        "reason": "commit skill (turn 5)",
        "when": {"command": "git *"},  # Granular: only git commands
        "expires": {"type": "turn_end"}
    },
    "write": {
        "allowed": True,
        "source": "user",
        "reason": "approved for session",
        # NO 'when' field → matches ALL write calls (tool-level)
        "expires": {"type": "session_end"}
    }
}
```

## 設定ファイルでは Bash() パターンを使う

ユーザーが編集する設定ファイル（`.co/host.yaml`）では、わかりやすい `Bash()` パターンを使います。実行時に統一形式へ自動で変換されます。

### ユーザーが編集する設定（.co/host.yaml）

```yaml
permissions:
  "Bash(git status)":  # ← Natural pattern
    allowed: true
    source: config
    reason: safe git read
    expires:
      type: never
```

### 実行時の形式（内部）

```python
session['permissions']['bash'] = {
    "allowed": True,
    "source": "config",
    "reason": "safe git read",
    "when": {"command": "git status"},
    "expires": {"type": "never"}
}
```

**自動変換：** 設定に `Bash(git status)` と書くと、実行時には `when:{command: "git status"}` の付いた `bash` になります。

## ツール単位の権限と細かい権限

### 重要な違い

ユーザーの承認は、コマンドごとではなく**ツール単位**です。設定やスキルの権限とは、ここが異なります。

#### 設定・スキルの権限：細かく指定

```python
# Can use 'when' field for parameter matching
session['permissions']['bash'] = {
    "source": "config",
    "when": {"command": "git status"}  # Only "git status"
}
```

#### ユーザーの承認：ツール単位

```python
# When user approves "bash npm install" → Stored as:
session['permissions']['bash'] = {
    "source": "user",
    "reason": "approved for session"
    # NO 'when' field → matches ALL bash commands
}
```

### なぜツール単位なのか

- 開発のワークフローで便利
- npm/pytest/git のコマンドを毎回承認しなくて済む
- 意図がはっきりしている：「このセッションでは bash を信頼する」

### セキュリティ

- 設定では、細かく指定できる 'when' フィールドを使う
- スキルでも、細かく指定できる 'when' フィールドを使う
- ユーザーの承認はもっと単純

## スナップショットと復元：ユーザーの承認を守る

スキルは**スナップショット → 付与 → 復元**の手順を踏むため、ユーザーの承認が失われることはありません。

1

### ターン 3：ユーザーが承認する

ユーザーが、セッション中の `write` を承認します（ツール単位の承認）

2

### ターン 5：/commit スキル

- 📸 現在の権限の**スナップショット**を取る（write を保存）
- ➕ スキルの権限を**付与**する（when:{command: "git *"} の付いた bash を追加）
- ⚡ ユーザーの権限とスキルの権限の両方でツールを**実行**する
- 🔄 ターンが終わるとスナップショットを**復元**する

3

### ターン 6：続行

`write` は引き続き使えます（ユーザーの承認は維持）

`bash` には承認が必要です（スキルの権限は消去済み）

```python
# Turn 3: User approved write for session (tool-level)
session['permissions'] = {
    "write": {
        "allowed": True,
        "source": "user",
        "reason": "approved for session",
        # NO 'when' field → all write calls allowed
        "expires": {"type": "session_end"}
    }
}

# Turn 5: User types /commit
# Step 1: Take snapshot
snapshot = deepcopy(session['permissions'])  # write saved ✓

# Step 2: Grant skill permissions (with 'when' field for granular matching)
session['permissions']['bash'] = {
    "allowed": True,
    "source": "skill",
    "reason": "commit skill (turn 5)",
    "when": {"command": "git *"},  # Only git commands
    "expires": {"type": "turn_end"}
}

# During turn 5:
# → git status - auto-approved ✓ (skill permission matches "git *")
# → write("foo.txt") - auto-approved ✓ (user permission, no 'when' field)
# → pytest - BLOCKED ✗ (no permission for pytest)

# Turn 5 ends
# Step 3: Restore snapshot
session['permissions'] = snapshot  # User's write preserved ✓
```

### セキュリティ上の利点

- ユーザーの承認がスキルに上書きされることはない
- スキルは一時的な権限を追加するだけで、置き換えはしない
- ライフサイクルが明快：スナップショットと復元の動きを予測できる
- ターンをまたいだ権限昇格は起きない

## 1. 安全なツール：常に自動承認

「安全」の許可リストが明示されているわけではありません。安全であることがデフォルトです。`DANGEROUS_TOOLS` に*含まれない*ツールは、すべて自動で承認されます。

```python
DANGEROUS_TOOLS = {
    # Shell execution
    'bash', 'shell', 'run', 'run_in_dir',
    # File modification
    'write', 'edit', 'multi_edit',
    # Background tasks
    'run_background',
    # Task control
    'kill_task',
    # External communication
    'send_email', 'post',
    # Deletion
    'delete', 'remove',
}
# Everything else — read, glob, grep, ls, etc. — is auto-approved
```

**承認は不要です。** `DANGEROUS_TOOLS` に含まれないツールは、いつでも安全に実行できます。

### 例

```python
agent.input("Find all Python files and read main.py")
# → glob("**/*.py") - auto-approved ✓ (not in DANGEROUS_TOOLS)
# → read("main.py") - auto-approved ✓ (not in DANGEROUS_TOOLS)
```

## 2. スキル：範囲を限った一時的な権限

スキルは 1 ターンだけ自動承認を与え、終わると自動で消去します。git のコミット、デプロイ、レビューといったワークフローに最適です。

### ターン単位

権限は特定のターン番号に結び付きます

### 自動消去

ターンが終わると消去されます

### 安全

ターンをまたいだ権限昇格は起きません

[スキルについてもっと詳しく →](/useful-plugins/skills)

## 4. セッションの記憶：ユーザーの判断を覚える

ツールを承認するとき、その判断をセッション中だけ覚えておくよう選べます。

```python
agent.input("Run tests")
# → bash approval needed (first time)
# → User approves for "session"
# → Future bash calls auto-approved ✓
```

## 関連項目

### スキルプラグイン

権限が自動で付与される、用意済みのワークフロー

### スキルの考え方

スキルの詳しいドキュメント
