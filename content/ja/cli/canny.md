---
title: "Canny CLI：フィードバック、投票、更新履歴（co canny）| ConnectOnion"
description: "投票の多い要望を探し、コメントを読み、ステータスの変更、返信、更新履歴の作成ができる Canny CLI です。書き込みの前には必ずプレビューが出ます。"
heading: "Canny CLI（`co canny`）"
source: "e7023aa5cfe3"
anchors: ["set-up","commands","the-five-most-voted-open-requests","mark-a-request-planned-and-tell-its-voters","changelog","a-post-you-can-open-but-no-listing-shows","free-plan","rate-limits","errors","not-built"]
---

Canny のボードを読み、投票の多い要望を探し、要望のコメントを読み、planned に移して投票者に知らせ、返信し、更新履歴を書けます。`co canny` は Canny の REST API を直接呼び出します。MCP サーバーも `npx` も使わず、`connectonion` 以外にインストールするものはありません。

読み取りでは何も変わりません。`status`、`comment`、`changelog create` はプレビューを表示するだけで、`--yes` を付けるまで何も変更しません。

## 設定

1. Canny の **Settings → API** で、シークレット API キーをコピーします。
2. どのプロジェクトからも読める場所に、暗号化して保存します。

   ```bash
   co env set CANNY_API_KEY <key> --secret
   ```
3. ステータスの変更やコメントには、もう 1 つ設定が必要です。Canny はどの管理者が変更したかを記録しますが、API キーからは誰なのかがわかりません。そこで、自分の Canny ユーザー ID を一度だけ登録します。

   ```bash
   co canny check --email you@example.com     # prints your id and whether you are an admin
   co env set CANNY_USER_ID <id>
   ```

   ステータスを変更できるのは Canny の管理者だけです。読み取りにこの設定は要りません。
4. 確認します。

   ```bash
   co canny check
   ```

   キーの取得元、ワークスペース（API に会社のエンドポイントがないため、ボードの URL から読み取ります）、キーで見えるボード、操作するユーザーが表示されます。

キーは、シェル、選択中の env ファイル（`~/.co/keys.env`、または `co --env-file` で指定したファイル）、`co env set --secret` が書き込む暗号化ストアの順に探します。`co` のどのコマンドも同じ方法で探します（`connectonion.environment.setting`）。`CANNY_USER_ID` の探し方も同じです。

## コマンド

| コマンド | 内容 | Canny への変更 |
| --- | --- | --- |
| `co canny check [--email <address>]` | キー、ワークスペース、ボード、操作するユーザー。`--email` でユーザーの ID を調べる | なし |
| `co canny boards [--json]` | 各ボードの ID、投稿数、公開か非公開か | なし |
| `co canny posts [--board <id or name>] [--status <status>] [--sort newest\|oldest\|score\|statusChanged\|trending] [-n 20] [--json]` | 投稿の ID、投票数、ステータス、ボード、作成日、タイトル | なし |
| `co canny search "<words>" [--board ...] [-n 20] [--json]` | 語句に一致する投稿。一致度の高い順 | なし |
| `co canny post <id> [--json]` | 1 件の投稿の詳細、投票数、ステータス、担当者、ETA、新しいコメント 20 件 | なし |
| `co canny status <id> <status> [--comment "..."] [--notify] [--yes]` | ステータスを変更。`--notify` を付けると、Canny が管理者以外の投票者にメールを送る | `--yes` を付けた場合 |
| `co canny comment <id> "<text>" [--internal] [--yes]` | 自分の管理者ユーザーでコメント。`--internal` でチーム内に限定（Canny の Free プランでは不可） | `--yes` を付けた場合 |
| `co canny changelog [-n 10] [--json]` | 更新履歴の項目。未公開のものが先 | なし |
| `co canny changelog create "<title>" --details <text or -> [--publish] [--yes]` | 新しい項目。`--publish` がなければ下書き。`-` は標準入力からテキストを読む | `--yes` を付けた場合 |

`--status` には、Canny の組み込みステータス（`open`、`"under review"`、`planned`、`"in progress"`、`complete`、`closed`）か、チームが作ったカスタムステータスを指定します。カンマ区切りで複数指定できます。`--sort score` は投票の多い順です。投票数は Canny の `score` です。

`--json` は、テキストの一覧と同じ項目を 1 つの JSON オブジェクトとして標準出力に出します。`Next:` 行は標準エラー出力に移るので、出力はそのまま解析できます。

## 投票の多い未対応の要望 5 件

```bash
co canny posts --status open --sort score -n 5
```

```
5 posts; more match, raise -n to see them
6a2889c586d7b8843bf4cf05    72 votes  open          Feature Requests  2026-09-30  Dark mode
...
Next: co canny post 6a2889c586d7b8843bf4cf05
```

各行の先頭は投稿 ID で、`post`、`status`、`comment` に渡せます。

## 要望を planned にして投票者に知らせる

```bash
co canny status 6a2889c586d7b8843bf4cf05 planned --comment "On the roadmap for October" --notify
```

```
Change "Dark mode" (6a2889c586d7b8843bf4cf05): open -> planned.
Comment: On the roadmap for October
Votes: 72; this emails its non-admin voters
Recorded as Canny user 6a2889c586d7b8843bf4cf07 (CANNY_USER_ID)
Nothing changed: this was a preview.
Next: co canny status 6a2889c586d7b8843bf4cf05 planned --comment 'On the roadmap for October' --notify --yes
```

変更するには、`Next:` 行を実行します。投稿の現在のステータスと同じものを設定しても Canny は受け付けますが、何も記録されず、メールも送られません。プレビューにもそう表示されます。通常の `co canny comment` では誰にもメールが届きません。投票者に知らせるには、`--notify` を付けてステータスを変更してください。

## 更新履歴

```bash
co canny changelog -n 5
cat notes.md | co canny changelog create "Dark mode" --details - --yes
```

`--publish` がなければ、項目は下書きになります。ここで API から作った項目について、Canny は購読者にメールを送りません。送る場合は Canny の更新履歴エディタを使ってください。Canny の API には項目を削除する方法がないので、プレビューをよく確認してください。

## 開けるのに一覧に出ない投稿

一覧（`posts`、`search`）とボードの投稿数は、Canny 自身のリストから得ています。Canny は、投稿が ID で開ける状態のまま、そのリストから外すことがあります。2026-10-01 にテスト用アカウントで確認した例では、`posts/create` でテストらしい文面（「[co canny test] ...」「Safe to delete.」）の投稿を作ったところ、`co canny post <id>` で開け、ステータスの変更とコメントもできました。それでも 1 時間後の時点で、`posts/list`、`search`、ボードの投稿数のどれにも現れませんでした。同じ方法で普通の文面の投稿を作ると、すぐに一覧に出て、件数にも入りました。Canny の API で違いが見えるのは `posts/retrieve` です。一覧に出た投稿には `idea`（`source: api`）と作成者の投票（`score: 1`）があり、隠れた投稿は `idea: null` と `score: 0` で、`ideas/list` にも含まれません。これはリクエストの問題ではなく、Canny の挙動です。`co canny` は、ドキュメントに記載された `posts/list` の呼び出しで一覧を取得しています。最も可能性が高い原因は Canny のスパム審査（Autopilot）で、スパムの疑いが強いと判断した投稿を、管理者が承認するまで保留します。ただし、Canny の管理画面での確認はしていません。あるはずの投稿が見つからないときは、ID で開き、Canny の管理者の受信トレイを探してください。

## Free プラン

Canny の Free プランでは、内部コメントが使えません。`co canny comment --internal --yes` は `plan does not support internal comments` で拒否されます。`Next:` 行は `--internal` を外した同じコメントですが、公開コメントになるため、プレビューの形で示します。

## レート制限

Canny の上限は、プランに応じて 1 秒あたり 5～20 件、1 分あたり 100～600 件、1 時間あたり 1,000～15,000 件です。超えると、`Retry-After` ヘッダー付きの HTTP 429 を返します。`co canny` は、60 秒以内の `Retry-After` なら 1 回だけ待ってから、もう一度試します。それより長い待ち時間（1 時間単位の上限）や 2 度目の 429 では、待つべき秒数ともう一度実行するコマンドを示し、終了コード 1 で終わります。1 分を超えて待つことはないので、エージェントが 1 時間も止まったままになることはありません。

## エラー

失敗すると必ず終了コード 1 で終わり、原因を標準エラー出力に出し、最後に `Next:` 行を 1 つ示します。

| 終了コード | 表示 | 次のコマンド |
| --- | --- | --- |
| 1 | `CANNY_API_KEY is not set in ~/.co/keys.env` | `co env set CANNY_API_KEY <key> --secret` |
| 1 | `Canny rejected the API key (HTTP <code>: ...)` | `co env set CANNY_API_KEY <key> --secret` |
| 1 | `Canny records which admin changed a status ...`（`CANNY_USER_ID` がない） | `co canny check --email you@example.com` |
| 1 | `No Canny board is named "..."` | `co canny boards` |
| 1 | `Canny refused v1/posts/retrieve (HTTP 400): invalid post id` | `co canny posts` |
| 1 | `Canny refused v1/comments/create (HTTP 400): plan does not support internal comments` | `--internal` を外した同じコメント（公開） |
| 1 | `Canny's rate limit is reached (HTTP 429) ...` | 待ってから、同じコマンド |
| 2 | 使い方の誤り（不明なフラグ、`-n 0`） | `co canny <command> --help` |

## 未対応の機能

投稿の作成、ユーザーに代わっての投票、投稿の統合、タグ、カテゴリ、投稿やコメントの削除には対応していません。Canny の API にはありますが、まだ必要になっていません。
