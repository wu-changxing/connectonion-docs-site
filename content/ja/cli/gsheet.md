---
title: "Google Sheets CLI（gsheet CLI）で行を読み取り、追加・更新 | ConnectOnion"
description: "ターミナルや AI エージェントからスプレッドシートを一覧表示し、列名をキーにした JSON を読み取ります。--where での絞り込み、行の追加、セルの更新は 1.9.9 プレビュー版で使えます。"
heading: "Google スプレッドシート CLI（co gsheet）"
source: "e0b5d536e958"
anchors: ["gsheet-cli-quick-start","commands","use-it-from-claude-code-codex-or-another-agent","gsheet-cli-vs-google-sheets-mcp-gws","faq","is-there-a-gsheet-cli-which-version-do-i-need","do-i-need-a-google-cloud-project","see-also"]
---

## gsheet CLI のクイックスタート

1.9.9 プレビュー版をインストールし、ブラウザでログインします。`co gdrive` でログイン済みなら `co auth google` は省略できます。

```bash
pip install --pre connectonion
co auth google
co gsheet list
```

## コマンド

URL、ID、または正確なタイトルで指定します。例では注文表 `Orders` を使います。各行の JSON のキーは見出しの列名です。`--range` を指定すると行の値がそのまま返ります。

```bash
co gsheet read "Orders" --tab Sales
co gsheet read "Orders" --range A1:F50
co gsheet read "Orders" --where status=pending
```

注文番号を確認し、結果の `_row` を行番号に使います。**`append` と `update` はプレビューなしですぐに書き込みます。** コピーで個別に試し、`7` は確認した行番号に置き換えてください。

```bash
co gsheet append "Orders" --row '{"order":"DD-001","status":"pending"}'
co gsheet update "Orders" --row 7 --set status=shipped
```

- シートは、URL、ID、または正確なタイトルで指定します。タイトルが複数のスプレッドシートに一致する場合は、それぞれの ID を示して拒否します。
- `read` は 1 行につき 1 つの JSON オブジェクトを出します。`_row` は、`update` に渡す行番号です。空の行は省きます。`--range A1:F50` を使うと、代わりに加工していない行を読みます。
- `append` と `update` は、1 行目の列名を使います。存在しない列名は拒否し、何も書き込みません。`update` が変えるのは `--set` で指定したセルだけで、1 行目は変更できません。
- 値は、スプレッドシートに入力したときと同じように扱われます。`=SUM(B2:B9)` は数式のまま、`1200` は数値になります。

## Claude Code、Codex などのエージェントから使う

未処理の注文と行番号を表示し、承認を待ってからステータスを変更するように頼みます。

## gsheet CLI と Google Sheets MCP、gws の違い

シェルを使えるエージェントなら `co gsheet` を直接実行できます。Google Sheets MCP ではクライアントの接続先サーバーを確認してください。コミュニティ版 `gws` の OAuth には Google Cloud プロジェクトが必要です。

## よくある質問

### gsheet CLI はどのバージョンで使えますか？

`co gsheet` は ConnectOnion 1.9.9 プレビュー版限定です。

### Google Cloud プロジェクトは必要ですか？

ConnectOnion では `co auth google` を実行してブラウザで許可します。`co gdrive` と同じログインを使います。

## 関連ページ

- [Claude Code × Google Sheets](/guides/claude-code-google-sheets)
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Gmail CLI](/cli/gmail)
- [Google Drive CLI](/cli/gdrive)
- [Google Calendar CLI](/cli/gcalendar)
