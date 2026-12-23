---
title: "Python AI エージェントのサンプル集 | ConnectOnion"
description: "すぐ動くブラウザ自動化エージェントをクローンするか、入力チェック、ツールの実行、エラー処理を備えた電卓を作ってみましょう。"
heading: "サンプル"
source: "f4543e6379a9"
anchors: ["browser-agent","email-agent","co-ai","build-your-own-agent"]
---

ConnectOnion で作られた実際のエージェントです。オープンソースなので、すぐにクローンできます。

## ブラウザエージェント

`openonion/browser-agent`

[GitHub で見る](https://github.com/openonion/browser-agent)

完全に自律して動くブラウザ自動化エージェントです。自然な言葉で Chromium を操作し、ページ移動、クリック、スクレイピング、スクリーンショット、フォーム入力ができます。

- Playwright
- Web スクレイピング
- スクリーンショット
- 自動化

```
from connectonion import Agent
from connectonion.useful_tools import BrowserAutomation

agent = Agent("browser", tools=[BrowserAutomation()])
agent.input("Go to github.com and screenshot the trending page")
```

## メールエージェント

`openonion/email-agent`

[GitHub で見る](https://github.com/openonion/email-agent)

メールを賢く管理するエージェントです。Gmail か IMAP を通してメールの閲覧、返信、分類、下書きを行い、受信トレイを完全に自律して処理します。

- Gmail
- IMAP
- 受信トレイ
- 下書き

```
from connectonion import Agent
from connectonion.useful_tools import GmailPlugin

agent = Agent("email", tools=[GmailPlugin()])
agent.input("Summarise my unread emails from today")
```

## co ai

`openonion/co_ai`

[GitHub で見る](https://github.com/openonion/co_ai)

ConnectOnion CLI に付属する AI コーディングアシスタントです。1 回きりのコード生成、対話式のデバッグ、Web サーバーのひな形作成をターミナルから行えます。

- CLI
- コード生成
- デバッグ
- 対話式

```
# From your terminal
co ai "write a FastAPI server with auth"
co ai --interactive   # start a conversation
co ai --server        # spin up a dev server
```

### 自分のエージェントを作る

クイックスタートから始めるか、API リファレンス全体をご覧ください。

[クイックスタート](/quickstart) [Agent API リファレンス](/agent)
