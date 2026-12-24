---
title: "prefer_write_tool プラグイン | ConnectOnion"
description: "bash によるファイルの作成をブロックし、ファイルの読み取りにはやんわりと注意を促します。ConnectOnion での prefer_write_tool の使い方を、Python の例と設定方法とあわせて説明します。"
heading: "prefer_write_tool"
lead: "bash によるファイルの作成をブロックし、ファイルの読み取りにはやんわりと注意を促します"
source: "88a8c17c3493"
anchors: ["problem","file-creation","file-reading","solution","file-creation-2","file-reading-2","detected-patterns","file-creation-hard-blocked","file-reading-soft-reminder","what-happens","for-file-creation-blocked","for-file-reading-soft-reminder","result","how-it-works","combining-with-toolapproval","order-matters","see-also","toolapproval","permissions-system"]
---

## 問題

AI モデルは、ファイルの操作に bash コマンドをよく使います。

### ファイルの作成

```bash
cat <<EOF > /tmp/my_script.py
import os
print("hello")
EOF
```

### ファイルの読み取り

```bash
cat config.json
head -n 10 README.md
```

bash でファイルを作ると、ツールの UI、差分、承認の流れを素通りしてしまい、エスケープの問題も起きます。bash でのファイルの読み取りは動きますが、`read_file` で得られる行番号、書式、細かい制御がありません。

## 解決策

このプラグインは、2 つの方法を使い分けます。

### ファイルの作成

**強制ブロック**：ValueError を発生させます。エージェントは Write か Edit ツールを使わなければなりません

### ファイルの読み取り

**やんわりとした注意**：コマンドは実行され、read_file を勧めるシステムリマインダーが追加されます

```python
from connectonion import Agent
from connectonion.useful_plugins import prefer_write_tool

agent = Agent(
    "assistant",
    tools=[bash, read_file, write, edit],
    plugins=[prefer_write_tool]
)
```

## 検出するパターン

### ファイルの作成（強制ブロック）

- `cat <<EOF > file.py` - ヒアドキュメントのリダイレクト
- `echo "..." > file.py` - 出力のリダイレクト
- `printf "..." > file.py` - printf のリダイレクト
- `cmd > ./file` - パスへの出力リダイレクト
- `cmd >> ./file` - パスへの追記リダイレクト
- `tee file.py` - tee コマンド

### ファイルの読み取り（やんわりとした注意）

- `cat file.txt` - 単独の cat（パイプなし）
- `head file.txt` - 先頭の行を読む
- `tail file.log` - 末尾の行を読む
- `less file.txt` - ファイルをページごとに見る
- `more file.txt` - ファイルをページごとに見る

注：`cat file | grep pattern`（パイプ付きの cat）は検出しません。パイプは bash の正当な使い方だからです。

## 何が起きるか

### ファイルを作成しようとした場合（ブロック）

```
Bash file creation blocked.

<system-reminder>
You tried to create a file using bash. This is blocked.

Use the Write tool instead:
  Write(file_path="/path/to/file.py", content="...")

For editing existing files:
  Edit(file_path="/path/to/file.py", old_string="...", new_string="...")
</system-reminder>
```

### ファイルを読み取った場合（やんわりとした注意）

```
[actual command output here]

<system-reminder>
You used bash to read a file. Consider using the read_file tool instead:
  read_file(file_path="/path/to/file.txt")

Why: read_file provides line numbers, proper formatting, and better control.
</system-reminder>
```

### 結果

ファイルの作成は実行前に止められます。ファイルの読み取りは通常どおり実行され、`read_file` を使うようやんわりと促されます。

## 仕組み

このプラグインには、2 つのイベントハンドラーがあります。

`block_bash_file_creation`（`before_each_tool`）は、ファイル作成のパターンを検出して ValueError を発生させます。ファイルの読み取りの場合は、セッションにフラグを立てます。

`remind_read_file`（`after_each_tool`）は、フラグが立っていれば、ツールの結果のメッセージにシステムリマインダーを追加します。

## tool_approval と組み合わせる

2 つのプラグインは一緒に使えます。

```python
from connectonion.useful_plugins import tool_approval, prefer_write_tool

agent = Agent(
    "assistant",
    tools=[bash, read_file, write, edit],
    plugins=[prefer_write_tool, tool_approval]  # prefer_write_tool first
)
```

### 順序が大事

`tool_approval` が承認を求める前にファイルの作成をブロックできるよう、`prefer_write_tool` を先に置いてください。

## 関連項目

### tool_approval

危険なツールの Web 上での承認

### 権限システム

権限システムの全体像
