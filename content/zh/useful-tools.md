---
title: "内置工具 | ConnectOnion"
description: "ConnectOnion 内置工具：Gmail、Shell、FileTools、BrowserAutomation、Memory、WebFetch、DiffWriter 等。用 co copy <name> 复制任意工具，按你的项目改造。"
heading: "实用工具"
lead: "connectonion.useful_tools 里现成的工具"
source: "3bfbb0f505d2"
anchors: ["quick-usage","email","gmail","outlook","agent-emails","calendar","google-calendar","microsoft-calendar","memory-storage","memory","web","webfetch","system","shell","terminal","productivity","todo-list","developer","filetools","readfile","diff-writer","slash-command","codex","customizing-built-in-tools","building-custom-tools"]
---

## 快速使用

```python
from connectonion import Agent, Gmail, Memory, WebFetch

gmail = Gmail()
memory = Memory()
web_fetch = WebFetch()

agent = Agent(
    "assistant",
    tools=[gmail, memory, web_fetch]
    # Each public method (search_emails, send, write_memory, fetch, ...) becomes a tool
)

agent.input("Search my emails for invoices from last week")
```

### 邮件

通过不同的服务商收发邮件

### Gmail

通过 OAuth 完整接入 Gmail

### Outlook

接入 Microsoft 365 邮件

### 智能体邮件

通用的 SMTP/IMAP 邮件

### 日历

安排会议，管理日历

### Google 日历

接入 Google 日历

### Microsoft 日历

接入 Outlook 日历

### 记忆与存储

持久保存记忆和知识

### 记忆

基于 RAG 的持久记忆

### 网页

获取网页内容并与之交互

### WebFetch

获取并解析网页

### 系统

系统和终端操作

### Shell

执行 shell 命令

### 终端

交互式终端会话

### 效率

任务管理和效率工具

### 待办清单

给智能体用的任务管理

### 开发者

开发和代码工具

### FileTools

读取和编辑文件，并带有安全跟踪

### read_file

读取任何文件：文本、图片、PDF、PPTX、DOCX、音频、视频

### Diff Writer

写出代码 diff

### 斜杠命令

自定义 CLI 命令

### Codex

通过 OpenAI Codex 自带的 app-server 来操作它，支持恢复会话和逐项审批

## 改造内置工具

想修改内置工具？把它复制到你的项目里：

```bash
# Copy a tool to your project
co copy shell

# Copy multiple tools
co copy shell memory gmail
```

```text
✓ Copied: ./tools/shell.py
✓ Copied: ./tools/memory.py
✓ Copied: ./tools/gmail.py
```

然后从本地副本导入，再改成你要的样子：

```python
# Before (from package)
from connectonion import Shell

# After (from your copy)
from tools.shell import Shell  # Customize freely!
```

详情见 [co copy](/cli)。

## 编写自定义工具

任何 Python 函数都可以是工具，直接传给 Agent 就行：

```python
def my_custom_tool(query: str) -> str:
    """Search my database for relevant information."""
    return database.search(query)

agent = Agent("assistant", tools=[my_custom_tool])
```

更多内容见[工具文档](/tools)。
