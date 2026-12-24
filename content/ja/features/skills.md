---
title: "スキル：スラッシュコマンドで使うワークフロー | ConnectOnion"
description: "ConnectOnion のスキルは、使い回せる /slash-command のワークフローです。ツールの権限範囲は自動で設定されます。Claude Code と互換性があります。co copy ship-feature でコピーし、/skill-name で呼び出します。"
heading: "スキル"
lead: "スナップショットと復元で権限を管理する、用意済みのワークフローです"
source: "f68821263866"
anchors: ["quick-start","what-skills-do","instant-invocation","snapshotrestore","security","unified-permission-structure","snapshotrestore-flow","snapshot","grant","execute","restore","result-user-approvals-never-lost","example-skill","permission-patterns","exact-match","wildcard-args","command-prefix","tool-name","security-model-one-turn-only","turn-based-expiration","creating-skills","project-level-coskills","user-level-coskills","related","permissions","skills-concepts"]
---

## クイックスタート

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools
from connectonion.useful_plugins import skills, tool_approval

file_tools = FileTools()
agent = Agent(
    "assistant",
    tools=[file_tools],
    plugins=[skills, tool_approval]  # skills must come before tool_approval
)

# User types: /commit
# → Skills plugin loads commit skill
# → Takes snapshot of current permissions
# → Grants temporary git permissions
# → Agent executes with auto-approved tools
# → Restores snapshot when turn ends
```

## スキルの働き

### すぐに呼び出せる

/command は @after_user_input で検出され、LLM の余分な処理はありません

### スナップショットと復元

一時的な権限を付与しながら、ユーザーの承認を維持します

### セキュリティ

ターンが終わると、権限は自動で消去されます

## 統一された権限の構造

スキルは、ほかの権限と同じ 4 つのフィールドの構造を使います。

- **allowed**：True - ツールが許可されている
- **source**："skill" - スキルの呼び出しによるもの
- **reason**："commit skill (turn 5)"
- **expires**：{"type": "turn_end"}

```python
# Skills grant permissions like this:
session['permissions']['Bash(git status)'] = {
    'allowed': True,
    'source': 'skill',
    'reason': 'commit skill (turn 5)',
    'expires': {'type': 'turn_end'}
}
```

## スナップショットと復元の流れ

スキルは**スナップショット → 付与 → 復元**の手順で、ユーザーの承認を維持します。

1

### 📸 スナップショット

スキルの権限を付与する前に、現在の状態を保存します。

snapshot = deepcopy(session['permissions'])

2

### ➕ 付与

既存の権限にスキルの権限を追加します。

session['permissions']['Bash(git *)'] = {...}

3

### ⚡ 実行

ユーザーの権限とスキルの権限の両方が有効な状態で、エージェントが動きます

4

### 🔄 復元

ターンが終わると、スナップショットを復元します。

session['permissions'] = snapshot

### 結果：ユーザーの承認は決して失われない

- スキルを何度呼び出しても、セッション中のユーザーの承認は維持される
- スキルの権限はきれいに追加され、きれいに取り除かれる
- ターン間で権限が混ざらない
- 権限のライフサイクルを予測でき、テストもできる

## スキルの例

```yaml
---
name: commit
description: Create git commits with good messages
tools:
  - Bash(git status)
  - Bash(git diff *)
  - Bash(git commit *)
  - Bash(git add *)
  - read_file
  - glob
---

Create a well-formatted git commit for staged changes.

1. Check status: `git status`
2. Review changes: `git diff --staged`
3. Create commit with descriptive message
```

ユーザーが `/commit` と入力 → git コマンドが自動承認される → コミットが作成される → 権限が復元される

## 権限のパターン

スキルでは、ツールの権限を柔軟なパターンで指定できます。

### 完全一致

`Bash(git status)`

"git status" だけに一致

### 引数のワイルドカード

`Bash(git diff *)`

すべての git diff コマンド

### コマンドの前方一致

`Bash(git *)`

すべての git コマンド

### ツール名

`read_file`

すべての read_file の呼び出し

```yaml
tools:
  - Bash(git status)         # Exact: only "git status"
  - Bash(git diff *)         # Wildcard: any git diff command
  - Bash(git *)              # Prefix: all git commands
  - read_file                # Tool name (any arguments)
  - glob                     # Tool name
  - grep                     # Tool name
```

## セキュリティモデル：1 ターン限り

### ターン単位の有効期限

ターン 3：ユーザーがセッション中の write を承認（ツール単位）

permissions['write'] = {source: 'user', expires: 'session_end'}

- ターン 5：/commit スキルを呼び出す
- → スナップショットを取得（write を保存）
- → 付与：permissions['bash'] = {source: 'skill', when: {command: 'git *'}, expires: 'turn_end'}

- ターン 5 の間：
- → git status ✓（when:{command: 'git *'} の付いたスキルの権限）
- → write("foo.txt") ✓（ユーザーの権限、ツール単位）

- ターン 5 の終了（@on_complete）：
- → スナップショットを復元
- → bash の権限を消去 ✓
- → write は維持 ✓

- ターン 6：通常の動作
- → bash コマンドには承認が必要 ✗
- → write は引き続き使える ✓

## スキルを作る

### プロジェクト単位（.co/skills/）

```bash
mkdir -p .co/skills/deploy
cat > .co/skills/deploy/SKILL.md <<'EOF'
---
name: deploy
description: Deploy to PyPI
tools:
  - Bash(pytest *)
  - Bash(python -m build)
  - Bash(python -m twine *)
---

Deploy package to PyPI after running tests.

1. Run tests to ensure quality
2. Build the package
3. Upload to PyPI
EOF
```

### ユーザー単位（~/.co/skills/）

```bash
mkdir -p ~/.co/skills/review
cat > ~/.co/skills/review/SKILL.md <<'EOF'
---
name: review
description: Code review workflow
tools:
  - Bash(git diff *)
  - Bash(git log *)
  - read_file
  - glob
  - grep
---

Review recent code changes and provide feedback.

1. Check recent commits
2. Review diffs
3. Identify issues and suggestions
EOF
```

## 関連項目

### 権限

権限システムの全体像

### スキルの考え方

スキルの詳しいドキュメント
