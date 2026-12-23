---
title: "交互式调试 AI 智能体：断点、改变量 | ConnectOnion"
description: "像调试代码一样调试 AI 智能体：在断点处暂停，查看状态，修改变量，试试各种“如果……会怎样”的情况。"
heading: "交互式调试"
lead: "像调试代码一样调试 AI 智能体：在断点处暂停，查看状态，修改变量，试试各种“如果……会怎样”的情况。"
source: "0d1fbbde1478"
anchors: ["60-second-quick-start","the-interactive-menu","method-1-arrow-keys-beginner-friendly","method-2-shortcuts-power-user","available-features","continue-execution","edit-variables-python-repl","ask-ai-for-help","view-execution-trace","toggle-step-mode","complete-user-journey","best-practices","1-strategic-xray-placement","2-test-edge-cases-in-python-mode","3-use-step-mode-for-complex-workflows","when-to-use","perfect-for","not-for","frequently-asked-questions","how-do-i-continue-execution","whats-the-difference-between-xray-and-step-mode","can-i-still-use-agentinput-directly","is-this-slow","works-in-jupyter-notebooks","ready-to-debug-like-a-pro"]
---

功能状态：v0.3.2+

**可用**：继续执行、编辑变量（Python REPL）、退出、显示源代码

**开发中**：询问 AI、查看执行轨迹、单步模式、通用命令

**最重要的一点**：用方向键在菜单里移动，或按 `c` 继续执行。知道这些就可以开始了！

## 60 秒快速开始

给想检查的工具加上 `@xray`，然后调用 `agent.auto_debug()`：

```python
from connectonion import Agent, xray

@xray  # Tools with @xray become breakpoints
def search_emails(query: str):
    return api.search(query)

def send_email(to: str, body: str):
    return api.send(to, body)

agent = Agent(
    name="email_assistant",
    tools=[search_emails, send_email]
)

# Launch interactive debug session
agent.auto_debug()
```

```text
🔍 Interactive Debug Session Started
Agent: email_assistant | Tools: 2

💡 Quick Tips:
  - Tools with @xray will pause for inspection
  - Use arrow keys to navigate menus
  - Press '?' anytime for help

Type your message to the agent:
> Send email to John

────────────────────────────────────────────────────

Iteration 1/10
→ LLM Request (o4-mini)
← LLM Response (234ms): 2 tool calls

→ Tool: search_emails({"query": "John"})
← Result (123ms): Found 1 email from john@company.com

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
@xray BREAKPOINT: search_emails

Local Variables:
  query = "John"
  result = "Found 1 email from john@company.com"

Context:
  User: "Send email to John"
  Iteration: 1/10
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Quit debugging 🚫          [q]

💡 Coming soon (by Nov 2): Ask AI [a], View trace [v], Step mode [s]
>
```

## 交互菜单

每到一个 `@xray` 断点，你会看到这个菜单：

```
What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Quit debugging 🚫          [q]

💡 Coming soon (by Nov 2): Ask AI [a], View trace [v], Step mode [s]
>
```

### 方法一：方向键（适合新手）

- ↑ ↓ 上下移动选项
- Enter 选择高亮的选项

### 方法二：快捷键（适合熟练用户）

- `c` 继续执行
- `e` 编辑变量
- `q` 退出调试

**两种方法的效果完全一样**，哪种顺手就用哪种！

## 可用功能

### 继续执行

可用

最常用的操作，按 `c` 或 `Enter` 就会继续：

```python
What do you want to do?
  → Continue execution       [Enter or c]
    ...

> c
```

```text
→ Execution resumes...
→ Tool: send_email(...)
✓ Complete
```

### 编辑变量（Python REPL）

可用

修改变量，试试“如果……会怎样”。这是一个完整的 Python REPL，可以访问所有变量：

```python
> e

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Python Editor - Modify variables to test scenarios
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Available variables: query, result, tool_args

>>> result
'Found 1 email from john@company.com'

>>> # Test: What if we found 3 emails?
>>> result = ["email1@ex.com", "email2@ex.com", "email3@ex.com"]

>>> result
['email1@ex.com', 'email2@ex.com', 'email3@ex.com']
```

```text
>>> # Test: What if we found no emails?
>>> result = []

>>> result
[]

>>> # Continue with modified value
>>> /continue

→ Resuming with modified variables...
✓ Complete
```

**任何情况都能测**：空结果、大数据集、出错情况、边界情况。改一下变量，就能看到智能体怎么应对！

### 向 AI 求助

🚧 11 月 2 日推出

让 AI 结合当前上下文解释正在发生什么。AI 了解你的代码、执行状态和历史：

```
> a

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
AI Help Mode - Ask questions about execution
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ai> why did it only find 1 email?

🤖 AI: The search used query="John" which is broad.
The API might be limiting results, or there's actually
only 1 email from someone named John.

You can test with modified results to see how the
agent handles multiple emails.

ai> how can I test with more emails?

🤖 AI: Switch to Python mode and modify:
result = ["email1@ex.com", "email2@ex.com", "email3@ex.com"]

ai> /menu    [Back to menu]
ai> /continue [Resume execution]
```

### 查看执行轨迹

🚧 11 月 2 日推出

查看完整的执行历史，包括时间线、消息和智能体状态：

```
Timeline:
  [0] user_input: "Send email to John"
  [1] llm_call: 234ms → 2 tool calls requested
  [2] tool: search_emails ✓ 123ms ← YOU ARE HERE
  [3] (pending) tool: send_email

Total: 323ms • 2 steps • 1 iteration
```

### 切换单步模式

🚧 11 月 2 日推出

在**每一个工具**处暂停，而不只是带 `@xray` 的工具：

在菜单里按 `s` 开启：

```
✓ Step mode enabled - will pause at EVERY tool

→ Tool: validate_input(...)    [No @xray, but pauses!]
← Result: Valid
[BREAKPOINT]

→ Tool: fetch_data(...)
← Result: 50 records
[BREAKPOINT]
```

## 完整的使用过程

下面走一遍完整的调试过程：

```python
@xray
def search_products(query: str):
    return api.search(query)

def filter_results(products: list, criteria: dict):
    return [p for p in products if matches(p, criteria)]

def rank_by_popularity(products: list):
    return sorted(products, key=lambda p: p['sales'], reverse=True)

agent = Agent(
    name="shop_assistant",
    tools=[search_products, filter_results, rank_by_popularity]
)

agent.auto_debug()
```

```text
Type your message to the agent:
> Find popular purple shoes under $100

────────────────────────────────────────────────────

→ Tool: search_products({"query": "purple shoes"})
← Result: Found 15 products

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
@xray BREAKPOINT: search_products

Local Variables:
  query = "purple shoes"
  result = [15 product objects]
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Quit debugging 🚫          [q]

> e    [Test empty result scenario]

>>> result = []    [What if no products found?]

>>> /continue

→ Tool: filter_results({"products": [], "criteria": ...})
← Result: []

→ Tool: rank_by_popularity({"products": []})
← Result: []

Agent: "Sorry, no purple shoes under $100 are available."

✓ Task complete - Agent handled empty results correctly!
```

## 最佳实践

### 1. 把 @xray 放在关键位置

适合加 `@xray` 的地方：

- API 调用和数据库操作
- 复杂的业务逻辑
- 经常失败或有重要副作用的工具

简单的辅助函数和纯函数可以跳过。想看到全部过程，就用单步模式！

### 2. 在 Python 模式里测试边界情况

>>> # 空结果 >>> result = [] >>> # 大数据集 >>> result = [item for item in range(10000)] >>> # 错误响应 >>> result = {"error": "API timeout", "retry_after": 60} >>> # Unicode/特殊字符 >>> result = {"name": "用户名", "emoji": "🎉"}

**时间旅行式调试**：改一个变量，就能看到智能体的整个行为随之改变。

### 3. 复杂流程用单步模式

不知道是哪个工具出了问题时：

# 普通：只在 @xray 断点暂停 agent.auto_debug() # 深入：查看每个工具 agent.auto_debug(step=True) # 或者在会话中切换 > s [Enable step mode] > s [Disable step mode]

## 什么时候用

### 非常适合

- ✓ 开发：构建和测试智能体
- ✓ 调试：找出意外行为
- ✓ 学习：弄懂智能体的决策
- ✓ 测试边界情况：各种“如果……会怎样”
- ✓ 提示词工程：找出有效的写法

### 不适合

- ✗ 生产环境：需要人工交互
- ✗ 自动化测试：请改用断言
- ✗ CI/CD 流水线：它不支持非交互运行
- ✗ 简单脚本：对基础任务来说大材小用

## 常见问题

### 怎么继续执行？

在菜单里按 'c' 或 Enter，或在任何模式下输入 '/continue'。

### @xray 和单步模式有什么区别？

@xray 断点只在标记过的工具处暂停（有选择）。单步模式在每一个工具处都暂停（全面）。

### 还能直接用 agent.input() 吗？

可以，.auto_debug() 是可选的。只在需要交互式调试时使用就行。

### 会变慢吗？

不会，执行速度一样。只有到了断点才会暂停。

### 能在 Jupyter notebook 里用吗？

能！任何支持终端的 Python 环境都可以。

## 准备好像高手一样调试了吗？

调用 `agent.auto_debug()`，开始探索吧！

提示会一步步带着你走，什么都不用背。🔍
