---
title: "Python の未捕捉例外を AI で自動デバッグ | ConnectOnion"
description: "auto_debug_exception() を有効にすると、未捕捉のクラッシュ、raise された例外、失敗したアサーションについて、実行時の変数を調べて原因を分析します。"
heading: "例外の自動デバッグ"
lead: "未捕捉の例外を実行時の状態から調べる AI デバッガーです"
source: "6ef76ed44739"
anchors: ["quick-start","when-this-crashes-the-ai-will","what-makes-this-special","live-runtime-access","verified-solutions","precise-analysis","runtime-inspection-tools","executeinframecode","inspectobjectname","testfixoriginal-fixed","validateassumptionhypothesis","tracevariablevarname","real-world-examples","1-empty-collection-crash","2-nested-dictionary-access","3-debugging-logic-errors-with-assert","what-it-debugs","debugs-these","doesnt-debug-these","configuration","choose-ai-model","disable-temporarily","philosophy"]
---

デバッグの対象は未捕捉の例外だけです

この機能が働くのは、クラッシュ、raise された例外、失敗したアサーションといった未捕捉の例外だけです。クラッシュしない論理エラーは、`raise` か `assert` を使って例外に変えてください。

## クイックスタート

AI デバッグまで 30 秒

1 行で有効になります。クラッシュすると AI が自動で分析します。

```python
from connectonion import auto_debug_exception

# Enable AI debugging for exceptions
auto_debug_exception()

# Your code - any uncaught exception triggers AI analysis
data = {"users": []}
average = sum(u["age"] for u in data["users"]) / len(data["users"])  # Crashes!
```

### クラッシュしたときに AI がすること

- まず通常の Python のトレースバックを表示する
- クラッシュした場所のコンテキストでコードを実行し、何が起きたかを把握する
- 実際のデータで修正案を試す
- コピーして貼り付けられる、動く解決策を示す

## 何が特別なのか

### 実行中の状態に直接アクセス

AI はコードを読むだけではありません。クラッシュした時点の実際の状態にアクセスできます。手元の変数を使って任意の Python の式を実行し、問題を引き起こした実際の値を確認できます。

### 検証済みの解決策

どの修正案も、提案する前に実際のデータで試されます。「これで直るかもしれない」ではなく、そのデータで本当に動くと確かめられた解決策だけが示されます。

### 正確な分析

AI はデータ構造を調べ、型を確認し、仮説を検証し、コールスタックをたどって変数を追跡し、根本原因を見つけます。

## 実行時の調査ツール

AI は、クラッシュした状態を調べるための強力なツールを使えます。

### execute_in_frame(code)

例外が起きたコンテキストで任意の Python コードを実行します。変数の確認、式のテスト、状態の調査ができます。

### inspect_object(name)

オブジェクトを詳しく調べます。型、属性、メソッド、値を確認できます。

### test_fix(original, fixed)

修正案を提案する前に、実行時の実際のデータで試します。

### validate_assumption(hypothesis)

クラッシュしたコンテキストでコードを実行し、原因についての仮説を検証します。

### trace_variable(var_name)

クラッシュに至るまでのコールスタックで、変数の値がどう変わったかを確認します。

## 実際の例

### 1. 空のコレクションによるクラッシュ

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

AI による実行時デバッグの分析：

わかったこと：

- 実行：len(scores) → 0
- 実行：sum(scores) → 0
- 0/0 の除算が ZeroDivisionError を引き起こす
- 追加の確認：max([]) は ValueError を発生させる

失敗した理由：

リストが空のため、ゼロ除算が起き、max()/min() も失敗します

検証済みの修正（実際のデータで確認）：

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

### 2. ネストした辞書へのアクセス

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

AI による実行時デバッグの分析：

わかったこと：

- 実行：response['data']['user'].keys() → ['profile']
- 足りないキー：'settings' が user の辞書にない
- 使えるもの：'profile' だけが存在する

検証済みの修正：

```python
# Use .get() with default value
theme = response.get('data', {}).get('user', {}).get('settings', {}).get('theme', 'light')

# Or check existence first
if 'settings' in response['data']['user']:
    theme = response['data']['user']['settings']['theme']
else:
    theme = 'light'  # Default
```

### 3. assert で論理エラーをデバッグする

クラッシュしない論理エラーには、`assert` を使って AI デバッグを起動します。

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

💡 上級者向けのヒント：

`assert` 文を使うと、論理エラーや AI の誤った出力を見つけられます。アサーションが失敗すると auto_debug_exception が起動し、実行時の状態にすべてアクセスして、何が間違っていたのかを調べてくれます。

## デバッグの対象

### 対象になるもの

- ✓ クラッシュ：KeyError、TypeError、ZeroDivisionError など
- ✓ raise された例外：raise ValueError("invalid")
- ✓ 失敗したアサーション：assert x > 0, "must be positive"
- ✓ sys.excepthook に届く未捕捉の例外すべて

### 対象にならないもの

- ✗ 例外を発生させない論理エラー
- ✗ 誤った出力（正しいかどうかを assert で確かめていない場合）
- ✗ 性能の問題（遅いが正常に動くコード）
- ✗ 無限ループ（例外がいつまでも発生しないコード）

解決策：

論理エラーをデバッグするには、`raise` か `assert` を使って例外に変えます。すると auto_debug_exception が起動し、実行時の調査にもとづく AI の分析が得られます。

## 設定

### AI モデルを選ぶ

```python
# Default: o4-mini (fast and cheap)
auto_debug_exception()

# Use a more powerful model
auto_debug_exception(model="gpt-4o")

# Use Claude for complex analysis
auto_debug_exception(model="claude-sonnet-4")
```

### 一時的に無効にする

環境変数を設定すると無効になります。

```bash
# In your .env file
CONNECTONION_AUTO_DEBUG=false

# Or in terminal
export CONNECTONION_AUTO_DEBUG=false
```

## 設計思想

もう推測は要りません。検証済みの解決策が手に入ります。

従来のデバッグツールは、*何が*クラッシュしたかを示します。ConnectOnion は、*なぜ*クラッシュしたのか、*どう*直せばよいのかを、実際のデータで試したうえで示します。

AI は、プログラムの実行時の状態に直接アクセスできます。コードを実行し、オブジェクトを調べ、修正案を提案する前に試します。どの解決策も、そのデータで動くことを確認済みです。

クラッシュから解決まで、わずか数秒です。
