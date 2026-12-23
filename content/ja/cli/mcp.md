---
title: "MCP CLI：ターミナルから MCP を使う（co mcp）| ConnectOnion"
description: "実験的な MCP CLI です。Codex に設定済みの MCP サーバーを、どのシェルからでも一覧にして呼び出せます。再ログインもモデルのターンも要りません。"
heading: "MCP CLI（`co mcp`）"
source: "d15c5c5c90b9"
anchors: ["reading-and-acting","what-it-needs","measured","errors"]
---

> 実験的機能です。Codex の app-server プロトコルの上に作られており、Codex 自身もこのプロトコルを実験的としています。

Codex で使っている MCP サーバーとアカウントのコネクタ（Gmail、Google Calendar、GitHub、Vercel、自作のサーバー）を、ターミナルから呼び出します。再ログインもモデルのターンも要りません。認証情報はすべて Codex が保持します。co は `codex app-server` を起動し、Codex の履歴に残らない使い捨てのセッションを開いて、ツールを 1 つ実行するよう依頼します。

```bash
co mcp ls                                   # servers, tool counts, auth state
co mcp tools codex_apps                     # one line per tool; read-only ones are marked
co mcp call codex_apps gmail.search_emails '{"query": "newer_than:7d"}'
```

`codex_apps` は、Codex や ChatGPT で有効にしたコネクタの背後にあるサーバーです。`codex mcp add` で追加したサーバーは、それぞれの名前で表示されます。

## 読み取りと操作

各ツールは、読み取るだけかどうかを `readOnlyHint` で示します。読み取り専用のツールはすぐに実行され、ツール自身のデータをそのまま JSON で表示します。それ以外のツール（メールの送信、issue の作成、メッセージの削除など）は、実行内容を表示するだけで、`--yes` を付けたときだけ実行します。

```bash
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}'
co mcp call codex_apps gmail.send_email '{"to": ["bo@example.com"], "subject": "Deck", "body": "Attached."}' --yes
```

## 必要なもの

- PATH の通った `codex` と、そのログイン（`codex login`）。コネクタは Codex または ChatGPT で有効にします。co がコネクタを追加したり、コネクタにログインしたりすることはありません。
- Claude Code のものは使いません。claude.ai のコネクタ（Gmail、Drive、Calendar）には Claude のターン（`claude -p --allowedTools mcp__claude_ai_Gmail__search_threads …`）を通してしかアクセスできず、モデル呼び出しの費用がかかります。co mcp はこれらを呼び出しません。

## 測定結果

1 台の Mac で、2026-10-11 に測定しました（codex-cli 0.162.1）。`codex_apps` は 537 個のツールを一覧にし、`gmail.get_profile` は 3.2 秒、`gmail.search_emails` は 1.3 秒で応答しました。結果にはメッセージ ID とスレッド ID が含まれます。同じ Gmail の検索を Haiku 4.5 の `claude -p` で実行すると、12.2 秒と 0.044 ドルかかりました。

## エラー

| 表示 | 対処 |
| --- | --- |
| `Codex is not installed` | `npm install -g @openai/codex && codex login` |
| `Codex has no MCP server named X` | `co mcp ls` |
| `X has no tool named Y` | `co mcp tools X` |
| サーバーに `notLoggedIn` と表示される | `codex mcp login <server>` |
