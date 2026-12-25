---
title: "Google ドライブ CLI：大容量ファイル対応の gdrive CLI | ConnectOnion"
description: "大容量ファイルをアップロード、ダウンロードできる Google ドライブ CLI（gdrive CLI）です。co gdrive get は中断しても続きから再開します。ファイルはディスク上に置かれ、MCP のペイロードやモデルのコンテキストウィンドウには入りません。"
heading: "Google ドライブ CLI（`co gdrive`）"
source: "f96251547b1e"
anchors: ["quick-start","setup","commands","co-gdrive-recent-files","co-gdrive-search-ltquerygt-find-by-name","co-gdrive-info-ltfull-file-idgt-inspect-without-downloading","co-gdrive-get-ltgt-download","co-gdrive-list-all-every-file-with-checksums","co-gdrive-verify-ltfilesgt-is-it-already-on-drive","co-gdrive-share-ltidgt-ltemailgt-and-co-gdrive-access-ltidgt-sharing","co-gdrive-put-ltpathgt-upload","co-gdrive-rm-ltgt-trash","piping","using-it-from-an-agent","troubleshooting","faq","is-co-gdrive-a-google-drive-cli","can-this-gdrive-cli-upload-and-download-large-files","why-use-the-cli-instead-of-putting-the-file-in-the-model-context","see-also"]
---

`co gdrive` は Google ドライブ CLI で、gdrive CLI とも呼ばれます。ターミナルから、ドライブのファイルを一覧、検索、ダウンロード、アップロードできます。エージェントが [GDrive ツール](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gdrive.md) で得るのと同じドライブへのアクセスを、コマンドにしたものです。

CLI はローカルのファイルを直接読み書きします。そのため、大容量のアップロードやダウンロードが、MCP のペイロードやモデルのコンテキストウィンドウに制限されることはありません。`co gdrive get` はファイルを届いた分から順にディスクへ書き込み、中断しても続きから再開します。`co gdrive put` は、ドライブの再開可能なアップロードプロトコルを使って、ローカルのファイルからアップロードします。

1.8.4 の実装では、標準でグローバルの設定を使います。プロジェクトを選ぶには `co --env-file /absolute/project/.env gdrive list` のように指定します。[環境の選び方](environment.md) をご覧ください。

## クイックスタート

```bash
# Connect your Google account (one-time)
co auth google

# See what changed recently (the zero-arg default)
co gdrive

# Download file #3 from the listing
co gdrive get 3 --listing <listing-id>

# Upload something
co gdrive put report.pdf
```

どの結果にも、次のコマンドが表示されます。出力をパイプに渡した場合も同じです。

## 設定

`co gdrive` には、ドライブのスコープを許可した Google アカウントの連携が必要です。

```bash
co auth google
```

ドライブは、Gmail とカレンダーより**後**に、要求するスコープに加わりました。それより前に認可した場合は、もう一度 `co auth google` を実行してください。トークンの更新ではスコープを広げられないため、古いトークンにはドライブ以外の権限しかありません。その場合は、コマンドがそのとおりに知らせます。

## コマンド

### `co gdrive`：最近のファイル

```bash
co gdrive                # 20 most recently modified
co gdrive list -n 50
```

一覧と検索は、そのたびに固定されたトークンを表示します。get、info、rm に番号を渡すときは `--listing <listing-id>` が必要です。完全な ID ならキャッシュを使いません。トークンは、ドライブが確認したアカウントとファイルの系統に紐付き、15 分で期限が切れます。保持する一覧は最大 128 件です。同時に取得した一覧や空の一覧が、以前の行を変えることはありません。以前の「最後の一覧」キャッシュや番号だけの指定は、別のファイルを選ぶおそれがあるため、エラーになります。

ゴミ箱のファイルは含みません。

### `co gdrive search <query>`：名前で探す

```bash
co gdrive search report
co gdrive search "Q3 budget" -n 5
```

知っておきたい注意点が 1 つあります。ドライブが一致とみなすのは**単語の先頭部分であって、任意の部分文字列ではありません**。`HelloWorld` という名前のファイルは、`Hello` では見つかりますが `World` では見つかりません。これは API の動作で、こちらの仕様ではありません。

### `co gdrive info <full-file-id>`：ダウンロードせずに調べる

```bash
co gdrive info <full-file-id>
co gdrive info <full-file-id> --json
```

プロバイダーが確認したアカウント、解決済みのファイル ID、名前、MIME タイプ、更新日時、Web リンク、`raw_size`（不明なら null）、書き出しの形式と拡張子、不明な書き出しサイズを返します。完全な ID か、一覧や検索の行番号と `--listing <listing-id>` を指定してください。JSON はスキーマ 1 で、status、complete、data、error、next_command を持ちます。終了コード 0 は確認の完了、1 は処理の失敗、2 は構文の誤りです。ショートカットの解決は 20 件までで、循環、存在しない参照先、ゴミ箱のファイルは失敗になります。この確認では、ファイルの中身をダウンロードすることも、共有設定を変えることもありません。受信者がリンクを開けるかどうかは確認されません。Gmail との統合では、添付元のファイルを読む前に、ドライブと Gmail が同じアカウントであることを確認します。

### `co gdrive get <#>`：ダウンロード

```bash
co gdrive get 3 --listing <listing-id>                       # into the current directory
co gdrive get 3 --listing <listing-id> --to ~/Downloads      # into a directory
co gdrive get 3 --listing <listing-id> --to notes.md         # to an exact path
co gdrive get 1A2b3C4d5E6f7G8h        # by full file id
```

Google ドキュメント、スプレッドシート、スライドは、それ自体のファイルデータを持ちません。そのためダウンロード時に**書き出され**、対応する拡張子が付きます。

| ドライブ上の種類 | ダウンロード後の形式 |
| --- | --- |
| Google ドキュメント | Markdown（`.md`） |
| Google スプレッドシート | CSV（`.csv`、最初のシート） |
| Google スライド | PDF（`.pdf`） |
| Google 図形描画 | PDF（`.pdf`） |

それ以外は、バイト単位でそのままダウンロードします。フォルダとフォームには書き出し形式がないため、壊れたファイルを書く代わりにコマンドが失敗します。ショートカットは、参照先のファイルとして扱います。

動画のように自分のデータを持つファイルは、届いた分から順にディスクへ書き込みます。

- 書き込み先は `NAME.part` で、サイズと md5 がドライブの報告と一致した場合にだけ `NAME` に改名します。一致しない `.part` は削除し、その旨を表示します。
- 5 秒ごとに標準エラー出力の 1 行で、取得済みの量、速度、残り時間を示します（`1.2 GB of 3.7 GB (32%), 41.0 MB/s, 62 s left`）。標準出力には結果だけが出ます。`--quiet` でこの行を止められます。
- 中断や強制終了の後は、同じコマンドをもう一度実行してください。`.part` を見つけ、残りだけをドライブに要求します（`Range`）。
- 60 秒間データが届かない場合や接続が切れた場合は、ディスクにある分の続きから、連続 5 回まで再接続します。それでもだめなら終了コード 1 で止まり、`.part` の場所と、再開するためのコマンドを表示します。

```bash
co gdrive get 1A2b3C4d5E6f7G8h --to ~/Footage          # progress on stderr
co gdrive get 1A2b3C4d5E6f7G8h --to ~/Footage --quiet  # no progress lines
```

既存のファイルを置き換えることはありません。名前が使われている場合（シンボリックリンクの場合も）、`name-1.ext`、`name-2.ext` … として保存し、どの名前になったかを表示します。使うのはドライブ上の名前の最後の部分だけなので、`../../.zshrc` という名前で共有されたファイルも、`--to` のフォルダに `.zshrc` として保存されます。

ドライブのファイルを未送信の Gmail の下書きに直接入れるには、現在のドライブの一覧を残したまま、その行番号を使います。

```bash
co gmail draft list               # select an existing draft independently
co gdrive list -n 20
co gmail draft attach <draft-id> <Drive-file-id> --drive
co gmail draft attach <draft-id> <Drive-file-id> --drive --link
```

最初の形式は、ローカルにコピーを書かずに、ファイルを Gmail の下書きに読み込みます。リンクの形式は、ドライブの内容も共有の権限も変えません。

### `co gdrive list --all`：全ファイルをチェックサム付きで一覧にする

`co gdrive list` は、最近のファイルを 20 件表示します。`--all` を付けると最後のページまで読み、次のフィルターで絞り込めます。`--type video`（または image、audio、pdf、folder、doc、sheet、slides、MIME タイプ）、1 つのフォルダに絞る `--in <folder-id>`、このアカウントが所有するファイルに絞る `--mine` です。`--json` はファイルごとに 1 つのオブジェクトを出し、ドライブに情報があれば `md5`、`sha256`、`owned_by_me` を含めます。`co gdrive info` にもこれらが含まれます。

```bash
co gdrive list --all --type video --mine --json | wc -l
```

### `co gdrive verify <files...>`：すでにドライブにあるか

ローカルのコピーを削除する前に、1 つずつ確認できます。同じ名前、サイズ、md5 のファイルをこのアカウントがドライブに所有していれば `on_drive` です。同じ中身がほかの人のファイルにしかなければ `shared_copy` です。その人が削除すれば消えるので、バックアップにはなりません。同じ名前で中身が違えば `differs`、それ以外は `missing` です。読み取りだけを行い、すべてのファイルが `on_drive` のときにだけ終了コード 0 で終わります。

```bash
co gdrive verify ~/video-work/*.mp4 --json
co gdrive verify clip.mp4 --in <folder-id>
```

### `co gdrive share <id> <email>` と `co gdrive access <id>`：共有

`share` は、ファイルまたはフォルダへのアクセスを 1 人にすぐ許可します。役割は `reader`（標準）、`commenter`、`writer` です。`--no-notify` を付けない限り、ドライブが相手にメールを送ります。`access` は開ける人を一覧にするだけで、読み取り専用です。

```bash
co gdrive share <folder-id> intern@example.com --role writer
co gdrive access <folder-id>
```

### `co gdrive put <path>`：アップロード

```bash
co gdrive put report.pdf
co gdrive put ./out/report.pdf --name "Q3 Report.pdf"
```

マイドライブの直下にアップロードし、リンクを表示します。このコマンドはローカルのファイルを読み、ドライブの再開可能なアップロードプロトコルで送ります。そのため、大容量のアップロードが、MCP のペイロードやモデルのコンテキストウィンドウに制限されることはありません。

### `co gdrive rm <#>`：ゴミ箱に入れる

```bash
co gdrive rm 3 --listing <listing-id>
```

ファイルをドライブのゴミ箱に移します。完全には削除**されない**ので、間違えたときは drive.google.com から復元できます。

## パイプで使う

ターミナルでは、列を切り詰めた Rich の表が表示されます。出力をパイプに渡すと、1 ファイルがタブ区切りの 1 行になり、`name`、`type`、`size`、**完全なファイル ID**、`get` で使う**行番号**が並びます。もとからある 4 列の位置は変わらず、行番号は 5 列目です。

```bash
co gdrive list -n 100 | cut -f4      # just the ids
co gdrive search report | cut -f1    # just the names
```

これらのコマンドは、最後にヒントの行も出します。これはファイルの行ではありません。行を解析するときは、先にタブ区切りの 5 項目がある行だけに絞ってください。

```bash
co gdrive list | awk -F '\t' 'NF == 5 { print $4 }'
```

ヒントには完全な ID が示されます。行番号は引き続き 5 列目にあり、使うには表示された一覧のトークンが必要です。タブ区切りの行を解析するときは、メタデータとヒントの行を取り除いてください。

## エージェントから使う

```python
from connectonion import Agent, GDrive

agent = Agent("assistant", tools=[GDrive()])
agent.input("What did I change in Drive this week?")
```

直接呼び出すこともできます。

```python
drive = GDrive()
drive.list_files(last=20)
drive.search_files("report")
drive.download("1A2b3C4d5E6f7G8h", dest="downloads")   # inside the project
GDrive(allow_external_downloads=True).download("1A2b3C4d5E6f7G8h", dest="~/Downloads")
drive.upload("report.pdf")
```

## トラブルシューティング

| 終了コードと結果 | 復旧のコマンド |
| --- | --- |
| 0、一覧または検索の結果あり | `co gdrive get <full-file-id>` |
| 0、検索結果なし | `co gdrive list` |
| 1、権限がない | `co auth google` |
| 1、行が不明、またはキャッシュを読めない | `co gdrive list` |
| 1、アップロードするファイルがない | `co gdrive put <path to an existing file>` |
| 1、プロバイダー、接続、ローカルの入出力の失敗 | `co gdrive list` |
| 2、ダウンロードの引数がない | `co gdrive get --help` |

プロバイダーのエラー本文は表示しません。アップロードの応答が失われても、アップロードが失敗したとは限りません。重複を避けるため、もう一度アップロードする前に最新の一覧を確認してください。復旧のコマンドは、パイプを通しても表示されます。

- **「Google account not connected」** → `co auth google` を実行します。
- **「Google Drive permission missing」** → トークンがドライブに対応する前のものです。もう一度 `co auth google` を実行し、同意し直してください。
- **`No file #N in your last listing`** → 番号が範囲外か、一覧が変わっています。`co gdrive` を実行して番号を更新してください。
- **ドライブでは見えるファイルが検索で見つからない** → ドライブは単語の先頭部分で照合し、部分文字列では照合しません。名前に含まれる単語の先頭で試してください。

## よくある質問

### `co gdrive` は Google ドライブ CLI ですか？

はい。`co gdrive` は、ConnectOnion に含まれる Google ドライブ CLI（gdrive CLI）です。`co auth google` を実行した後は、ターミナルから検索、ダウンロード、アップロードができます。Claude Code や Codex に同じコマンドを実行させることもできます。

### この gdrive CLI で大容量ファイルをアップロード、ダウンロードできますか？

はい。`co gdrive get` は、ファイルを届いた分から順にディスクへ書き込みます。書き込み先は `.part` ファイルで、中断した後は Range を使って再開し、データが止まれば再試行し、改名する前にサイズと md5 を確認します。`co gdrive put` は、ドライブの再開可能なアップロードプロトコルを使って、ローカルのファイルからアップロードします。

### ファイルをモデルのコンテキストに入れず、CLI を使うのはなぜですか？

CLI はローカルのファイルを読み書きします。ファイルのデータを MCP のペイロードに通したり、モデルのコンテキストウィンドウに置いたりする必要がないので、大容量のアップロードやダウンロードがそれらの上限に縛られません。

## 関連項目

- [`co gmail`](/cli/gmail)：Gmail のメールボックスを同じ形で操作
- [Google 連携](../integrations/google.md)：要求する OAuth スコープ
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Calendar CLI](/cli/gcalendar)
- [Google Sheets CLI](/cli/gsheet)
