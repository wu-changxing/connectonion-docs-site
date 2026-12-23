---
title: "Jira CLI（読み取り専用）：課題とコメント（co jira）| ConnectOnion"
description: "読み取り専用の Jira Cloud CLI です。プロジェクトを一覧にし、課題をコメント付きで読み、指定した日時以降の変更を確認できます。1.9.9 のプレビュー版で使えます。"
heading: "Jira CLI（`co jira`）"
source: "611ae3c3f152"
anchors: ["connect-a-test-account","read-what-changed","json-and-live-citations","limits-and-verification"]
---

`co jira` で、自分が関わる Jira Cloud の課題、プロジェクト全体、またはコメント付きの 1 件の課題を読めます。すべてのコマンドは読み取り専用で、元データのコピーもローカルのチェックポイントも書き込みません。

## テスト用アカウントを連携する

読みたい Jira Cloud のプロジェクトの閲覧を許可されたアカウントを使ってください。まず `co jira verify --help` を実行します。サイトのルートとメールアドレスを設定し、Bash または Git Bash の非表示の入力でトークンを入力します。トークンの値そのものを、コマンド、スクリーンショット、チャット、ソースファイルに貼り付けないでください。

```sh
co env set JIRA_URL https://your-team.atlassian.net
co env set JIRA_EMAIL you@example.com
read -rsp "Jira API token: " JIRA_API_TOKEN; echo
co env set JIRA_API_TOKEN "$JIRA_API_TOKEN" --secret
unset JIRA_API_TOKEN
co jira verify
co jira projects
```

メールアドレスは Atlassian のトークンに紐付くものを、トークンは読み取り権限のある対応済みのものを使います。確認の対象はそのアカウントであり、すべてのプロジェクトへのアクセスではありません。別の設定を選ぶ場合は、どのコマンドにも `co --env-file PATH` を付けたままにしてください。認証エラーには、安全な復旧の手順が示されます。

## 変更された内容を読む

```sh
co jira changes --since 2026-11-01T00:00:00Z
co jira changes --project ALPHA --since 2026-11-01T00:00:00Z --json
co jira changes --project ALPHA --issues ALPHA-1 --since 2026-11-01T00:00:00Z
co jira show ALPHA-1
co jira issues ALPHA ALPHA-1 ALPHA-2 --json
```

`--project` を付けない `changes` は、トークンで読めるすべてのプロジェクトから、自分が関わる課題（担当者、報告者、ウォッチャー）を読みます。`co asana changes` が自分に割り当てられたタスクを読むのと同じ考え方です。`--project` を付けると、代わりにそのプロジェクトの全課題を読みます。`--issues` を繰り返すと、指定した課題に絞り込めます。新しいコメントも課題の変更にあたるので、一覧に出ます。`show` は 1 件の課題を全コメント付きで読みます。任意の `--project` を付けると、別のプロジェクトのキーを読み取り前に拒否します。検索とコメントの全ページを取得してから、成功とします。削除された項目やアクセスできない項目があっても、「読み取りに成功し、結果が空だった」ことの証拠にはなりません。

## JSON と最新の内容を指す引用

`--json` を付けない場合、どちらのコマンドも人が読むための行を表示します。`changes --json` は `{since, until, scope, items}` を返します。各項目には `id`、`version`、`time`、`title`、`project`、`status`、`link` があります。`until` を次の `--since` に渡してください。境界は両端を含むため、同じ項目が繰り返されることがあります。id と version の組で重複を除いてください。カーソルの管理は呼び出し側が行い、コマンドは何も書き込みません。

`show --json` は `id`、`title`、`text`、`author`、`author_id`、`time`、`link`、`source`、`version`、`project`、`status`、`resolved_at`、`assignee`、`assignee_id`、`assigned_to_you`、`due`、`comments` を返します。`text` は、ADF から変換した説明に続けて、全コメントを古い順に投稿者と時刻付きで並べたもので、自分のコメントには `(you)` が付きます。2 人が同じ名前のこともあるため、各コメントには `author_id` と `you` があります。添付ファイルと変更履歴は読みません。`version` は Jira 自身の更新時刻に従い、編集やコメントのたびに進みます。そのため `changes` と `show` で値が一致します。保存されたコピーを示すものではありません。

引用は `jira:ALPHA-1` と書き、`co jira show ALPHA-1 --json` で読みます。内容は、引用した後に変わっている可能性があります。課題が存在しない場合やアクセスできない場合は、失敗を報告します。過去のスナップショットで代用することはありません。情報源の選択と承認は REM が受け持ちます。Jira のトークンが使えることは、読み取りへの同意を意味しません。

`--json` では、標準出力にはデータだけが出ます。エラーと次の手順のメッセージは標準エラー出力に出ます。変更の一覧が空の場合も含め、読み取りに成功すれば終了コードは 0 です。情報源の失敗では、途中までの成功の一覧を出さずに終了コード 1、CLI の使い方の誤りでは終了コード 2 になります。再試行の前に、表示された復旧のコマンドに従ってください。

## 制限と確認

作成、更新、削除、同期、書き出し、ローカルのスナップショットの保存には対応していません。例と次のコマンドは `co jira <command> --help` で確認できます。自動化のワークフローで使う前に、機密でないテスト用の課題、変更がない期間、別プロジェクトの拒否、JSON の解析を確認してください。この CLI 単体の検証だけでは、REM の夜間処理や Reader での受け入れを証明したことにはなりません。
