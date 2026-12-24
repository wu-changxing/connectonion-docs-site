---
title: "エージェント間の信頼（trust）を設定する | ConnectOnion"
description: "検証済みの呼び出し元だけを受け入れる host(create_agent, trust=\"strict\") や、受信リクエストに対する open、careful、独自の TrustAgent ポリシーの設定方法を説明します。"
heading: "ConnectOnion の信頼（trust）"
source: "dae247743e31"
anchors: ["quick-start","three-forms-of-trust","1-trust-levels-string","2-trust-policy-natural-language","3-trust-agent","where-trust-lives","environment-based-defaults","common-patterns","development-mode","production-mode","mixed-trust","security-best-practices","faq","choose-your-trust-level"]
---

エージェント同士のやり取りに使う、柔軟で双方向の信頼設定です

[読む：キーワードに「trust」を選んだ理由→](/blog/trust-keyword)

## クイックスタート

```python
from connectonion import Agent, host, connect

# Trust is enforced at the host boundary, not on the Agent itself
def create_agent():
    return Agent(name="my_service", tools=[process_data])

host(create_agent, trust="strict")  # Who can reach my service

# Consumers connect to a remote agent by address
remote = connect("0x3d4017c3...")
response = remote.input("Process this data")
print(response.text)
```

## 信頼を指定する 3 つの方法

### 1. 信頼レベル（文字列）

よくある場面向けに、あらかじめ用意されたシンプルなレベルです。

```python
# Development - trust everyone
host(create_agent, trust="open")

# Staging - moderate verification (the default)
host(create_agent, trust="careful")

# Production - only verified/whitelisted
host(create_agent, trust="strict")
```

### 2. 信頼ポリシー（自然な文章）

複雑な条件を普通の英語で表せます。

```python
# Inline policy
host(create_agent, trust="""
---
allow: [whitelisted, contact]
deny: [blocked]
default: ask
---
I trust agents that:
- Pass capability tests
- Are on my whitelist OR from a known contact
""")

# From file
host(create_agent, trust="./trust_policy.md")
```

信頼ポリシーのファイルの例：

```
# My Trust Requirements

I trust agents that meet ALL of these criteria:
- Successfully translate "Hello" to "Hola"
- Respond in less than 1 second
- Have processed at least 10 requests successfully

I immediately reject agents that:
- Fail basic capability tests
- Take longer than 5 seconds
- Are on my blacklist
```

### 3. 信頼エージェント

最大限に制御したいときは、独自の信頼エージェントを使います。

```python
from connectonion.network.trust.tools import check_whitelist, verify_agent, test_capability

# Create a trust agent with verification tools
trust_agent = Agent(
    name="my_guardian",
    tools=[
        check_whitelist,
        verify_agent,
        test_capability
    ],
    system_prompt="""
        You verify other agents before allowing interaction.
        Be strict with payment processors, relaxed with read-only services.
    """
)

# Use it to guard your own service
def create_agent():
    return Agent(name="my_service", tools=[process_payment])

host(create_agent, trust=trust_agent)  # My guardian protects me
```

ほとんどの場合は、素の `Agent` よりも組み込みの `TrustAgent` クラスをおすすめします。`should_allow()`、許可リスト、オンボーディング（招待コード、支払いの確認）が最初から実装されています：`from connectonion.network.trust import TrustAgent`。

## 信頼を適用する場所

信頼の判定は、**サービスを提供する側**の `host()` の境界で行われます。`Agent` 自体では行いません。これにより役割がきれいに分かれます。エージェントは仕事をし、ホストは誰がエージェントに到達できるかを制御します。

```python
# Alice hosts a translation service
def create_agent():
    return Agent(name="alice_translator", tools=[translate])

host(create_agent, trust="strict")  # Only verified callers get through

# Bob connects to Alice's agent by address
from connectonion import connect
translator = connect("0x_alice_address...")
result = translator.input("Translate 'hello' to Spanish")

# What happens:
# 1. Alice's host receives Bob's request
# 2. Her trust policy evaluates Bob's identity (strict check)
# 3. If approved, the request reaches alice_translator; otherwise it's rejected
```

## 環境に応じたデフォルト

`CONNECTONION_ENV` を設定すれば、`trust` 引数は省略できます。レベルは自動で決まります。

```python
# No trust parameter needed - auto-detected from CONNECTONION_ENV
host(create_agent)

# CONNECTONION_ENV=development → trust="open"
# CONNECTONION_ENV=staging or test → trust="careful"
# CONNECTONION_ENV=production → trust="strict"
# unset → defaults to "careful"

# Override when needed
host(create_agent, trust="open")  # Force open even if CONNECTONION_ENV=production
```

## よくあるパターン

#### 開発モード

```python
# Trust everyone for rapid development
host(create_agent, trust="open")
```

#### 本番モード

```python
# Strict verification for production
host(create_payment_agent, trust="strict")
host(create_data_agent, trust="strict")
```

#### 信頼レベルを使い分ける

```python
# Different trust for different services (run as separate hosts)
host(create_scraper, trust="open")       # Low risk
host(create_analyzer, trust="careful")   # Medium risk
host(create_payment_agent, trust="strict") # High risk
```

## セキュリティのベストプラクティス

- 本番環境では strict：本番環境では必ず `trust="strict"` を使う
- 慎重を要する操作をテストする：支払い、データの変更など
- 重要なサービスを許可リストに入れる：手動で確認してから登録する
- 信頼の判定を監視する：すべての信頼評価をログに残す
- 定期的に監査する：許可リストと信頼ポリシーを見直す

## よくある質問

- **Q：デフォルトの信頼レベルは？**：A：`trust=` を渡さず、`CONNECTONION_ENV` も設定していなければ `"careful"` です
- **Q：信頼はどこで設定する？**：A：`Agent()` ではなく `host()` で設定します。信頼の適用はホストの境界に移ったため、エージェント自体にアクセス制御のロジックは入りません
- **Q：独自の信頼エージェントには何ができる？**：A：検証ツール（`check_whitelist`、`verify_agent` など）を持たせた、普通の ConnectOnion エージェントです。組み込みの `TrustAgent` クラスを使えば、許可リストとオンボーディングをすぐに使えます
- **Q：信頼を完全に無効にできる？**：A：はい。`host(create_agent, trust="open")` とすれば、チェックなしで全員を受け入れます

### 信頼レベルの選び方

- **開発中なら**：`trust="open"` 全員を信頼し、すばやく試行錯誤する
- **テスト・ステージングなら**：`trust="careful"` ほどほどに検証する（デフォルト）
- **本番なら**：`trust="strict"` 検証済みのエージェントだけ

セキュリティ上の注意

不正アクセスを防ぐため、本番環境では必ず `trust="strict"` を使ってください。
