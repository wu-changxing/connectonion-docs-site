---
title: "co auth：マネージドモデルの認証 | ConnectOnion"
description: "マネージドモデルを使うための、1 回だけの設定です。プロバイダーのキーは要りません。エージェントを OpenOnion で認証し、各社のモデルを co/ プレフィックスで使えるようにします。"
heading: "co auth"
lead: "マネージドモデルを使うための、1 回だけの設定です。プロバイダーのキーは要りません。エージェントを OpenOnion で認証し、各社のモデルを co/ プレフィックスで使えるようにします。"
source: "eff877e8b52b"
anchors: ["quick-start","what-co-auth-does","behind-the-scenes","what-co-auth-google-does","use-managed-models-co-prefix","openai","anthropic","google","troubleshooting","missing-token","network-issue","global-vs-project"]
---

**すぐに始める：** `co auth` を一度実行すれば、`co/gpt-5`、`co/claude-sonnet-4-5`、`co/gemini-3.7-flash` を使えます。API キーの管理は要りません。

## クイックスタート

設定は次の 2 つのコマンドで完了します。

```bash
# Authenticate with OpenOnion (required first)
co auth

# Optional: Connect your Google account for Gmail & Calendar
co auth google
```

`co/` モデルを使うには、先に `co auth` が必要です。`co auth google` は任意で、Gmail やカレンダーのツールを使う場合にだけ必要です。

## `co auth` が行うこと

```bash
co auth
```

```text
Authenticating with OpenOnion...
✓ Token saved to ~/.co/keys.env
✓ AGENT_EMAIL set
✓ IS_EMAIL_ACTIVE=true

You can now use co/ prefixed models.
```

### 内部の動作

- 1.エージェントを認証し、安全なトークンを保存します
- 2.トークンを `~/.co/keys.env` に `OPENONION_API_KEY` として保存します
- 3.プロジェクトに `.env` があれば、それも更新します
- 4.`~/.co/keys.env` に `AGENT_EMAIL` と `IS_EMAIL_ACTIVE=true` を追加します

実行後の `~/.co/keys.env` は次のようになります。

```
OPENONION_API_KEY=oo_live_abcd1234...
AGENT_EMAIL=0x7a9f3b2c@mail.openonion.ai
IS_EMAIL_ACTIVE=true
```

## `co auth google` が行うこと

Google アカウントを連携し、エージェントが Gmail でメールを送り、カレンダーを読めるようにします。

```bash
co auth google
```

- 1.8.3 の候補版は **Gmail、ドライブ、カレンダー、YouTube** を要求します。同意の範囲を絞るには --scopes を使います
- OAuth の認可のためにブラウザを開きます
- 認証情報は、ローカルの `~/.co/keys.env` と、既存のプロジェクトの .env にだけ保存します
- もう一度実行すると、別の Google アカウントに切り替わります
- 詳しくは [Google 連携](/google-integration) をご覧ください

## マネージドモデルを使う（`co/` プレフィックス）

認証が済めば、どの `co/` モデルでも使えます。プロバイダーの API キーは要りません。

```python
from connectonion import llm_do

response = llm_do("Hello", model="co/gpt-4o")
```

次のプロバイダーで使えます。

### OpenAI

- co/gpt-5
- co/gpt-5-mini
- co/o4-mini

### Anthropic

- co/claude-opus-4-5
- co/claude-sonnet-4-5
- co/claude-haiku-4-5

### Google

- co/gemini-3.7-flash（デフォルト）
- co/gemini-3-pro-preview

## トラブルシューティング

### トークンがない

もう一度 `co auth` を実行してください。`~/.co/keys.env` の `OPENONION_API_KEY` が更新されます。

### ネットワークの問題

もう一度試すか、接続を確認してください。`co auth` は `oo.openonion.ai` に接続できる必要があります。

### グローバルとプロジェクト

`co auth` は、ローカルの `.co` ディレクトリに鍵があればそれを優先し、なければ `~/.co` を使います。
