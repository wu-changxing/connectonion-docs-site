---
title: "Google スプレッドシート CLI（co gsheet）| ConnectOnion"
description: "スクリプトや AI エージェント向けの Google スプレッドシート CLI です。行を JSON で読み、行を追加し、列名を指定して更新できます。1.9.9 のプレビュー版で使えます。"
heading: "Google スプレッドシート CLI（`co gsheet`）"
source: "1e2cdb420e0a"
anchors: ["commands"]
---

Google スプレッドシートを、ヘッダー行をキーにして 1 行ずつ読み書きします。エージェントは、ファイル全体をダウンロードし、編集中の人がいるシートにコピーを上書きしなくても、1 行を追加したり、ステータスを 1 つ変えたりできます。`co gdrive` と同じ Google のサインインを使います。ドライブの権限が読み取りだけの場合は、読めますが書き込めません。

## コマンド

```bash
co gsheet list                                           # Sheets you can open
co gsheet read "Video tracker" --tab Videos              # JSON rows keyed by the header row
co gsheet read <sheet-id> --where status=filming         # only rows where a column equals a value
co gsheet append <sheet-id> --tab Videos --row '{"topic":"Teaser","status":"to film"}'
co gsheet update <sheet-id> --tab Videos --row 7 --set status=published --set views_7d=1200
```

- シートは、URL、ID、または正確なタイトルで指定します。タイトルが複数のスプレッドシートに一致する場合は、それぞれの ID を示して拒否します。
- `read` は 1 行につき 1 つの JSON オブジェクトを出します。`_row` は、`update` に渡す行番号です。空の行は省きます。`--range A1:F50` を使うと、代わりに加工していない行を読みます。
- `append` と `update` は、1 行目の列名を使います。存在しない列名は拒否し、何も書き込みません。`update` が変えるのは `--set` で指定したセルだけで、1 行目は変更できません。
- 値は、スプレッドシートに入力したときと同じように扱われます。`=SUM(B2:B9)` は数式のまま、`1200` は数値になります。
