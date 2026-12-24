---
title: "ConnectOnion で OpenRouter のモデルを使う | ConnectOnion"
description: "OpenRouter はモデルのプロバイダーで、アプリの CLI ではありません。OPENROUTER_API_KEY を設定し、model=\"openrouter/openai/gpt-4o-mini\" を渡します。任意で使えるリファラーとタイトルのヘッダーも、ドキュメントに載っています。"
heading: "ConnectOnion で OpenRouter のモデルを使う方法"
lead: "OpenRouter はモデルのプロバイダーで、アプリの CLI ではありません。OPENROUTER_API_KEY を設定し、model=\"openrouter/openai/gpt-4o-mini\" を渡します。任意で使えるリファラーとタイトルのヘッダーも、ドキュメントに載っています。"
source: "47bb90de356d"
anchors: ["install-the-package","set-the-openrouter-key","prefix-the-model-with-openrouter","keep-app-access-separate","faq","is-there-a-co-openrouter-command","what-does-the-openrouter-prefix-look-like","are-the-referer-and-title-required","does-this-connect-openrouter-to-an-app","related"]
---

OpenRouter はモデルのプロバイダーです。ConnectOnion に `co openrouter` というアプリ用のコマンドはありません。モデルのドキュメントでは、`OPENROUTER_API_KEY` を設定し、モデル名の前に `openrouter/` を付けると説明しています。たとえば `Agent("assistant", model="openrouter/openai/gpt-4o-mini")` です。利用元を示すために、任意のヘッダー `OPENROUTER_HTTP_REFERER` と `OPENROUTER_X_TITLE` の設定が推奨されています。このページで扱うのは、エージェントがどのモデルを呼び出すかです。アプリとの連携ではありません。

Python 3.11 以降が必要です。`python3 --version` で確認できます。

## 1. パッケージをインストールする

モデルは Python で選びます。`co gmail` などのアプリ用コマンドの中に、OpenRouter 用の別のログインはありません。

```bash
pip install connectonion
```

## 2. OpenRouter のキーを設定する

ドキュメントには、利用元を示すための任意の変数も 2 つ載っています。

```bash
export OPENROUTER_API_KEY="sk-or-..."
export OPENROUTER_HTTP_REFERER="https://your-app.example"
export OPENROUTER_X_TITLE="Your App Name"
```

## 3. openrouter/ を前に付けてモデルを指定する

ドキュメントに載っている例は `openrouter/openai/gpt-4o-mini` です。ドキュメントでは、OpenRouter を OpenAI 互換のプロバイダーとして扱っています。モデル ID は、OpenRouter 自身の一覧にあるものを使ってください。このページで、ほかの ID を勝手に作ることはしません。

```python
from connectonion import Agent

agent = Agent("assistant", model="openrouter/openai/gpt-4o-mini")
print(agent.input("Hello!"))
```

## 4. アプリへのアクセスは別に考える

モデル名の前に付ける文字で、Gmail、ドライブ、WeChat にサインインすることはできません。それらは、これまでどおり `co` コマンドで使います。[モデルのリファレンス](/models)をご覧ください。

## FAQ

### co openrouter というコマンドはありますか？

いいえ。OpenRouter は `model="openrouter/..."` と `OPENROUTER_API_KEY` で選びます。

### openrouter/ はどのように付けますか？

モデルのドキュメントでは `openrouter/openai/gpt-4o-mini` を使っています。先頭にこの文字列を付け、その後に OpenRouter が求めるプロバイダーとモデルの ID を続けます。

### リファラーとタイトルは必須ですか？

ドキュメントでは、任意だが、利用元を示すために推奨するとされています。

### これで OpenRouter をアプリと連携できますか？

いいえ。エージェントが使うモデルのプロバイダーを選ぶだけです。

## 関連ページ

- [モデル](/models)
- [Mistral のモデルを使う](/guides/mistral-models)
- [クイックスタート](/quickstart)
- [中文版：用 OpenRouter 模型](/zh/guides/openrouter-models)

更新日 2026-12-23。openrouter/ の付け方、OPENROUTER_API_KEY、利用元を示す任意の変数は、このサイトの public/concepts/models.md と、openonion/connectonion の docs/concepts/models.md で確認しました。このページのために OpenRouter を呼び出してはいません。
