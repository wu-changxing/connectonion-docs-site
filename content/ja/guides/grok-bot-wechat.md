---
title: "Grok Bot と WeChat の連携：Mac で履歴を読む | ConnectOnion"
description: "Grok Bot の公開ドキュメントに WeChat コネクタはありません。Mac なら、co wechat で WeChat の自分のチャットを一覧、閲覧、検索できます。読み取り専用で、送信、返信、削除はできません。"
heading: "Grok Bot は WeChat と連携できる？"
lead: "Grok Bot の公開ドキュメントに WeChat コネクタはありません。Mac なら、co wechat で WeChat の自分のチャットを一覧、閲覧、検索できます。読み取り専用で、送信、返信、削除はできません。"
source: "20550e31c1f5"
anchors: ["separate-the-two-wechat-jobs","install-co-on-the-mac-that-has-wechat","allow-the-bot-to-run-a-command-on-this-mac","prepare-wechat-for-reading","list-read-and-search","faq","can-grok-bot-connect-to-wechat","can-grok-bot-reply-on-wechat-with-this","does-it-work-on-windows-or-a-phone","can-the-cloud-computer-read-my-wechat","related"]
---

Grok Bot の公開ドキュメントに、WeChat コネクタの記載はありません。今できることは、もっと限られています。`co wechat` は、Mac 版 WeChat の自分のチャットをターミナルから読みます。できるのは、一覧、閲覧、検索、連絡先の検索です。読み取り専用で、送信、返信、削除はできません。動くのは macOS だけです。Grok Bot の FAQ によると、Bot があなたのデスクトップでコマンドを実行するのは、「Execution on this computer」を許可した場合だけです。Bot のクラウドコンピュータは別のマシンなので、Mac 版 WeChat のファイルは見えません。これは WeChat から Grok Bot にメッセージを送る方法ではなく、WeChat のボットでもありません。

Python 3.11 以降が必要です。`python3 --version` で確認できます。

## 1. WeChat でやりたいことを 2 つに分ける

「Grok Bot と WeChat の連携」には、WeChat から Bot にメッセージを送ることと、すでにあるチャットを Bot に読ませることの、2 つの意味があります。Grok Bot の[概要](https://docs.grok.com/grok-bot/overview)には、Slack、Notion、Google ドライブ、Teams、カスタムツールが挙がっています。WeChat は見つかりませんでした。第三者の WeChat ブリッジは、Grok Bot のドキュメントに載っているコネクタではなく、このページでも設定しません。Mac で自分の履歴を読むには、`co wechat` を使います。

## 2. WeChat の入っている Mac に co をインストールする

Mac 版 WeChat がインストールされ、サインイン済みである必要があります。Python は 3.11 以降です。

```bash
pip install connectonion
co init
```

## 3. この Mac でのコマンドの実行を Bot に許可する

Grok Bot の [FAQ](https://docs.grok.com/grok-bot/faq) によると、Bot は自分のクラウドコンピュータで動きます。あなたのデスクトップでコマンドを実行するのは、Settings → Computer → Your computer で許可した場合だけです。標準では毎回確認されます。この承認は有効のままにしてください。クラウドコンピュータにチャットの文章を貼り付けても、そこの `co wechat` からあなたの Mac が見えるようにはなりません。

## 4. WeChat を読む準備をする

macOS は WeChat のフォルダを保護しています。ターミナルにフルディスクアクセスを許可してから、データベースの鍵を取得します。鍵の取得では、WeChat を終了し、署名し直した一時的なコピーを開きます。この手順は Tencent のサポート対象外です。実行する前に [WeChat CLI のリスク](/guides/claude-code-wechat)を読んでください。

```bash
co wechat doctor
co wechat key capture
```

## 5. 一覧、閲覧、検索をする

行番号は 15 分間使えます。チャット名でも指定できます。これらのコマンドを実行し、出力された文章を要約するよう Bot に頼みます。その文章は、Bot が使うモデルに送られます。

```bash
co wechat
co wechat read 1 --limit 50
co wechat search invoice
co wechat contacts --search Ada
```

## FAQ

### Grok Bot は WeChat と連携できますか？

確認した Grok Bot の公開ドキュメントには、WeChat の標準コネクタはありませんでした。Mac でのコマンドの実行を Bot に許可すれば、`co wechat` を実行してチャットを読めます。その場合も、送信、返信、削除はできません。

### これを使って Grok Bot から WeChat で返信できますか？

いいえ。`co wechat` は送信、返信、削除ができません。

### Windows やスマートフォンでも動きますか？

いいえ。`co wechat` が動くのは macOS だけで、対象は Mac 版 WeChat です。

### クラウドコンピュータから自分の WeChat を読めますか？

いいえ。チャットは、あなたの Mac にある Mac 版 WeChat の中にあります。クラウドコンピュータにそのフォルダはありません。

## 関連ページ

- [Grok Bot と Muse の比較](/guides/grok-bot-vs-muse)
- [Claude Code や Codex で WeChat を読む](/guides/claude-code-wechat)
- [co wechat リファレンス](/cli/wechat)
- [中文版：Grok Bot 如何接入微信](/zh/guides/grok-bot-wechat)

更新日 2026-12-23。ConnectOnion のコマンドは、このサイトの public/cli（WeChat、ドライブ、Outlook）と安定版 1.9.8 のヘルプに照らして確認しました。Grok Bot、Muse、Claude Duet の説明は、リンク先の各製品の公開ページに基づいています。このページのために、これらのエージェントで co を実行してはいません。このページでは、価格、速度、回答の質を比較していません。
