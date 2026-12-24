---
title: "Memory 工具：给 AI 智能体长期记忆 | ConnectOnion"
description: "ConnectOnion 的 Memory 工具让智能体跨会话记住信息，把事实、偏好和上下文存成 markdown 文件。智能体把它当工具，自动读写记忆。"
heading: "记忆系统"
lead: "用基于 markdown 的存储，让智能体拥有持久记忆。"
source: "20a727c7b375"
anchors: ["quick-start","what-is-memory","storage-strategy","installation","basic-usage","creating-a-memory-instance","adding-memory-to-an-agent","memory-methods","writememory","readmemory","listmemories","searchmemory","examples","example-1-customer-notes","example-2-project-tracker","example-3-research-assistant","example-4-multi-agent-shared-memory","advanced-patterns","memory-with-different-tools","custom-file-organization","regex-search-patterns","file-format","single-file-default","alice-notes","bob-notes","auto-split-to-directory","best-practices","1-use-descriptive-keys","2-structure-your-content","3-keep-memories-updated","4-search-before-creating","5-use-consistent-naming","limitations","storage","concurrency","search-performance","troubleshooting","memory-not-found","invalid-key-name","memory-file-not-created","customizing","related-documentation"]
---

## 快速开始

```python
from connectonion import Agent, Memory

memory = Memory()
agent = Agent(
    name="assistant",
    system_prompt="You are a helpful assistant with memory.",
    tools=[memory]
)

# Agent can now remember things
agent.input("Remember that Alice prefers email communication")
agent.input("What do I know about Alice?")
```

## 什么是 Memory？

Memory 是一个简单的、基于文件的存储系统，让你的智能体可以：

- **持久存储**：跨会话保存信息
- **按键取值**：用指定的键取回信息
- **正则搜索**：用匹配模式搜索所有记忆
- **Markdown 格式**：用人能读懂的格式整理知识

### 存储策略

记忆一开始都放在单个 `memory.md` 文件里。文件超过 3000 行时，会自动拆分成目录结构，每个记忆键对应一个独立的 `.md` 文件。

## 安装

Memory 已经包含在 ConnectOnion 里：

```bash
pip install connectonion
```

## 基本用法

### 创建 Memory 实例

```python
from connectonion import Memory

# Default (creates memory.md)
memory = Memory()

# Custom file path
memory = Memory(memory_file="agent_knowledge.md")

# Legacy: directory structure (creates directory immediately)
memory = Memory(memory_dir="agent_knowledge")
```

### 给智能体加上 Memory

```python
from connectonion import Agent, Memory

memory = Memory()
agent = Agent("assistant", tools=[memory])
```

现在你的智能体可以使用 4 个记忆方法：

- write_memory(key, content)：保存或更新信息
- read_memory(key)：取回信息
- list_memories()：显示所有保存的记忆
- search_memory(pattern)：用正则表达式搜索

## Memory 方法

### write_memory

把信息保存到记忆里：

```python
memory.write_memory("alice-notes", "Alice prefers email\nAlice works at TechCorp")
# Returns: "Memory saved: alice-notes"
```

**键名会被规范化**：只允许字母、数字、连字符和下划线，并转成小写。

### read_memory

取回保存的信息：

```python
memory.read_memory("alice-notes")
# Returns:
# Memory: alice-notes
#
# Alice prefers email
# Alice works at TechCorp
```

### list_memories

显示所有保存的记忆：

```python
memory.list_memories()
# Returns:
# Stored Memories (3):
# 1. alice-notes (85 bytes)
# 2. bob-notes (62 bytes)
# 3. project-x (120 bytes)
```

### search_memory

用正则表达式搜索所有记忆：

```python
# Simple text search (case-sensitive by default)
memory.search_memory("email")

# Case-insensitive search with (?i) flag
memory.search_memory("(?i)email")

# Regex patterns
memory.search_memory(r"\w+@\w+\.\w+")  # Find email addresses
memory.search_memory(r"Project [A-Z]")  # Find project names
```

## 示例

### 示例 1：客户笔记

```python
from connectonion import Agent, Memory

memory = Memory(memory_dir="customer_notes")
agent = Agent(
    name="sales-assistant",
    system_prompt="You help track customer information.",
    tools=[memory]
)

# Save customer info
agent.input("Remember that Alice from TechCorp is interested in our API product and prefers email contact")

# Later, recall the information
agent.input("What do I know about Alice?")
# Agent will use read_memory() to retrieve Alice's info
```

### 示例 2：项目跟踪

```python
from connectonion import Agent, Memory

memory = Memory(memory_dir="projects")
agent = Agent(
    name="project-manager",
    system_prompt="You track project status and notes.",
    tools=[memory]
)

# Save project updates
agent.input("Remember: Project Alpha is 80% complete, needs final testing")
agent.input("Remember: Project Beta is blocked, waiting on API keys")

# Search for blocked projects
agent.input("Which projects are blocked?")
# Agent will use search_memory("blocked") to find relevant projects
```

### 示例 3：研究助手

```python
from connectonion import Agent, Memory

def web_search(query: str) -> str:
    """Search the web for information."""
    # Your search implementation
    return f"Results for {query}"

memory = Memory(memory_dir="research")
agent = Agent(
    name="researcher",
    system_prompt="You research topics and save key findings.",
    tools=[web_search, memory]
)

# Research and save
agent.input("Research the history of Python programming and save key points")
# Agent will search, then use write_memory() to save findings

# Later, recall research
agent.input("What did I learn about Python's history?")
```

### 示例 4：多个智能体共享记忆

把同一个 Memory 实例传给多个智能体，它们就能共享知识：

```python
from connectonion import Agent, Memory

# Shared memory between agents
shared_memory = Memory(memory_dir="shared_knowledge")

researcher = Agent(
    name="researcher",
    system_prompt="You research and document findings.",
    tools=[shared_memory]
)

writer = Agent(
    name="writer",
    system_prompt="You write articles based on research.",
    tools=[shared_memory]
)

# Researcher saves findings
researcher.input("Research AI trends and save the findings")

# Writer uses the same memory
writer.input("Write an article based on AI trends research")
```

## 进阶用法

### Memory 搭配其他工具

Memory 可以和任何其他工具一起使用：

```python
from connectonion import Agent, Memory

def calculate(expression: str) -> float:
    """Calculate math expressions."""
    return eval(expression)

def send_email(to: str, subject: str, body: str) -> str:
    """Send an email."""
    # Implementation
    return "Email sent"

memory = Memory()

agent = Agent(
    name="multi-tool-agent",
    tools=[calculate, send_email, memory]
)
```

### 自定义文件组织

不同用途使用不同的 Memory 文件：

```python
# Separate memory files for different purposes
customer_memory = Memory(memory_file="data/customers.md")
project_memory = Memory(memory_file="data/projects.md")
research_memory = Memory(memory_file="data/research.md")

agent = Agent(
    name="organized-agent",
    tools=[customer_memory, project_memory, research_memory]
)
```

### 正则搜索写法

在所有保存的记忆里做强大的模式匹配：

```python
# Find email addresses
memory.search_memory(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b")

# Find phone numbers
memory.search_memory(r"\d{3}-\d{3}-\d{4}")

# Find dates (YYYY-MM-DD)
memory.search_memory(r"\d{4}-\d{2}-\d{2}")

# Find URLs
memory.search_memory(r"https?://[^\s]+")

# Case-insensitive keyword with word boundaries
memory.search_memory(r"(?i)\bproject\b")
```

## 文件格式

### 单个文件（默认）

记忆一开始放在单个 `memory.md` 文件里，用标题分节：

## alice-notes

Alice prefers email communication Works at TechCorp

## bob-notes

Bob from Marketing Prefers phone calls

### 自动拆分成目录

`memory.md` 超过 3000 行时会自动迁移：

- memory/
- ├── alice-notes.md
- ├── bob-notes.md
- └── project-x.md

## 最佳实践

### 1. 用有含义的键名

```python
# Good
memory.write_memory("alice-techcorp-contact-info", content)

# Bad
memory.write_memory("note1", content)
```

### 2. 让内容有结构

用 markdown 格式，内容更有条理：

```python
content = """# Alice - TechCorp

## Contact Info
- Email: alice@techcorp.com

## Projects
- Interested in API product
"""
memory.write_memory("alice-techcorp", content)
```

### 3. 及时更新记忆

定期清理或更新过时的笔记：

```python
# Update or overwrite outdated memories
agent.input("Review and update any memories older than 6 months")
```

### 4. 创建之前先搜索

先检查一下，避免重复：

```python
# Check if similar memory exists
agent.input("Do we have any notes about Alice?")
# Agent will search before creating duplicate memory
```

### 5. 命名保持一致

选定一种键名前缀约定，并一直沿用：

```python
memory.write_memory("customer-alice-techcorp", ...)
memory.write_memory("customer-bob-acmecorp", ...)
memory.write_memory("project-alpha", ...)
memory.write_memory("project-beta", ...)
```

## 限制

### 存储

搜索时会加载所有记忆。如果存储量非常大（超过 1000 个文件或 100MB），请考虑使用数据库后端。

### 并发

基于文件的存储没有为高并发优化。多个智能体同时写入同一份记忆时，可能发生竞争。

### 搜索性能

正则搜索是线性扫描。大规模搜索请考虑 Elasticsearch 或类似方案。

## 故障排查

### “Memory not found”

键名会被规范化。列出所有保存的记忆，看看实际的键名：

```python
print(memory.list_memories())
```

### “Invalid key name”

只使用字母、数字、连字符和下划线：

```python
# Good
memory.write_memory("alice-notes", content)

# Bad — will be rejected or sanitized
memory.write_memory("alice@notes!", content)
```

### 没有创建记忆文件

文件在第一次写入时才创建，而不是在创建实例时：

```python
import os
memory = Memory()
memory.write_memory("test", "content")
print(os.path.exists("memory.md"))  # True
```

## 自行修改

想改变 Memory 的行为？把源代码复制到你的项目里，再从那里导入：

```bash
co copy memory
```

```python
# from connectonion import Memory  # Before
from tools.memory import Memory      # After — customize freely
```

## 相关文档

- [智能体基础](/agents)
- [工具](/tools)
- [插件](/plugins)
