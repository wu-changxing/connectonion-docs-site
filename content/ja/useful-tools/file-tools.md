---
title: "FileTools：AI エージェントのファイル操作 | ConnectOnion"
description: "編集前の読み取りの追跡、スナップショット、権限の制御を備え、プロジェクトのファイルを読み書きできます。読み取り専用にするには FileTools(permission=\"read\") を使います。"
heading: "FileTools"
lead: "編集前の読み取りの追跡と権限の制御を備えた、Claude Code 風のファイル操作です。"
source: "3c4cf247e154"
anchors: ["quick-start","key-features","1-read-before-edit-validation","2-stale-read-detection-md5-snapshots","3-write-for-new-files-only","4-permission-modes","api-reference","readfilepath-offsetnone-limitnone","editfilepath-oldstring-newstring-replaceallfalse","multieditfilepath-edits","writepath-content","globpattern-pathnone","greppattern-pathnone","usage-examples","file-editing-agent-with-safety","read-only-documentation-agent","code-generation-agent","backward-compatibility","implementation-details","snapshot-tracking-md5","why-write-enforces-new-file-only","see-also"]
---

## クイックスタート

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools

# Full access (read + write with snapshot tracking)
agent = Agent("coder", tools=[FileTools()])

# Read-only mode
agent = Agent("reader", tools=[FileTools(permission="read")])
```

## 主な機能

### 1. 編集前に読んだかを検証

FileTools は、どのファイルを読んだかを記録し、先に読んでいないファイルの編集を防ぎます。

```python
ft = FileTools()

# This will fail - file not read yet
ft.edit("app.py", "old", "new")
# Error: Read 'app.py' before editing (use read_file first)

# Read first, then edit
ft.read_file("app.py")
ft.edit("app.py", "old", "new")  # ✓ Success
```

### 2. 古い読み取りの検出（MD5 スナップショット）

読み取りから編集までの間に、外部でファイルが変更されたことを検出します。

```python
ft = FileTools()

ft.read_file("config.json")
# ... external process changes config.json ...
ft.edit("config.json", "old", "new")
# Error: 'config.json' changed since last read - re-read it first
```

### 3. write() は新規ファイル専用

write() は、既存のファイルの上書きを防ぎます。

```python
ft = FileTools()

# Create new file - works
ft.write("new.py", "print('hello')")  # ✓ Success

# Try to overwrite - fails with helpful message
ft.write("new.py", "print('world')")
# Error: File 'new.py' already exists. Use edit() or multi_edit() to modify existing files
```

### 4. 権限モード

```python
# Write mode (default) - full access
ft = FileTools(permission="write")
ft.read_file("app.py")    # ✓
ft.edit("app.py", ...)    # ✓
ft.write("new.py", ...)   # ✓

# Read-only mode
ft = FileTools(permission="read")
ft.read_file("app.py")    # ✓
ft.glob("**/*.py")        # ✓
ft.grep("pattern")        # ✓
ft.edit("app.py", ...)    # ✗ Permission denied
ft.write("new.py", ...)   # ✗ Permission denied
```

## API リファレンス

### read_file(path, offset=None, limit=None)

行番号付きでファイルを読みます。MD5 スナップショットを自動で記録します。

```python
ft.read_file("app.py")
# Returns: "     1\timport os\n     2\tfrom pathlib import Path..."
# (right-aligned line number + tab + content)

ft.read_file("app.py", offset=10, limit=5)
# Returns: "    10\tdef main():\n    11\t    pass..."
```

### edit(file_path, old_string, new_string, replace_all=False)

ファイル内の文字列を置き換えます。先に読んだかを検証し、古い読み取りを検出します。

```python
ft.read_file("app.py")
ft.edit("app.py", "old_function", "new_function")
# ✓ Success - file edited

ft.edit("app.py", "import os", "import sys", replace_all=True)
# ✓ Replaces all occurrences
```

### multi_edit(file_path, edits)

複数の編集をまとめて適用します。すべて成功するか、1 つも適用されないかのどちらかです。

```python
ft.read_file("app.py")
ft.multi_edit("app.py", [
    {"old_string": "foo", "new_string": "bar"},
    {"old_string": "hello", "new_string": "world", "replace_all": True}
])
# ✓ Both edits applied atomically
```

### write(path, content)

新規ファイルだけを作ります。ファイルがすでにあるとエラーを返します。

```python
ft.write("new_module.py", "def hello():\n    print('world')")
# ✓ Creates parent directories automatically
# ✓ Tracks snapshot for subsequent edits
# ✗ Fails if file already exists
```

### glob(pattern, path=None)

glob パターンでファイルを探します。返す結果は最大 100 件です。

```python
ft.glob("**/*.py")           # All Python files recursively
ft.glob("src/**/*.tsx")      # All TSX files in src/
ft.glob("*.md", "docs")      # Markdown in docs/ directory
```

### grep(pattern, path=None, ...)

正規表現でファイルの内容を検索します。複数の出力モードに対応しています。

```python
# Just file paths (default)
ft.grep("TODO", output_mode="files")

# Matching lines with context
ft.grep("class\s+\w+", output_mode="content", context_lines=2)

# Match counts per file
ft.grep("import", output_mode="count")
```

## 使用例

### 安全にファイルを編集するエージェント

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools

agent = Agent(
    "code-reviewer",
    model="co/gemini-3.7-flash",
    tools=[FileTools()],
    instructions="Review and fix code. Always read files before editing."
)

agent.input("Fix typos in README.md")
```

### 読み取り専用のドキュメントエージェント

```python
agent = Agent(
    "doc-analyzer",
    tools=[FileTools(permission="read")],
    instructions="Analyze codebase structure and document findings."
)
```

### コード生成エージェント

```python
agent = Agent(
    "code-gen",
    tools=[FileTools()],
    instructions="Generate new code files. Use write() for new files, edit() for modifications."
)

agent.input("Create a new FastAPI endpoint for user registration")
```

## 後方互換性

FileTools でラップしなくても、個々の関数は引き続き使えます。

```python
from connectonion.useful_tools import read_file, edit, write, glob, grep

agent = Agent("custom", tools=[read_file, edit, write])
# No state tracking, no read-before-edit enforcement
# write() still prevents overwriting (built into function)
```

## 実装の詳細

### スナップショットの追跡（MD5）

- `read_file()` のときにハッシュを計算
- `edit()` と `multi_edit()` の前に検証
- 編集の成功後に更新
- タイムスタンプより確実

### write() を新規ファイル専用にした理由

**以前の動作（廃止）：** DiffWriter を使って差分を表示し、承認を求めていました

**問題：** 複雑すぎるうえに agent.io が必要で、新規ファイルには意味がありませんでした

**新しい動作：** 作成だけを行うシンプルな関数

- 新規ファイル → 表示する差分がないので、そのまま作成
- 既存のファイル → エラーになり、検証付きの `edit()` を使うようエージェントに強制する

## 関連項目

- [DiffWriter](/useful-tools/diff-writer)：差分を目で確認できる、もう 1 つのファイル編集方法（旧方式）
- Shell：シェルコマンドを実行する
