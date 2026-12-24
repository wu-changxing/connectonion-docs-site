---
title: "Mac 版 WeChat CLI：履歴の閲覧と検索（co wechat）| ConnectOnion"
description: "Mac 版 WeChat の読み取り専用 CLI です。ターミナルから最近のチャットを一覧にし、履歴を読み、メッセージを検索し、連絡先を探せます。送信はできません。"
heading: "WeChat CLI（`co wechat`）"
source: "c4084c054d56"
anchors: ["quick-start","commands","before-you-capture-keys","privacy","missing-messages"]
---

ターミナルから、Mac 版 WeChat の自分のチャットを読めます。最近のチャットの一覧、1 つのチャットの閲覧、全体の検索、連絡先の検索ができます。読み取り専用で、送信、返信、削除はできません。動くのは macOS だけです。

Claude Code や Codex で初めて使うときの手順は、[Claude Code や Codex で WeChat の履歴を読んで要約する](/guides/claude-code-wechat)（[中文](/zh/guides/claude-code-wechat)）をご覧ください。

## クイックスタート

```bash
co wechat doctor           # what is missing: macOS, folder access, saved keys
co wechat key capture      # once, and again when WeChat adds databases
co wechat                  # recent chats, numbered
co wechat read 1 --limit 50
co wechat search invoice
```

一覧の番号は 15 分間使えます。チャットの名前も使えます。

## コマンド

| コマンド | 内容 |
| --- | --- |
| `co wechat [--limit N]` | 最近のチャットを一覧にする。標準は 20 件 |
| `co wechat read WHO [--limit N]` | 1 つのチャットの最近のメッセージを、古い順に表示する |
| `co wechat search WORDS [--limit N]` | すべてのチャットからテキストメッセージを探す。新しい順 |
| `co wechat contacts [--friends] [--search TEXT] [--json]` | 連絡先を数え、探す |
| `co wechat doctor` | チャットを読めるかを確認し、足りない手順を示す |
| `co wechat key` | 保存済みのデータベースの鍵の数を示す |
| `co wechat key capture` | 各データベースの鍵を保存する。WeChat を終了し、開き直す |
| `co wechat tables [--json]` | 各データベース、そのテーブル、行数を一覧にする |
| `co wechat export --db FILE --table NAME [--format json\|md] [--out FILE]` | 1 つのテーブルを JSON または Markdown で書き出す |
| `co wechat decrypt [--out DIR]` | すべてのデータベースの平文のコピーを書き出す |

## 鍵を取得する前に

WeChat は、データベースごとに別の鍵で暗号化しています。`co wechat key capture` は、まず確認を求め、次に WeChat を終了し、署名し直した一時的なコピーを Apple のデバッガーの下で開きます。スマートフォンを使ってそのコピーにサインインします。鍵は、自分だけが読める `~/.co/wechat/keys.json` に保存され、コピーは削除されます。

この方法は Tencent のサポート対象外で、利用規約で認められていない可能性があります。自分のアカウントでそのリスクを受け入れるかどうかを判断してください。

## プライバシー

- WeChat 自身のファイルを変えることはありません。
- `decrypt` は、履歴のすべてを暗号化せずに書き出します。使い終わったらコピーを削除してください。
- AI エージェントがこれらのコマンドを実行すると、読み取ったテキストは、そのエージェントが使うモデルに送られます。

## メッセージが見つからないとき

チャットの一覧の最後には、データベースがいくつあり、そのうちいくつを鍵で開けるかを示す行があります。鍵のないデータベースの名前も、そこに出ます。スマートフォンから履歴を移すと新しいデータベースができるので、その後で `co wechat key capture` をもう一度実行してください。
