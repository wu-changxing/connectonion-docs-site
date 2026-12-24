---
title: "Claude Duet と WeChat の連携：Mac で履歴を読む | ConnectOnion"
description: "Claude Duet の公開ページにある連携アプリは、メール、カレンダー、ファイルなどで、WeChat はありません。Mac なら co wechat で自分のチャットを読めます。読み取り専用です。"
heading: "Claude Duet は WeChat と連携できる？"
lead: "Claude Duet の公開ページにある連携アプリは、メール、カレンダー、ファイルなどで、WeChat はありません。Mac なら co wechat で自分のチャットを読めます。読み取り専用です。"
source: "4853af29aa29"
anchors: ["read-duets-own-description","do-not-treat-duet-as-claude-code","install-co-on-the-mac-with-wechat","read-only-after-key-capture","if-duet-cannot-run-the-command","faq","can-claude-duet-connect-to-wechat","can-duet-send-a-wechat-message-with-this","is-this-the-same-as-claude-code-and-wechat","does-it-work-on-windows","related"]
---

Claude Duet の公開ページでは、連携したアプリ、クラウドコンピュータ、許可したアプリやフォルダを使える Mac アプリを備えた、自分から動く仕事用エージェントだと説明されています。そのページに、WeChat の標準コネクタは見つかりませんでした。`co wechat` は、Mac 版 WeChat の自分のチャットをターミナルから読みます。できるのは、一覧、閲覧、検索、連絡先の検索です。読み取り専用で、送信、返信、削除はできません。動くのは macOS だけです。Claude Duet のヘルプによると、Mac アプリは許可したアプリを使い、許可したフォルダを読めます。`co wechat` を実行できるターミナルについての記載はありません。Duet がこのコマンドを実行できるかどうかは、確認していません。Claude Code は別のアプリで、あなたのコンピュータでコマンドを実行できます。[Claude Code の WeChat ガイド](/guides/claude-code-wechat)で説明しているのは、こちらの方法です。

Python 3.11 以降が必要です。`python3 --version` で確認できます。

## 1. Duet 自身の説明を読む

[Claude Duet の製品ページ](https://claude.com/product/claude-duet)によると、Duet はメール、カレンダー、チャット、ファイルなど、連携したアプリの中で動き、Web も閲覧できます。[Claude Duet の入門ガイド](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet)は、Gmail、Google カレンダー、Google ドライブ、Slack などのコネクタを挙げ、Duet はクラウド上の専用のコンピュータで動くと説明しています。どちらの一覧にも WeChat はありません。

## 2. Duet を Claude Code と同じものと考えない

Claude Code はターミナルで動き、Mac で `co wechat` を実行できます。Duet は別のアプリです。ヘルプによると、Duet は Claude Code のセッションを始められます。これは、Duet 自体に WeChat コネクタがあることとは違います。

## 3. WeChat の入っている Mac に co をインストールする

`co wechat` は、Mac 版 WeChat の自分のチャットをターミナルから読みます。できるのは、一覧、閲覧、検索、連絡先の検索です。読み取り専用で、送信、返信、削除はできません。動くのは macOS だけです。

```bash
pip install connectonion
co init
co wechat doctor
```

## 4. 鍵を取得してから読む

`co wechat key capture` を実行する前に、[WeChat CLI のガイド](/guides/claude-code-wechat)にあるリスクの説明に従ってください。その後で、一覧、閲覧、検索ができます。

```bash
co wechat key capture
co wechat
co wechat read 1 --limit 50
co wechat search invoice
co wechat contacts
```

## 5. Duet がコマンドを実行できないとき

自分でコマンドを実行するか、その Mac ですでにシェルを使えるエージェントに頼んでください。Duet のクラウドコンピュータから、Mac 版 WeChat のファイルが見えるとは考えないでください。

## FAQ

### Claude Duet は WeChat と連携できますか？

確認した Claude Duet のページには、WeChat の標準コネクタはありませんでした。自分のチャットを読むのは別の作業で、Mac の `co wechat` が必要です。

### これを使って Duet から WeChat のメッセージを送れますか？

いいえ。`co wechat` は送信、返信、削除ができません。

### Claude Code と WeChat の組み合わせと同じですか？

CLI は同じですが、エージェントが違います。Claude Code はターミナルのコマンドを実行できます。Claude Duet で実行できるかどうかは、確認していません。

### Windows でも動きますか？

いいえ。`co wechat` が動くのは macOS だけです。

## 関連ページ

- [Claude Code や Codex で WeChat を読む](/guides/claude-code-wechat)
- [Grok Bot と WeChat](/guides/grok-bot-wechat)
- [Muse と WeChat](/guides/muse-wechat)
- [中文版：Claude Duet 如何接入微信](/zh/guides/claude-duet-wechat)

更新日 2026-12-23。ConnectOnion のコマンドは、このサイトの public/cli（WeChat、ドライブ、Outlook）と安定版 1.9.8 のヘルプに照らして確認しました。Grok Bot、Muse、Claude Duet の説明は、リンク先の各製品の公開ページに基づいています。このページのために、これらのエージェントで co を実行してはいません。このページでは、価格、速度、回答の質を比較していません。
