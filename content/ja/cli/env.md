---
title: "co env：環境設定の確認と編集 | ConnectOnion"
description: "co env で、値を伏せたまま設定の取得元を確認し、設定の追加や削除、壊れた keys.env の診断ができます。"
heading: "`co env`：選択中の env ファイルを表示、設定、修復する"
source: "23389e762d5d"
anchors: ["what-co-env-shows","set-and-unset-rules","a-broken-file","exit-codes","where-else-the-selected-file-shows-up"]
---

1.8.4 で追加されました。`co env` は、その実行で選択された env ファイルを操作します。標準ではグローバルの `~/.co/keys.env`、`co --env-file PATH` を付けた場合はそのファイルです（[環境の選び方](environment.md) を参照）。このコマンドが自らファイルを選ぶことはなく、シェルの変数にも触れません。

```bash
co env                              # every setting, all values hidden, with its source
co env --json                       # redacted sources as JSON
co env show --reveal                # the same with full values (keep out of shared logs)
co env path                         # the selected file's path, bare, for $(co env path)
co env get OPENAI_API_KEY           # one value, bare, as a command would see it
co env set OPENAI_API_KEY sk-...    # save one setting; creates the file if needed
co env unset OPENAI_API_KEY         # remove one setting
co --env-file ./project.env env     # the same commands on a project file
```

## `co env` が表示する内容

```
Env file: ~/.co/keys.env (global)
SETTING             VALUE               SOURCE
OPENONION_API_KEY    [redacted]          file
MODEL               [redacted]          process (overrides file)
GOOGLE_EMAIL        [redacted]          ignored: process provider record
All values are hidden; use show --reveal for full values.
Next: co env set <KEY> <value>
```

- **SOURCE** は、その設定が有効になるかどうかを示します。`process overrides file` は、シェルが同じ名前を別の値で export していて、プロセスの値が優先されることを表します。`ignored` は、ファイルにプロバイダーの認証情報のレコードがあっても、シェルが別のレコードを提供している場合に付きます。レコードは丸ごと使われ、混ぜ合わされることはありません（#1444 を参照）。
- すべての値は標準で `[redacted]` と表示されます。独自の名前、パスワード、認証情報を含む URL も同じです。`show --reveal` を明示すると、完全な値が表示されます。
- `co env --json` と `co env show --json` は、値を伏せた形で取得元を示します。プロセスだけにあるプロバイダーや ConnectOnion の設定も含みます。JSON と `--reveal` は併用できません。
- `get` は、有効な値を 1 つ、明示的に表示します。Google と Microsoft の項目は、プロバイダーのコマンドが使うのと同じ、丸ごとのレコードから取得します。プロセスのレコードに項目が足りなくても、ファイルにある別のアカウントの値で補うことはなく、終了コード 1 で終わります。
- ファイルはそのまま読むだけで、プロセスには何も読み込みません。

## `set` と `unset` のルール

`co env set` は、プロバイダーの更新処理と同じロックのもとで、ファイルをアトミックに書き換えます。コメントや無関係な行はすべて残し、空白を含む値は引用符で囲みます。Unix では、所有者だけが読み書きできる権限（`0600`）にします。既存のキーはその場で置き換え、新しいキーは末尾に追加します。

次の 3 種類の名前は拒否し、代わりに使うコマンドを示します。

| 名前 | 理由 | 代わりに使うもの |
| --- | --- | --- |
| `AGENT_CONFIG_PATH` | どのグローバルディレクトリを読むかを決める変数なので、そのディレクトリの中のファイルでは設定できない | シェルで `export AGENT_CONFIG_PATH=/path/to/.co` |
| `GOOGLE_ACCESS_TOKEN`、`GOOGLE_REFRESH_TOKEN`、`GOOGLE_TOKEN_EXPIRES_AT`、`GOOGLE_SCOPES`、`GOOGLE_EMAIL` | アカウントのレコードは丸ごと書き込む。1 項目だけ編集すると、残りとは別のアカウントを指すおそれがある | `co auth google` |
| 同じ 5 つの `MICROSOFT_*` の項目 | 同じルール | `co auth microsoft` |

これらのレコードの項目を 1 つでも `co env unset` すると、レコード**全体**が削除され、その旨が表示されます。アカウントの連携をファイルから外すときは、この方法を使います。

いま設定した名前をシェルが export している場合も、`set` は値を保存します。そのうえで、シェル側で `unset` するまではシェルの値が優先され続けることを知らせます。

## ファイルが壊れているとき

`~/.co/keys.env` に不正な行が 1 行でもあると（余分な引用符が付いた貼り付けのキーや、`=` のない行など）、`co` のすべてのコマンドが終了コード 2 で止まります。

```
~/.co/keys.env: invalid syntax on line 7. Next: co env
```

そのファイルに対しても動くのは `co env` だけです。行番号を示し（内容は秘密情報かもしれないので表示しません）、エディタで行を直すまで終了コード 2 で終わります。`co env set` は、解析できないファイルの書き換えを拒否します。そのため、壊れた行が知らないうちに消えることはありません。

## 終了コード

| 終了コード | 意味 | 次のコマンド（表示される） |
| --- | --- | --- |
| 0 | 完了 | `co env set <KEY> <value>`、`co env get <KEY>`、またはグローバルのファイルがまだない場合は `co init` |
| 1 | `get` または `unset` で指定した設定がない | `co env set <KEY> <value>` / `co env` |
| 2 | 名前が不正、保護された名前、明示的に選択したファイルがない、またはファイルを解析できない | メッセージに示されたコマンド：`co env`、`co env set …`、`co auth google`、またはシェルの `export` |

`co env path` と `co env get` は、`$(...)` と組み合わせられるように値だけを表示します。`Next:` 行を出さないのは、この 2 つのコマンドだけです。

## 選択中のファイルが関わるほかのコマンド

`co status`、`co doctor`、`co keys` も同じ取得元を調べ、プロバイダーのキーが足りなければ、直し方として `co env set …` を示します。`co gmail`、`co gdrive`、`co gcalendar`、`co youtube`、`co outlook` と、それぞれの SDK クライアントは、不完全なアカウントのレコードがどのファイルから来たのか（またはプロセスから来たのか）を示し、再認可を求める前に `co env` を案内します。
