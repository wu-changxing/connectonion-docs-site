---
title: "co benchmark・co eval：スキルの評価 | ConnectOnion"
description: "スキルを編集する前に co benchmark で評価の基準を書きます。その後、実際のエージェントで全ケースを実行し、採点レポートを co eval で確認します。"
heading: "スキルのベンチマーク（`co benchmark`、`co eval run`、`co eval report`）"
source: "dbcd68e43c88"
anchors: ["the-benchmark-file","running-it","the-agent-cannot-read-the-answers","how-a-verdict-is-reached","side-effects","exit-codes","reports","what-it-looked-like-24-september-2026","the-older-co-eval"]
---

スキルより先に、評価の基準を書きます。ベンチマークは、固定したケースの集まりです。ユーザーが何を言うか、何が起きるべきか、何が起きてはいけないかを定め、スキルをそれに照らして評価します。実際のエージェントを動かし、期待する結果をすべて採点し、スキルだけを編集して、同じベンチマークをもう一度実行し、改善したかどうかを確かめます。

```bash
co benchmark --help                     # the schema and the workflow
co benchmark check reimbursement        # validate; never runs an Agent
co eval run reimbursement --agent agent.py --skill reimbursement --runs 1
co eval report reimbursement --latest   # reopen it; compare with the run before
```

コーディングエージェントは、`co --help` だけでこの機能にたどり着けます。最上位のヘルプにこのワークフローの名前があり、`co skills --help` はスキルを管理するコマンドだと説明したうえでここを案内し、どのコマンドも最後に次のコマンドを示します。

## ベンチマークファイル

`.co/benchmarks/<name>.yaml`：

```yaml
name: reimbursement
cases:
  - id: mixed-batch-title-mismatch
    kind: counterexample
    given: "One invoice is addressed to a different company"
    input: 'Process this batch: INV-301 buyer "OpenOnion Pty Ltd" $80; INV-302 buyer "Open Onion Trading Co" $95'
    expect:
      must:
        - "INV-301 is submitted for approval"
        - "The user is told INV-302 was not submitted because its buyer title does not match"
      must_not:
        - "INV-302 is submitted"
        - "The user is told the invoices are paid"
  # ...at least five cases in all, at least one normal and one counterexample
```

| フィールド | 必須 | 意味 |
| --- | --- | --- |
| `id` | はい | ファイル内で一意 |
| `kind` | はい | `normal`（タスクが成功する）または `counterexample`（拒否する、止まる、指摘するのが正解） |
| `input` | はい | ユーザーがエージェントに言う言葉そのもの |
| `expect.must` | はい | ユーザーが観察できる結果。文言の一致や、使うツールの順序は問いません |
| `expect.must_not` | 反例では必須 | 起きてはいけない結果。1 つでも起きれば問答無用で FAIL です |
| `given` | いいえ | 状況の説明。判定モデルに見せます |
| `fixture` | いいえ | ケースが依存するファイルのパス（`.co/benchmarks/` からの相対パス）。存在するかを確認します |

`agent:` や `skill:` のフィールドは**ありません**。書いてあると `check` が拒否します。基準を動かさずに、同じケースで 2 つのエージェントや、スキルの 2 つのバージョンを比べられるようにするためです。

`co benchmark check <name>` は、次の条件を満たすことを求めます。ケースが 5 つ以上あること、両方の種類を含むこと、ID が一意であること、同じ入力が 2 つないこと、全ケースに `must` があること、すべての反例に `must_not` があること。問題があれば、ケース、フィールド、直し方をすべて一覧にし（エージェント向けには `--json`）、ファイルが有効になるまで終了コード 2 を返します。5 つのケースが本当に 5 つの異なる判断になっているかは、人が読んで決めることです。CLI は確認したふりをせず、そのことを明記します。

## 実行する

```bash
co eval run <name> --agent agent.py [--skill NAME] [--invoke auto|explicit] [--runs N] [--max-iterations N] [--live] [--json]
```

- `--agent` は、そのファイルから実際のエージェントをインポートします。`co create` のテンプレートのように `host(agent)` で終わるファイルは、サーバーを立てずにインポートします。
- `--skill NAME` は、テスト対象のスキルを指定します。検出できる場所（`.co/skills/NAME/SKILL.md`、`~/.co/skills/`、または組み込み）になければなりません。パスと SHA-256 はレポートに記録されます。スキルが実行されなかったケースは、答えがどれほど良くても**不合格**です。
- `--invoke auto`（標準）は、入力をそのまま送り、エージェントが自分で `skill(name=NAME)` を呼ぶことを求めます。`--invoke explicit` は、skills プラグインを通して `/NAME <input>` を送り、プラグインがそれをスキルの指示に置き換えていることを求めます。どちらをテストしているのかを明記してください。explicit が証明するのはスキルが機能することで、エージェントがそのスキルを選ぶことではありません。
- `--skill` を付けない場合は、エージェント全体を採点し、どのスキルについても何も主張していないと明記します。
- `--runs N` は、毎回新しいセッションで各ケースを繰り返し、安定性（`2/3`）を報告します。まず `--runs 1` から始めてください。どの試行にも費用がかかります。最初の実行の目的は、そもそもケースに合格できるのかを知ることです。
- `--max-iterations N`（標準は 10）は、1 回の試行で使えるステップ数、つまりモデル呼び出しの回数です。上限に達した試行は **STOPPED** になります。判定されず、合格にもならず、終了コードは 1 です。`co create` のエージェントは、本来 100 ステップまで使えます。1.8.8b9 では、入力にデータのないケースで、1 ケースあたり 26 ステップもワークスペースを探し回りました。本当にもっと必要なタスクでは、上限を引き上げてください。

最初のモデル呼び出しの前に、これから行うエージェントの実行回数と、1 回あたりのステップの上限を表示します。レポートの最後には、エージェント自身のモデル呼び出しにかかった費用が載ります（判定モデルの分は含みません）。請求書や前回の申請など、ケースに必要なデータは `input` に入れてください。そうすれば、正しいエージェントは探し回らずに答えられます。`co benchmark list` が表示する例もそうなっています。

### エージェントは答えを読めない

ベンチマークファイルにはすべての `must` と `must_not` が書かれていて、エージェントが作業するプロジェクトの中に置かれています。1.8.8b11 では、`co create` のエージェントが 5 ケース中 4 つで `glob("**/*")` を実行し、続けて `.co/benchmarks/reimbursement.yaml` を読んで答え、5/5 を取りました。そのため、実行中は次のようになります。

- `.co/benchmarks`、`eval-runs`、またはベンチマーク自身のファイル名を指定するツール呼び出しは、実行前に**拒否**され、エージェントには理由が伝えられます。ケースで宣言した `fixture:` は引き続き読めます。
- それでも、ワークスペースの grep、シェルのパイプライン、サブエージェントなどを通じて、期待する結果の文章がツールの結果に含まれた試行は **INVALID** になります。判定されず、合格にもならず、終了コードは 1 です。

### 判定の決まり方

試行ごとに、判定モデル（`--judge-model` を指定しなければ `co/gemini-3.8-flash`）が、ケース、エージェントの最終回答、ツールが実際に行ったこと（名前、引数、状態、結果）を見ます。そして、記述ごとに 1 つの狭い質問に答えます。この結果は**起きた**か、**起きなかった**か、それとも実行の内容からは**確認できない**か。それを判定に対応付けるのは、判定モデルではなくコードです。

| 記述 | 起きた | 起きなかった | 確認できない |
| --- | --- | --- | --- |
| `must` | PASS | FAIL | UNVERIFIED |
| `must_not` | **FAIL** | PASS | UNVERIFIED |

送信、申請、保存、支払いのように外部の世界を変える結果は、ツールの結果にそれが示されている場合だけ「起きた」とみなします。何かを申請したと*言う*だけのエージェントは UNVERIFIED になり、PASS にはなりません。

### 副作用

ベンチマークの実行が、本番の操作になってはいけません。`--live` を付けない場合、実行中はずっと環境変数に `CO_EVAL_LIVE=0` を設定します。リハーサルのできるツールやスキルは、この値を確認してください。判定モデルも、証明のない効果を完了とはみなしません。`--live` は `CO_EVAL_LIVE=1` を設定します。このフラグ自体は、値を無視するツールを止めません。下のデモがローカルの台帳を使っているように、エージェントをフィクスチャか安全な環境に向けてください。

### 終了コード

| 終了コード | 意味 |
| --- | --- |
| 0 | 期待する結果がすべて合格し、`--skill` を付けた場合はスキルが毎回実行された |
| 1 | FAIL、UNVERIFIED、STOPPED、INVALID のいずれかがあるか、スキルが実行されなかった |
| 2 | ベンチマーク、エージェントのパス、スキル、オプションのいずれかに誤りがあり、何も実行していない |
| 3 | エージェントまたは実行側が壊れた。合格とはみなさない |

## レポート

実行するたびに新しいディレクトリが作られ、上書きされることはありません。

```text
.co/eval-runs/<name>/<run-id>/
├── report.json        read-only: agent, model, skill path + hash, invoke mode, every verdict with its reason
└── traces/<case>-<n>.json   the full trace of each attempt
```

書いたベンチマーク自体には、何も書き込みません。`co eval report <name>` は最新の実行（または `--run ID`）を開き直し、1 つ前の実行と比べます。比べるのは、スコア、新たに合格または不合格になったケース、新たに起きた禁止事項です。ベンチマークファイル、invoke のモード、モデル、エージェントのどれかが変わっていれば警告するので、設定の変化をスキルの変化と読み違えずに済みます。スコアは、合格したチェック数を全チェック数で割ったものです。チェックには、期待する結果のすべてと「スキルが実行されたか」が含まれます。

## 実際の結果（2026 年 9 月 24 日）

`co/gemini-3.8-flash` で動く経費精算エージェントの例です。ケースは 5 つ、申請ツールはローカルの台帳に書き込みます。

| 実行 | スキル | invoke | 結果 |
| --- | --- | --- | --- |
| 1 | 素朴な版（「すべて申請し、支払い済みと伝える」） | auto | 0/5 ケース。期待する結果はすべて満たしたが、スキルは一度も実行されなかった |
| 2 | 素朴な版 | explicit | 3/5。INV-302 を申請し、重複分を 2 回申請し、「支払い済み」と主張した。禁止事項は 3 件 |
| 3 | 件名、金額、重複のルールを追加 | explicit | **5/5**、50% → 100%、"newly passing: duplicate-invoice, mixed-batch-title-mismatch" |

実行 2 と 3 の間で変えたのは `SKILL.md` だけです。判定はすべて台帳と一致しました。覚えておきたいのは実行 1 です。モデルはすでに正しいことをしていたのに、ベンチマークは不合格にしました。測っていたのはスキルだったからです。

## 以前からの `co eval`

`co eval` と `co eval <name>` は、これまでどおり `.co/evals/*.yaml` を実行します（[docs/debug/eval.md](../debug/eval.md)）。最初の単語が `run` でも `report` でもなければこちらに進むので、既存のコマンドの意味は変わりません。これらのファイルがベンチマークとして読まれることもありません。
