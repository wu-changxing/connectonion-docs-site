---
title: "co copy | ConnectOnion"
description: "組み込みのツール、プラグイン、プロンプトテンプレートを自分のプロジェクトにコピーし、カスタマイズ、学習、動作のデバッグに使えます。"
heading: "co copy"
lead: "組み込みのツール、プラグイン、プロンプトテンプレートを自分のプロジェクトにコピーし、カスタマイズ、学習、動作のデバッグに使えます。"
source: "7087fad52e72"
anchors: ["quick-start","why-copy","add-features","modify-behavior","learn","debug","usage","list-available-items","copy-a-tool","copy-a-plugin","copy-a-prompt-template","copy-multiple-items","custom-destination","force-overwrite","available-tools","available-plugins","plugins-with-prompts","after-copying","update-your-imports","customize-the-code","options","examples","customize-gmail-tool","create-custom-plugin","copy-all-email-tools","available-tui-components","available-prompts","available-trust-policies"]
---

**クイックスタート：** `co copy --list` で使えるものを確認し、`co copy Gmail` でツールをプロジェクトに入れます。

## クイックスタート

```bash
# See what is available
co copy --list
# Copy a tool
co copy Gmail
# Copy a plugin
co copy re_act
# Copy a prompt template
co copy coding_agent
```

## コピーする理由

組み込みツールは、そのままでも十分に使えます。それでも、次のような場面があります。

### 機能を追加する

自分の用途に合わせて機能を広げます。

### 動作を変える

パッケージ全体をフォークせずに、ツールの動作を変えます。

### 学ぶ

よくテストされたツールの実装パターンを調べます。

### デバッグする

自分で管理するソースの中をステップ実行し、問題を追跡します。

コピーすれば、ソースコードを完全に自分で管理できます。

## 使い方

### 使えるものを一覧にする

```bash
co copy --list
```

```text
                    Available Items to Copy
┏━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ Name                   ┃ Type   ┃ Path                      ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━━━━┩
│ gmail                  │ tool   │ gmail.py                  │
│ memory                 │ tool   │ memory.py                 │
│ shell                  │ tool   │ shell.py                  │
│ ...                    │        │                           │
│ re_act                 │ plugin │ re_act.py                 │
│ shell_approval         │ plugin │ shell_approval.py         │
│ coding_agent           │ prompt │ coding_agent/             │
└────────────────────────┴────────┴───────────────────────────┘
```

### ツールをコピーする

```bash
co copy Gmail
```

```text
Creates ./tools/gmail.py in your project.
```

### プラグインをコピーする

```bash
co copy re_act
```

```text
Creates ./plugins/re_act.py in your project.
```

### プロンプトテンプレートをコピーする

```bash
co copy coding_agent
```

```text
prompts/coding_agent/
├── prompts/
│   ├── main.md           # Core agent behavior
│   └── tools/            # Per-tool guidance
│       ├── shell.md
│       ├── read.md
│       ├── write.md
│       └── todo.md
├── assembler.py          # Prompt assembly utility
└── README.md
```

### 複数の項目をコピーする

```bash
co copy Gmail Shell memory re_act
```

### コピー先を指定する

```bash
co copy Gmail --path ./my_tools/
```

### 強制的に上書きする

```bash
co copy Gmail --force
```

## 使えるツール

| 名前 | ファイル | 説明 |
| --- | --- | --- |
| ask_user | ask_user.py | エージェントの実行中にユーザーに入力を求める |
| bash | bash.py | Bash コマンドの実行（Unix/Mac） |
| diff_writer | diff_writer.py | 差分を使ったファイル編集 |
| get_emails | get_emails.py | 受信トレイからメールを取得 |
| gmail | gmail.py | Gmail 連携（OAuth、送受信） |
| google_calendar | google_calendar.py | Google カレンダーの予定 |
| memory | memory.py | エージェントの永続メモリ |
| microsoft_calendar | microsoft_calendar.py | Microsoft の予定表 |
| outlook | outlook.py | Outlook/Microsoft のメール |
| send_email | send_email.py | メールの送信 |
| shell | shell.py | シェルコマンドの実行（クロスプラットフォーム） |
| slash_command | slash_command.py | カスタムコマンドの拡張 |
| terminal | terminal.py | 対話式のターミナルセッション |
| todo_list | todo_list.py | タスクリストの管理 |
| web_fetch | web_fetch.py | Web スクレイピングツール |

## 使えるプラグイン

| 名前 | ファイル | 説明 |
| --- | --- | --- |
| auto_compact | auto_compact.py | 上限に近づくとコンテキストを自動で圧縮 |
| calendar_plugin | calendar_plugin.py | Google カレンダー連携 |
| eval | eval.py | タスクの完了度の評価 |
| gmail_plugin | gmail_plugin.py | Gmail の OAuth 手続き |
| image_result_formatter | image_result_formatter.py | Base64 画像の処理 |
| prefer_write_tool | prefer_write_tool.py | シェルより書き込みツールを優先するようエージェントを誘導 |
| re_act | re_act.py | ReAct のプロンプトパターン |
| shell_approval | shell_approval.py | シェルコマンドに対するユーザーの確認 |
| skills | skills.py | スキルの自動検出と読み込み（.co/skills/、.claude/skills/） |
| subagents | subagents.py | サブエージェントへのタスクの委任 |
| system_reminder | system_reminder.py | ツールの結果に、状況に応じたリマインダーを挿入 |
| ui_stream | ui_stream.py | エージェントの出力を UI にストリーミング |
| ulw | ulw.py | Ultra Light Work：自律的に実行を続ける |

### プロンプト付きのプラグイン

プロンプトファイルを含むプラグインもあります。これらは自動的に一緒にコピーされます。

```bash
co copy system_reminder
```

```text
./plugins/system_reminder.py
./prompts/system-reminders/
├── test-reminder.md
└── security-warning.md
```

## コピーした後

### インポートを書き換える

```python
# Before (from package)
from connectonion import Gmail

# After (from your copy)
from tools.gmail import Gmail
```

### コードをカスタマイズする

これで、すべて自分で変更できます。

```python
# tools/gmail.py — your copy, modify freely!

class Gmail:
    def send(self, to, subject, body):
        # Add your custom logic here
        self.log_to_my_system(to, subject)  # Your addition
        # ... rest of original code
```

## オプション

| オプション | 短縮形 | 説明 |
| --- | --- | --- |
| --list | -l | 使えるツールとプラグインを一覧にする |
| --path | -p | コピー先のパスを指定する |
| --force | -f | 既存のファイルを上書きする |

## 例

### Gmail ツールをカスタマイズする

```bash
# Copy Gmail tool
co copy gmail

# Edit your copy at tools/gmail.py
```

```python
# agent.py
from tools.gmail import Gmail  # Use your customized version

agent = Agent("emailer", tools=[Gmail()])
```

### カスタムプラグインを作る

```bash
# Copy re_act as a starting point
co copy re_act

# Modify plugins/re_act.py for your needs
```

### メール関連のツールをすべてコピーする

```bash
co copy gmail outlook
```

## 使える TUI コンポーネント

| 名前 | ファイル | 説明 |
| --- | --- | --- |
| chat | chat.py | チャット画面のコンポーネント |
| divider | divider.py | 区切り線のコンポーネント |
| dropdown | dropdown.py | ドロップダウンの選択 |
| footer | footer.py | フッターバーのコンポーネント |
| fuzzy | fuzzy.py | あいまい検索のコンポーネント |
| input | input.py | テキスト入力のコンポーネント |
| keys | keys.py | キー割り当ての処理 |
| pick | pick.py | 項目を選ぶコンポーネント |
| providers | providers.py | モデルプロバイダーの選択 |
| status_bar | status_bar.py | ステータスバーのコンポーネント |

## 使えるプロンプト

| 名前 | ディレクトリ | 説明 |
| --- | --- | --- |
| coding_agent | coding_agent/ | コーディングアシスタント用のモジュール式プロンプトテンプレート |
| cc_prompt | cc_prompt/ | Claude Code のシステムプロンプト。カテゴリ別に整理した 250 個の断片 |

## 使える信頼ポリシー

| 名前 | ファイル | 説明 |
| --- | --- | --- |
| trust/open | open.md | 開発用：すべてのリクエストを許可 |
| trust/careful | careful.md | テスト用：ホワイトリストに加え、未知の相手は LLM で判断 |
| trust/strict | strict.md | 本番用：ホワイトリストのみ |

前へ

CLI

co init

次へ

CLI

co browser
