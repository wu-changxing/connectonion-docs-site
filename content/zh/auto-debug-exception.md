---
title: "用 AI 自动调试 Python 未捕获异常 | ConnectOnion"
description: "启用 auto_debug_exception()，查看运行时变量，分析未捕获的崩溃、主动抛出的异常和失败的断言。"
heading: "异常自动调试"
lead: "专门处理未捕获异常的 AI 调试器，可以检查运行时状态"
source: "6ef76ed44739"
anchors: ["quick-start","when-this-crashes-the-ai-will","what-makes-this-special","live-runtime-access","verified-solutions","precise-analysis","runtime-inspection-tools","executeinframecode","inspectobjectname","testfixoriginal-fixed","validateassumptionhypothesis","tracevariablevarname","real-world-examples","1-empty-collection-crash","2-nested-dictionary-access","3-debugging-logic-errors-with-assert","what-it-debugs","debugs-these","doesnt-debug-these","configuration","choose-ai-model","disable-temporarily","philosophy"]
---

只调试未捕获的异常

这个功能只对未捕获的异常起作用，包括崩溃、主动抛出的异常和失败的断言。如果是不会崩溃的逻辑错误，请用 `raise` 或 `assert` 把它变成异常。

## 快速开始

30 秒用上 AI 调试

一行代码启用。程序崩溃时，AI 会自动分析。

```python
from connectonion import auto_debug_exception

# Enable AI debugging for exceptions
auto_debug_exception()

# Your code - any uncaught exception triggers AI analysis
data = {"users": []}
average = sum(u["age"] for u in data["users"]) / len(data["users"])  # Crashes!
```

### 程序崩溃时，AI 会：

- 先显示正常的 Python traceback
- 在崩溃的上下文里执行代码，弄清发生了什么
- 用你的真实数据测试可能的修复方法
- 给出可以直接复制粘贴的可用方案

## 特别之处

### 访问实时的运行时状态

AI 不只是读你的代码，它还能访问崩溃那一刻真实的运行时状态。它可以用你的变量执行任何 Python 表达式，看到引发问题的真实值。

### 验证过的方案

每个修复在推荐给你之前，都用你的真实数据测试过。不再是“这个也许行”，只给出在你的数据上确实有效的方案。

### 精准分析

AI 可以探查你的数据结构、检查类型、验证假设，并沿着调用栈追踪变量，找到根本原因。

## 运行时检查工具

AI 可以用这些强大的工具来调查崩溃时的状态：

### execute_in_frame(code)

在异常的上下文里运行任何 Python 代码：检查变量、测试表达式、探查状态。

### inspect_object(name)

深入查看任何对象的类型、属性、方法和值。

### test_fix(original, fixed)

把可能的修复推荐给你之前，先用真实的运行时数据测试。

### validate_assumption(hypothesis)

在崩溃的上下文里运行代码，验证关于崩溃原因的假设。

### trace_variable(var_name)

查看在导致崩溃的调用栈里，变量的值是怎么变化的。

## 真实案例

### 1. 空集合导致崩溃

```python
from connectonion import auto_debug_exception
auto_debug_exception()

def calculate_metrics(scores):
    return {
        'average': sum(scores) / len(scores),  # Crashes if empty!
        'maximum': max(scores),
        'minimum': min(scores)
    }

result = calculate_metrics([])  # 💥 Multiple issues!
```

AI 运行时调试分析：

我发现：

- 执行：len(scores) → 0
- 执行：sum(scores) → 0
- 0/0 这个除法引发了 ZeroDivisionError
- 另外测试：max([]) 会引发 ValueError

失败原因：

空列表导致除以零，也让 max()/min() 失败

验证过的修复（已用你的数据测试）：

```python
def calculate_metrics(scores):
    if not scores:
        return {
            'average': 0,
            'maximum': None,
            'minimum': None
        }
    return {
        'average': sum(scores) / len(scores),
        'maximum': max(scores),
        'minimum': min(scores)
    }
```

### 2. 访问嵌套字典

```python
from connectonion import auto_debug_exception
auto_debug_exception()

# API response with unexpected structure
response = {
    'data': {
        'user': {
            'profile': {'name': 'Alice'}
            # Missing 'settings' key!
        }
    }
}

# Try to access nested key
theme = response['data']['user']['settings']['theme']  # 💥 KeyError!
```

AI 运行时调试分析：

我发现：

- 执行：response['data']['user'].keys() → ['profile']
- 缺少的键：user 字典里没有 'settings'
- 可用的键：只有 'profile'

验证过的修复：

```python
# Use .get() with default value
theme = response.get('data', {}).get('user', {}).get('settings', {}).get('theme', 'light')

# Or check existence first
if 'settings' in response['data']['user']:
    theme = response['data']['user']['settings']['theme']
else:
    theme = 'light'  # Default
```

### 3. 用 assert 调试逻辑错误

对于不会崩溃的逻辑错误，用 `assert` 触发 AI 调试：

```python
from connectonion import auto_debug_exception, Agent
auto_debug_exception()

# Create a sentiment analyzer
agent = Agent("sentiment", system_prompt="Analyze sentiment. Return ONLY 'positive', 'negative', or 'neutral'.")

text = "This product is terrible!"
result = agent.input(text)

# Validate output with assertion
valid_sentiments = ["positive", "negative", "neutral"]
actual = result.strip().lower()

assert actual in valid_sentiments, f"Invalid sentiment: '{actual}'"
assert actual == "negative", f"Wrong sentiment for '{text}': got '{actual}'"  # 💥 Triggers if wrong!
```

💡 小技巧：

用 `assert` 语句捕捉逻辑错误和错误的 AI 输出。断言失败时，auto_debug_exception 会启动，并凭借完整的运行时访问权限帮你弄清哪里出了错。

## 能调试什么

### 能调试

- ✓ 崩溃：KeyError、TypeError、ZeroDivisionError 等
- ✓ 主动抛出的异常：raise ValueError("invalid")
- ✓ 失败的断言：assert x > 0, "must be positive"
- ✓ 任何到达 sys.excepthook 的未捕获异常

### 不能调试

- ✗ 不抛出异常的逻辑错误
- ✗ 错误的输出（除非你用断言检查它是否正确）
- ✗ 性能问题（代码能正常运行，但很慢）
- ✗ 无限循环（代码始终不抛出异常）

解决办法：

要调试逻辑错误，用 `raise` 或 `assert` 把它变成异常。这样会触发 auto_debug_exception，得到带运行时检查的 AI 分析。

## 配置

### 选择 AI 模型

```python
# Default: o4-mini (fast and cheap)
auto_debug_exception()

# Use a more powerful model
auto_debug_exception(model="gpt-4o")

# Use Claude for complex analysis
auto_debug_exception(model="claude-sonnet-4")
```

### 临时禁用

设置环境变量来禁用：

```bash
# In your .env file
CONNECTONION_AUTO_DEBUG=false

# Or in terminal
export CONNECTONION_AUTO_DEBUG=false
```

## 设计理念

不再靠猜，拿到验证过的方案。

传统调试工具告诉你*什么*崩溃了。我们告诉你*为什么*崩溃，以及*怎么*修复，而且用你的真实数据测试过。

AI 能实时访问程序的运行时状态，可以先执行代码、检查对象、测试修复，再给出建议。每个方案都验证过，确认在你的数据上有效。

从崩溃到解决，只要几秒。
