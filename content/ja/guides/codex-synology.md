---
title: "Codex と Synology NAS で校正用 PDF を確認する | ConnectOnion"
description: "Codex に納品フォルダーだけを公開し、PDF のパスを選び、修正版の送信を事前確認します。"
heading: "Codex と Synology NAS で校正用 PDF を確認する"
source: "c1c6e88a2526"
anchors: ["check-the-account-yourself","ask-codex-for-a-shortlist","preview-the-revision","faq","why-does-codex-see-no-files","related"]
---

素材は別の場所に置き、納品先だけにアクセスできる DSM ユーザーを作ります。Codex と同じシェルで試します。

## 1. 自分でログイン

パスワードはチャットに貼らず、想定外の共有先が見えたら中断します。例のパスは置き換えてください。

```bash
pip install 'connectonion[synology]'
co syno login
co syno ls --json
```

## 2. 候補を表示

次の依頼を Codex に送ります。ファイル名がモデルに渡るため、許可された資料に限ります。

```text
co syno で /delivery 内の PDF を探し、パスとサイズだけを表示してください。転送、削除、共有はせず、私が選ぶまで待ってください。
```

## 3. 修正版の送信を確認

手元に proof-v2.pdf を用意し、宛先と名前を確認します。本番の送信には書き込み権限と承認が必要です。

```bash
co syno upload ./proof-v2.pdf /delivery --dry-run
```

## FAQ

### Codex にファイルが見えないのはなぜ？

CLI、NAS への接続、プロファイルが使えるか確認します。リモート環境にはない場合があります。認証情報は信頼できる端末に保管します。

## 関連ガイド

- [Synology MCP サーバーと CLI の選び方](/guides/synology-mcp)
- [SSH なしで Synology NAS のファイルを検索・転送する](/guides/synology-without-ssh)
- [Synology QuickConnect CLI での接続とトラブル対処](/guides/synology-quickconnect-cli)
- [Synology NAS CLI (co syno)](/cli/synology)
- [Claude Code と Synology NAS](/guides/claude-code-synology)
