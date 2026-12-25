---
title: "Synology MCP サーバーと CLI の選び方 | ConnectOnion"
description: "共有フォルダーの一覧を例に、Synology MCP サーバーと co syno の違いをクライアントと権限の両面から確認します。"
heading: "Synology MCP サーバーと CLI の選び方"
source: "d32b81281fff"
anchors: ["list-shares-through-mcp","run-the-same-check-in-a-terminal","compare-permissions","faq","is-co-syno-a-synology-mcp-server","related"]
---

MCP 専用のクライアントにはサーバーが必要です。シェルを使える Claude Code や Codex、スクリプトなら `co syno` で File Station に接続できます。

## 1. MCP で共有フォルダーを確認

外部の [mcp-synology](https://pypi.org/project/mcp-synology/) はツール呼び出しを DSM API へのリクエストに変換します。手順に従って HTTPS と専用アカウントを設定し、ツールを確認してフォルダー名だけを要求します。書き込みは拒否します。

## 2. 端末でも同じ一覧を取得

パソコンにインストールし、HTTPS アドレスか QuickConnect ID と同じアカウントを入力します。スクリプトから JSON を読めます。

```bash
pip install 'connectonion[synology]'
co syno login
co syno ls --json
```

## 3. 権限を比較

結果が違う場合は NAS、DSM ユーザー、ツールのフィルターを確認します。顧客名が含まれる一覧は公開ログに残さないでください。

## FAQ

### co syno は MCP サーバーですか？

CLI です。MCP 専用クライアントには対応サーバーが必要です。認証情報の保存方法と有効なツールを確認しましょう。

## 関連ガイド

- [SSH なしで Synology NAS のファイルを検索・転送する](/guides/synology-without-ssh)
- [Synology QuickConnect CLI での接続とトラブル対処](/guides/synology-quickconnect-cli)
- [Codex と Synology NAS で校正用 PDF を確認する](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code と Synology NAS](/guides/claude-code-synology)
