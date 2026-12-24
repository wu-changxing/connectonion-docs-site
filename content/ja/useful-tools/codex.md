---
title: "OpenAI Codex CLI を Python エージェントから操作 | ConnectOnion"
description: "Codex を純正の app-server プロトコルで操作します。セッションの再開、手順のライブストリーミング、操作ごとの承認に対応しています。"
heading: "codex"
lead: "OpenAI の Codex CLI を、純正の app-server プロトコルで操作します。セッションの再開、手順のライブストリーミング、操作ごとの承認に対応しています。"
source: "9f29f829d2b1"
anchors: ["installation","quick-start","why-app-server","api","native-route-and-work-room","return-value","resuming-a-session","approval-modes","sandbox-levels","frontend-contract"]
---

## インストール

`codex` CLI と Codex の認証が必要です。

```bash
npm install -g @openai/codex
codex login   # or your usual Codex auth flow
```

必要に応じて `$CODEX_CMD` を設定すると、バイナリのパスやコマンドを上書きできます。

## クイックスタート

```python
from connectonion import Agent
from connectonion.useful_tools import codex

agent = Agent("architect", tools=[codex])
agent.input("Ask Codex to fix the failing tests in ./myrepo")
```

## なぜ app-server なのか

ConnectOnion は、Codex に組み込まれた `app-server`（OpenAI 純正の JSON-RPC 2.0 プロトコル）を Python から直接操作します。自前のクライアントがアダプターになるので、依存するのは `codex` のバイナリだけで、外部の Node アダプターは要りません。

これにより、セッションとその再開（`thread/start`、`thread/resume`）、Codex 内部の手順のライブストリーミング、そして**操作ごとの承認**が使えます。サーバーは慎重を要する手順の前に必ず確認を求め、それが `agent.io.request_approval` に対応付けられます。

## API

```python
codex(
    prompt: str = "",                # Omit to open a thread without submitting a turn
    session_id: str = "",            # Thread id from a previous call, to resume it
    cwd: str = "",                   # Directory Codex works in (default: cwd)
    sandbox: str = "workspace-write",  # "read-only" | "workspace-write" | "danger-full-access"
    model: str = "",                 # Codex model override (e.g. "gpt-5-codex"); empty = default
    timeout: int = 600,              # Seconds before timeout
    approval: str = "manual",        # "manual" (ask via agent.io) or "auto" (approve automatically)
) -> str  # JSON envelope
```

確認を求めるフロントエンドがない場合、`manual` の承認は、権限を広げるのではなく、すべてのリクエストを**拒否**します。

プロンプトが空の場合、アダプターは初期化を行い、ネイティブのスレッドを作成または再開して、そのセッション ID を `opened: true` とともに返します。`account/read` や `turn/start` は呼び出しません。Codex がロールアウトを保存するのは最初のターンの後なので、開いただけの新しい app-server は、件数の上限と有効期限のあるレジストリで動かし続けます。こうして、Work Room の最初のメッセージが、まさにそのセッション ID を使えるようにします。

## ネイティブの経路と Work Room

`co ai` では、Codex を実行する、使う、起動する、開く、または Codex に尋ねるという明示的な依頼は、必ずこのアダプターに送られます。シェルのチェーン、コマンド置換、パッケージランナー、バックグラウンド用のラッパーに隠された、実行可能な Codex コマンドは、承認とプロセスの作成の前に拒否されます。Codex に言及しているだけの検索や文章はブロックされません。

O Chat は、親の呼び出しをすぐに表示します。Work Room を開くと、プロバイダーとの会話、対応する活動、ファイルが表示されます。承認、停止、失敗、完了、再接続、親への復帰は、すべて同じ認証済みの OIP セッションを使います。Codex 宛ての入力欄は、このライフサイクルの間ずっと表示されたままです。現在の状態で入力を受け付けられないときは、Work Room を読み取り専用の状況ページに変えるのではなく、理由を明示して入力欄を無効にします。

## 戻り値

JSON 文字列のエンベロープです。

```json
{
  "provider": "codex",
  "session_id": "<thread id>",
  "resumed": false,
  "last_message": "...",
  "usage": { /* token/cost info, if reported */ },
  "exit_code": 0
  // "error": "..." — present only when something went wrong
}
```

## セッションを再開する

```python
import json
from connectonion.useful_tools import codex

result = json.loads(codex("Start refactoring the auth module"))
session_id = result["session_id"]

# Later, continue the same Codex thread
result2 = json.loads(codex("Now add tests for it", session_id=session_id))
print(result2["resumed"])  # True
```

## 承認のモード

| モード | 動作 |
| --- | --- |
| manual | デフォルト。`agent.io` を通して人に確認し、承認カードとして表示する。フロントエンドが接続されていない場合、リクエストは権限を広げずに拒否される。 |
| auto | すべてのリクエストを自動で承認する。人の確認は入らない。 |

## サンドボックスのレベル

| 値 | 意味 |
| --- | --- |
| read-only | Codex はコードベースを調べられるが、書き込めない |
| workspace-write | デフォルト。Codex は作業ディレクトリ内のファイルを編集できる |
| danger-full-access | サンドボックスの制限なし。注意して使うこと |

## フロントエンドとの取り決め

Codex 内部の手順は、`@connectonion/react` に含まれる接続レイヤーがチャットの項目に対応付けるものと**同じ OIP イベント**でストリーミングされます。親の `provider_invocation` と、それに対応する `tool_call` と `tool_result` の活動です。古いクライアントでは、これまでどおり汎用のツールカードで表示されます。
