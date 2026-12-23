---
title: "prefer_write_tool 插件：不用 bash 写文件 | ConnectOnion"
description: "阻止智能体用 bash 创建文件，用 bash 读文件时给出温和提醒。附 Python 示例和配置说明，了解怎么使用 prefer_write_tool。"
heading: "prefer_write_tool"
lead: "阻止用 bash 创建文件，读取文件时温和提醒"
source: "88a8c17c3493"
anchors: ["problem","file-creation","file-reading","solution","file-creation-2","file-reading-2","detected-patterns","file-creation-hard-blocked","file-reading-soft-reminder","what-happens","for-file-creation-blocked","for-file-reading-soft-reminder","result","how-it-works","combining-with-toolapproval","order-matters","see-also","toolapproval","permissions-system"]
---

## 问题

AI 模型经常用 bash 命令操作文件：

### 创建文件

```bash
cat <<EOF > /tmp/my_script.py
import os
print("hello")
EOF
```

### 读取文件

```bash
cat config.json
head -n 10 README.md
```

用 bash 创建文件会绕过工具的界面、diff 和审批流程，还有转义问题。用 bash 读文件可以用，但少了 `read_file` 提供的行号、格式和控制。

## 解决办法

这个插件采用两种策略：

### 创建文件

**硬性阻止**：抛出 ValueError，智能体必须使用 Write 或 Edit 工具

### 读取文件

**温和提醒**：命令照常运行，再附上一条系统提醒，建议使用 read_file

```python
from connectonion import Agent
from connectonion.useful_plugins import prefer_write_tool

agent = Agent(
    "assistant",
    tools=[bash, read_file, write, edit],
    plugins=[prefer_write_tool]
)
```

## 识别的写法

### 创建文件（硬性阻止）

- `cat <<EOF > file.py`：heredoc 重定向
- `echo "..." > file.py`：输出重定向
- `printf "..." > file.py`：printf 重定向
- `cmd > ./file`：输出重定向到路径
- `cmd >> ./file`：追加重定向到路径
- `tee file.py`：tee 命令

### 读取文件（温和提醒）

- `cat file.txt`：单独使用 cat（没有接管道）
- `head file.txt`：读取开头几行
- `tail file.log`：读取末尾几行
- `less file.txt`：分页查看文件
- `more file.txt`：分页查看文件

注意：`cat file | grep pattern`（接了管道的 cat）不会被识别，因为管道是 bash 的正当用法。

## 会发生什么

### 创建文件（被阻止）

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

### 读取文件（温和提醒）

```
[actual command output here]

<system-reminder>
You used bash to read a file. Consider using the read_file tool instead:
  read_file(file_path="/path/to/file.txt")

Why: read_file provides line numbers, proper formatting, and better control.
</system-reminder>
```

### 结果

创建文件的命令在执行前就被拦下。读取文件的命令正常运行，同时温和地引导智能体改用 `read_file`。

## 工作原理

插件导出两个事件处理函数：

`block_bash_file_creation`（`before_each_tool`）：识别创建文件的写法并抛出 ValueError。如果是读取文件，就在会话里设置一个标记。

`remind_read_file`（`after_each_tool`）：如果设置了标记，就在工具结果消息后面附上系统提醒。

## 和 tool_approval 搭配

可以同时使用两个插件：

```python
from connectonion.useful_plugins import tool_approval, prefer_write_tool

agent = Agent(
    "assistant",
    tools=[bash, read_file, write, edit],
    plugins=[prefer_write_tool, tool_approval]  # prefer_write_tool first
)
```

### 顺序很重要

`prefer_write_tool` 应该放在前面，这样在 `tool_approval` 请求批准之前，就先阻止创建文件。

## 另见

### tool_approval

在网页上审批危险工具

### 权限系统

权限系统的完整概览
