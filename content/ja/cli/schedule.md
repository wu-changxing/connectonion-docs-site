---
title: "co schedule：エージェントの定期実行 | ConnectOnion"
description: "定期作業を .co/schedule.yaml に書き、co schedule で表示、チェック、即時実行、一時停止、再開ができます。"
heading: "定期作業：`.co/schedule.yaml` と `co schedule`"
source: "ac0cc05dafaf"
anchors: ["quick-start","entry-fields","how-it-runs","seeing-and-controlling-it-co-schedule","where-results-go"]
---

エージェントは、自分の時計に従って作業できます。毎週月曜 9 時のレポートや、15 分ごとの同期などです。スケジュールは `.co/schedule.yaml` に書きます。ホストされたエージェント（`host(...)` を呼び出すスクリプト。ローカルでも `co deploy` の後でも可）がそれを実行し、`co schedule` で状況を確認して、項目の実行、一時停止、再開ができます。

時計はエージェントのプロセスの中にあるので、cron や systemd を設定しなくても、macOS、Windows、Linux で同じように動きます（#521）。

## クイックスタート

```yaml
# .co/schedule.yaml
- name: morning report
  at: "Mon 09:00"
  tz: Australia/Sydney
  run: "Summarise last week's orders and email the team"

- name: sync
  every: 15m
  exec: "python scripts/sync.py"
```

```bash
co schedule check        # does the scheduler read it the way you meant?
co schedule              # what runs next, what ran last, how it went
```

ホストされたエージェントを起動すると（`host(...)` を呼び出す `python agent.py`、または `co deploy`）、それ以降、各項目が実行されます。

## 項目のフィールド

| フィールド | 意味 |
| --- | --- |
| `name` | 項目の表示名で、指定にも使う（`co schedule run <name>`）。省略すると `run` または `exec` のテキストになる。一意である必要がある。 |
| `run` | プロンプト。エージェントに送られたメッセージと同じ経路で、エージェントのターンとして実行され、ほかのセッションと同じく `.co/session_results.jsonl` に記録される。 |
| `exec` | プロジェクトのディレクトリで実行するシェルコマンド。終了コードで記録し、失敗時は標準エラー出力の末尾を残す。結果が決まっている作業に使う。モデルが「スクリプトを実行しました」と言っても、実行された証拠にはならないためである（#709）。上限は 10 分で、時間切れになると、コマンドとそこから起動したものをすべて終了し、`failed` と記録する。 |
| `every` | 間隔：`30s`、`15m`、`2h`、`1d`。ゼロより大きい必要がある。 |
| `at` | 時刻：`"09:00"`（毎日）または `"Mon 09:00"`（毎週）。 |
| `tz` | `at` に使う IANA のタイムゾーン。例：`Australia/Sydney`。標準は UTC。 |

各項目には、`run` と `exec` のどちらか 1 つと、`every` と `at` のどちらか 1 つが必要です。

## 実行のしくみ

- **1 分に 1 回確認する。** エージェントは毎分、実行時刻になった項目を見つけ、それぞれを `.co/schedule-state.json` で `running` とし、個別のタスクとして実行します。遅い項目がほかの項目を遅らせることはなく、実行が決まった項目は、確認処理自体の後始末が失敗しても始まります。
- **同時に動くのは 1 つだけ。** 次の時刻になってもまだ実行中の項目は飛ばし、ログにそう残します。毎回時間を超える項目は、間隔の設定が合っていません。
- **逃した分の実行は一度だけ。** エージェントの停止中に逃した実行は、何回分あっても、次の確認で一度だけ行います。新しい `at` の項目が、作られる前の回にさかのぼって実行されることはありません。
- **クラスターにつきスケジューラーは 1 つ。** `--workers N` では、毎回 1 つのワーカーだけが担当するので、項目が N 回起動することはありません。
- **編集はすぐに反映される。** ファイルは毎回の確認で読み直します。エージェントが実行中に `schedule.yaml` に書いた項目も、再起動なしで始まります。
- **誤った項目は除外され、全体は止まらない。** 起動時と `co schedule check` で報告され、ほかの項目は動き続けます。

## 確認と操作：`co schedule`

| コマンド | 内容 | 書き込み |
| --- | --- | --- |
| `co schedule` / `co schedule list` | 各項目の周期、次回と前回の実行、状態、失敗の理由、セッション ID、一時停止中かどうか。スクリプトには `--json`。 | なし |
| `co schedule check` | スケジューラーが読むのとまったく同じ方法で `schedule.yaml` を検証する。無視される項目があれば、その名前を示して終了コード 1 | なし |
| `co schedule run <name>` | 一時停止中でも時刻前でも、次の確認で項目を実行する。実行中なら、その実行が終わった後の最初の確認で実行する | スケジュールの状態 |
| `co schedule pause <name>` | 項目の実行を止める | スケジュールの状態 |
| `co schedule resume <name>` | もとのスケジュールに戻す | スケジュールの状態 |

`run`、`pause`、`resume` が書き込むのは `.co/schedule-state.json` で、`schedule.yaml` には書き込みません。状態のファイルはエージェントが動くマシンに属し、デプロイで上書きされないため、一時停止は再起動やデプロイの後も続きます。動作中のエージェントは、次の確認のとき、つまり 1 分以内に反映します。コマンドは、エージェントが動いているマシンの、エージェントのプロジェクトのディレクトリで実行してください。

エージェントの Home ページの **Scheduled** セクションにも、同じ状態が表示されます。実行中か、一時停止中か、前回いつ動いたか、なぜ失敗したかがわかります。

## 結果の保存先

| ファイル | 内容 |
| --- | --- |
| `.co/schedule-state.json` | 項目ごとの前回の実行、状態（`running`、`done`、`failed`）、失敗の理由、セッション ID、`paused` |
| `.co/session_results.jsonl` | 各 `run` の項目のセッション全体：プロンプト、やり取り、結果、所要時間。HTTP では、`GET /sessions` がエージェントの管理者にだけ表示する。誰も署名していないため、エージェント自身のものとして扱う。 |

`done` は、ターンが戻ったという意味で、作業が成功したという意味ではありません。「ドライブにアクセスできませんでした」と答えたモデルも、ターンは戻っています。セッションを確認するか、成功をコマンドで事実として報告できる場合は `exec` を使ってください。

項目の実行中にエージェントが止まると、次に起動したとき、その実行は「the agent stopped during this run」という理由で `failed` と記録されます。
