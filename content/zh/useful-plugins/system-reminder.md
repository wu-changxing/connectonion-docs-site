---
title: "system_reminder 插件：引导智能体行为 | ConnectOnion"
description: "在工具结果里加入与当前情况相关的提示。附 Python 示例和配置说明，了解怎么在 ConnectOnion 里使用 system_reminder。"
heading: "system_reminder"
lead: "在工具结果里加入与当前情况相关的提示"
source: "052741f173b3"
anchors: ["what-it-does","example-after-writing-code","quick-start","how-it-works","reminder-categories","reminder-file-format","frontmatter-fields","customizing","design-principles","gentle-not-forceful","contextual-not-spammy","events-used","source"]
---

## 它做什么

`system_reminder` 插件在工具结果里加入与当前情况相关的提示，引导智能体的行为，不需要额外的 API 调用。

### 示例：写完代码之后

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

## 快速开始

```python
from connectonion import Agent
from connectonion.useful_plugins import system_reminder

agent = Agent("assistant", tools=[write_file], plugins=[system_reminder])
```

想自己修改？运行 [`co copy system_reminder`](/cli)，得到一份可以编辑的副本，内置提醒也在里面。

## 工作原理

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

## 提醒的类别

参照 Claude Code 的做法，系统提醒分为五类：

| 类别 | 用途 | 示例 |
| --- | --- | --- |
| 流程提示 | 温和地建议最佳做法 | “可以考虑跑一下测试” |
| 状态通知 | 告知状态变化 | “你已退出计划模式” |
| 外部事件 | 对外部变化作出反应 | “文件被 linter 修改了” |
| 下一步 | 指引接下来做什么 | “验证一下你的实现” |
| 注入上下文 | 提供相关信息 | “这个文件包含密钥” |

## 提醒文件格式

每条系统提醒都是一个带 YAML frontmatter 的 markdown 文件：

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

### Frontmatter 字段

| 字段 | 是否必填 | 说明 |
| --- | --- | --- |
| `name` | 是 | 唯一标识 |
| `triggers` | 是 | 触发条件列表 |
| `triggers[].tool` | 否 | 要匹配的工具名 |
| `triggers[].path_pattern` | 否 | 匹配文件路径的 glob 模式 |
| `triggers[].command_pattern` | 否 | 匹配命令的 glob 模式 |

## 自行修改

把插件和内置提醒复制到你的项目里：

```bash
co copy system_reminder
```

```text
✓ Copied: ./plugins/system_reminder.py
✓ Copied: ./prompts/system-reminders/
```

这会创建：

```text
./plugins/system_reminder.py
./prompts/system-reminders/
├── test-reminder.md
└── security-warning.md
```

然后从本地副本导入，再加上新的提醒：

```python
from plugins.system_reminder import system_reminder
agent = Agent("assistant", plugins=[system_reminder])
```

## 设计原则

### 温和，不强硬

- ✓ “可以考虑跑一下测试”
- ✗ “你现在**必须**跑测试”

### 贴合情境，不刷屏

只在相关时触发，而不是每次调用工具后都触发

## 使用的事件

| 事件 | 处理函数 | 用途 |
| --- | --- | --- |
| `after_each_tool` | inject_reminder | 把匹配的提醒附加到工具结果后面 |

## 源代码

`connectonion/useful_plugins/system_reminder.py`

```python
# The plugin is just a list of event handlers
system_reminder = [inject_reminder]
```
