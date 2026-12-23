---
title: "OneNote CLI：ページの閲覧と作成（co onenote）| ConnectOnion"
description: "ターミナルからノートブックを一覧にし、ページをテキストで読み、新しいページを作れる OneNote CLI です。自分でも AI エージェントでも使えます。"
heading: "OneNote CLI（`co onenote`）"
source: "ae8acce21f79"
anchors: ["rem-source-commands","for-agents","when-it-refuses"]
---

ターミナルから OneNote のノートブックを使えます。エージェントは `OneNote()` で同じことができます（#1887）。必要な権限は `Notes.ReadWrite` で、1.8.9b20 以降の `co auth microsoft` が要求します。職場または学校のアカウントでは `Notes.ReadWrite.All` でもかまいません。個人の Microsoft アカウント（outlook.com）で使えるのは `Notes.ReadWrite` だけです。1.8.9b19 のサインインは `.All` だけを要求していたため、OneNote に拒否されることがあります。失敗が続く場合は、サインインし直してください（#1910）。

```bash
co onenote ls                                  # notebooks; sections numbered 1, 2, ...
co onenote pages 2                             # pages in section 2, numbered 1, 2, ...
co onenote read 1                              # read page 1 from that list
co onenote create 2 "Week 5" "Results went here."  # confirm the target section, then create
co onenote                                     # recent pages across all notebooks
co onenote pages                               # same, with --limit 20 by default
co onenote ls --ids                            # also print section IDs for scripts
co onenote pages 2 --ids                       # also print page IDs for scripts
```

- `ls` は、すべてのノートブックを通してセクションに番号を付けます。`pages` はページに番号を付けます。長い Graph ID は標準では隠れていて、`--ids` で表示できます。番号は、同じ種類の直近の一覧のものです。15 分間保存され、選択中の Microsoft アカウントに紐付きます。一覧が空なら、古い番号は消えます。どの一覧にも `Listing:` の ID が表示されます。その後に別の一覧を表示した場合は、`--listing <id>` でその行を固定できます。ページとセクションの ID は、これまでどおり直接使えます。
- セクションは、正確な名前か ID でも指定できます。同じ名前のセクションが複数ある場合は、一致したものをすべて示して拒否します。`ls` の番号かセクション ID を使ってください。
- ページは、正確なタイトルか ID でも読めます。同じタイトルのページが複数ある場合は、一致した ID をすべて示して拒否します。`pages` の番号を使えば、あいまいさはなくなります。
- セクションの番号だけを指定して作成すると、ノートブックとセクションを示して確認を求めます。標準の答えは No です。対話しないスクリプトでは、セクション ID か、`--listing <id>` を添えた番号を使ってください。
- `read` は、ページの HTML をテキストに変換します。画像と添付ファイルは名前だけを示し、ダウンロードはしません。
- `create` は、テキストを段落として書き込みます。既存のページを変えることはありません。
- Graph は遅いことがあります。呼び出しは最大 60 秒待ち、タイムアウトすると、Python のトレースバックの代わりに復旧方法を 1 行で示します。`create` がタイムアウトした場合は、ページができている可能性があるので、再試行の前にセクションを確認してください。
- 職場または学校のアカウントで `.All` スコープがあれば、クラスノートブックと、自分に共有されたノートブックも含まれます。個人アカウントは `Notes.ReadWrite` を使います。

名前のほうが便利なときは、名前も使えます。

```bash
co onenote pages "Lab notes"
co onenote read "Week 5"
co onenote create "Lab notes" "Week 6" "From a script"
```

## REM の情報源としてのコマンド

`co onenote changes` と `co onenote show` は、REM の情報源が応える 2 つの JSON コマンドです（DD-081）。対象範囲はコマンドラインで渡します。REM の状態を読まず、何も書き込まないので、普通のシェルから実行しても同じように動きます。

```bash
co onenote ls --ids                                                  # find the section ID
co onenote changes --since 2026-11-20T00:00:00Z --section 1-example --json
co onenote show 0-example --section 1-example --json
```

- `changes --json` は `{"since", "until", "items": [{"id", "version", "time", "title", "link"}]}` を、変更の古い順に出力します。読むのはページのメタデータだけで、内容は読みません。`until` は読み取りを始める前の時刻なので、次の `--since` に渡してください。`version` と `time` は Graph の `lastModifiedDateTime` です。OneNote が公開している、ページの版を示す唯一の情報です。
- `show --json` は `{"id", "version", "time", "created", "title", "text", "author": null, "link", "section_id", "notebook_id"}` を出力します。`<id>` と `onenote:<id>` のどちらも使えます。`--section` を付けると、別のセクションにあるページは、内容を読む前に拒否します。Graph はページの作成者を示さないため、`author` は `null` です。
- セクションは、サインイン中のアカウント自身のノートブックの一覧（`co onenote ls`）にある必要があります。認証情報のように見えるテキストやタイトルは `[withheld: possible credential]` に置き換えます。https の Microsoft のホストでないリンクや、トークンを含むリンクは `null` として返します。
- 終了コード 0 は、`items` が空の場合も含め、完全に読み取れたことを示します。終了コード 1 は、サインイン、スコープ、Graph、ページ分割の失敗です。変更されたページが 1000 件を超える場合は、切り詰めずに拒否します。終了コード 2 は、タイムゾーンのない `--since` のような引数の誤りです。失敗は `Next:` 行を 1 つ添えて標準エラー出力に出ます。標準出力に途中までの結果が出ることはありません。

## エージェント向け

```python
from connectonion import Agent, OneNote

agent = Agent("notes", tools=[OneNote()])
agent.input("What did I write about the week 5 results?")
```

`OneNote()` には `list_notebooks`、`list_sections`、`list_pages`、`list_recent_pages`、`read_page`、`read_page_by_title`、`create_page` があります。ターミナルの行番号は、これらのエージェント用メソッドに影響しません。認証情報、更新、スロットリング時の再試行は `Outlook()` と共通です。

## 拒否されたとき

| メッセージ | 対処 |
| --- | --- |
| `Missing Microsoft Notes.ReadWrite scope` | `co auth microsoft`（サインインし直す。1.8.9 より前のサインインは OneNote を要求していない） |
| `OneNote refused this sign-in (HTTP 401)` | 個人アカウントで `Notes.ReadWrite` を得るために `co auth microsoft` を実行する |
| `No section named …` | `co onenote ls` で正確な名前と ID を確認する |
| `Several sections are named …` | 代わりにセクション ID を渡す |
