---
title: "co copy：把内置工具和插件复制到项目里 | ConnectOnion"
description: "把内置的工具、插件和提示词模板复制到你的项目里，方便你改造、学习或调试。"
heading: "co copy"
lead: "把内置的工具、插件和提示词模板复制到你的项目里，方便你改造、学习或调试。"
source: "7087fad52e72"
anchors: ["quick-start","why-copy","add-features","modify-behavior","learn","debug","usage","list-available-items","copy-a-tool","copy-a-plugin","copy-a-prompt-template","copy-multiple-items","custom-destination","force-overwrite","available-tools","available-plugins","plugins-with-prompts","after-copying","update-your-imports","customize-the-code","options","examples","customize-gmail-tool","create-custom-plugin","copy-all-email-tools","available-tui-components","available-prompts","available-trust-policies"]
---

**快速开始：** 先用 `co copy --list` 看看有哪些可用，再用 `co copy Gmail` 把一个工具放进你的项目。

## 快速开始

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

## 为什么要复制？

内置工具开箱即用。但有时你需要：

### 增加功能

按你的具体需求扩展功能。

### 修改行为

不用 fork 整个包，就能改变一个工具的工作方式。

### 学习

研究经过充分测试的工具是怎么实现的。

### 调试

单步进入由你掌控的源码，追查问题。

复制之后，源码完全由你掌控。

## 用法

### 列出可复制的内容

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

### 复制一个工具

```bash
co copy Gmail
```

```text
Creates ./tools/gmail.py in your project.
```

### 复制一个插件

```bash
co copy re_act
```

```text
Creates ./plugins/re_act.py in your project.
```

### 复制一个提示词模板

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

### 一次复制多项

```bash
co copy Gmail Shell memory re_act
```

### 自定义目标位置

```bash
co copy Gmail --path ./my_tools/
```

### 强制覆盖

```bash
co copy Gmail --force
```

## 可用的工具

| 名称 | 文件 | 说明 |
| --- | --- | --- |
| ask_user | ask_user.py | 智能体运行时向用户提问 |
| bash | bash.py | 执行 Bash 命令（Unix/Mac） |
| diff_writer | diff_writer.py | 用 diff 编辑文件 |
| get_emails | get_emails.py | 从收件箱获取邮件 |
| gmail | gmail.py | Gmail 集成（OAuth、收发邮件） |
| google_calendar | google_calendar.py | Google 日历日程 |
| memory | memory.py | 智能体的持久记忆 |
| microsoft_calendar | microsoft_calendar.py | Microsoft 日历 |
| outlook | outlook.py | Outlook/Microsoft 邮件 |
| send_email | send_email.py | 发送邮件 |
| shell | shell.py | 执行 shell 命令（跨平台） |
| slash_command | slash_command.py | 自定义命令扩展 |
| terminal | terminal.py | 交互式终端会话 |
| todo_list | todo_list.py | 管理任务清单 |
| web_fetch | web_fetch.py | 网页抓取工具 |

## 可用的插件

| 名称 | 文件 | 说明 |
| --- | --- | --- |
| auto_compact | auto_compact.py | 接近上限时自动压缩上下文 |
| calendar_plugin | calendar_plugin.py | Google 日历集成 |
| eval | eval.py | 评估任务是否完成 |
| gmail_plugin | gmail_plugin.py | Gmail OAuth 流程 |
| image_result_formatter | image_result_formatter.py | 处理 Base64 图片 |
| prefer_write_tool | prefer_write_tool.py | 引导智能体优先用写文件工具，而不是 shell |
| re_act | re_act.py | ReAct 提示词模式 |
| shell_approval | shell_approval.py | 执行 shell 命令前请用户确认 |
| skills | skills.py | 自动发现并加载技能（.co/skills/、.claude/skills/） |
| subagents | subagents.py | 把任务委派给子智能体 |
| system_reminder | system_reminder.py | 在工具结果里插入与上下文相关的提醒 |
| ui_stream | ui_stream.py | 把智能体的输出实时传给界面 |
| ulw | ulw.py | Ultra Light Work：自主连续执行 |

### 带提示词的插件

有些插件带有提示词文件，复制时会自动一起复制：

```bash
co copy system_reminder
```

```text
./plugins/system_reminder.py
./prompts/system-reminders/
├── test-reminder.md
└── security-warning.md
```

## 复制之后

### 更新 import

```python
# Before (from package)
from connectonion import Gmail

# After (from your copy)
from tools.gmail import Gmail
```

### 修改代码

现在一切由你掌控：

```python
# tools/gmail.py — your copy, modify freely!

class Gmail:
    def send(self, to, subject, body):
        # Add your custom logic here
        self.log_to_my_system(to, subject)  # Your addition
        # ... rest of original code
```

## 选项

| 选项 | 简写 | 说明 |
| --- | --- | --- |
| --list | -l | 列出可用的工具和插件 |
| --path | -p | 自定义目标路径 |
| --force | -f | 覆盖已有文件 |

## 示例

### 改造 Gmail 工具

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

### 创建自定义插件

```bash
# Copy re_act as a starting point
co copy re_act

# Modify plugins/re_act.py for your needs
```

### 复制全部邮件工具

```bash
co copy gmail outlook
```

## 可用的 TUI 组件

| 名称 | 文件 | 说明 |
| --- | --- | --- |
| chat | chat.py | 聊天界面组件 |
| divider | divider.py | 分隔线组件 |
| dropdown | dropdown.py | 下拉选择器 |
| footer | footer.py | 底栏组件 |
| fuzzy | fuzzy.py | 模糊搜索组件 |
| input | input.py | 文本输入组件 |
| keys | keys.py | 按键绑定处理 |
| pick | pick.py | 列表选择组件 |
| providers | providers.py | 模型服务商选择器 |
| status_bar | status_bar.py | 状态栏组件 |

## 可用的提示词

| 名称 | 目录 | 说明 |
| --- | --- | --- |
| coding_agent | coding_agent/ | 面向编程助手的模块化提示词模板 |
| cc_prompt | cc_prompt/ | Claude Code 系统提示词：250 个提示词片段，按类别整理 |

## 可用的信任策略

| 名称 | 文件 | 说明 |
| --- | --- | --- |
| trust/open | open.md | 开发环境：允许所有请求 |
| trust/careful | careful.md | 测试环境：白名单，未知请求交给 LLM 判断 |
| trust/strict | strict.md | 生产环境：只允许白名单 |

上一页

CLI

co init

下一页

CLI

co browser
