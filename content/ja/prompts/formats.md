---
title: "プロンプトのファイル形式：md・yaml・json・txt | ConnectOnion"
description: "どんなテキストファイル形式でも使えます。ConnectOnion は内容を読むだけです。ConnectOnion でのプロンプトのファイル形式を、Python の例と設定方法とあわせて説明します。"
heading: "プロンプトのファイル形式"
source: "63fcd6c96202"
anchors: ["why-this-matters","format-details"]
---

どんなテキストファイル形式でも使えます。ConnectOnion は内容を読むだけです。

重要なポイント

ConnectOnion は形式を解析しません。テキストを読み込んで、そのまま LLM に渡します。チームが使いやすい形式を選んでください。

対応する形式

```python
# All of these work - ConnectOnion just reads the text content:

agent = Agent("bot", system_prompt="""You are helpful...""")     # Direct string
agent = Agent("bot", system_prompt="prompts/assistant.md")       # Markdown
agent = Agent("bot", system_prompt="prompts/assistant.txt")      # Plain text
agent = Agent("bot", system_prompt="prompts/assistant.yaml")     # YAML
agent = Agent("bot", system_prompt="prompts/assistant.json")     # JSON
agent = Agent("bot", system_prompt="prompts/assistant")          # No extension
```

## なぜ重要なのか

- ✓**縛られない**：チームがすでに使っている形式をそのまま使えます
- ✓**将来も安心**：新しい形式も、コードを変えずに自動で使えます
- ✓**シンプル**：複雑な解析、スキーマ、変換ツールは要りません

## 形式の詳細

- .md Markdown：最も読みやすく、見出しやリストを使える
- .txt プレーンテキスト：シンプルで、どこでも使える
- .yaml YAML：プロンプトの文章に構造化したメタデータを添えるのに向いている
- .json JSON：機械で読み取れ、プログラムから生成しやすい
- （なし）拡張子なし：どんなテキストファイルでも使える
