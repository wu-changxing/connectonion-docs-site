---
title: "llm_do()：LLM を 1 回だけ呼び出す Python 関数 | ConnectOnion"
description: "llm_do() は、エージェントを作らずに LLM を 1 回だけ呼び出します。分類、抽出、生成に使えます。構造化出力、すべてのプロバイダー、co/ のマネージドキーに対応しています。"
heading: "LLM を 1 回だけ呼び出す"
lead: "LLM を直接呼び出し、必要なら構造化出力も受け取れます。OpenAI、Google Gemini、Anthropic のモデルを共通のインターフェースで使えます。"
source: "2839bdcd3959"
anchors: ["quick-start","with-structured-output","real-examples","extract-data-from-text","use-custom-prompts","quick-analysis-tool","supported-models","structured-output-compatibility","parameters","what-you-get","common-patterns","data-extraction","quick-decisions","format-conversion","validation","tips","comparison-with-agent","error-handling","next-steps","learn-about-agents","explore-tools","see-xray"]
---

## クイックスタート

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

これだけです。関数 1 つで、複数のプロバイダーのどんな LLM タスクもこなせます。

## 構造化出力を使う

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

## 実際の例

### テキストからデータを抽出する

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

### 独自のプロンプトを使う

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

### 手早い分析ツール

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

## 対応するモデル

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

## 構造化出力の対応状況

Pydantic モデルで `output=` を使うときは、プロバイダーによって対応が異なることに注意してください。

| プロバイダー | 構造化出力への対応 |
| --- | --- |
| **OpenAI** | すべてのモデル |
| **Google Gemini** | すべてのモデル |
| **Anthropic Claude** | 4.5/4.1 シリーズのみ（claude-sonnet-4-5、claude-opus-4-5、claude-opus-4-1、claude-haiku-4-5） |

**注意：** 旧モデルの Claude（claude-sonnet-4、claude-opus-4）は構造化出力に対応していません。構造化出力が必要なタスクには、Claude 4.5 または 4.1 シリーズを使ってください。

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

## パラメーター

| パラメーター | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `input` | str | 必須 | 入力するテキストや質問 |
| `output` | BaseModel | None | 構造化出力用の Pydantic モデル |
| `prompt` | str\|Path | None | システムプロンプト（文字列またはファイルパス） |
| `model` | str | "co/gemini-3.7-flash" | 使うモデル（OpenAI、Gemini、Claude に対応） |
| `temperature` | float | 0.1 | ランダムさ（0=決定的、2=創造的） |

## 特長

- 1 回だけの実行：LLM とのやり取りは 1 往復で、ループなし
- 型安全：Pydantic により IDE の自動補完がすべて効く
- 柔軟なプロンプト：インラインの文字列でも外部ファイルでもよい
- 賢いデフォルト：高速なモデルと低い temperature
- わかりやすいエラー：問題が起きたときに明確なメッセージが出る

## よくあるパターン

### データの抽出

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

### すばやい判断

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

### 形式の変換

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

### 検証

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

## ヒント

1. 1.**安定した結果が欲しいときは、低い temperature（0〜0.3）を使う**
2. 2.**精度を上げるには、プロンプトに例を入れる**
3. 3.**構造化したいものには Pydantic モデルを使う**
4. 4.**使い回せるよう、プロンプトをファイルに保存しておく**

## Agent との比較

| 項目 | llm_do() | Agent() |
| --- | --- | --- |
| 目的 | 1 回だけの呼び出し | 手順の多いワークフロー |
| ツール | なし | あり |
| イテレーション | 常に 1 回 | max_iterations まで |
| 状態 | ステートレス | 履歴を保持 |
| 向いている用途 | すぐ終わるタスク | 複雑な自動化 |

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

## エラー処理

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

## 次のステップ

### エージェントについて学ぶ

手順の多いワークフローに

### ツールを見る

エージェントを拡張するとき

### @xray を見る

デバッグするとき
