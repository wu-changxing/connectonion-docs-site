---
title: "AI エージェントの対話式デバッグ | ConnectOnion"
description: "AI エージェントをコードと同じようにデバッグできます。ブレークポイントで止め、状態を調べ、変数を書き換えて、「もしこうだったら」を試せます。"
heading: "対話式デバッグ"
lead: "AI エージェントをコードと同じようにデバッグできます。ブレークポイントで止め、状態を調べ、変数を書き換えて、「もしこうだったら」を試せます。"
source: "4c4da9bdf8c1"
anchors: ["60-second-quick-start","the-interactive-menu","method-1-arrow-keys-beginner-friendly","method-2-shortcuts-power-user","available-features","continue-execution","edit-variables-python-repl","ask-why-the-agent-chose-this-tool","complete-user-journey","best-practices","1-strategic-xray-placement","2-test-edge-cases-in-python-mode","when-to-use","perfect-for","not-for","frequently-asked-questions","how-do-i-continue-execution","can-i-still-use-agentinput-directly","is-this-slow","works-in-jupyter-notebooks","ready-to-debug-like-a-pro"]
---

機能の状況

**利用できるもの：** 実行の続行、変数の編集（Python REPL）、ツールを選んだ理由、終了、ソースの表示

**いちばん大事なこと：** 矢印キーでメニューを移動するか、`c` を押して続行します。始めるのに必要な知識はこれだけです。

## 60 秒クイックスタート

調べたいツールに `@xray` を付けて、`agent.auto_debug()` を呼び出します。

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
    Why this tool? 🤔          [w]
    Quit debugging 🚫          [q]
>
```

## 対話式メニュー

`@xray` のブレークポイントに来るたびに、次のメニューが表示されます。

```
What do you want to do?
  → Continue execution 🚀       [c or Enter]
    Edit values 🔍             [e]
    Why this tool? 🤔          [w]
    Quit debugging 🚫          [q]
>
```

### 方法 1：矢印キー（初心者向け）

- ↑ ↓ 選択を上下に移動
- Enter ハイライトされた項目を選択

### 方法 2：ショートカット（上級者向け）

- `c` 実行を続ける
- `e` 変数を編集する
- `w` ツールを選んだ理由を聞く
- `q` デバッグを終了する

**どちらの方法でも結果はまったく同じです。** 使いやすいほうを選んでください。

## 利用できる機能

### 実行を続ける

利用可能

最もよく使う操作です。`c` か `Enter` を押すと続行します。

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

### 変数を編集する（Python REPL）

利用可能

変数を書き換えて「もしこうだったら」を試せます。すべての変数にアクセスできる、完全な Python REPL です。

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

**どんな状況も試せます：** 空の結果、大きなデータセット、エラー、境界値など、変数を書き換えるだけで、エージェントがどう対応するかを確かめられます。

### そのツールを選んだ理由を聞く

`w` を押します。モデルがプロンプト、引数、結果を読み、選んだ理由を説明します。モデルのクレジットを使います。

## デバッグの流れを通して見る

デバッグセッションを最初から最後までたどってみましょう。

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
    Why this tool? 🤔          [w]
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

## ベストプラクティス

### 1. @xray を付ける場所を選ぶ

`@xray` を付けるとよいもの：

- API 呼び出しとデータベース操作
- 複雑なビジネスロジック
- よく失敗するツールや、重要な副作用のあるツール

単純なユーティリティや純粋関数には不要です。

### 2. Python モードで境界値を試す

>>> # Empty results >>> result = [] >>> # Large dataset >>> result = [item for item in range(10000)] >>> # Error responses >>> result = {"error": "API timeout", "retry_after": 60} >>> # Unicode/special characters >>> result = {"name": "用户名", "emoji": "🎉"}

**タイムトラベルデバッグ：** 変数を 1 つ変えるだけで、エージェント全体の振る舞いの変化を確かめられます。

## 使いどころ

### 向いている場面

- ✓ 開発：エージェントを作って試す
- ✓ デバッグ：予想外の振る舞いを見つける
- ✓ 学習：エージェントの判断を理解する
- ✓ 境界値のテスト：「もしこうだったら」を試す
- ✓ プロンプトエンジニアリング：うまくいく書き方を探す

### 向いていない場面

- ✗ 本番環境：人の操作が必要です
- ✗ 自動テスト：代わりにアサーションを使ってください
- ✗ CI/CD パイプライン：非対話では動きません
- ✗ 単純なスクリプト：基本的なタスクには大げさです

## よくある質問

### 実行を続けるには？

メニューで 'c' か Enter を押すか、どのモードでも '/continue' と入力します。

### agent.input() をそのまま使ってもいい？

はい。.auto_debug() は任意です。対話式デバッグが必要なときだけ使ってください。

### 遅くなる？

いいえ。実行速度は変わりません。止まるのはブレークポイントだけです。

### Jupyter ノートブックで使える？

はい。ターミナルに対応した Python 環境なら、どこでも動きます。

## プロのようにデバッグする準備はできましたか？

`agent.auto_debug()` を呼び出して、試してみてください。

ヒントが案内してくれるので、何も暗記する必要はありません。🔍
