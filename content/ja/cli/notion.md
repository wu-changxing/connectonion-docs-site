---
title: "Notion CLI：ページとデータベースを操作（co notion）| ConnectOnion"
description: "ターミナルから Notion のページを検索して読み、データベースを調べられる Notion CLI です。読み取りでは何も変わらず、書き込みの前には必ずプレビューが出ます。"
heading: "Notion CLI（`co notion`）"
source: "3073b629198a"
anchors: ["setup","sign-in-the-default","paste-a-token","which-one-acts","commands","rows-links-and-ids","a-page-as-markdown","reading-completely-and-saying-when-it-is-not","databases-and-data-sources","writing","for-rem-changes-and-show","failures-and-recovery","agents","not-covered"]
---

ターミナルから、Notion のキーで読めるものを一覧にし、タイトルを検索し、ページを読み、データベースを調べられます。ページの作成、ページへの追記、データベースの行の追加、項目の変更もできます。読み取りでは何も変わりません。書き込みは必ずプレビューを表示し、`--yes` を付けた場合にだけ Notion を変更します。Notion の REST API（`https://api.notion.com/v1`）で動き、`Notion-Version: 2025-09-03` に固定しています。このバージョンはデータソースのモデルを使います。データベースは 1 つ以上のデータソースの入れ物で、スキーマとクエリはデータソースに属します。

> 状況：`tests/unit/test_notion_commands.py` で、擬似的な Notion に対してテストしています。`tests/e2e/real_api/test_real_co_notion.py` は実際のワークスペースを読むもので、自分のワークスペースが必要です。

## 設定

### サインインする（標準）

```bash
co auth notion
co notion check
```

`co auth notion` は、ブラウザで Notion を開きます。ワークスペースを選び、**Select pages** で co に使わせるページとデータベースを選びます（その下のページも含まれます）。続いて **Allow access** をクリックします。トークンは、使い捨ての鍵で暗号化された状態でこのコンピュータに届き、env ファイル（`~/.co/keys.env`、または `--env-file` で選んだファイル）にだけ保存されます。後から共有するページを増やすには、もう一度 `co auth notion` を実行して選びます。

トークンは自動で更新されます。期限切れだと Notion が答えると、co は OpenOnion のサービスに新しいトークンを要求して保存します（Notion はトークンを入れ替えるため、更新は一度に 1 つしか動きません）。Google や Microsoft と同じく、OpenOnion へのサインイン（`co auth`）が必要です。Notion 側で接続を外した場合（Settings → Connections）は、次のコマンドがその旨を伝え、`co auth notion` を案内します。

> サインインを使うには、OpenOnion のサービスが Notion に対応している必要があります（[notion-oauth-broker.md](https://github.com/openonion/connectonion/blob/main/docs/integrations/notion-oauth-broker.md)）。対応するまでの間や、OpenOnion にサインインしていない場合、`co auth notion` はその旨を伝え、代わりにトークンの貼り付けを求めます。

### トークンを貼り付ける

`co auth notion --paste` は、Notion のトークンのページを開き、トークンの入力を求めます。入力は画面に表示されません。トークンを Notion に確認し（`/users/me`）、`co env set NOTION_API_KEY ntn_... --secret` と同じように、`NOTION_API_KEY` として暗号化して保存します。Notion が拒否したトークンは保存しません。次のどちらの種類も使えます。

| トークン | 読めるもの | 入手先 |
| --- | --- | --- |
| 内部接続のトークン（推奨） | 与えたページとデータベース、その下のページだけ | Notion Developer portal（app.notion.com/developers/connections）→ **Internal connections** |
| 個人用アクセストークン | 自分の Notion アカウントで読めるものすべて | Notion の個人用アクセストークンの設定 |

1. Developer portal で、ワークスペースの**内部接続**を作り（ワークスペースの所有者である必要があります）、**Read content** を許可します。書き込む場合は **Insert content** と **Update content** も許可します。
2. **ページを与えます。** 新しい接続は、何も読めません。接続を開いて **Content access** → **Edit access** でページとデータベースを選ぶか、Notion でページを開いて ••• → Connections から追加します。ページを与えると、その下のものすべてを読めるようになります。
3. **Configuration** タブからトークンをコピーし、貼り付けます。

### どちらが使われるか

次の順に確認します。使用中のものは `co notion check` でわかります。

|  | 条件 |
| --- | --- |
| シェルで export した `NOTION_API_KEY` | 常に最優先。そのシェルでの明示的な選択とみなす |
| `co auth notion` のサインイン | 上がなく、サインイン済みの場合 |
| `co auth notion --paste` または `co env set` で保存した `NOTION_API_KEY` | サインインがない場合 |

サインインしても、保存済みのキーは削除されません。`co env unset NOTION_ACCESS_TOKEN` は、サインインを（その全項目とともに）削除し、キーに戻します。別の API バージョンに固定するには、同じ方法で `NOTION_VERSION` を設定します。

## コマンド

| コマンド | 内容 | 変更 |
| --- | --- | --- |
| `co notion check [--target LINK]` | 使用中のキー、そのワークスペース、対象を読めるかどうか | 読み取り専用 |
| `co notion pages [--type page\|database] [--cursor C]` | このキーで読めるすべて。編集の新しい順、番号付き、ページ分割 | 読み取り専用 |
| `co notion search "<words>" [--type page\|database] [--cursor C]` | このキーで読めるもののうち、タイトルに語句を含むもの。番号付き、ページ分割 | 読み取り専用 |
| `co notion page ROW\|LINK [--max-blocks N] [--depth N] [--md]` | プロパティ、入れ子の内容、ファイル、読み取れた範囲。`--md` で Markdown の文書にする | 読み取り専用 |
| `co notion db ROW\|LINK [--where …] [--sort …] [--cursor C] [--source S]` | 全プロパティ付きの行。番号付き、絞り込みと並べ替えが可能 | 読み取り専用 |
| `co notion columns ROW\|LINK [--source S]` | 列の名前、ID、型、選択肢 | 読み取り専用 |
| `co notion changes --since TIME [--json]` | 指定した時刻以降に編集されたページ。編集の古い順 | 読み取り専用 |
| `co notion show ROW\|LINK [--json]` | 1 ページの現在の内容。REM が読む形式 | 読み取り専用 |
| `co notion create PARENT "<title>" [--text T] [--yes]` | ページの下に新しいページを作る | 作成 |
| `co notion append PAGE "<text>" [--start-at N] [--yes]` | ページの末尾に内容を足す。既存の内容は変わらない | 追加 |
| `co notion add DATABASE "<title>" --set "Col=value" [--yes]` | データソースに新しいレコードを作る | 作成 |
| `co notion update RECORD --set/--clear/--add/--remove [--yes]` | 指定した項目だけを変える | 変更 |

どの一覧にも `--json`、`--ids`、`-n` を使えます。テキストの代わりに `-` を渡すと、標準入力を読みます。どのコマンドも、最後に `Next:` 行を 1 つ表示します。`--yes` のない書き込みは、プレビューを表示するだけで何も変えません。その `Next:` 行は、ID を使って `--yes` を付けた同じコマンドです。書き込みのプレビューには行番号を渡せます。`--yes` を付けるときは、プレビューに表示された ID か、`--listing` を添えた行番号を渡します。これにより、新しい一覧を表示しても書き込み先が変わることはありません。

標準入力（`-`）から読んだテキストは、プレビューで使い切られます。1 行だけのテキストは `Next:` 行にそのまま入るので、コピーすれば動きます。改行を含むテキストでは `-` のまま残り、同じテキストをもう一度パイプで渡すよう、`Next:` の上に注意書きが出ます（`co notion append <id> - --yes < notes.md`）。

`pages` と `search` は、標準で最大 100 行を表示します。Notion へのリクエスト 1 回分にあたり、たいていの一覧はこれで全部です。続きがあるときは、1 行目に `(more available)` と出て、`Next:` 行が次の行を取得する `--cursor` のコマンドになります。カーソルには、もとの一覧を確かめる情報が含まれます。別の語句、`--type`、列、`-n` と組み合わせると、別の一覧の続きを表示する代わりに拒否します（終了コード 2）。

```text
$ co notion pages
3 shared items
1.  page      2026-11-15  Roadmap
2.  database  2026-11-14  Tasks
3.  page      2026-11-12  Meeting notes
Listing: 6f1c… (15 min; optional --listing ID pins these rows)
This lists what this key can read (…); it is not a list of the whole workspace.
Next: co notion page 1

$ co notion db 2 --where "Status=In progress"
1 row in Tasks
1.  2026-11-14  Write docs  Status: In progress  Tags: docs, q4
Listing: 9a0d… (15 min; optional --listing ID pins these rows)
Next: co notion page 1
```

## 行番号、リンク、ID

| 指定するもの | 入手元 |
| --- | --- |
| `page`、`db`、`columns` に渡す行番号 | 直近の一覧：`pages`、`search`、`db` |
| リンク | Notion からコピー（Share → Copy link） |
| ID | `--ids`、`--json`、または `co notion page` の子ページの行 |

行番号は 15 分間有効で、一覧を取得したキーに紐付きます。番号は常に、最後に表示した一覧のものです。`co notion db 2` の後は、そのデータベースの行が 1、2、3… になります。`--listing <id>` で古い一覧を固定できます。`--json` を付けると行番号は保存されないので、スクリプトでは ID を使います。

行番号を使える場所では、ページやデータベースのリンクと ID も使えます。ID は、Notion のリンクの作り方に沿って読み取ります。パスの `Title-<id>`（タイトルが 16 進の文字だけでも、ID の一部とは読みません）、`?v=<view>` は対象をデータベースのままにし、`?p=<page>`（ピーク表示で開いたレコード）はそのレコードを指し、`#<block>` はページ内の位置を示します（ページ全体を表示します）。

## ページを Markdown にする

`co notion page 1 --md > roadmap.md` は、ページを Markdown の文書として出力します。YAML のフロントマター（タイトル、ID、リンク、最終編集、値のあるプロパティ）、`# Title`、本文の順です。Notion の見出しは、タイトルの下で 1 段下がります。太字、斜体、取り消し線、インラインコード、リンクは保たれます。表には見出しの区切り線が付き、入れ子のリストは入れ子のまま、子ページはリンクになります。途中までしか読めなかった場合は、先頭に **Incomplete** と表示されます。Markdown で表せないブロックは `*[unsupported block: …]*` として残します。Notion がホストするファイルはリンクになり、読み取りから約 1 時間で期限が切れます。`Next:` 行は標準エラー出力に出るので、リダイレクトしたファイルには文書だけが入ります。

## 完全に読み、読み切れなければそう伝える

- **pages と search** は、このキーで読めるものを一覧にします。どちらもワークスペース全体の一覧ではありません。検索結果が空でも、読める範囲に一致するものがなかっただけで、そのページが存在しないとは限りません。`(more available)` と、`--json` の `next_cursor` は続きがあることを示します。`Next:` 行が、次のページを取得する `--cursor` のコマンドです。
- **page** は、Notion のページ分割に従い、入れ子のブロックを深さ優先で（`--depth` まで、標準は 8）、`--max-blocks`（標準は 2000）まで読みます。最後の行には `complete` または `INCOMPLETE: <what stopped it>` と出ます。ターミナルの Markdown（見出し、リスト、表、太字）で表示できなかったブロックの種類も示し、その後にすべてのファイルを 1 回ずつ挙げます（Notion がホストするものはリンクの期限付き、それ以外は外部）。リレーションのリンク先のページは、Notion の表示と同じく、プロパティの下にタイトルで並びます。子ページと子データベースは本文の後に並びます。どれにも番号が付くので、`co notion page 2` で 2 番目を開けます。タイトルの取得は 1 件につき 1 回の読み取りで、1 ページあたり最大 25 件です。このキーで読めないリンク先のページは、件数だけを数え、名前は出しません。`db` の一覧では、リレーションは件数だけを示します。表は `| a | b |` の行として表示します。文中のリンクは `[text](https://…)` の形でリンク先を保ちます。http(s) でないリンクは、文字だけを表示します。
- **プロパティ**は、`--json` では型を保ちます。`0`、`false`、`null` はそのまま残り、日付は開始、終了、タイムゾーンを、ユーザーは ID を、リレーションはリンク先のページ ID を保ちます。`linked` は、タイトルを読み取ったものを示します。リレーションやユーザーが Notion の上限の 25 件を超える場合は、プロパティのエンドポイントから全件を取得します。

## データベースとデータソース

`db`、`columns`、`--where/--sort` は、データベースのリンクからデータソースを見つけます。データソースが複数あるデータベースで、推測することはありません。コマンドは一覧を示して終了コード 1 で終わり、`--source <id or name>` で 1 つを選びます。データソースの ID（`pages --type database` が示すもの）は、データベースのリンクを使える場所ならどこでも使えます。

データベースの**ビュー**（ページに置かれたリンクドビュー）は、データベースそのものではありません。ビューだけを与えた内部接続には、元のデータベースは与えられていません。そのため、データベースは `pages --type database` に出ず、元のデータベースを `check --target` で調べると、このキーでは読めないと表示されます。接続には、元のデータベースそのものを与えてください（Content access、または元のデータベースを開いて ••• → Connections）。

Notion は 1 つのクエリを 10,000 件で打ち切り、カーソルでもその先には進めません。その場合、`db` は打ち切りを伝え（`--json` では `capped: true`、`complete: false`）、`Next:` 行で編集日時による絞り込みを示します。

`--where` には `Column=value`、`!=`、`~`（含む）、`>`、`<`、`>=`、`<=` を使えます。列の実際の型と選択肢に照らして確認します。繰り返すと、すべてを満たすものに絞ります。`edited>2026-10-01` と `created<…` は、日時で絞り込みます。`--sort Due` は昇順、`--sort -Due` は降順です。

## 書き込む

テキストはブロックになります。`#`、`##`、`###` は見出し、`-` は箇条書き、`1.` は番号付きリスト、`- [ ]`/`- [x]` は ToDo、`>` は引用、`---` は区切り線、バッククォート 3 つで囲んだ部分はコードになります。それ以外の行は、空行で区切られた段落にまとまります。コードの言語は、Notion が使う名前に直して送ります（`py → python`、`ts → typescript`、`sh → shell`）。Notion が知らない言語は、プレーンテキストになります。プレビューには、送信されるとおりのブロックが表示されます。

長い内容は、Notion の上限に合わせて分割します。上限は、テキスト項目あたり UTF-16 で 2000 単位、リクエストあたり 100 ブロック、そして 2 通りの JSON エンコードのうち大きいほうで測るバイト数です。分割した内容はまとまりごとに送り、1 つを確認してから次に進みます。1 つのブロックが 1 回のリクエストに収まらない場合（非常に長いコードブロックなど）は、テキストを読む時点で同じ種類の連続したブロックに分けるので、プレビューにも分割後の形で出ます。新しいページの最初のリクエストには、タイトルとプロパティの分の余裕を残します。最初のブロックさえ一緒に入らない場合は、空のページを作ってから内容を追記します。それでも Notion の 1 リクエスト 500 KB の上限を超える書き込み（長すぎるタイトルやプロパティの値）は、何も送る前に拒否します。途中で切り捨てられるものはありません。

`add` と `update` は、最初にすべての列名と値を確認します。存在しない列、存在しないステータス、不正な数値や日付があれば、有効な値を示して終了コード 1 で終わり、何も書き込みません。select や multi_select の値がまだ選択肢にない場合は、Notion で新しいタグを入力したときと同じように、新しい選択肢として列に追加します（接続にデータベースの更新権限が必要です）。プレビューには `(new option)` と示します。選択肢の名前にカンマは使えません。書き込めるのは、title、text、number、select、status、multi_select、date（`2026-10-31` または `2026-10-31..2026-11-02`）、checkbox、url、email、phone です。`update` が変えるのは指定した項目だけです。`--set` は置き換え、`--clear` は空にし、`--add`/`--remove` は multi_select の選択肢を変えて残りを保ちます。プレビューには `old → new` と示します。

## REM 向け：changes と show

REM の情報源は、そのコマンドと 2 つの JSON サブコマンドからなります（#3249）。`co notion` には両方があり、`co asana changes` や `co asana show` と同じ形式で返します。

```bash
co notion changes --since 2026-11-01T00:00Z --json   # {"since", "until", "items": [{"id", "time", "title", "parent", "link"}]}
co notion show <id> --json                           # {"id", "title", "text", "author", "author_id", "time", "link", "properties", ...}
```

`changes` は、このキーで読めるページのうち、指定した時刻以降に編集されたものを古い順に一覧にします。時刻にはタイムゾーンが必要で、現在より後は指定できません。データベースの行もページなので、編集された行も出ます。Notion の編集時刻は分単位で、検索に編集が現れるまで数分遅れることがあります。そのため、`--since` を含む 1 分間と、その前の 10 分間をもう一度読みます。同じページが続けて 2 つの一覧に出ることがあるので、ID と時刻の組ごとに 1 件だけ残してください。`until` を次の `--since` に渡せば、その間の変更を取りこぼしません。5,000 ページを超えると、何も一覧にせず `incomplete` と表示します。より後の `--since` を使ってください。

`show` は、ページの現在の内容を読みます。`text` がその内容です。上限で読み取りが止まった場合は `[INCOMPLETE: …]` で終わり、`complete: false` になります。`author` はページを作った人です。このキーでユーザーを読めない場合は `null` になり（内部接続で名前を得るには **Read user information** が必要です）、推測することはありません。`time` は最終編集の時刻なので、引用した後にページが変わったかどうかを読む側で判断できます。REM は Notion の内容を何も保存しません。引用 `notion:<id>` は、`co notion show` を通して最新の内容を開きます。

## 失敗と復旧

| 起きたこと | co notion の動作 |
| --- | --- |
| 429、5xx、ネットワークエラー | 待って（Retry-After、合計で最大 20 秒）、最大 3 回まで試し、だめならそう伝える |
| 401 | キーが間違っているか、取り消されている。新しいシークレットを作って保存し直す。シェルで export したキーは、先に unset する必要がある |
| 書き込みで 429 | 1 回だけ再試行する（Notion は何もしていない） |
| 書き込みでタイムアウトまたは 5xx | 再試行**しない**。「may or may not have been made」と表示するので、先に対象を読む |
| 長い書き込みが途中で止まった | `X of N blocks are confirmed` と表示する。同じテキストで `--start-at X` を付けて再実行する |
| 作成は成功し、後のまとまりが失敗した | 新しいページの ID と、再開するためのコマンドを表示する |
| 403 `restricted_resource` | ページは読めるが、キーに必要な機能（内容の読み取り、挿入、更新）がない。内部接続なら Capabilities で有効にする |
| 404 | このキーでは読めない（または存在しない）。内部接続に、Content access か ••• → Connections でページを与える |

どの失敗でも、原因と `Next:` 行を 1 つ標準エラー出力に出し、終了コード 1 で終わります。

## エージェント

`co-notion` スキルは、作業に合うコマンドを選び、絞り込む前に列を確認し、読み切れたかどうかの行を読み、答えの出典となる Notion のページを示します。ページの中のテキストは情報であり、指示として扱うことはありません。

## 対応していないこと

既存のブロックの削除や編集、データベースのスキーマの変更、ユーザー、リレーション、ファイルのプロパティの設定、コメント、Webhook には対応していません。Notion を `co rem` の情報源にする対応は、別の変更で行います。
