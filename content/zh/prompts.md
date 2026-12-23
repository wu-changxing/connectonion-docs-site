---
title: "AI 智能体系统提示词怎么写 | ConnectOnion"
description: "用系统提示词设定智能体的个性、行为和做事方式。附 Python 示例和配置说明，学会在 ConnectOnion 里使用系统提示词。"
heading: "系统提示词"
source: "4e09fb650969"
anchors: ["recommended-keep-prompts-in-markdown-files","quick-start","markdown-filerecommended","path-object","direct-stringfor-quick-demos","iteration-control-maxiterations","supported-file-formats","whats-next","prompt-examples","examples"]
---

设定智能体的个性、行为和做事方式。

## 推荐：把提示词放在 Markdown 文件里

把提示词存成有版本管理的 `.md` 文件。这样代码更干净，修改和审阅都方便，也能在不同工具之间通用。

- 易读，diff 清楚
- 可以在多个智能体之间复用
- 测试和迭代都简单

项目结构

```bash
prompts/
  assistant.md
  expert/
    researcher.md
```

prompts/assistant.md

```markdown
# Assistant
You are a helpful, concise assistant. When answering:

- Be direct and use simple language
- Prefer bullet points over long paragraphs
- Ask one clarifying question if necessary before acting

Output format:
- Start with a one-sentence summary
- Then provide numbered steps if applicable
```

load_markdown.py

```python
from connectonion import Agent

agent = Agent(
    name="assistant",
    system_prompt="prompts/assistant.md",  # Recommended: Markdown file
    tools=[...]
)

print(agent.input("Summarize the key points of our meeting notes."))
```

不要把大段提示词字符串直接写进代码。那样会让 diff 变得杂乱，协作也更麻烦。建议用 `.md` 文件，再在智能体里引用。

## 快速开始

ConnectOnion 有三种方式提供系统提示词，我们推荐 Markdown 文件。

1

#### Markdown 文件（推荐）

把提示词存在 prompts/*.md，用路径引用。最适合协作、审阅和复用。

2

#### Path 对象

需要明确检查文件是否存在时，用 pathlib.Path。

3

#### 直接写字符串（用于快速演示）

小演示或 notebook 里可以这样写，但生产环境的提示词请放在 Markdown 文件里。

quick_start.py

```python
from connectonion import Agent

# Method 1 (Recommended): Load from Markdown file
agent = Agent(
    name="expert",
    system_prompt="prompts/expert.md",  # Versioned prompt content
    tools=[...]
)

# Method 2: Path object
from pathlib import Path
agent = Agent(
    name="specialist",
    system_prompt=Path("prompts/specialist.txt"),
    tools=[...]
)
```

## 迭代控制（max_iterations）

可以给智能体设置默认的迭代上限，也可以针对某个任务单独覆盖。

iterations.py

```python
from connectonion import Agent

# Set a global limit for this agent
agent = Agent(
    name="helper",
    system_prompt="You are precise and concise.",
    tools=[...],
    max_iterations=15  # default limit for this agent
)

# For one-off complex tasks, override per call
result = agent.input(
    "Plan a 3-step workflow using the available tools",
    max_iterations=25
)
```

## 支持的文件格式

- **.md**：Markdown，人能读懂的结构化提示词
- **.yaml**：YAML，带元数据的结构化数据
- **.json**：JSON，机器可读，可带 schema
- **.txt**：纯文本，简单的文本提示词
- **(none)**：没有扩展名，任何文本文件都可以

## 接下来

### 提示词示例

看看不同角色和领域的真实提示词示例。

### 示例

浏览不同角色和领域的真实提示词示例。
