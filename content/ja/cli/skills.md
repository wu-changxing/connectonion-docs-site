---
title: "co skills：スキルの検出・取り込み・リンク | ConnectOnion"
description: "スキルのライブラリを検出して取り込み、同梱スキルをコーディングエージェントにリンクします。初期化が管理するコマンド索引も確認できます。"
heading: "co skills：スキルの検出と取り込み"
source: "5e5d0cbfe69b"
anchors: ["quick-start","why","which-tier-travels","commands","co-skills-discover","co-skills-copy-ltnamegt","co-skills-link","co-skills-index","co-skills-manifest","co-skills-list","sources","index-format","how-it-composes","see-also"]
---

AI コーディングエージェント（Claude Code、Codex、Cursor、Kiro）にあるスキルファイルを調べ、使いたいものを `~/.co/skills/` に取り込んで、ConnectOnion から使えるようにします。

スキルがエージェントに Web 検索を指示するなら、[AI エージェント向け Web 検索 CLI](/cli/search) を実行できます。

## クイックスタート

```bash
# Scan every known agent skill directory
co skills discover

# Pull a discovered skill into ~/.co/skills/
co skills copy ship-feature

# Or into this project, which is the tier a deploy carries
co skills copy ship-feature --to-project

# See what's already imported
co skills list

# Link ConnectOnion's own skills into Claude Code and Codex
co skills link

# Tell Claude Code and Codex that co exists (co init does this for you)
co skills index
```

初期化の 4 つの入口（`co init`、`co init ./`、`co create`、`co setup`）は、同梱スキルのリンクとコマンド索引の更新をすでに行っています。個別のコマンドは、一部だけを修復するときに使ってください。ユーザーのライブラリは、標準では `~/.co/skills/` です。プロセスの環境変数 `AGENT_CONFIG_PATH` を明示すると、検出、取り込み、マニフェスト、実行時の読み込みで、別のグローバルディレクトリが使われます。

## なぜ必要か

あるツール（たとえば Claude Code）のために書いたスキルは、たいてい `~/.claude/skills/` のような、そのツール専用のディレクトリに置かれています。`co skills` は、それを ConnectOnion に取り込む標準の方法です。

- `co ai` は、プロジェクトとユーザーの ConnectOnion スキルを `.co/skills/` と `~/.co/skills/` から読み込みます。
- 実行時の `skills` プラグインは、Claude のスキルを直接読み込むこともできます。ただし、`~/.co/skills/` に取り込んでおくと、公開とマニフェストの生成がそろいます。
- `co setup` は、discover、copy、manifest をこの順に実行します。

```
~/.claude/skills/<name>/SKILL.md   ─┐
~/.codex/skills/<name>/SKILL.md    ─┤
~/.cursor/rules/<name>.mdc         ─┼─→  co skills discover  →  ~/.co/skills/index.json
~/.kiro/steering/<name>.md         ─┤                              │
~/.co/skills/<name>/SKILL.md       ─┘                              ▼
                                                          co skills copy <name>
                                                                   │
                                                                   ▼
                                                      ~/.co/skills/<name>/SKILL.md
                                                      (now visible to co ai, skills plugin, publishing)
```

公開は、別途明示的に行う操作です。`co announce` は、プロフィールのスキルのメタデータを一覧にします。`publish: true` にすると、スキルの本文と付属ファイルも含まれます。

## デプロイで運ばれるのはどれか

`~/.co/skills/` は自分のライブラリです。中のスキルは、このマシンのどのプロジェクトでも使えますが、プロジェクトのデプロイには含まれません。デプロイで運ばれるのは、**プロジェクト**の `.co/skills/` だけです。`Deploys` 列はこのことを示しています。

```
Name           Where     Deploys
ship-feature   user         ✗      in your library, stays here
greet-visitor  project      ✓      in .co/skills/, goes with the deploy
```

`--to-project` は、運ばれるほうにコピーします。

```bash
co skills copy ship-feature --to-project    # → ./.co/skills/ship-feature/
```

スキルは 1 つの Markdown ファイルではなくディレクトリなので、スキル自身のファイルも一緒に運ばれます。ただし、`.env*` と秘密鍵は、スキル自身の `.gitignore` に何が書いてあっても運ばれません。

生成される `index.json` はスキルの取り込み元を記録し、`agent.json.skills` は公開に必要なスキルのメタデータを記録します。

## コマンド

### `co skills discover`

既知のスキルの場所をすべて調べ、YAML のフロントマター（`name`、`description`）を解析し、プラグインの名前空間が付いた項目（名前に `:` を含むもの）を除いて、索引を `~/.co/skills/index.json` に書き込みます。

```bash
co skills discover
```

**出力：**

```
                Discovered skills (57)
┏━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳────────────────────────────┓
┃ Name                  ┃ Source ┃ Description                ┃
┡━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇────────────────────────────┩
│ ship-feature          │ claude │ Ship a feature end-to-end… │
│ frontend-test         │ claude │ Use browser agent to test… │
│ tweet                 │ claude │ Post a tweet or thread to… │
│ ship-feature          │ codex  │ Ship a feature end-to-end… │
│ ...                   │        │                            │
└───────────────────────┴────────┴────────────────────────────┘
Index written to /Users/you/.co/skills/index.json
```

**オプション：**

| オプション | 説明 |
| --- | --- |
| `--no-save` | 表を表示し、`index.json` は更新しない |
| `--json` | 表の代わりに、索引の JSON をそのまま表示する |
| `--include-namespaced` | プラグインの名前空間が付いたスキル（名前に `:` を含むもの）も含める。標準では除外 |

### `co skills copy <name>`

検出したスキルを、元のディレクトリから `~/.co/skills/<name>/` にコピーします。スキルの元がディレクトリの場合（Claude や Codex では普通です）、`SKILL.md` と同じ場所にあるファイル（README や補助スクリプトなど）もすべてコピーします。

```bash
co skills copy ship-feature
co skills copy ship-feature x-reply tweet
co skills copy --all                # Copy every discovered skill
co skills copy --all --source claude  # Copy every Claude skill only
co skills copy --all --force        # Refresh all, overwriting existing
```

同じ名前のスキルが複数の取り込み元にある場合（たとえば `ship-feature` が `~/.claude/skills/` *と* `~/.codex/skills/` の両方にある場合）、コマンドは実行を拒否し、どちらかを指定するよう求めます。

```bash
co skills copy ship-feature --source claude
```

`--all` を付けると、重複は **`SOURCES` の優先順位**で自動的に解決されます。順位は `co-project` > `co-user` > `claude` > `codex` > `cursor` > `kiro` です。スキル名ごとに、見つかった中で優先順位が最も高い取り込み元から 1 回だけコピーします。

**オプション：**

| オプション | 短縮形 | 説明 |
| --- | --- | --- |
| `--all` | `-a` | 検出したスキルをすべてコピーする（重複は取り込み元の優先順位で解決） |
| `--source` | `-s` | 取り込み元を指定する：`claude`、`codex`、`cursor`、`kiro`、`co-user`、`co-project` |
| `--force` | `-f` | コピー先の既存のスキルを上書きする |

### `co skills link`

こちらは逆の方向です。`discover` と `copy` はエージェントのツールからスキルを**取り込み**ます。`link` は、ConnectOnion の**同梱**スキルをそれらのツールに**配ります**。何も書かなくても、Claude Code と Codex が `co browser`、`co gmail`、`co gdrive` などを使えるようになります。

```bash
co skills link
co skills link --only co-discord
co skills discover --no-save
```

Discord のスキルは `co ai` にも同梱されています。プロジェクト用にコピーするには `co copy co-discord` を使います。たとえば、一覧の一部は次のようになります。

```
                     Linking bundled skills
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━┓
┃ Skill                          ┃ claude         ┃ codex          ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━┩
│ browser-workflow-skill-builder │ linked         │ linked         │
│ co-browser                     │ linked         │ already linked │
│ co-discord                     │ linked         │ linked         │
│ co-mail-and-drive              │ linked         │ linked         │
│ install-connectonion           │ linked         │ linked         │
│ ship-feature                   │ already linked │ already linked │
└────────────────────────────────┴────────────────┴────────────────┘
```

対象は `~/.claude/skills/` と `~/.codex/skills/` ですが、ツールがインストールされている場合に限ります。`~/.codex` がなければ、Codex は `no .codex, skipped` と報告され、何も作られません。何度実行しても安全です。ConnectOnion のアップグレードで増えたスキルは、もう一度実行すると使えるようになります。

**自分のディレクトリと、別の場所を指す正常なリンクは残します。** `~/.claude/skills/co-browser/` がリンクではなく実際のディレクトリなら、同じ名前の自作スキルとみなし、手を付けません（`exists, not ours — skipped` と報告します）。削除されたインストールを指す切れたリンクは、自動で修復します。既存のディレクトリや正常なリンクを明示的に置き換えるには、`--force` を付けます。

macOS と Linux ではシンボリックリンクなので、ConnectOnion をアップグレードするとスキルもその場で新しくなります。Windows では、シンボリックリンクに開発者モードか管理者権限が必要なため、代わりにファイルをコピーします。再実行しても既存のコピーは残ります。`co skills link --force` は同じ名前の自作ディレクトリも置き換えるので、使う前に中身を確認してください。

| オプション | 説明 |
| --- | --- |
| `--only NAME` | 正確な名前で指定した同梱スキルを 1 つだけリンクする。ほかのリンクは変わりません。 |
| `--force` | 自分のディレクトリも置き換える（元に戻せません） |

### `co skills index`

スキルは、エージェントがすでに必要だと感じたときにしか読み込まれません。Codex や Claude Code に `co` の存在を伝えるものがなかったため、「Linear のボードで何が残っている？」という質問はブラウザに回されていました。`co skills index` は、最上位の `co` コマンドをすべて載せた短い一覧を生成し、各ツールが毎回のセッションで読むファイルに書き込みます。

| ツール | ファイル | 書き込む条件 |
| --- | --- | --- |
| Codex | `~/.codex/AGENTS.md` | `~/.codex` がある |
| Claude Code | `~/.claude/CLAUDE.md` | `~/.claude` がある |

```bash
co skills index            # write or refresh the block
co skills index --remove   # take it out again
```

この部分は、インストール済みのバージョンを記した印で囲まれています。印の外側は一切変更しません。

```markdown
<!-- co:begin 1.9.2 -->
## ConnectOnion (`co`) — generated by `co init`; refresh: `co skills index`; remove: `co skills index --remove`
- You have `co`, the ConnectOnion CLI. Below is every top-level command.
- For outside services (...), handing work to someone or another machine, or memory: run `co commands` and read `co <cmd> --help` before using a browser or writing a script.
- Don't look for credentials yourself: run the command; if a key is missing, it says how to add it.

co linear — Linear issues from the terminal, with your personal API key: list, read, search, create, update, comment.
...
<!-- co:end -->
```

一覧は CLI 自身から生成します。表示対象の最上位コマンドを 1 行ずつ載せ、非表示と非推奨のものは除き、実験的なものにはその旨を付けます。そのため、実際の `co` の内容とずれることはありません。サブコマンドは `co <cmd> --help` に任せます。およそ 56 行、約 1,100 トークンです。

次の 3 つが、同じ関数を通してこの一覧を最新に保ちます。

- `co init`、`co init ./`、`co create`、`co setup` は、一覧を書き込み、`co skills link` も実行します。再実行すると、自作のスキルディレクトリを置き換えずに、抜けているものを修復します。
- エージェントは、起動のたびに（`host()`、つまり `co ai` も）、印のバージョンがインストール済みのバージョンと違えば一覧を更新し、変更したファイルごとに 1 行表示します。最新なら、印を読むだけです。`~/.codex` も `~/.claude` もないサーバー（`co deploy --to` のホスト、Docker、CI）には、一切触れません。
- `co doctor` は、一覧がないか古い場合に、**Skills → Command index** で報告し、`Next: co skills index` を表示します。

このコマンドが作成し、ほかに何も書かれていないファイルは、`--remove` で削除されます。それ以外の場合は、この部分だけが消えます。

### `co skills manifest`

スキルのディレクトリからメタデータを作り、`agent.json["skills"]` にまとめます。公開の処理は、スキルのフロントマターをその場で解析する代わりに、これを使います。

```bash
# Default: scan ~/.co/skills/ → merge into ~/.co/agent.json
co skills manifest

# Scan a different directory
co skills manifest --path ./skills

# Optional standalone JSON export for debugging
co skills manifest -o ./skills-metadata.json

# Merge into a specific agent.json (replaces skills[], strips signature)
co skills manifest --path ./skills -o agent.json

# Print to stdout instead of writing
co skills manifest --stdout
```

**標準値**：

- `--path` → `~/.co/skills/`
- `--out` → `~/.co/agent.json`

`index.json` と `agent.json` は役割が違います。

- `index.json`：スキルが*どこから*来たか（全エージェントのディレクトリにある元のパス）。`discover` が書き込みます
- `agent.json.skills`：*自分のライブラリに*何があるか。公開に必要な形で記録します

`agent.json` にまとめるときは、内容が変わって署名のし直しが必要になるため、以前の `signature` と `signer` のフィールドを削除します。新しい項目は `publish: false` になります。更新しても、既存の公開設定、スキルごとの追加メタデータ、本文がこのライブラリの外にある手動管理の項目は保たれます。

**出力の形：**

```json
[
  {"name": "ship-feature", "description": "Ship a feature end-to-end...", "publish": false},
  {"name": "tweet", "description": "Post a tweet or thread to X...", "publish": false}
]
```

**オプション：**

| オプション | 短縮形 | 説明 |
| --- | --- | --- |
| `--path` | `-p` | 調べるスキルのディレクトリ（標準は `~/.co/skills/`） |
| `--out` | `-o` | 出力ファイル（標準では `~/.co/agent.json` にまとめる）。`agent.json` 以外なら、独立した JSON を書き込む |
| `--stdout` |  | ファイルに書かず、JSON を標準出力に表示する |

### `co skills list`

`~/.co/skills/` に今インストールされているスキルを一覧にします。サブコマンドなしで `co skills` と入力すると、これが実行されます。

```bash
co skills list
```

## 取り込み元

| 取り込み元の ID | 場所 | 構成 |
| --- | --- | --- |
| `co-project` | `./.co/skills/` | `<name>/SKILL.md` |
| `co-user` | `~/.co/skills/` | `<name>/SKILL.md` |
| `claude` | `~/.claude/skills/` | `<name>/SKILL.md` |
| `codex` | `~/.codex/skills/` | `<name>/SKILL.md` |
| `cursor` | `~/.cursor/rules/` | `<name>.mdc` |
| `kiro` | `~/.kiro/steering/` | `<name>.md` |

存在しない場所は、何も表示せずに飛ばします。新しいエージェントを追加するには、`connectonion/cli/commands/skills_commands.py` の `SOURCES` の表に書き足すだけです。

## 索引の形式

`~/.co/skills/index.json`：

```json
{
  "generated_at": "2026-05-13T20:45:00+00:00",
  "sources": ["co-project", "co-user", "claude", "codex", "cursor", "kiro"],
  "skills": [
    {
      "name": "ship-feature",
      "description": "Ship a feature end-to-end — update tests, docs, docs-site, then release to PyPI…",
      "source": "claude",
      "path": "/Users/you/.claude/skills/ship-feature/SKILL.md"
    }
  ]
}
```

索引は**データベースではなくキャッシュ**です。`discover` を実行するたびに作り直されるので、古い項目は自動的に消えます。

## 組み合わせ方

```
co skills discover                              ← scan agent dirs → index.json
co skills copy --all                            ← materialize ~/.co/skills/
co skills manifest                              ← merge skill metadata into ~/.co/agent.json
co ai                                           ← auto-loads .co/skills/ and ~/.co/skills/
co setup                                        ← run the full setup sequence
publish workflow                               ← sign + announce ~/.co/agent.json
```

`co skills copy` の後は、`co_ai` のスキルローダー（`cli/co_ai/skills/loader.py::discover_skills()`）が、ユーザーのスキルとして自動的に読み込みます。実行時の `skills` プラグインも、`.co/skills/`、`.claude/skills/`、`~/.co/skills/`、`~/.claude/skills/` を優先順に調べます。

## 関連項目

- [co copy](/cli/copy)：組み込みのツール、プラグイン、スキル、プロンプトをコピーする（考え方は似ていますが、別のコマンドです）
- [スキルの概要](/features/skills)：スキルでエージェントを拡張する仕組み
- [skills プラグイン](/useful-plugins/skills)：実行時の自動検出

プレビュー版 1.9.3rc26 では、初期化を再実行すると、同梱スキルのシンボリックリンクが古い ConnectOnion のパッケージを指している場合も更新します。個人のスキルディレクトリと、インストール済みパッケージの構成の外を指すリンクは残ります。ローカルプロフィールに足りないフィールドがあれば、標準値を入れます。不正なスキルのメタデータはそのまま残し、修復方法を表示します。4 つの入口はすべて、この準備処理を共有しています。
