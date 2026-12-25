---
title: "SSH なしで Synology NAS のファイルを検索・転送する | ConnectOnion"
description: "File Station に HTTPS で接続し、請求書の PDF を探してダウンロードし、更新版のアップロードを事前確認します。"
heading: "SSH なしで Synology NAS のファイルを検索・転送する"
source: "2a5976267e2c"
anchors: ["sign-in-to-file-station","find-the-exact-path","download-and-preview-a-return-upload","faq","can-ssh-stay-off-for-every-command","related"]
---

Python 3.11 以降を使います。ダウンロードには読み取り権限、アップロードには転送先への書き込み権限が必要です。

## 1. File Station にログイン

URL とユーザー名を置き換え、端末でパスワードを入力します。一覧から選んだフォルダーを `/home/docs` の代わりに使います。

```bash
pip install 'connectonion[synology]'
co syno login --url https://nas.example:5001 --username alice
co syno ls --json
```

## 2. パスを特定

サブフォルダーも名前で検索します。年度ごとに invoice.pdf がある場合はフルパスを確認します。

```bash
co syno search invoice --in /home/docs --type file --json
```

## 3. ダウンロードと送信の予行演習

検索結果のパスを使います。ドットは手元の作業ディレクトリです。更新版の送信先を確認してから `--dry-run` を外します。

```bash
co syno download /home/docs/invoice.pdf --to .
co syno upload ./invoice-v2.pdf /home/docs --dry-run
```

## FAQ

### すべての操作で SSH が不要ですか？

このファイル操作は HTTPS で行えます。サービスの確認には `co syno service list` と SSH が必要です。

## 関連ガイド

- [Synology MCP サーバーと CLI の選び方](/guides/synology-mcp)
- [Synology QuickConnect CLI での接続とトラブル対処](/guides/synology-quickconnect-cli)
- [Codex と Synology NAS で校正用 PDF を確認する](/guides/codex-synology)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code と Synology NAS](/guides/claude-code-synology)
