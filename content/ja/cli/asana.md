---
title: "Asana CLI：タスク、期日、コメントを操作（co asana）| ConnectOnion"
description: "Asana のプロジェクトとタスクを読み、期日の変更、タスクの完了、コメントの投稿ができる Asana CLI です。変更は確認するまでプレビューだけで、書き込まれません。"
heading: "Asana CLI（`co asana`）"
source: "b2e01a971d3a"
anchors: ["setup","rows-names-and-gids","read","for-co-rem-changes-and-show","write-preview-then-yes","errors","limits","testing"]
---

ターミナルから、自分のアカウントとして Asana のプロジェクト、タスク、そのやり取りを読み、期日を動かし、タスクを完了または未完了にし、コメントできます。Asana の REST API（`https://app.asana.com/api/1.0`）と個人用アクセストークンで動きます。エージェント向けのガイドは `co-asana` スキル（`connectonion/useful_skills/co-asana/SKILL.md`）です。

`check`、`projects`、`tasks`、`task`、`stories`、`changes`、`show` は読み取り専用です。`update` と `comment` はプレビューを表示するだけで、`--yes` を付けるまで何も変更しません。

> 状況：以下の例は、2026-11-02 に `examples/co-asana-evals` の合成ワークスペースに対して実際のコマンドを実行して得たものです（ネットワークは未使用）。読み取り、`update`、`comment` は、開発中（2026 年 10 月）に実際のワークスペースでも実行しています。`projects` と `tasks` の行は、2026-11-12 以降にこれらのコマンドが表示する列レイアウトで載せています。データは同じです。

## 設定

ターミナルで次を実行します。

```bash
co auth asana
```

トークンは co のブラウザの専用タブ（`co-auth-asana`）で作られます。共有のメインタブには触れません。co のブラウザに Asana の Cookie がない場合は、Chrome の asana.com の Cookie をコピーしてよいか一度だけ尋ねるか（ほかのものはコピーしません）、そのウィンドウでサインインするのを待ちます。続いて Asana の開発者コンソールと新規トークンのフォームを開き、トークンに `co on <this computer> <date>` という名前を付け、残りの作業を示します。Asana の API 規約に同意して **Create token** を押すと、co がトークンを読み取り、Asana に確認したうえで暗号化して保存します。`co env set ASANA_ACCESS_TOKEN <pat> --secret` と同じ保存方法で、こちらを使ってもかまいません。すでに使えるトークンがあればそのまま残し、新しいものは作りません。トークンが表示されることはありません。

どのように終わった場合でも、また貼り付けを求める前にも、コンソールのタブは 1 行の表示に置き換わるので、トークンが画面に残りません。コピーした Asana の Cookie や、サインインでできた Cookie も co のブラウザから消去されます。もともと co のブラウザにあった Asana の Cookie には触れません。

次の場合は、貼り付けに切り替わります。co のブラウザが使えない場合、どの Cookie を持っているか判断できない場合、Asana の Cookie はあるのにサインインしていない場合（そこで入力されたサインインを区別して消去できないため）、トークンの作成まで進まなかった場合（サインインしない、または 5 分以内に Create が押されない）です。このときは既定のブラウザで [https://app.asana.com/0/my-apps](https://app.asana.com/0/my-apps) を開き、トークンの入力を求めます。入力は画面に表示されません。`co auth asana --paste` は最初からこの方法を使い、co のブラウザは使いません。ターミナルがない環境では標準入力から 1 行を読み（`co auth asana --paste < token.txt`）、30 秒以内に何も届かなければ終了します。

シェルで export した `ASANA_ACCESS_TOKEN` は、保存済みのものより優先されます。続けて確認します。

```text
$ co asana check
✓ Asana: acting as Alex Chen <alex@atlas.example>
  Workspace: Atlas Studio  1209000000000010
Next: co asana projects
```

引数なしの `co asana` も同じ内容を表示します。コマンドの一覧は `co asana --help` で見られます。

トークンは自分の権限で動作します。投稿したコメントは自分のものになり、Asana がタスクのフォロワーに通知します。

## 行番号、名前、gid

| 指定するもの | 入手元 |
| --- | --- |
| `tasks` に渡す行番号 | 直近の `co asana projects` の一覧 |
| `task`、`stories` に渡す行番号 | 直近の `co asana tasks` の一覧 |
| `tasks` に渡すプロジェクト名 | 正確な名前。空白を含む場合は引用符で囲む |
| `--workspace` | `co asana check` が示す名前か gid。ワークスペースが複数あるときだけ必要 |
| `--assignee` | `me`、メールアドレス、またはユーザーの gid |
| gid | `--ids`、`--json`、または `co asana task` の 1 行目 |

行番号は 15 分間有効で、その一覧を取得したアカウントに紐付きます。どの一覧も `Listing: <id>` を表示し、`--listing <id>` で古い一覧を固定して使えます。`update` と `comment` にはタスクの gid を渡します。行番号を渡せるのは、対応する `--listing` を一緒に付けたときだけです。`--json` を付けると行番号は保存されないので、スクリプトでは gid を使います。

## 読む

```text
$ co asana projects
4 projects in Atlas Studio
1.  2026-11-02  Studio  Atlas Website
2.  2026-10-28  Studio  Marketing
3.  2026-10-25  Studio  Events
4.  2026-10-20  Studio  Archive 2025
Listing: 271aa0b04b894c3db8d4a01ff2db881f (15 min; optional --listing ID pins these rows)
Next: co asana tasks 1

$ co asana tasks 1 --assignee me --due-to 2026-11-09
2 open tasks in Atlas Website
1.  open  due 2026-11-07  Alex Chen  Launch checklist
2.  open  due 2026-11-09  Alex Chen  Renew domain
Listing: 4bfe020dd5fa4e1b8460806551f537b1 (15 min; optional --listing ID pins these rows)
Next: co asana task 1
```

行は列がそろい、名前が最後に来ます。プロジェクトの行は、更新日、続いてチーム、`archived`、gid を（あれば）示します。タスクの行は、状態、期日、担当者、そして `--ids` を付けた場合は gid を示します。担当者やチームの名前がターミナルの 16 桁を超えると `…` で終わるため、名前は 80 桁の行に収まります。各行はこれまでどおり番号（`1.`、`10.`）で始まり、`task 1` や `tasks 1` にはこの番号を渡します。このテキスト形式は人が読むためのものです。スクリプトは `--json` を読んでください。こちらの構造は変わっていません。

色が使えるターミナルでは、`tasks` は未完了タスクの期日を、過ぎていれば赤、今日なら黄色で示し、完了済みや期日なしのタスクでは薄く表示します。自分の名前（トークンのユーザー）は太字、担当者なしの `-` は薄い表示です。色がなくても（`NO_COLOR`）、文字だけで同じ意味が伝わります。

`tasks` は、`--status done` または `all` を付けない限り未完了のタスクを、更新が新しい順に最大 20 件（`-n` で 250 件まで）表示します。`--due-from` または `--due-to` を指定すると、期日のないタスクは常に除かれます。時刻付きの期限があるタスクは、その時刻の現地日付で扱います。

`co asana task <ref>` は、状態、担当者、期日、フォロワー、プロジェクト、カスタムフィールド、リンク、説明、コメントを表示します。`co asana stories <ref>` は、Asana が記録したすべてを古い順に、誰が行ったかとともに表示します。コメントのほか、担当者の割り当てといった Asana 自身のアクティビティも含みます。

```text
$ co asana stories 1
3 stories on Launch checklist
  2026-11-02 09:00 Priya Nair  assigned: Priya Nair assigned to Alex Chen
  2026-11-02 09:01 Priya Nair  comment_added: Alex, can you own this? The site goes live on the 10th.
  2026-11-02 20:00 Alex Chen  comment_added: Yes, I'll finish it by 7 Nov.
Next: co asana task 1
```

`--json` は Asana のレコードをそのまま標準出力に、`Next:` 行を標準エラー出力に出します。

## co rem 向け：`changes` と `show`

REM の情報源は、対応する `co` コマンドそのものです（設計判断 081、#3249）。REM は `co asana changes` で変更を、`co asana show` で個々のタスクを問い合わせ、どちらのコピーも保持しません。どちらも読み取り専用で、自分で実行することもできます。

`co asana changes --since <time>` は、その時刻より後に変更されたタスクを、変更の古い順に一覧にします。時刻にはタイムゾーンが必要です（`2026-11-01T09:00+11:00` または `...Z`）。ない場合は、何も送信せずに終了コード 2 で終わります。標準では、アカウントのすべてのワークスペースで自分に割り当てられたタスクを読みます（ワークスペースごとに 1 リクエスト。`--workspace` で 1 つに絞れます）。`--project <row, ID or exact name>` を付けると（繰り返し指定可）、代わりにそのプロジェクトの全タスクを読みます。ワークスペースが複数あるときにプロジェクト名を使う場合は、`--workspace` も必要です。完了も変更にあたるので、完了済みのタスクも含まれます。新しいコメントが付いたタスクも同様です。削除されたタスクは出ません。自分以外に割り当て直されたタスクも、`--project` でそのプロジェクトを指定しない限り出ません。`--since` が現在より後の場合は、終了コード 2 で終わります。

```text
$ co asana changes --since 2026-11-01T00:00+11:00
2 tasks assigned to you changed since 2026-11-01 00:00
  2026-11-02 20:30  1209000000000300  Launch checklist
  2026-11-03 20:55  1209000000000330  Book venue
Next: co asana show 1209000000000300
```

`--json` を付けた場合：

```json
{
  "since": "2026-11-01T00:00:00+11:00",
  "until": "2026-11-21T07:15:56+00:00",
  "items": [
    {"id": "1209000000000300", "time": "2026-11-02T09:30:00.000Z", "title": "Launch checklist",
     "project": "Atlas Website", "link": "https://app.asana.com/0/1209000000000200/1209000000000300"}
  ]
}
```

`until` は読み取りを始めた時刻です。これを次の `--since` に渡せば、その間の変更を取りこぼしません。読み取り中に変更されたタスクは両方の一覧に出ることがあるので、`id` と `time` の組ごとに 1 件だけ残してください。`time` は Asana の `modified_at` です。Asana が返さなかった場合は `null` になり、最後に並びます。

`co asana show <ref>` は、`co asana task` と同じ内容を表示します。`--json` を付けると、REM がどの情報源からも読む形式の 1 項目になります。

```json
{
  "id": "1209000000000300",
  "title": "Launch checklist",
  "text": "Final checks before the Atlas site goes live.\n\nComments (oldest first):\n- 2026-11-02T09:01:00.000Z Priya Nair: Alex, can you own this? ...\n- 2026-11-02T09:30:00.000Z Alex Chen (you): Yes, I'll finish it by 7 Nov.\n\n(1 activity record(s) by Asana, such as assignment or completion, not quoted)",
  "author": "Priya Nair", "author_id": "1209000000000101",
  "time": "2026-11-02T09:30:00.000Z",
  "link": "https://app.asana.com/0/1209000000000200/1209000000000300",
  "status": "open", "completed_at": null,
  "assignee": "Alex Chen", "assignee_id": "1209000000000100", "assigned_to_you": true,
  "due": "2026-11-07",
  "projects": ["Atlas Website"],
  "comments": [
    {"author": "Priya Nair", "author_id": "1209000000000101", "you": false,
     "time": "2026-11-02T09:01:00.000Z", "text": "Alex, can you own this? ..."},
    {"author": "Alex Chen", "author_id": "1209000000000100", "you": true,
     "time": "2026-11-02T09:30:00.000Z", "text": "Yes, I'll finish it by 7 Nov."}
  ]
}
```

`text` は説明に続けて、全コメントを古い順に並べたもので、トークンの持ち主のコメントには `(you)` が付きます。Asana 自身のアクティビティは件数だけで、引用しません。`you` と `assigned_to_you` は名前ではなく Asana のユーザー ID で比べるため、同名の別人が自分と扱われることはありません（そのために `--json` は、トークンが誰として動くかを読みます）。`author` はタスクを作った人です。`completed_at` は完了した時刻で、未完了の間は `null` です。その後にコメントが付くと `time` は新しくなりますが、`completed_at` は変わりません。引用 `asana:<id>` は `show` で開くため、表示されるのは現在のタスクです。引用後に変わったかどうかは、`time` と引用した時刻を比べて判断します。削除されたタスクや見えなくなったタスクでは、終了コード 1 で終わります。

## 書き込む：プレビューの後に `--yes`

```text
$ co asana update 1209000000001001 --due-on 2026-11-14
Preview — would change Launch checklist. Nothing changed in Asana.
  task:        Launch checklist  1209000000001001
  due:         2026-11-07 → 2026-11-14
Next: co asana update 1209000000001001 --due-on 2026-11-14 --yes

$ co asana update 1209000000001001 --due-on 2026-11-14 --yes
✓ Updated Launch checklist  1209000000001001: due 2026-11-14
Next: co asana task 1209000000001001

$ co asana comment 1209000000001003 "Thanks Bob, Wednesday works"
Preview — would comment on Send logo files. Nothing changed in Asana.
  task:        Send logo files  1209000000001003
  comment:     Thanks Bob, Wednesday works
Next: co asana comment 1209000000001003 'Thanks Bob, Wednesday works' --yes
```

- `update` が変えるのは指定したものだけです。`--due-on YYYY-MM-DD`、`--done`、`--open` を使えます。時刻付きの期限があるタスクは拒否します（終了コード 2）。`--due-on` では時刻が失われるためで、このようなタスクは Asana で変更してください。
- `comment <gid> -` は、標準入力からテキストを読みます。テキストは末尾の改行も含めて、そのまま送信されます。
- 書き込みの結果がわからない場合（リクエストの送信後に Asana がタイムアウトした、または 5xx を返した）は、「the change may have been saved. Check before running it again.」と、そのタスクを読む `Next:` を表示し、終了コード 1 で終わります。自動で再送することはありません。

## エラー

失敗すると必ず、`✗ <cause>` と `Next:` コマンドを 1 つ、標準エラー出力に出します。

| 終了コード | 原因 | 表示（例） | 次のコマンド |
| --- | --- | --- | --- |
| 1 | トークンがない | `ASANA_ACCESS_TOKEN is not set in ~/.co/keys.env. Create a personal access token at https://app.asana.com/0/my-apps; co auth asana saves it (or co env set ASANA_ACCESS_TOKEN <pat> --secret)` | `co auth asana` |
| 1 | トークンが拒否された | `Asana rejected ASANA_ACCESS_TOKEN: Not Authorized. Make a new token at https://app.asana.com/0/my-apps and save it with co auth asana` | `co auth asana` |
| 1 | 保存済みのトークンを開けない | `ASANA_ACCESS_TOKEN is saved encrypted but cannot be opened: no agent key at ~/.co/keys/agent.key. …` | `co init`（エージェントの鍵がない場合）。それ以外はトークンを保存し直す |
| 1 | タスクが存在しない、または見えない | `No Asana task 1209000000009999, or this token cannot see it (… HTTP 404)` | `co asana tasks "<project>"` |
| 1 | 再試行してもレート制限が続く | `Read 0 tasks, incomplete; nothing was listed: Asana asked to wait 30 s before the next request (HTTP 429). Try again later` | `co asana check` |
| 1 | 一覧の取得が途中で止まった | `Read 1 task, incomplete; nothing was listed: Asana: Server Error (HTTP 500)` | `co asana check`。もう一度一覧にしても問題ありません |
| 1 | 書き込みの結果が不明 | `Asana: Server Error (HTTP 500); the change may have been saved. Check before running it again.` | `co asana task <gid>` / `co asana stories <gid>` |
| 2 | 一覧が古い、または存在しない | `No recent Asana projects list to take row 1 from` | `co asana projects` |
| 2 | 書き込みで行番号に `--listing` がない | `Row 1 needs the --listing it came from before anything is changed; or give the task gid` | `co asana tasks "<project>"` |
| 2 | プロジェクト名やワークスペース名が見つからない | `No project named 'Website' in Atlas Studio` | `co asana projects` |
| 2 | 日付が不正、または `--done` と `--open` を同時に指定 | `--due-on takes a date like 2026-10-16, not '14/11/2026'` | `co asana update --help` |
| 2 | タスクに時刻付きの期限がある | `Task … is due at a time (…); --due-on would drop the time. Change it in Asana` | `co asana task <gid>` |

## 制限

- 作成、削除、割り当て、名前の変更、期日の消去、時刻付きの期限があるタスクの移動はできません。
- `tasks` は全ページを読んでから手元で絞り込みます。非常に大きなプロジェクトでは、100 件ごとのページ数だけリクエストがかかります。
- `--project` なしの `changes` が見るのは、現在自分に割り当てられているタスクだけです。ほかの人に割り当て直されたタスクは、変更として示されることなく一覧から消えます。
- `changes` は `modified_at` を使います。Asana のドキュメントでは、コメントの追加や削除で更新されるとされています。コメントの編集では更新されないことがあり、そのタスクは一覧に出ない可能性があります。
- 使えるのは個人用アクセストークンだけです。OAuth には対応していません。

## テスト

```bash
pytest tests/unit/test_asana.py tests/unit/test_asana_commands.py   # fake Asana, no network
cd examples/co-asana-evals
co benchmark check co-asana
co eval run co-asana --agent agent.py --skill co-asana --invoke explicit --runs 1 --max-iterations 15
```

この eval は、合成ワークスペースに対して実際のコマンドを実行します。Asana には一切接続しません。[examples/co-asana-evals/README.md](https://github.com/openonion/connectonion/blob/main/examples/co-asana-evals/README.md) をご覧ください。
