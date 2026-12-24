---
title: "Grok Bot と Gmail の連携方法 | ConnectOnion"
description: "Grok Bot には専用の Gmail アプリがあります。co gmail は別の方法で、co auth google でサインインし、一覧、閲覧、検索、下書きができます。送信する前に、まず下書きを使ってください。"
heading: "Grok Bot と Gmail を連携する方法"
lead: "Grok Bot には専用の Gmail アプリがあります。co gmail は別の方法で、co auth google でサインインし、一覧、閲覧、検索、下書きができます。送信する前に、まず下書きを使ってください。"
source: "5a22cc3b09d1"
anchors: ["choose-the-gmail-path","install-co-and-connect-google","list-and-read","draft-review-then-send","ask-the-bot-for-a-read-not-a-send","faq","does-grok-bot-already-have-a-gmail-integration","can-co-gmail-send-mail","do-i-need-a-google-cloud-project","can-the-bot-use-gmail-from-its-cloud-computer","related"]
---

Grok Bot のドキュメントによると、Grok Bot の Gmail アプリは、一度に 1 つのメールボックスで、メールの検索と閲覧、下書きと送信、ラベル付けができます。Bot 自身のコネクタを使いたいなら、その方法で Grok Bot と Gmail を連携してください。`co gmail` は別の方法です。`co auth google` を実行した後は、コマンドを実行できるエージェントなら、メールボックスの一覧、閲覧、検索ができ、下書きも作れます。`co gmail send` はすぐに送信します。人が先にメールを確認する場合は、`co gmail draft` を使ってください。Grok Bot があなたのコンピュータでコマンドを実行するのは、あなたが許可した場合だけです。

Python 3.11 以降が必要です。`python3 --version` で確認できます。

## 1. Gmail につなぐ方法を選ぶ

Grok Bot の[コンピュータとアプリ](https://docs.grok.com/grok-bot/computer-and-apps)のページは、Gmail アプリの機能として、検索、閲覧、下書き、送信、ラベルを挙げ、連携できるメールボックスは一度に 1 つだと説明しています。このコネクタは Grok Bot のものです。このページで扱うのは CLI です。Google にサインイン済みのマシンで、Bot かあなたが `co` を実行できるときに使います。[FAQ](https://docs.grok.com/grok-bot/faq) によると、Bot があなたのデスクトップでコマンドを実行するのは、「Execution on this computer」を許可した場合だけです。

## 2. co をインストールして Google と連携する

同意の手続きは OpenOnion の Google アプリを通ります。Google Cloud のプロジェクトを作る必要はありません。認証情報は、コマンドを実行したマシンに保存されます。

```bash
pip install connectonion
co init
co auth google
```

## 3. 一覧にして読む

行番号は、一覧の上に表示された一覧の ID と組み合わせたときだけ使えます。`--mark-read` を付けない限り、読んでも未読のままです。

```bash
co gmail inbox --unread
co gmail read 1 --listing <listing-id>
co gmail search "from:billing@example.com newer_than:7d"
```

## 4. 下書きを作り、確認してから送る

`co gmail send` はすぐに送信します。下書きの場合は、`draft send` に確認コードを渡すか、ターミナルで確認するまで送信されません。

```bash
co gmail draft create alice@example.com "Hello" "Thanks for the meeting today!"
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

## 5. Bot には送信ではなく閲覧を頼む

例：「co gmail inbox --unread を実行して、返信が必要なものを要約して。何も送信しないで」。コマンドの承認は有効のままにしてください。

## FAQ

### Grok Bot にはすでに Gmail との連携がありますか？

はい。Grok Bot のドキュメントには、1 つのメールボックスで検索、閲覧、下書き、送信、ラベル付けができる Gmail アプリの説明があります。`co gmail` は ConnectOnion の CLI で、そのアプリとは別のものです。

### co gmail でメールを送れますか？

はい。`co gmail send` はすぐに送信します。まず `co gmail draft create` で下書きを作り、確認してから `co gmail draft send` を使うことをおすすめします。

### Google Cloud のプロジェクトは必要ですか？

いいえ。`co auth google` は OpenOnion の Google アプリを使います。

### Bot は自分のクラウドコンピュータから Gmail を使えますか？

コマンドを実行するマシンに `co` がインストールされ、Google にサインイン済みの場合だけです。ノートパソコンでサインインしても、クラウドコンピュータに自動で引き継がれることはありません。

## 関連ページ

- [Claude Code や Codex と Gmail を連携する](/guides/claude-code-gmail)
- [AI エージェントに Gmail と Outlook を使わせる](/guides/ai-agent-gmail)
- [co gmail リファレンス](/cli/gmail)
- [中文版：Grok Bot 接入 Gmail](/zh/guides/grok-bot-gmail)

更新日 2026-12-23。Gmail のコマンドは public/cli/gmail.md と照合しています。Grok Bot の Gmail アプリの説明は、公開されているコンピュータとアプリのページに基づいています。このページのために、Grok Bot で co gmail を実行してはいません。
