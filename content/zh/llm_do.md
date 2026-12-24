---
title: "llm_do()：Python 单次调用 LLM | ConnectOnion"
description: "llm_do() 只调用一次 LLM，不用创建完整的智能体。适合分类、提取和生成任务，支持结构化输出、所有服务商和 co/ 托管 key。"
heading: "单次 LLM 调用"
lead: "直接调用 LLM，可以选择结构化输出。用统一的接口支持 OpenAI、Google Gemini 和 Anthropic 模型。"
source: "2839bdcd3959"
anchors: ["quick-start","with-structured-output","real-examples","extract-data-from-text","use-custom-prompts","quick-analysis-tool","supported-models","structured-output-compatibility","parameters","what-you-get","common-patterns","data-extraction","quick-decisions","format-conversion","validation","tips","comparison-with-agent","error-handling","next-steps","learn-about-agents","explore-tools","see-xray"]
---

## 快速开始

```python
from connectonion import llm_do

# OpenAI (default)
answer = llm_do("What's 2+2?")
print(answer)

# Google Gemini
answer = llm_do("What's 2+2?", model="gemini-3.7-flash")

# Anthropic Claude
answer = llm_do("What's 2+2?", model="claude-haiku-4-5")
```

```text
>>> answer = llm_do("What's 2+2?")
>>> print(answer)
4
```

就这样！一个函数，跨多个服务商完成任何 LLM 任务。

## 结构化输出

```python
from pydantic import BaseModel

class Analysis(BaseModel):
    sentiment: str
    confidence: float
    keywords: list[str]

result = llm_do(
    "I absolutely love this product! Best purchase ever!",
    output=Analysis
)
print(result.sentiment)
print(result.confidence)
print(result.keywords)
```

```text
>>> print(result.sentiment)
'positive'
>>> print(result.confidence)
0.98
>>> print(result.keywords)
['love', 'best', 'ever']
```

## 实际示例

### 从文本里提取数据

```python
from pydantic import BaseModel

class Invoice(BaseModel):
    invoice_number: str
    total_amount: float
    due_date: str

invoice_text = """
Invoice #INV-2024-001
Total: $1,234.56
Due: January 15, 2024
"""

invoice = llm_do(invoice_text, output=Invoice)
print(invoice.total_amount)
```

```text
>>> print(invoice.total_amount)
1234.56
```

### 使用自定义提示词

```python
# With prompt file
summary = llm_do(
    long_article,
    system_prompt="prompts/summarizer.md"  # Loads from file
)

# With inline prompt
translation = llm_do(
    "Hello world",
    system_prompt="You are a translator. Translate to Spanish only."
)
print(translation)
```

```text
>>> print(translation)
Hola mundo
```

### 快速分析工具

```python
def analyze_feedback(text: str) -> str:
    """Analyze customer feedback with structured output."""

    class FeedbackAnalysis(BaseModel):
        category: str  # bug, feature, praise, complaint
        priority: str  # high, medium, low
        summary: str
        action_required: bool

    analysis = llm_do(text, output=FeedbackAnalysis)

    if analysis.action_required:
        return f"🚨 {analysis.priority.upper()}: {analysis.summary}"
    return f"📝 {analysis.category}: {analysis.summary}"

# Use in an agent
from connectonion import Agent
agent = Agent("support", tools=[analyze_feedback])
```

```text
>>> result = analyze_feedback("The app crashes when I try to upload files!")
>>> print(result)
🚨 HIGH: Application crashes during file upload process
```

## 支持的模型

```python
# OpenAI models
llm_do("Hello", model="gpt-5")
llm_do("Hello", model="gpt-5-mini")
llm_do("Hello", model="gpt-5-nano")

# Google Gemini models
llm_do("Hello", model="gemini-3.7-flash")
llm_do("Hello", model="gemini-3-pro-preview")

# Anthropic Claude models
llm_do("Hello", model="claude-sonnet-4-5")
llm_do("Hello", model="claude-haiku-4-5")
llm_do("Hello", model="claude-opus-4-5")
```

```text
>>> llm_do("Hello", model="gpt-5")
'Hello! How can I assist you today?'

>>> llm_do("Hello", model="gemini-3.7-flash")
'Hello there! How can I help you?'

>>> llm_do("Hello", model="claude-haiku-4-5")
'Hello! How may I assist you today?'
```

## 结构化输出的兼容性

用 `output=` 传 Pydantic 模型时，注意各服务商的兼容性差异：

| 服务商 | 结构化输出支持 |
| --- | --- |
| **OpenAI** | 所有模型 |
| **Google Gemini** | 所有模型 |
| **Anthropic Claude** | 仅 4.5/4.1 系列（claude-sonnet-4-5、claude-opus-4-5、claude-opus-4-1、claude-haiku-4-5） |

**注意**：旧版 Claude 模型（claude-sonnet-4、claude-opus-4）**不支持**结构化输出。需要结构化输出时，请用 Claude 4.5 或 4.1 系列。

```python
from pydantic import BaseModel

class Answer(BaseModel):
    result: int

# Works with all providers
llm_do("What is 2+2?", output=Answer, model="co/gpt-4o-mini")       # ✅
llm_do("What is 2+2?", output=Answer, model="co/gemini-3.7-flash")  # ✅
llm_do("What is 2+2?", output=Answer, model="co/claude-sonnet-4-5") # ✅

# Legacy Claude models do NOT support structured output
# llm_do("What is 2+2?", output=Answer, model="co/claude-sonnet-4-5") # ❌
```

```text
>>> llm_do("What is 2+2?", output=Answer, model="co/claude-sonnet-4-5")
Answer(result=4)
```

## 参数

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `input` | str | 必填 | 输入的文本/问题 |
| `output` | BaseModel | None | 用于结构化输出的 Pydantic 模型 |
| `prompt` | str\|Path | None | 系统提示词（字符串或文件路径） |
| `model` | str | "co/gemini-3.7-flash" | 使用的模型（支持 OpenAI、Gemini、Claude） |
| `temperature` | float | 0.1 | 随机性（0=确定，2=有创意） |

## 你会得到

- 单次执行：只调用一轮 LLM，没有循环
- 类型安全：配合 Pydantic，IDE 有完整的自动补全
- 灵活的提示词：行内字符串或外部文件
- 合理的默认值：快速模型，低 temperature
- 清楚的错误：出问题时给出明确的提示

## 常见模式

### 数据提取

```python
from pydantic import BaseModel

class Person(BaseModel):
    name: str
    age: int
    occupation: str

person = llm_do("John Doe, 30, software engineer", output=Person)
print(f"Name: {person.name}")
print(f"Age: {person.age}")
print(f"Job: {person.occupation}")
```

```text
>>> print(f"Name: {person.name}")
Name: John Doe
>>> print(f"Age: {person.age}")
Age: 30
>>> print(f"Job: {person.occupation}")
Job: software engineer
```

### 快速判断

```python
is_urgent = llm_do("Customer says: My server is down!")
if "urgent" in is_urgent.lower():
    escalate()
```

```text
>>> is_urgent = llm_do("Customer says: My server is down!")
>>> print(is_urgent)
This appears to be an urgent issue that requires immediate attention.
```

### 格式转换

```python
class JSONData(BaseModel):
    data: dict

json_result = llm_do("Convert to JSON: name=John age=30", output=JSONData)
print(json_result.data)
```

```text
>>> print(json_result.data)
{'name': 'John', 'age': 30}
```

### 校验

```python
def validate_input(user_text: str) -> bool:
    result = llm_do(
        f"Is this valid SQL? Reply yes/no only: {user_text}",
        temperature=0  # Maximum consistency
    )
    return result.strip().lower() == "yes"
```

```text
>>> validate_input("SELECT * FROM users WHERE id = 1")
True
>>> validate_input("DROP TABLE; DELETE everything")
False
```

## 小技巧

1. **用较低的 temperature（0-0.3），结果更稳定**
2. **在提示词里给出示例，准确率更高**
3. **凡是结构化的内容，都用 Pydantic 模型**
4. **把提示词存成文件，方便重复使用**

## 与 Agent 对比

| 特性 | llm_do() | Agent() |
| --- | --- | --- |
| 用途 | 单次调用 | 多步流程 |
| 工具 | 不支持 | 支持 |
| 迭代次数 | 始终为 1 | 最多 max_iterations 次 |
| 状态 | 无状态 | 保留历史 |
| 最适合 | 快速任务 | 复杂的自动化 |

```python
# Use llm_do() for simple tasks
answer = llm_do("What's the capital of France?")

# Use Agent for multi-step workflows
agent = Agent("assistant", tools=[search, calculate])
result = agent.input("Find the population and calculate density")
```

```text
>>> answer = llm_do("What's the capital of France?")
>>> print(answer)
The capital of France is Paris.

>>> result = agent.input("Find the population and calculate density")
>>> print(result)
I'll help you find the population and calculate the density. Let me search for the current data...
```

## 错误处理

```python
from connectonion import llm_do
from pydantic import ValidationError

try:
    result = llm_do("Analyze this", output=ComplexModel)
except ValidationError as e:
    print(f"Output didn't match model: {e}")
except Exception as e:
    print(f"LLM call failed: {e}")
```

```text
>>> try:
...     result = llm_do("Analyze this", output=ComplexModel)
... except ValidationError as e:
...     print(f"Output didn't match model: {e}")
Output didn't match model: 2 validation errors for ComplexModel...
```

## 接下来

### 了解智能体

用于多步流程

### 了解工具

用于扩展智能体

### 查看 @xray

用于调试
