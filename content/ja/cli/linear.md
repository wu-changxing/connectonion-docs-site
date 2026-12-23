---
title: "Linear CLI：issue の一覧・作成・更新（co linear）| ConnectOnion"
description: "ターミナルと AI エージェントのための Linear CLI です。issue の検索、閲覧、作成、更新、コメントができます。書き込みは、--yes を付けるまでプレビューだけを表示します。"
heading: "Linear CLI（`co linear`）"
source: "357412b79284"
anchors: ["setup","names-not-ids","commands","read","write-preview-then-yes","errors","limits","testing"]
---

Linear の issue の一覧、閲覧、検索、作成、更新、コメントを、ターミナルから自分自身として行います。Linear の GraphQL API（`https://api.linear.app/graphql`）と個人用 API キーを使っています（#2049）。

読み取りのコマンドは、読むだけです。`create`、`update`、`comment` は、`--yes` を付けるまでプレビューを表示するだけで、何も変更しません。

> 状態：2026-10-01 に、実際のワークスペースで実行しました（すべての読み取り、存在しない issue と状態、real_api テストによる作成 → コメント → 更新）。単体テストでは、偽の Linear に対して実行しています。[テスト](#testing)を参照してください。

## セットアップ

1. Linear で **Settings → Security & access → Personal API keys** を開き、キーを作ります。`lin_api_` で始まります。
2. 暗号化して保存します。

   ```bash
   co env set LINEAR_API_KEY lin_api_... --secret
   ```

   `--secret` を付けないと、`~/.co/keys.env` に平文で書き込まれます。それでも動きます。シェルで `LINEAR_API_KEY` をエクスポートしていれば、どちらよりも優先されます。
3. 確認します。

   ```bash
   co linear check
   # ✓ Linear workspace Acme linear.app/acme
   #   Acting as Ellis <ellis@example.com>
   # Next: co linear issues --mine
   ```

このキーは、あなたの権限で動きます。作成された issue とコメントは、あなたのものになります。

## ID ではなく名前で指定する

issue は、普段使っている識別子（`ENG-123`）で指定します。それ以外は Linear の画面に表示される名前で指定し、ID はコマンドが調べます。

| 指定するもの | 意味 | 一覧にするコマンド |
| --- | --- | --- |
| `--team ENG` | チームのキー（または正確なチーム名） | `co linear teams` |
| `--state "In Progress"` | ワークフローの状態。`update` では、その issue のチームの状態 | `co linear states --team ENG` |
| `--project "Q4 Launch"` | プロジェクト名 | `co linear projects` |
| `--label bug` | そのチームまたはワークスペースのラベル | `co linear labels --team ENG` |
| `--assignee me` / `--assignee bo@example.com` | 自分、またはメンバーのメールアドレス | `co linear users` |
| `--priority 2` / `--priority high` | 0 なし、1 緊急、2 高、3 中、4 低 |  |

名前の大文字と小文字は区別しません。知らない名前を指定すると、終了コード 1 で終わり、有効な名前と、それを一覧にするコマンドを表示します。

```text
✗ No label in ENG 'bgu'. Valid: Bug, auth
Next: co linear labels --team ENG
```

## コマンド

### 読み取り

```bash
co linear issues --mine                         # your open issues, newest update first
co linear issues --team ENG --state "In Progress" -n 50
co linear issues --project "Q4 Launch" --json
co linear issue ENG-123                         # details, labels, link, description, comments
co linear search "login redirect"               # Linear's full-text search, open or closed
co linear teams | projects | states | labels | users
co linear check
```

`issues` は、`--state` で指定しない限り、完了またはキャンセルされた issue を除きます（`--state Done` で完了した作業を一覧にします）。一覧は、issue ごとに 1 行です。

```text
2 open issues assigned to you
ENG-2  In Progress  High         Ellis  2026-09-30  Login redirect loops
ENG-1  Todo         No priority  -      2026-09-01  Old crash
Next: co linear issue ENG-2
```

`--json` は、同じフィールド（`id`、`title`、`state`、`assignee`、`priority`、`updated`）を JSON の配列として標準出力に表示します。`Next:` の行は標準エラーに出るので、標準出力はそのまま解析できます。`co linear issue ENG-123 --json` では、`url`、`team`、`project`、`labels`、`created`、`description`、`comments` も加わります。

### 書き込み：プレビューしてから `--yes`

```bash
co linear create "Login redirect loops" --team ENG --label bug --priority 2 --assignee me
co linear update ENG-123 --state Done --assignee me --priority 1
co linear comment ENG-123 "Fixed in #42"
```

どのコマンドも、名前を解決したうえで実行内容を表示し、`--yes` を付けて実行する正確なコマンドも示します。

```text
Preview — would change ENG-2 Login redirect loops. Nothing changed in Linear.
  state:       In Progress → Done
Next: co linear update ENG-2 --state Done --yes
```

長い説明やコメントは、`-` を使って標準入力から渡せます。

```bash
cat report.md | co linear create "Crash on login" --team ENG --description - --yes
echo "Fixed in #42" | co linear comment ENG-123 - --yes
```

`create` は、issue をチームの標準の状態で作ります。`update` は、指定したフィールドだけを変更します。更新とコメントは、Linear が issue の購読者に通知します。

## エラー

失敗はすべて終了コード 1 で終わり、原因と `Next:` のコマンドを 1 つ、標準エラーに表示します。

| 原因 | 表示 | 次のコマンド |
| --- | --- | --- |
| キーがない | `LINEAR_API_KEY is not set in ~/.co/keys.env. Create a personal API key in Linear Settings → Security & access → Personal API keys, then save it` | `co env set LINEAR_API_KEY lin_api_... --secret` |
| キーが取り消されたか、間違っている | `Linear rejected LINEAR_API_KEY: You need to authenticate to access this operation. …` | `co env set LINEAR_API_KEY lin_api_... --secret` |
| 存在しない issue | `No issue ENG-999 in this workspace` | `co linear search "<words from its title>"` |
| 存在しない名前 | `No team 'XYZ'. Valid: ENG, OPS` | 一覧を表示するコマンド |
| その他の GraphQL エラー | `Linear: <Linear's message>` | `co linear check` |

変更する内容のない `update` は、終了コード 2 で終わり、`co linear update --help` を案内します。

## 制限

- 一覧は、最大 250 件の 1 ページだけを読みます（チーム、状態、ラベル、プロジェクト、メンバー）。それより大きいワークスペースのページ送りには、まだ対応していません。
- 担当者は `me` かメールアドレスで指定します。表示名では一致しません。
- このバージョンには、削除、アーカイブ、ラベルの編集、サイクル、OAuth はありません。

## テスト

```bash
pytest tests/unit/test_linear_commands.py                 # fake Linear, no network
pytest -m real_api tests/e2e/real_api/test_real_co_linear.py -s
```

実際の API を使うテストは、コマンドと同じ方法でキーを探し（シェル、`~/.co/keys.env`、`--secret` ストアの順）、どこにも設定されていなければスキップします。

このテストは、すべての一覧を読みます。次に、最初のチーム（または `LINEAR_TEST_TEAM`）に `[co linear real_api test] safe to close …` というタイトルの issue を 1 つ作り、コメントを付けて、完了の状態に移します。閉じた issue はワークスペースに残ります。
