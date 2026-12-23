---
title: "OIP WebSocket プロトコル | ConnectOnion"
description: "オンボーディング、セッション、プロンプト、承認、モード、計画、プロバイダーの活動を、認証済みの 1 つのブラウザ接続で扱います。"
heading: "OIP WebSocket プロトコル"
lead: "オンボーディング、セッション、プロンプト、承認、モード、計画、プロバイダーの活動を、認証済みの 1 つのブラウザ接続で扱います。"
source: "7c9a1b4bedbe"
anchors: ["connect","rolling-compatibility","core-frames"]
---

## 接続

クライアントは `CONNECT` に署名します。信頼のチェックが済むと、ホストは正確なプロトコル記述子と、正式な権限プロファイルを返します。

```
{
  "type": "CONNECTED",
  "session_id": "550e8400-...",
  "status": "new",
  "protocol": {
    "name": "oip",
    "version": "0.1",
    "min_version": "0.1",
    "max_version": "0.1",
    "websocket_path": "/ws"
  },
  "session_modes": {
    "currentModeId": ":read-only",
    "availableModes": [
      {"id": ":read-only", "name": "Read only"},
      {"id": ":workspace", "name": "Auto"}
    ]
  }
}
```

## 段階的な更新での互換性

ホストは、サイズに上限のある同じ記述子を、公開の `/info` から `Cache-Control: no-store` 付きで公開し、React は自分の記述子を `CONNECT` で送ります。記述子のない安定版の相手は、1.7 のプレビュー版が続く間、旧来の OIP 0.1 として扱われます。

追加された未知のイベントのうち、権限を持たないものは無視されます。互換性のないバージョンが示されると、再試行できない型付きのエラーが 1 つ返り、ソケットが閉じます。そのため UI は、再接続を繰り返すのではなく、再読み込みやアップグレードの操作を示します。

## 主なフレーム

| CONNECT | 認証し、セッションを開始または再開する |
| --- | --- |
| INPUT | ユーザーの次のプロンプトを送る |
| APPROVAL_RESPONSE | 現在のツールの承認に答える |
| mode_change | ホストの権限プロファイルを要求する |
| INTERRUPT | 実行中のターンを協調的に止める |
| OUTPUT | ターンを完了し、セッションを維持する |
| plan | 観測用の計画全体を置き換える |
| provider_invocation | ネイティブの Codex や Claude Code の活動をまとめる |
