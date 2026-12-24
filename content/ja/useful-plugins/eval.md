---
title: "eval：AI エージェントの評価とデバッグ | ConnectOnion"
description: "eval プラグインを追加すると、エージェントの開発中にタスクの結果を評価し、プロンプトとツールの動作を確認できます。"
heading: "eval"
lead: "エージェントのプロンプトとツールをデバッグし、テストします"
source: "5aed505e096b"
anchors: ["what-it-does","generate-expected-afteruserinput","evaluate-oncomplete","quick-start","combined-with-react","one-evaluation-per-turn","how-it-works","1-generate-expected","2-evaluate-completion","events-used","use-cases","source"]
---

評価は、有効にしたときだけ行われます。通常の `co ai` のセッションでは、直近のデバッグ用に上限付きの記録を残しますが、採点のための呼び出しはしません。完了の採点を有効にするには、`co ai --eval` を使います。

## 機能

`eval` プラグインは、開発中のエージェントのデバッグに役立ちます。

### 期待される結果の生成（after_user_input）

ユーザーのターンごとに 1 回、本来どうなるべきかを生成します。そのターンについて別のプラグインがすでに設定している場合は生成しません。

### 評価（on_complete）

エージェントが終わった後、タスクが本当に完了したかを評価します。

## クイックスタート

```python
from connectonion import Agent
from connectonion.useful_plugins import eval

def calculate(expression: str) -> str:
    """Calculate a math expression."""
    return str(eval(expression))

agent = Agent("assistant", tools=[calculate], plugins=[eval])

agent.input("What is 25 * 4?")
```

```text
[Expected: Should calculate 25 * 4 and return 100]
[Tool: calculate("25 * 4")]
Result: 100
/evaluating...
✓ Task complete: Calculated 25 * 4 = 100, which matches the expected result.
```

カスタマイズしたいときは、[`co copy eval`](/cli) を実行すると、編集できるコピーが手に入ります。

## re_act と組み合わせる

意図の把握と振り返りには `re_act` を使い、完了したターンの判定は `eval` に独立して任せます。

```python
from connectonion import Agent
from connectonion.useful_plugins import re_act, eval

agent = Agent("assistant", tools=[search], plugins=[re_act, eval])

agent.input("Search for Python tutorials")
# re_act: Understands the request and reflects after tools
# eval: Generates this turn's expected outcome and evaluates completion
```

## 評価は 1 ターンに 1 回

続きから再開したセッションでは、以前のメッセージとトレースが会話の文脈として残ります。評価の根拠はもっと狭い範囲に限られます。現在のターンの `user_input` の項目から始まり、そのターンのツールの結果と最終応答だけを含みます。

期待される結果と判定も、ユーザーの新しい入力のたびに更新されます。そのため、以前の依頼で使ったツールが、次の依頼の誤った合格や不合格の原因になることはありません。

## 仕組み

### 1. 期待される結果を生成する

```python
@after_user_input
def generate_expected(agent):
    # Eval first refreshes its transient state for this Agent turn.
    # Preserve an expected outcome another plugin set for this turn.
    if agent.current_session.get('expected'):
        return

    user_prompt = agent.current_session.get('user_prompt', '')
    tool_names = agent.tools.names()

    expected = llm_do(
        f"User request: {user_prompt}\nTools: {tool_names}\nWhat should happen?",
        model="co/gemini-3.7-flash"
    )

    agent.current_session['expected'] = expected
```

### 2. 完了したかを評価する

```python
@on_complete
def evaluate_completion(agent):
    user_prompt = agent.current_session.get('user_prompt', '')
    result = agent.current_session.get('result', '')
    expected = agent.current_session.get('expected', '')
    trace = current_turn_trace(agent)

    # Summarize actions taken
    actions = [f"- {t['name']}: {t['result'][:100]}"
               for t in trace if t['type'] == 'tool_result']

    evaluation = llm_do(
        f"Request: {user_prompt}\nExpected: {expected}\n"
        f"Actions: {actions}\nResult: {result}\n"
        f"Is this complete?",
        model="co/gemini-3.7-flash"
    )

    agent.current_session['evaluation'] = evaluation
    agent.logger.print(f"✓ {evaluation}")
```

## 使うイベント

| イベント | ハンドラー | 目的 |
| --- | --- | --- |
| `after_user_input` | generate_expected | 期待される結果を設定する |
| `on_complete` | evaluate_completion | タスクが完了したかを評価する |

## 使いどころ

- **開発：** エージェントがタスクを正しく完了するかを確かめる
- **テスト：** エージェントの応答を自動で評価する
- **デバッグ：** ツールの使い方の不足や誤りを見つける

## ソース

`connectonion/useful_plugins/eval.py`

```python
# The plugin is just a list of event handlers
eval = [generate_expected, evaluate_completion]
```
