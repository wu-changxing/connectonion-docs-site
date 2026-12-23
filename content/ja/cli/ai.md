---
title: "co ai：CLI コーディングエージェント | ConnectOnion"
description: "ConnectOnion のコーディングエージェントを、O Chat または 1 回限りのコマンドとして実行します。co ai の使い方を、Python の例と設定方法とあわせて説明します。"
heading: "co ai"
lead: "ConnectOnion のコーディングエージェントを、O Chat または 1 回限りのコマンドとして実行します。"
source: "8033831c18d6"
anchors: ["web-chat-over-oip","one-shot-mode","native-coding-adapters"]
---

## OIP 経由の Web チャット

```bash
co ai
```

```text
Starting AI coding agent...
Open https://chat.openonion.ai/0x...
```

ホストは、認証付きの `/ws` 接続で OIP 0.1 を提供します。オンボーディング、再接続、承認、権限プロファイル、プラン、プロバイダーカードは React クライアントが受け持ちます。

新規にインストールすると、所有者用の非公開の招待が 1 つ作られます。起動ログには表示されません。確認したいときは `co keys --reveal` で明示的に表示します。

## 1 回だけ実行するモード

```bash
co ai "Fix the failing tests" --json
```

```text
{"session_id":"...","result":"...","error":null}
```

返ってきたセッション ID を `--resume` に渡すと、同じプロジェクトの会話を続けられます。

## ネイティブのコーディングアダプター

Codex と Claude Code は、バックエンドのネイティブなプロバイダーアダプターとして動きます。プロバイダーの認証とセッションの扱いは、インストール済みの各 CLI がそのまま担います。その動作は共通の形式に変換され、1 本の OIP ブラウザ接続を通してストリーミングされます。

Codex の実行、使用、開始、起動をはっきり頼むと、`codex()` が呼び出されます。シェルやバックグラウンドのコマンドが、この経路を黙って置き換えることはできません。Codex を直接起動しようとすると、承認やプロセスの作成より前に拒否されます。タスクが指定されていなければ、アダプターはプロバイダーのスレッドと Work Room を開くだけで、モデルのターンを勝手に作ることはありません。
