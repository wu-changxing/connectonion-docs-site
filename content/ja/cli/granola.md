---
title: "Granola CLI：会議の要約を読む（co granola）| ConnectOnion"
description: "読み取り専用の Granola CLI です。個人フォルダとノートを一覧にし、会議の要約を Markdown か JSON でターミナルから読めます。"
heading: "Granola CLI（`co granola`）"
source: "4b190df5e3bb"
anchors: ["setup","browse-personal-folders-and-notes","rem-source-json-commands","privacy-boundaries-amp-exit-codes"]
---

`co granola` は、Granola の公開 API v1 を使い、個人フォルダにある生成済みの会議の要約を読みます。どのコマンドも完全に読み取り専用です。Granola 側のデータもローカルディスクも変更しません。

## セットアップ

Granola の設定で個人用 API キーを作り、ConnectOnion の暗号化ストアに保存します。

```bash
co env set GRANOLA_API_KEY grn_... --secret
co granola check
```

`GRANOLA_API_KEY` は、`co` の標準の順序で探します。最初にプロセスの環境変数、次に有効な `.env`、最後に `--secret` の暗号化ストアです。

## 個人フォルダとノートを見る

```bash
co granola folders
co granola notes fld_example --limit 20
co granola show not_example --folder fld_example
```

一覧と読み取りの対象は、個人フォルダ（`space_id: null`）だけです。共有スペースのフォルダとノートは必ず拒否します。Granola の API は、親フォルダを一覧にすると子フォルダも含めて返します。そのため、サブフォルダのあるフォルダを指定するときは `--include-children` が必要です（その場合も、配下のフォルダがすべて個人用であることを確認します）。

## REM のソース用 JSON コマンド

`co granola` は、独立した CLI ソースの取り決め（DD-081）を実装しています。範囲はコマンドラインの `--folder` で明示し、REM 内部の状態ファイルには一切依存しません。

```bash
co granola changes --since 2026-11-20T00:00:00Z --folder fld_example --json
co granola show not_example --folder fld_example --json
```

- `changes --json` は `{"since": "...", "until": "...", "items": [{"id", "version", "time", "title", "link"}]}` を返します。並びは `updated_at` の古い順です。`until` は読み取りを始める前に記録されるので、呼び出し側が次の `--since` に `until` を渡せば、その間に行われた編集を取りこぼしません。削除されたノートは含みません。
- `show --json` は `<id>` または `granola:<id>` を受け取り、`{"id", "version", "time", "created", "meeting_time", "title", "text", "author": null, "link", "folder_id"}` を Granola から直接取得して返します。

## プライバシーの範囲と終了コード

非公開のメモ、逐語の文字起こし、参加者のメールアドレス、音声、添付メディアは、クライアント側で取り除かれ、返されることはありません。既知の認証トークンのパターンに一致するタイトルや要約は、`[withheld: possible credential]` に置き換えます。

- **終了コード `0`**：読み取りに成功しました（一覧が空の場合も含みます）。
- **終了コード `1`**：キーがない、または拒否された。共有スペースやフォルダの範囲外なので拒否した。レート制限にかかった。ページの取得が最後まで終わらなかった。標準エラーにエラーと `Next:` の復旧コマンドを表示し、標準出力には途中までの JSON を出しません。
- **終了コード `2`**：CLI の引数の誤りです（例：タイムゾーンのない `--since`）。
