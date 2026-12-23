---
title: "system_reminder プラグイン | ConnectOnion"
description: "ツールの結果に、状況に応じた助言を差し込みます。ConnectOnion での system_reminder の使い方を、Python の例と設定方法とあわせて説明します。"
heading: "system_reminder"
lead: "ツールの結果に、状況に応じた助言を差し込みます"
source: "052741f173b3"
anchors: ["what-it-does","example-after-writing-code","quick-start","how-it-works","reminder-categories","reminder-file-format","frontmatter-fields","customizing","design-principles","gentle-not-forceful","contextual-not-spammy","events-used","source"]
---

## 機能

`system_reminder` プラグインは、ツールの結果に状況に応じた助言を差し込み、エージェントの振る舞いを促します。API の呼び出しは増えません。

### 例：コードを書いた後

```text
write_file("app.py", code)
    ↓
Result: "File written successfully"
    ↓
With system reminder: "File written successfully

    <system-reminder>
    Consider running tests to verify your changes.
    This is a gentle reminder - ignore if not applicable.
    </system-reminder>"
```

## クイックスタート

```python
from connectonion import Agent
from connectonion.useful_plugins import system_reminder

agent = Agent("assistant", tools=[write_file], plugins=[system_reminder])
```

カスタマイズしたいときは、[`co copy system_reminder`](/cli) を実行すると、組み込みのリマインダーを含む、編集できるコピーが手に入ります。

## 仕組み

```
┌─────────────────────────────────────────────┐
│          SYSTEM REMINDER FLOW                │
├─────────────────────────────────────────────┤
│                                             │
│  1. Tool executes (e.g., write_file)        │
│                 ↓                           │
│  2. after_each_tool event fires             │
│                 ↓                           │
│  3. Plugin checks triggers:                 │
│     - tool name matches?                    │
│     - path pattern matches?                 │
│                 ↓                           │
│  4. If match: append system reminder        │
│                 ↓                           │
│  5. LLM sees result + system reminder       │
│                                             │
└─────────────────────────────────────────────┘
```

## リマインダーの分類

Claude Code のパターンにもとづき、システムリマインダーは 5 つに分類されます。

| 分類 | 目的 | 例 |
| --- | --- | --- |
| ワークフローの後押し | ベストプラクティスをやんわりと提案する | "Consider running tests" |
| 状態の通知 | 状態の変化を知らせる | "You exited plan mode" |
| 外部イベント | 外部の変化に反応する | "File was modified by linter" |
| 次の手順 | 次に何をするかを示す | "Verify your implementation" |
| 文脈の差し込み | 関連する情報を伝える | "This file contains secrets" |

## リマインダーのファイル形式

システムリマインダーは、それぞれ YAML フロントマター付きの Markdown ファイルです。

```markdown
---
name: test-reminder
triggers:
  - tool: write_file
    path_pattern: "*.py"
---

<system-reminder>
Consider running tests to verify your changes.
This is a gentle reminder - ignore if not applicable.
</system-reminder>
```

### フロントマターのフィールド

| フィールド | 必須 | 説明 |
| --- | --- | --- |
| `name` | はい | 一意の識別子 |
| `triggers` | はい | 発動条件のリスト |
| `triggers[].tool` | いいえ | 一致させるツール名 |
| `triggers[].path_pattern` | いいえ | ファイルパスの glob パターン（複数可） |
| `triggers[].command_pattern` | いいえ | コマンドの glob パターン（複数可） |

## カスタマイズ

プラグインと組み込みのリマインダーを、プロジェクトにコピーします。

```bash
co copy system_reminder
```

```text
✓ Copied: ./plugins/system_reminder.py
✓ Copied: ./prompts/system-reminders/
```

次のファイルが作られます。

```text
./plugins/system_reminder.py
./prompts/system-reminders/
├── test-reminder.md
└── security-warning.md
```

次に、ローカルのコピーからインポートし、新しいリマインダーを追加します。

```python
from plugins.system_reminder import system_reminder
agent = Agent("assistant", plugins=[system_reminder])
```

## 設計の原則

### 強制せず、やんわりと

- ✓ "Consider running tests"
- ✗ "You MUST run tests now"

### 状況に合わせ、しつこくしない

ツール呼び出しのたびにではなく、関係のあるときだけ発動します

## 使うイベント

| イベント | ハンドラー | 目的 |
| --- | --- | --- |
| `after_each_tool` | inject_reminder | 一致したリマインダーをツールの結果に追加する |

## ソース

`connectonion/useful_plugins/system_reminder.py`

```python
# The plugin is just a list of event handlers
system_reminder = [inject_reminder]
```
