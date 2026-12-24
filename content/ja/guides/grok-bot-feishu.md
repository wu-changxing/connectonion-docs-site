---
title: "Grok Bot と Feishu・Lark の連携 | ConnectOnion"
description: "Grok Bot の公開ドキュメントに、Feishu や Lark のアプリは見つかりませんでした。co feishu と co lark は、ボットを作り、メッセージを受信して返信します。リスナーは、接続を保つマシンで動きます。"
heading: "Grok Bot と Feishu・Lark を連携する方法"
lead: "Grok Bot の公開ドキュメントに、Feishu や Lark のアプリは見つかりませんでした。co feishu と co lark は、ボットを作り、メッセージを受信して返信します。リスナーは、接続を保つマシンで動きます。"
source: "caa9cf6097ad"
anchors: ["check-what-grok-bot-documents","create-the-bot","listen-receive-reply","let-a-command-answer-one-message","use-co-lark-for-lark","faq","does-grok-bot-have-a-native-feishu-connector","do-i-need-a-public-url","can-it-edit-feishu-docs","can-the-bot-run-this-on-its-cloud-computer","related"]
---

確認した Grok Bot のアプリのドキュメントに、Feishu と Lark は見つかりませんでした。載っているのは、Gmail、Slack、Notion、Google ドライブ、Teams などのアプリです。`co feishu` は、Feishu のボットを扱う ConnectOnion の CLI です。`co auth feishu` が QR コードを表示し、`co feishu listen` が接続を保ち、`receive` が次のメッセージを出力し、`reply` がそれに返信します。`co lark` は Lark 用の同じツールで、専用の認証情報を使います。エージェントがこれらのコマンドを使えるのは、ボットがサインインしていて、リスナーを動かし続けられるマシンでコマンドを実行できる場合だけです。Feishu のドキュメント、カレンダー、承認は読みません。

Python 3.11 以降が必要です。`python3 --version` で確認できます。

## 1. Grok Bot のドキュメントにある内容を確かめる

Grok Bot の[概要](https://docs.grok.com/grok-bot/overview)と[コンピュータとアプリ](https://docs.grok.com/grok-bot/computer-and-apps)のページは、連携できるアプリとクラウドコンピュータを説明しています。そこに Feishu と Lark の名前はありません。このページは、カスタムコネクタを追加するものではありません。紹介するのは CLI で、`co` を動かすマシンのシェルが必要です。

## 2. ボットを作る

Feishu か Lark で QR コードを読み取ります。アプリは自分のテナントに作られます。すでにあるボットを使うときは `--app-id cli_…` を付けてください。中国以外で使う Lark の場合、同じ認証から Lark に移ることができ、その後のコマンドには `co lark` を使います。

```bash
pip install connectonion
co init
co auth feishu
co feishu check
```

## 3. 待ち受け、受信、返信をする

ボットをグループに追加してメンションするか、ダイレクトメッセージを送ります。`listen` が接続を保ちます。コンピュータはスリープさせないでください。`receive` は JSON を 1 行出力します。返信には、そのメッセージの `id` を使います。

```bash
co feishu listen
co feishu receive
co feishu reply <message-id> "On it."
```

## 4. コマンドに 1 件だけ答えさせる

`consume --once` は、メッセージを 1 件受信し、コマンドを実行し、その出力を返信します。ボットにメッセージを送れる人なら誰でもそのコマンドを動かせるので、その人たちに許してよい権限だけを渡してください。

```bash
co feishu consume --once -- ./answer.sh
```

## 5. Lark には co lark を使う

`co lark` の操作は同じで、専用の `LARK_APP_ID` と `LARK_APP_SECRET` を使います。Feishu と Lark では、編集、削除、リアクションは実装されていません。

```bash
co lark check
co lark receive
```

## FAQ

### Grok Bot に Feishu の標準コネクタはありますか？

このページのために確認した Grok Bot の公開ドキュメントには、見つかりませんでした。`co feishu` は別の CLI です。

### 公開 URL は必要ですか？

いいえ。リスナーは外へ向けて接続します。そのコンピュータの電源が切れているときやスリープ中は止まります。

### Feishu のドキュメントを編集できますか？

いいえ。`co feishu` はボットのメッセージ用です。ドキュメント、スプレッドシート、カレンダーには、Lark 自身のツールを使ってください。

### Bot のクラウドコンピュータで実行できますか？

ConnectOnion がそこにインストールされ、ボットがそこで認可され、リスナーをそこで動かし続けられる場合だけです。ノートパソコンでのログインが、Bot と一緒に移ることはありません。

## 関連ページ

- [Claude Code や Codex と Feishu・Lark を連携する](/guides/claude-code-feishu)
- [co feishu と co lark のリファレンス](/cli/feishu)
- [Grok Bot と Gmail を連携する](/guides/grok-bot-gmail)
- [中文版：Grok Bot 接入飞书和 Lark](/zh/guides/grok-bot-feishu)

更新日 2026-12-23。Feishu と Lark のコマンドは public/cli/feishu.md と照合しています。このページのために、Grok Bot で co feishu を実行してはいません。
