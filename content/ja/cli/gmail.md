---
title: "Gmail CLI：Claude Code・Codex 対応（co gmail）| ConnectOnion"
description: "Google Cloud プロジェクトの設定が要らない Gmail CLI です。メールの閲覧、検索、下書き、送信、返信をターミナルから行えます。Claude Code や Codex に任せることもできます。"
heading: "Gmail CLI（`co gmail`）"
source: "0defe3aa7781"
anchors: ["quick-start","setup","how-it-compares-with-other-gmail-command-line-tools","commands","co-gmail-show-the-inbox","co-gmail-read-ltgt-read-one-email","co-gmail-reply-ltgt-ltmessagegt-reply","co-gmail-draft-build-and-review-an-unsent-message","co-gmail-send-lttogt-ltsubjectgt-ltmessagegt-send-immediately","co-gmail-sent-recently-sent","co-gmail-search-ltquerygt-search","piping","structured-pages-and-mailbox-actions","human-output","using-it-from-an-agent","troubleshooting","see-also"]
---

自分の Gmail アカウントのメールを、ターミナルから送受信します。エージェントが [Gmail ツール](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gmail.md)で使うのと同じ Gmail API へのアクセスを、コマンドとして使えます。

## クイックスタート

```bash
# Connect your Google account (one-time)
co auth google

# Check your inbox (the zero-arg default)
co gmail

# Read message #3 from the inbox list
co gmail read 3 --listing <listing-id>

# Create, review, and then explicitly send a draft
co gmail draft create alice@example.com "Hello" "Thanks for the meeting today!"
co gmail draft list               # choose the new draft's row from this listing
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

自分の下書きに当たる行を使ってください。`create` は完全な ID を表示しますが、それが 1 行目になるとは限りません。一覧を取り直さずに、その ID を直接使うこともできます。

## セットアップ

`co gmail` には、連携済みの Google アカウントが必要です。

```bash
co auth google
```

これで Google の OAuth の手続きが始まり、`GOOGLE_*` の認証情報（アクセストークン、リフレッシュトークン、スコープ、メール）が、選んだ env ファイルに保存されます。標準はグローバルの `~/.co/keys.env` です。別のファイルを明示するには `co --env-file /absolute/project/.env auth google` を使います。トークンは自動で更新されます。アクセストークンはコマンドを始めるたびに更新されるので、承認は一度で済みます。下書きの作成と編集には `gmail.modify` スコープが必要です。古いトークンにこのスコープがなければ、連携し直してください。

求めるスコープについては、[Google 連携](../integrations/google.md)を参照してください。

## ほかの Gmail コマンドラインツールとの比較

`co gmail` には Google Cloud プロジェクトもアプリ パスワードも要りません。ブラウザで一度 Google にログインするだけです。表のほかのツールでは、プロジェクト、アプリ パスワード、トークンのいずれかを自分で用意します。

| ツール | メールを読めるか | 最初に用意するもの | 向いている場合 |
| --- | --- | --- | --- |
| `co gmail` | 読める | ブラウザで `co auth google` | ターミナルや Claude Code、Codex で Gmail を使い、下書きを送る前に確認したい |
| [`gwscli`](https://developers.google.com/workspace/guides/workspace-cli)、Google 公式の Workspace CLI | 読める | Google Cloud プロジェクトと OAuth クライアント | Google 自身のツールを使いたい |
| [`gog`](https://github.com/openclaw/gogcli) | 読める | Google Cloud プロジェクトとデスクトップ用の OAuth クライアント | Google Workspace の大半を 1 つのコマンドで扱い、読み取り専用モードも使いたい |
| [Himalaya](https://github.com/pimalaya/himalaya) | 読める | アプリ パスワード、または別のプログラムが渡すトークン | IMAP、JMAP、Microsoft Graph でほかのメールも読む |
| [`msmtp`](https://marlam.de/msmtp/) | 読めない（送信だけ） | アプリ パスワード、または OAuth トークン | サーバーやスクリプトからメールを送るだけでよい |

アプリ パスワードは、2 段階認証プロセスを有効にしたアカウントでしか使えません。また Google は[アプリ パスワードを推奨していません](https://support.google.com/accounts/answer/185833)。

ほかのツールの説明は、それぞれの公式ドキュメント（2027 年 1 月 1 日に確認）によります。

## コマンド

### `co gmail`：受信トレイを表示する

サブコマンドを付けないと、最近のメールを表示します。`co gmail inbox` と同じです。

```bash
co gmail                 # 10 most recent
co gmail inbox -n 25     # last 25
co gmail inbox -u        # unread only
```

一覧には必ず `Listing:` トークンが表示されます。番号で指定するには、`co gmail read 3 --listing <listing-id>` のように、そのトークンが必要です。完全な ID ならトークンは要りません。一覧は 15 分間固定され、プロバイダーが確認したアカウントに結び付けられます。ほかの受信トレイ、検索、送信済み、空の一覧を開いても、前の一覧の行は変わりません。一覧は最大 128 個まで保持されます。期限切れ、破棄済み、破損、アカウント不一致の一覧を使うと、終了コード 1 で失敗します。一覧を取り直すか、完全な ID を使ってください。以前の「最後の一覧」のキャッシュは無視されます。番号だけの指定は、どのメッセージかがあいまいなため、推測で選ばずに失敗するようになりました。

緑の ● は未読の印です。

### `co gmail read <#>`：メールを 1 通読む

```bash
co gmail read 3 --listing <listing-id>                    # by listing number
co gmail read 18f2c9d0a1b2c3d4     # by full message id
co gmail read 3 --listing <listing-id> --mark-read         # explicitly consume it
```

ヘッダーをパネルに、その下に本文を表示します。未読の状態は標準では変わりません。`--mark-read` を付けると既読にします。これには `gmail.modify` か、メール全体への権限が必要です。読み取り専用だとわかっている権限では、終了コード 1 になります。手元にスコープの情報がなければ、可否はプロバイダーが判断します。頼まれた既読の操作に失敗したのに、コマンドが成功と報告することはありません。

### `co gmail reply <#> <message>`：返信する

```bash
co gmail reply 18f2c9d0a1b2c3d4 "Sounds good, see you then."
cat reply.txt | co gmail reply 18f2c9d0a1b2c3d4 -
```

返信は元の会話のスレッドに入ります。メッセージに `-` を指定すると、標準入力から本文を読みます。

```bash
co gmail reply 18f2c9d0a1b2c3d4 "Signed copy attached." --cc sam@example.com --attach signed.pdf
co gmail reply 18f2c9d0a1b2c3d4 "Thanks both" --all
co gmail reply 18f2c9d0a1b2c3d4 "Draft for review" --draft --attach signed.pdf
```

- `--cc`、`--bcc`、`--attach/-a`（繰り返し可）は `co gmail send` と同じように使え、返信はスレッドに残ります。ファイルが見つからないと、何も送らずに終了コード `1` で終わります。
- `--all` を付けると、元の To と Cc も宛先に残します。自分のアドレスと、重複した宛先は除きます。
- `--draft` は、返信を送らずに同じスレッドに保存し（threadId、`In-Reply-To`、`References`）、下書きの ID を表示します。Gmail は、返信とすべての添付ファイルを 1 つの下書きに保存します。ローカルの添付ファイルの検証に失敗すると、下書きを作る前に終了します。その後は `co gmail draft attach`、`review`、`send` で扱え、スレッドにも残ります。
- `--at` はありません。Gmail の API には予約送信がないためです。サーバー側の保留機能（#934）ができるまでは、`--draft` が返信を送信前に留めておく方法です。

### `co gmail draft`：未送信のメッセージを作って確認する

添付ファイルや Drive のファイルを扱うときは、下書きの手順が安全です。作成、添付、削除、置き換え、プレビューでは、メールは送信されません。正式な最終確認は `draft review` です。`preview` は、既存の呼び出し元のための確認用コマンドとして残っています。送信には、その確認で得たトークンか、実際のターミナルでの確認（標準は No）が必要です。パイプで渡した `yes` では承認できません。

```bash
co gmail draft list
co gmail draft create alice@example.com "Report" "Please review."
co gmail draft list               # select the matching row before using a number
co gmail draft attach <draft-id> report.pdf
co gmail draft preview <draft-id>
co gmail draft review <draft-id> --json
co gmail draft send <draft-id> --confirm <review-token> --json
```

下書きの番号には、`co gmail draft list` の `--listing <listing-id>` を使います。アカウントと有効期限の規則はメッセージと同じです。メッセージ用のトークンで下書きを指定することはできません。Gmail の下書きの完全な ID なら、一覧なしで使えます。添付ファイルの番号は `draft preview` で確認します。その下書きの現在の添付一覧の番号です。下書きを作ると ID が表示されますが、固定済みの一覧は変わりません。ID だけのキャッシュは、グローバル設定ディレクトリの `gmail-listings/` に置かれます。保存するのはアカウントのダイジェストで、アカウントのアドレスやメッセージの内容は保存しません。確認で No と答える、入力を終える、または中断すると、下書きは残り、終了コード 1 で終わって、確認用のコマンドをもう一度表示します。

ローカルのファイルも Drive のファイルも使えます。Drive の内容を先にディスクへコピーする必要はありません。

```bash
co gdrive list -n 20
co gmail draft attach <draft-id> 3 --drive --drive-listing <Drive-listing-id>          # attach Drive row 3 as bytes
co gmail draft attach <draft-id> 3 --drive --drive-listing <Drive-listing-id> --link   # append its Drive URL instead
co gmail draft remove <draft-id> 2
co gmail draft replace <draft-id> 1 corrected.pdf
co gmail draft replace <draft-id> 1 3 --drive --drive-listing <Drive-listing-id>
co gmail draft replace <draft-id> 1 <Drive-file-id> --drive --link
```

Google ドキュメント、スプレッドシート、スライド、図形描画は、`co gdrive get` と同じ形式で書き出されます。Drive のリンクを入れても、ファイルの共有権限は変わりません。受信者には別途アクセス権が必要です。添付ファイルの合計は、デコード後のサイズで 25,000,000 バイト以下、最終的な MIME は 35,000,000 バイト以下でなければなりません。既存の SDK の定数を引き継いだ、10 進の MB です。`review --json` には、アカウント、From、To/Cc/Bcc、本文とダイジェスト、下書きとスレッドの ID、添付元の一覧、ファイルごとと合計のサイズ、最終的な MIME と base64 のサイズ、上限、警告、確認用トークンが含まれます。`items` フィールドは、ファイルを先に、管理リンクを後に並べます。以前からの `attachments` は、ファイルだけの形のままです。サイズのわからないリンクは `null` になります。

管理対象の Drive の記録は、プロバイダーの MIME の中に保たれ、読み戻しても失われません。本文に書かれた任意の URL が、管理対象になることはありません。リンクの共有設定は変わらず、受信者のアクセス権も検証しません。管理リンクの文字列だけを別に編集したいときは、その項目を削除するか置き換えてください。通常の編集でも、確認用トークンは変わります。添付元のメタデータは、確認用のハッシュに含めた後、送信するメッセージから取り除かれます。

送信時には下書きを取得し直し、トークンが変わっていれば拒否します。変わっていなければ、確認済みの MIME をそのまま、下書き ID と一緒に Gmail の `drafts.send` リクエスト 1 回で渡します。直前にプロバイダー側で編集されても、送信される内容がすり替わることはありません。ただし、下書きが消費されるときに、その編集が失われることはあります。Gmail には、下書きの編集を比較してから入れ替える仕組みがないので、同時に編集しないでください。作成と更新では、プロバイダーに書き込む前に、無効な添付元やサイズ超過の MIME を拒否します。更新の応答が失われても、更新自体は完了していることがあります。再試行の前に下書きを確認してください。

送信の前に、アカウントと下書きに結び付けた非公開の送信記録を、グローバルの `gmail-send-attempts/` ディレクトリに保存します。保存するのはハッシュと受領 ID で、メッセージの内容は保存しません。応答がはっきりしなかった場合、次の送信コマンドは、まず決定的に作られた Message-ID を調べます。Gmail がこのヘッダーを書き換えることがあるため、新しい送信では、確認済みの MIME に `X-ConnectOnion-Send-Attempt` も入れます。Message-ID が見つからなければ、送信の 5 分前以降の送信済みメッセージのメタデータを最大 100 件調べ、一致する送信記録ヘッダーがちょうど 1 件あることを求めます。結果に次のページがある、印が重複している、一致するものがない、のいずれかなら、結果は不確かなままで、再送はしません。このヘッダーのない古い送信記録も引き続き保護されますが、この代替手段は使えません。再試行を強制するために、その記録を削除しないでください。Gmail が下書きを消した後でも、確認済みの受領情報を返せることがあります。HTTP で明示的に拒否された場合は、後から意図して再試行できます。これは手元での再試行の保護で、ほかのクライアントやマシンも含めて、Gmail がちょうど 1 回だけ送ることを保証するものではありません。以前からある、1 回で送る send と reply の動作はこれとは別です。

実環境の受け入れ用スクリプトは、プロバイダーに保存された内容を確認し、受信トレイのラベルが見えたかどうかを別に報告します。メールボックスでの振り分けは送信の受領結果を変えません。また、SMTP で配信されたことの独立した証明にもなりません。

### `co gmail send <to> <subject> <message>`：すぐに送る

```bash
co gmail send alice@example.com "Report" "See notes below."
co gmail send alice@example.com "Report" - < body.txt
co gmail send a@x.com,b@y.com "Update" "Shipping today" --cc lead@x.com
co gmail send alice@example.com "Report" "Attached" -a report.pdf -a chart.csv
```

宛先はカンマで区切ります。`--cc` と `--bcc` も同じ形式です。メッセージに `-` を指定すると、標準入力から本文を読みます。複数のファイルを添付するには、`-a`/`--attach` を繰り返します。合計サイズは 25 MB 以下でなければなりません。パスを選んでいるのは操作している人自身なので、CLI は現在のプロジェクトの外にあるファイルも添付できます。エージェント向けの `Gmail()` ツールは、これまでどおりプロジェクト内のファイルに限られます。

このコマンドはすぐに送信します。後方互換と自動化のために残しています。宛先、本文、添付の一覧を送信前に人が確認すべきときは、`co gmail draft` を使ってください。

### `co gmail sent`：最近の送信済み

```bash
co gmail sent
co gmail sent -n 25
```

読み取り専用の一覧で、完全なメッセージ ID と、その一覧専用の固定トークンが付きます。送信済みメッセージは、ID を直接指定するか、行番号とそのトークンで読みます。以前の受信トレイや検索の一覧では、行はそのまま変わりません。

### `co gmail search <query>`：検索する

普通の単語だけでなく、Gmail の検索構文をすべて使えます。

```bash
co gmail search "invoice"
co gmail search "from:alice@example.com is:unread"
co gmail search "subject:meeting after:2026/07/01" -n 25
```

検索結果でも、完全な ID と `--listing` の規則は受信トレイと同じです。

## パイプで使う

### 構造化されたページとメールボックスの操作

```bash
co gmail inbox --json
co gmail search "in:sent" -n 25 --json
co gmail search "in:sent" -n 25 --cursor <next-cursor> --json
co gmail read <message-id> --json
co gmail draft list --json
co gmail draft preview <draft-id> --json
co gmail mark <message-id> --read
co gmail mark <message-id> --unread
co gmail archive <message-id>
co gmail star <message-id> --remove
co gmail label list --json
co gmail label add <message-id> <label-name-or-id>
co gmail label remove <message-id> <label-name-or-id>
co gmail attachments <message-id> --json
co gmail download <message-id> --all --to ~/Downloads --json
co gmail download <message-id> --attachment <attachment-id> --to ~/Downloads --json
co gmail unanswered --within-days 30 --last 20 --json
```

新しいメールボックスのコマンドは、すべて `--json` に対応しています。inbox、sent、search、read、下書きの list、preview、review、send も同じです。`co gmail --json` は、標準の受信トレイを返します。JSON は、スキーマ 1 の共通の外枠を使います。`provider`、`account`、`operation`、`status`、`complete`、`data`、`error`、`next_command` です。標準出力に、プロンプトや余分な文字は出しません。新しいコマンドは、人向けのヒントを標準エラーに出します。実行時の失敗と部分的な失敗は終了コード 1、無効なフラグと引数の不足は 2 です。`--mark-read` を付けた読み取りは、既読の操作に失敗すると失敗になります。スコープの情報がなければ、可否はプロバイダーが判断します。

`data.next_cursor` を使うと、同じアカウント、クエリ、フィルター、件数の続きを 15 分間取得できます。`data.truncated` は、候補のページがまだあることを示します。`complete` は、要求したページまたは操作が完了したことを示すもので、メールボックス全体を取得したという意味ではありません。メッセージと下書きは 1〜500 件を指定できます。unanswered は 1 ページにつき 1〜100 スレッドを調べるので、一致する件数はそれより少ないことがあります。プロバイダーの件数は推定値です。unanswered の推定値は、候補のスレッド数だと明記されます。ページは取得のたびに最新の状態を読むので、メールが変わると、行が重複したり抜けたりすることがあります。人向けの一覧でも、プロバイダーにさらに結果があるかどうかを表示します。

unanswered は、プロバイダーのタイムスタンプで、下書き以外の最新のメッセージを選びます。それが受信したもので、指定した期間内にあることを確認します。自分から始めた会話も含みます。メールボックスの ID を正規化して厳密に比べ、プロバイダーの SENT の情報も使うので、部分一致や、推測した別名に頼ることはありません。`--exclude-automated` は任意で、Auto-Submitted と、bulk、list、junk のヘッダーがあるものを除きます。support、billing、invoice といった送信者名は、自動では除外しません。

受信した添付ファイルには、入れ子になった名前付きファイルと、明示的にインライン指定された部分も含まれます。プロバイダーの添付 ID と、インライン用の識別子 `part:<partId>` は、メッセージの中では変わりません。添付されたメッセージは、1 つのファイルとしてダウンロードされます。プロバイダーが入れ子の要素を MIME パートとして渡す場合は、それらも一覧に出ます。ダウンロードには、既存の保存先ディレクトリと、`--all` か `--attachment ID` のどちらか 1 つだけが必要です。ファイル名は安全な形に直し、重複すれば末尾に文字を付けます。既存のファイルやシンボリックリンクを上書きすることはありません。非公開の一時ファイルは、base64 とサイズの確認に通ってから、初めて見えるようになります。上限は、1 ファイル 25 MB、1 回の実行で 100 MB、添付 100 個、MIME の深さ 30・1,000 ノード、ストリーミングする API 応答 1 件につき 40 MB です。ハードリンクによる不可分な配置ができないファイルシステムでは、失敗として報告します。部分的な結果では、完了したファイルを残し、それぞれのパス、ハッシュ、またはエラーを示します。再試行の前に確認してください。

操作には `gmail.modify` か、メール全体への権限が必要です。閲覧、一覧、ダウンロードには、Gmail の読み取り権限が必要です。ラベルの作成、自動返信、Drive の共有、予約送信は追加されていません。通信とページ送りの設計判断は [DD-068](https://github.com/openonion/connectonion/blob/main/docs/design-decisions/068-gmail-mailbox-pages-and-downloads.md) に記録しています。

### 人向けの出力

ターミナルでは、列を切り詰めた Rich の表が表示されます。出力をパイプに渡すと、代わりに**完全なメッセージ ID** 付きの簡素な一覧になります。スクリプトやエージェントが、途中で切れた値を受け取ることはありません。

```bash
co gmail inbox -n 50 | grep "ID:"
co gmail draft list | cat
co gmail draft preview <draft-id> | cat
```

パイプ向けの簡素な出力でも、失敗した場合を含めて、次に実行するコマンドのヒントがそのまま残ります。スクリプトやエージェントにも復旧の手順が見えます。

## エージェントから使う

CLI の中身は、エージェントが使うものと同じ `Gmail` ツールです。

```python
from connectonion import Agent, Gmail

agent = Agent("assistant", tools=[Gmail()])
agent.input("Any unread mail from Alice?")
```

直接呼び出すこともできます。

```python
gmail = Gmail()
gmail.list_inbox(last=10, unread=True)
gmail.list_search("from:alice@example.com")
gmail.send("alice@example.com", "Report", "See attached.")

draft = gmail.create_draft("alice@example.com", "Report", "Please review.")
gmail.add_draft_attachment(draft["id"], "report.pdf")
gmail.get_draft(draft["id"])
```

## トラブルシューティング

| 終了コードと結果 | 復旧コマンド |
| --- | --- |
| 0、受信トレイまたは検索の結果 | `co gmail read <full-message-id>` |
| 1、権限がない | `co auth google` |
| 1、存在しないメッセージ番号、または番号のキャッシュが読めない | `co gmail inbox` |
| 1、送信や返信の接続失敗 | `co gmail sent` |
| 1、下書きの確認を断った、または確認が古い | `co gmail draft review <draft-id> --json` |
| 1、下書きの送信結果が不確か | `co gmail sent --json` |
| 2、read の引数がない | `co gmail read --help` |

出力をパイプに渡すときも、表示された原因と次のコマンドを読んでください。プロバイダーのエラー本文は省略されます。送信後の接続失敗は、配信された後に応答が失われただけのことがあります。送信や返信を繰り返す前に、送信済みを確認してください。

- **"Google account not connected"** → `co auth google` を実行します。
- **Gmail のスコープが足りない** → `co auth google` をもう一度実行し、同意し直します。
- **下書きの一覧が使えない** → `co gmail draft list` を実行し、完全な ID か、番号と `--listing` を使います。
- **`Draft has no attachment #N`** → `co gmail draft preview <draft>` を実行し、現在の添付一覧の番号を使います。
- **受信者が Drive のリンクを開くとアクセス拒否になる** → 自分で Drive の共有設定を変えるか、`--link` の代わりに `--drive` でファイル自体を添付します。
- **メッセージの一覧が使えない** → `co gmail inbox` で一覧を取り直し、完全な ID か新しいトークンを使います。アカウントが一致しないとき、別の一覧で代用することはできません。
- **意図していたプロジェクトのアカウントが選ばれなくなった** → `co --env-file /absolute/project/.env gmail inbox` を使います。標準ではグローバルの設定を使います。[環境の移行](environment.md)を参照してください。

## 関連項目

- [`co outlook`](outlook.md)：Outlook のメールボックスで同じ操作をする
- [`co email`](email.md)：エージェント自身のアドレス。OAuth は不要
- [Gmail ツール](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/gmail.md)：エージェント向けの全メソッド一覧
- [Google Workspace CLI](/guides/google-workspace-cli)
- [Google Drive CLI](/cli/gdrive)
- [Google Calendar CLI](/cli/gcalendar)
- [Google Sheets CLI](/cli/gsheet)
