---
title: "Grok Bot と Google ドライブの連携：CLI の使い方 | ConnectOnion"
description: "Grok Bot のドキュメントでは、Google ドライブが連携アプリに挙がっています。co gdrive はファイルをディスク上でダウンロード、アップロードするので、大きなファイルをモデルのコンテキストに通す必要がありません。"
heading: "Grok Bot から co gdrive で Google ドライブを使う方法"
lead: "Grok Bot のドキュメントでは、Google ドライブが連携アプリに挙がっています。co gdrive はファイルをディスク上でダウンロード、アップロードするので、大きなファイルをモデルのコンテキストに通す必要がありません。"
source: "97fc21ca4fcd"
anchors: ["know-which-drive-path-you-are-using","install-co-and-connect-google","find-a-file","download-to-disk-then-read-locally","upload-a-local-file","faq","does-grok-bot-already-connect-to-google-drive","why-download-instead-of-pasting-the-file-into-the-chat","does-upload-retry-in-chunks","what-do-google-docs-download-as","related"]
---

Grok Bot の概要ページでは、Bot が連携できるツールの一つに Google ドライブが挙がっています。それとは別に、`co gdrive` は、`co auth google` を実行した後、ターミナルからドライブのファイルを一覧、検索、ダウンロード、アップロードします。ダウンロードしたファイルはディスクに保存されます。Google ドキュメントは Markdown、スプレッドシートは CSV になり、ほかのファイルは元のデータのままです。ファイルをモデルのコンテキストに貼り付ける必要がないので、転送がコンテキストの大きさに制限されることはありません。エージェントが読むのは、自分で開くことにしたものだけです。このページは、分割アップロードの再試行ができるとは述べていません。`co gdrive put` はローカルのファイルをアップロードしますが、ドライブ CLI のドキュメントに、再開可能なアップロードの再試行についての記載はありません。

Python 3.11 以降が必要です。`python3 --version` で確認できます。

## 1. どちらの方法でドライブを使うかを確かめる

Grok Bot の[概要](https://docs.grok.com/grok-bot/overview)によると、Bot は、Slack、Notion、Google ドライブ、Teams などを連携したときに最もよく働きます。このコネクタは Grok Bot のものです。`co gdrive` は ConnectOnion の CLI です。`co` がインストールされ、Google にサインイン済みのマシンで Bot がコマンドを実行できるときは、CLI を使います。Grok Bot の FAQ によると、あなたのコンピュータでコマンドが動くのは、あなたが許可した場合だけです。クラウドコンピュータでもコマンドを実行できますが、`co` を実行するマシンで Google にサインインしている必要があります。

## 2. co をインストールして Google と連携する

ドライブがスコープに加わる前にサインインした場合は、もう一度 `co auth google` を実行してください。トークンの更新では、ドライブの権限を追加できません。

```bash
pip install connectonion
co init
co auth google
```

## 3. ファイルを探す

検索は、ファイル名に含まれる単語の先頭に一致します。ドキュメントの中身は検索しません。

```bash
co gdrive
co gdrive search "Q3 budget"
```

## 4. ディスクにダウンロードし、ローカルで読む

一覧と一緒に表示された一覧の ID か、完全なファイル ID を渡します。データはファイルに書き込まれます。何かがそのファイルを読むまで、モデルに見えるのはコマンドの出力で、ファイル全体ではありません。同じ名前のローカルファイルがあっても上書きしません。

```bash
co gdrive get 1 --listing <listing-id> --to ./notes/
```

## 5. ローカルのファイルをアップロードする

`co gdrive put` は、マイドライブの直下にアップロードし、リンクを表示します。先にファイルを確認してください。アップロードの応答が失われたときは、もう一度アップロードする前にドライブの一覧を確認し、重複を防いでください。これは、ドキュメントに記載された分割アップロードの再試行ではありません。

```bash
co gdrive put report.pdf --name "Q3 report.pdf"
```

## FAQ

### Grok Bot はすでに Google ドライブと連携できますか？

はい。Grok Bot の公開されている概要ページでは、連携するツールとして Google ドライブが挙がっています。このページで扱うのは CLI を使う方法で、コマンドを実行でき、ファイルをディスクに置きたいときのものです。

### ファイルをチャットに貼り付けず、ダウンロードするのはなぜですか？

ダウンロードすると、ファイルはローカルに書き込まれます。転送を終えるために、モデルのコンテキストにファイル全体を入れる必要はありません。作業に中身が必要なら、エージェントがローカルのファイルを読む必要があります。

### アップロードは分割して再試行されますか？

ドライブ CLI のドキュメントは、自分のデータを持つファイルについて、再開可能なダウンロードを説明しています。分割アップロードの再試行についての記載はありません。中断したアップロードを `put` が再開するとは考えないでください。

### Google ドキュメントは何の形式でダウンロードされますか？

Markdown です。スプレッドシートは最初のシートの CSV、スライドと図形描画は PDF になります。

## 関連ページ

- [Claude Code や Codex と Google ドライブを連携する](/guides/claude-code-google-drive)
- [co gdrive リファレンス](/cli/gdrive)
- [Grok Bot と Muse の比較](/guides/grok-bot-vs-muse)
- [中文版：Grok Bot 和 Google Drive](/zh/guides/grok-bot-google-drive)

更新日 2026-12-23。ConnectOnion のコマンドは、このサイトの public/cli（WeChat、ドライブ、Outlook）と安定版 1.9.8 のヘルプに照らして確認しました。Grok Bot、Muse、Claude Duet の説明は、リンク先の各製品の公開ページに基づいています。このページのために、これらのエージェントで co を実行してはいません。このページでは、価格、速度、回答の質を比較していません。
