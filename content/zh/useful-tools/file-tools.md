---
title: "FileTools：Python 智能体读写文件 | ConnectOnion"
description: "读取和编辑项目文件，带有先读后改的跟踪、快照和权限控制；用 FileTools(permission=\"read\") 只给只读权限。"
heading: "FileTools"
lead: "Claude Code 风格的文件操作，带有先读后改的跟踪和权限控制。"
source: "3c4cf247e154"
anchors: ["quick-start","key-features","1-read-before-edit-validation","2-stale-read-detection-md5-snapshots","3-write-for-new-files-only","4-permission-modes","api-reference","readfilepath-offsetnone-limitnone","editfilepath-oldstring-newstring-replaceallfalse","multieditfilepath-edits","writepath-content","globpattern-pathnone","greppattern-pathnone","usage-examples","file-editing-agent-with-safety","read-only-documentation-agent","code-generation-agent","backward-compatibility","implementation-details","snapshot-tracking-md5","why-write-enforces-new-file-only","see-also"]
---

## 快速开始

```python
from connectonion import Agent
from connectonion.useful_tools import FileTools

# Full access (read + write with snapshot tracking)
agent = Agent("coder", tools=[FileTools()])

# Read-only mode
agent = Agent("reader", tools=[FileTools(permission="read")])
```

## 主要特性

### 1. 先读后改的校验

FileTools 会记录哪些文件已经读过，没读过的文件不允许编辑：

```python
ft = FileTools()

# This will fail - file not read yet
ft.edit("app.py", "old", "new")
# Error: Read 'app.py' before editing (use read_file first)

# Read first, then edit
ft.read_file("app.py")
ft.edit("app.py", "old", "new")  # ✓ Success
```

### 2. 检测过时的读取（MD5 快照）

检测文件在读取和编辑之间是否被外部修改：

```python
ft = FileTools()

ft.read_file("config.json")
# ... external process changes config.json ...
ft.edit("config.json", "old", "new")
# Error: 'config.json' changed since last read - re-read it first
```

### 3. write() 只用于新文件

write() 不会覆盖已有文件：

```python
ft = FileTools()

# Create new file - works
ft.write("new.py", "print('hello')")  # ✓ Success

# Try to overwrite - fails with helpful message
ft.write("new.py", "print('world')")
# Error: File 'new.py' already exists. Use edit() or multi_edit() to modify existing files
```

### 4. 权限模式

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

## API 参考

### read_file(path, offset=None, limit=None)

读取文件并带上行号，自动记录 MD5 快照。

```python
ft.read_file("app.py")
# Returns: "     1\timport os\n     2\tfrom pathlib import Path..."
# (right-aligned line number + tab + content)

ft.read_file("app.py", offset=10, limit=5)
# Returns: "    10\tdef main():\n    11\t    pass..."
```

### edit(file_path, old_string, new_string, replace_all=False)

替换文件里的字符串。会校验是否先读后改，并检测过时的读取。

```python
ft.read_file("app.py")
ft.edit("app.py", "old_function", "new_function")
# ✓ Success - file edited

ft.edit("app.py", "import os", "import sys", replace_all=True)
# ✓ Replaces all occurrences
```

### multi_edit(file_path, edits)

以原子方式应用多处编辑：要么全部成功，要么一处都不改。

```python
ft.read_file("app.py")
ft.multi_edit("app.py", [
    {"old_string": "foo", "new_string": "bar"},
    {"old_string": "hello", "new_string": "world", "replace_all": True}
])
# ✓ Both edits applied atomically
```

### write(path, content)

只创建**新**文件。文件已存在时返回错误。

```python
ft.write("new_module.py", "def hello():\n    print('world')")
# ✓ Creates parent directories automatically
# ✓ Tracks snapshot for subsequent edits
# ✗ Fails if file already exists
```

### glob(pattern, path=None)

用 glob 模式搜索文件，最多返回 100 个结果。

```python
ft.glob("**/*.py")           # All Python files recursively
ft.glob("src/**/*.tsx")      # All TSX files in src/
ft.glob("*.md", "docs")      # Markdown in docs/ directory
```

### grep(pattern, path=None, ...)

用正则表达式搜索文件内容，支持多种输出模式。

```python
# Just file paths (default)
ft.grep("TODO", output_mode="files")

# Matching lines with context
ft.grep("class\s+\w+", output_mode="content", context_lines=2)

# Match counts per file
ft.grep("import", output_mode="count")
```

## 使用示例

### 安全编辑文件的智能体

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

### 只读的文档智能体

```python
agent = Agent(
    "doc-analyzer",
    tools=[FileTools(permission="read")],
    instructions="Analyze codebase structure and document findings."
)
```

### 生成代码的智能体

```python
agent = Agent(
    "code-gen",
    tools=[FileTools()],
    instructions="Generate new code files. Use write() for new files, edit() for modifications."
)

agent.input("Create a new FastAPI endpoint for user registration")
```

## 向后兼容

不用 FileTools 包装，仍然可以单独使用各个函数：

```python
from connectonion.useful_tools import read_file, edit, write, glob, grep

agent = Agent("custom", tools=[read_file, edit, write])
# No state tracking, no read-before-edit enforcement
# write() still prevents overwriting (built into function)
```

## 实现细节

### 快照跟踪（MD5）

- 在 `read_file()` 时计算哈希
- 在 `edit()` 和 `multi_edit()` 之前校验
- 编辑成功后更新
- 比时间戳更可靠

### 为什么 write() 只允许新文件

**旧的行为（已移除）**：使用 DiffWriter，显示 diff，请求批准

**问题**：过于复杂，需要 agent.io，对新文件也没有意义

**新的行为**：一个只负责创建的简单函数

- 新文件 → 没有 diff 可显示，直接创建
- 已有文件 → 报错，迫使智能体使用带校验的 `edit()`

## 另见

- [DiffWriter](/useful-tools/diff-writer)：另一种带可视化 diff 的文件编辑方式（旧版）
- Shell：执行 shell 命令
