---
title: "ConnectOnion で Mistral のモデルを使う | ConnectOnion"
description: "Mistral はモデルのプロバイダーで、アプリの CLI ではありません。MISTRAL_API_KEY を設定し、Agent に model=\"mistral/mistral-large-latest\" を渡します。Mistral では co/ のマネージドキーを使えません。"
heading: "ConnectOnion で Mistral のモデルを使う方法"
lead: "Mistral はモデルのプロバイダーで、アプリの CLI ではありません。MISTRAL_API_KEY を設定し、Agent に model=\"mistral/mistral-large-latest\" を渡します。Mistral では co/ のマネージドキーを使えません。"
source: "4bc339c13d39"
anchors: ["install-the-package","set-your-mistral-key","name-the-model-with-the-mistral-prefix","keep-app-access-separate","faq","is-there-a-co-mistral-command","can-i-use-a-managed-co-mistral-model","does-this-connect-mistral-to-wechat-or-gmail","where-is-the-full-model-list","related"]
---

Mistral はモデルのプロバイダーです。ConnectOnion に `co mistral` というアプリ用のコマンドはありません。モデルのドキュメントでは、自分の `MISTRAL_API_KEY` を設定し、`mistral/` を前に付けたモデル名を渡すと説明しています。たとえば `Agent("assistant", model="mistral/mistral-large-latest")` です。同じドキュメントによると、`co/` を前に付けるマネージドキーは Mistral では使えません。このページで扱うのは、エージェントがどのモデルを呼び出すかです。WeChat、ドライブ、Gmail との連携ではありません。

Python 3.11 以降が必要です。`python3 --version` で確認できます。

## 1. パッケージをインストールする

モデルは Python の中で選びます。`Agent` か、`model=` を受け取るほかの呼び出しで指定します。

```bash
pip install connectonion
```

## 2. Mistral のキーを設定する

モデルのドキュメントに載っている変数は `MISTRAL_API_KEY` です。自分の Mistral アカウントのキーを使ってください。コミットしてはいけません。

```bash
export MISTRAL_API_KEY="..."
```

## 3. mistral/ を前に付けてモデルを指定する

ドキュメントに載っている名前は、`mistral/mistral-large-latest`、`mistral/mistral-small-latest`、`mistral/mistral-medium-latest` です。ドキュメントでは、Mistral を OpenAI 互換のプロバイダーとして扱っています。

```python
from connectonion import Agent

agent = Agent("assistant", model="mistral/mistral-large-latest")
print(agent.input("Hello!"))
```

## 4. アプリへのアクセスは別に考える

Gmail やドライブを読むのは、これまでどおり `co gmail` や `co gdrive` などの `co` コマンドです。モデルを変えても、それらのアプリは連携されません。[モデルのリファレンス](/models)をご覧ください。

## FAQ

### co mistral というコマンドはありますか？

いいえ。Mistral は `model="mistral/..."` と `MISTRAL_API_KEY` で選びます。

### co/ のマネージドキーで Mistral のモデルを使えますか？

モデルのドキュメントによると、マネージドキーはまだ Mistral に対応していません。自分のキーを使ってください。

### これで Mistral を WeChat や Gmail と連携できますか？

いいえ。それらを使うのはアプリ用のコマンドです。モデルで決まるのは、どのプロバイダーがエージェントに応答するかだけです。

### モデルの一覧はどこにありますか？

[モデルのページ](/models)と、フレームワークのモデルのドキュメントにあります。

## 関連ページ

- [モデル](/models)
- [OpenRouter のモデルを使う](/guides/openrouter-models)
- [クイックスタート](/quickstart)
- [中文版：用 Mistral 模型](/zh/guides/mistral-models)

更新日 2026-12-23。モデル名と、MISTRAL_API_KEY が必要なことは、このサイトの public/concepts/models.md と、openonion/connectonion の docs/concepts/models.md で確認しました。このページのために Mistral の API を呼び出してはいません。
