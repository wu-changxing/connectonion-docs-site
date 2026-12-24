---
title: "Synology QuickConnect CLI での接続とトラブル対処 | ConnectOnion"
description: "QuickConnect ID でログインし、プロファイル、空の一覧、接続タイムアウトの原因を調べます。"
heading: "Synology QuickConnect CLI での接続とトラブル対処"
source: "0a81d1866ed2"
anchors: ["save-a-named-profile","check-the-right-nas","diagnose-a-timeout","faq","does-traffic-always-take-a-direct-route","related"]
---

DSM に表示される ID を使います。ブラウザー用ログインページの代わりに、CLI が ID から HTTPS 接続先を探します。

## 1. プロファイルを保存

DSM で QuickConnect を有効にし、File Station を開けるか確認します。YOUR_ID と alice を置き換え、端末でパスワードと必要な確認コードを入力します。

```bash
pip install 'connectonion[synology]'
co syno login --name studio --quickconnect YOUR_ID --username alice
```

## 2. 接続先を確認

プロファイルを指定すると以前の既定値を避けられます。プロジェクトだけ見えない場合は DSM のフォルダー権限を確認します。

```bash
co syno --nas studio ls --json
```

## 3. タイムアウトを調べる

LAN 内で HTTPS アドレスを試し、成功したら ID と中継の設定を確認します。独自の認証局ならヘルプに従い CA ファイルを指定します。

```bash
co syno login --help
```

## FAQ

### 常に直接接続ですか？

HTTPS で直接接続できないときは Synology の中継を使う場合があります。証明書の検証は続きます。

## 関連ガイド

- [Synology MCP サーバーと CLI の選び方](/guides/synology-mcp)
- [SSH なしで Synology NAS のファイルを検索・転送する](/guides/synology-without-ssh)
- [Codex と Synology NAS で校正用 PDF を確認する](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code と Synology NAS](/guides/claude-code-synology)
