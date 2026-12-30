---
title: "Outlook CLI：メール、予定表、Teams（co outlook）| ConnectOnion"
description: "Azure アプリの登録が要らない Outlook CLI です。メールの閲覧、検索、下書き、予約送信、送信に加え、予定表と Teams 会議も管理できます。"
heading: "Outlook CLI（co outlook）"
source: "28e7ff50cf52"
anchors: ["quick-start","poll-a-shared-mailbox-without-writing-to-it","listen-for-new-mail","more-than-one-microsoft-account","setup","commands","co-outlook-contact-manage-contacts","co-outlook-show-the-inbox","co-outlook-inbox-list-received-email","co-outlook-read-ltgt-read-one-message","co-outlook-reply-ltgt-ltmessagegt-reply","co-outlook-send-lttogt-ltsubjectgt-ltmessagegt-send","co-outlook-sent-list-sent-email","co-outlook-search-ltquerygt-search","co-outlook-scheduled-co-outlook-cancel-ltgt-manage-scheduled-sends","co-outlook-calendar-your-calendar","same-functions-in-your-agent","troubleshooting"]
---

Outlook アカウントのメール、連絡先、予定表を、ターミナルから管理できます。エージェントが [Outlook ツール](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/outlook.md) と [Microsoft カレンダーツール](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/microsoft_calendar.md) で得るのと同じ Microsoft Graph へのアクセスを、コマンドにしたものです。

Outlook は、メール、予定表、連絡先の 3 つの画面を持つ 1 つの製品です。`co outlook --help` も同じように、**Mail**、**Send**、**Scheduled sends**、**Contacts**、**Calendar** に分かれています。

## クイックスタート

```bash
# Connect your Microsoft account (one-time)
co auth microsoft

# Check your inbox (the zero-arg default)
co outlook

# Read message #3 from that list (the listing prints its token)
co outlook read 3 --listing <listing-id>
co outlook read 3 --listing <listing-id> --mark-read

# Send a message
co outlook send alice@example.com "Hello" "Thanks for the meeting today!"

# Save and find contacts
co outlook contact add "Nadia Marsh" marsh@example.com
co outlook contact search nadia

# Your calendar
co outlook calendar today
co outlook calendar teams "Design review" 2026-09-10T10:00:00Z 2026-09-10T11:00:00Z --attendees a@x.com --yes
```

これで全体を見渡せます。以下はその詳細です。どのコマンドも、出力をパイプに渡した場合も含め、最後に次のコマンドを示します。そのため、`co outlook` を操作するエージェントがコマンド名を推測する必要はありません。

## 書き込まずに共有メールボックスを確認する

まず、メールボックスの所有者に、サインインするユーザーへの読み取り権限を Exchange で付与してもらいます。送信用に完全な権限のアカウントも使う場合は、別の env ファイルを使ってください。

```bash
co auth microsoft --read-only
co outlook folders --mailbox quotes@example.com --json
co outlook inbox --mailbox quotes@example.com --folder "Inbox/Quotes" --since 2026-12-10T10:00:00Z --until 2026-12-10T10:10:00Z --json
co outlook read MESSAGE_ID --mailbox quotes@example.com --json
co outlook download MESSAGE_ID --mailbox quotes@example.com --dir ./samples
```

読み取り専用のプロファイルは `User.Read Mail.Read Mail.Read.Shared offline_access` を要求し、それより広い同意は受け付けません。OpenOnion のサインインサービスが `read-only` プロファイルに対応している必要があります。テナントが所有する Microsoft Entra のパブリッククライアントを使う場合は、パブリッククライアントフローを有効にし、同じ委任されたアクセス許可を付与したうえで、代わりに次のコマンドを使います。サインインとトークンの更新は、Microsoft と直接行います。

```bash
co auth microsoft --read-only --app-id APPLICATION_UUID --tenant DIRECTORY_UUID
```

表示されたコードは、自分で始めたサインインにだけ入力してください。クライアントシークレットは要りません。読み取り専用から完全なアクセスに切り替えるには、`co auth microsoft` を使います。既存の `--core` オプションには、書き込みと送信の権限が含まれます。

自分のアカウントでは、`--folder` だけを使います。フォルダまたはメールボックスを選んで `--since` を付けると、`-n` で新しいメッセージの件数を絞らない限り、すべてのページを読みます。期間は、開始時刻を含み、終了時刻を含みません。JSON 配列全体の処理に成功したら、前回の終了時刻を次の開始時刻にしてください。到着の遅れに備えて、期間を少し重ね、メールボックスと変わらない `id` の組で重複を除きます。JSON の一覧には、得られる場合、`folderPath`、`internetMessageId`、`parentFolderId`、`webLink`、`hasAttachments` が含まれます。閲覧とダウンロードでは、毎回同じメールボックスを指定してください。添付されたメッセージは、MIME の `.eml` ファイルとして保存されます。共有メールボックスの閲覧と JSON での閲覧では、`--mark-read` を使えません。

Microsoft の [委任されたメールのガイド](https://learn.microsoft.com/en-us/graph/outlook-share-messages-folders)、[変更不可の ID](https://learn.microsoft.com/en-us/graph/outlook-immutable-id)、[デバイスコードでのサインイン](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-device-code) をご覧ください。

## 新着メールを待ち受ける

`co outlook listen` は、`co telegram listen` と同じように、メールボックスをチャットの受信トレイとして扱います。Microsoft Graph の差分クエリをたどり、新しいメールを 1 通ずつ `~/.co/inbox/outlook` に書き込みます。`co outlook receive` が、それを 1 行の JSON として渡します。行うのは読み取りだけで、メールを既読にしたり、移動したり、削除したりすることはないため、`--read-only` のサインインで足ります。

```bash
co outlook listen                         # runs in the background; one listener per computer
co outlook receive -t 60                  # the next email as JSON; exit 124 if none came
co outlook reply ID "Thanks, quote attached"   # replies and marks the listened email done
co outlook done ID                        # handled without a reply
co outlook ls                             # queued, not yet taken
co outlook log --since 7d                 # everything the listener has seen
co outlook check                          # sign-in, mailbox, folders and queue
```

どのメールも、件名とプレーンテキストの本文が `text` に、送信者のアドレスが `sender` に、会話が `chat` に入って届きます。ID は変更不可の ID なので、ルールがメールを移動した後も `co outlook read ID` と `co outlook reply ID` を使えます。ファイル付きのメールには、それを取得する `co outlook download` コマンドが示されます。

設定は環境変数で行います。たとえば、プロジェクトの `.env` に書きます。

| 変数 | 標準 | 内容 |
| --- | --- | --- |
| `CO_OUTLOOK_MAILBOX` | 自分のメールボックス | `quotes@example.com` のような共有メールボックス。`Mail.Read.Shared` が必要で、`co auth microsoft --read-only` が要求する |
| `CO_OUTLOOK_FOLDERS` | `Inbox` | カンマ区切りのフォルダのパス。`co outlook folders` が表示する形で書く |
| `CO_OUTLOOK_FROM` | 全員 | これらの送信者だけに絞る。カンマ区切り。設定すると迷惑メールのフォルダも読む |
| `CO_OUTLOOK_EVERY` | `60s` | 確認する間隔：`90`、`90s`、`5m`。15 秒より短くはならない |
| `CO_OUTLOOK_SINCE` | 現在 | 最初の待ち受けでさかのぼる範囲：`7d`、`12h`、または日付 |

迷惑メールのフォルダは、`CO_OUTLOOK_FROM` を設定した場合にだけ読みます。新しい顧客からの見積もり依頼がそこに入ることはよくあります。しかし送信者を絞らないと、リスナーはすべての迷惑メールを、エージェントが返信するキューに入れてしまいます。

リスナーが自分から返信することはありません。メールに応答する `host.yaml` のハンドラーは、自分のメールボックスからだけ、同じスレッドに返信します。共有メールボックスとしての返信は、`co outlook reply` で自分で送ってください。

## 複数の Microsoft アカウントを使う

自分のアカウントからサインアウトせずに、2 つ目のアカウントを連携できます。たとえば、取引先の Microsoft 365 テナントで用意されたメールボックスなどです。

```bash
co auth microsoft --add                         # sign in to the second account; your default stays
co outlook accounts                             # list them; * marks the default
co outlook --account sam@partner.example inbox  # one command as the second account
co outlook accounts default sam@partner.example # make it the default from now on
co outlook accounts remove sam@partner.example  # forget it on this computer
```

`--account` はコマンドの前に置きます。予定表と連絡先を含む、`co outlook` のすべてのコマンドで使えます。付けなければ、標準のアカウントを使います。

標準のアカウントは、これまでどおり `~/.co/keys.env` の `MICROSOFT_*` のレコードです。アカウントが 1 つなら、何も変わりません。追加したアカウントは、それぞれ `~/.co/microsoft-accounts/` の独立したファイルになり、そのアカウントのサインイン情報だけを持ちます。そのため、あるアカウントを更新しても、別のアカウントには影響しません。`co outlook accounts default` は 2 つのファイルのレコードを入れ替え、どちらのサインインも失われません。標準のアカウントは、別のアカウントを標準にするまで削除できません。

別のプロジェクトに属するアカウントなら、`co --env-file PATH auth microsoft` と `co --env-file PATH outlook inbox` を使うと、代わりにそのプロジェクトの env ファイルに保存できます。

## 設定

`co outlook` には、Microsoft アカウントの連携が必要です。

```bash
co auth microsoft
```

Microsoft の OAuth の画面が開き、`MICROSOFT_*` の認証情報（アクセストークン、リフレッシュトークン、スコープ、メールアドレス、有効期限）が、グローバルの `~/.co/keys.env`、または `co --env-file PATH auth microsoft` で指定したファイルに保存されます。プロジェクトのディレクトリにいるだけで、認証情報が選ばれることはありません。

保存されたアクセストークンは、有効な間はそのまま使われます。更新するのは、期限まで 5 分を切ったときか、Microsoft Graph が 401 を返した後だけです。1.8.4 より前は、どのコマンドも保存済みのトークンを捨て、最初に更新の仲介サービスを通していました。そのため、oo-api が停止すると、問題なく接続できるメールボックスが期限切れに見えていました（#1312）。

Microsoft の認証情報は、CLI のローカルに残ります。oo-api は、状態を持たないプロキシとして OAuth の交換と更新を行い、Outlook は更新されたトークンを選択中の env ファイルに書き戻します。バックエンドがトークンの組を保持することはありません。

連絡先のコマンドには `Contacts.ReadWrite`、予定表のコマンドには `Calendars` が必要です。これらが要求される前に認証した場合は、もう一度 `co auth microsoft` を実行して許可してください。更新ではスコープを広げられません。要求するスコープの一覧は [Microsoft 連携](../integrations/microsoft.md) をご覧ください。

## コマンド

### `co outlook contact`：連絡先を管理する

連絡先は、意図して小さく始めています。表示名とメールアドレスが 1 つずつです。

```bash
# Create
co outlook contact add "Nadia Marsh" marsh@example.com

# List (25 by default)
co outlook contact list
co outlook contact list -n 50

# Find by a case-insensitive name or email substring
co outlook contact search nadia
co outlook contact search gmail.com -n 10
```

`list` と `search` は、ターミナルでは Rich の表を表示します。出力をパイプに渡すと、連絡先ごとに `name`、`email`、完全な Microsoft Graph の ID がタブ区切りで出るので、スクリプトに切り詰められた値が渡ることはありません。

### `co outlook`：受信トレイを表示する

サブコマンドを付けないと、最近のメールを表示します。`co outlook inbox` と同じです。

```bash
co outlook
```

### `co outlook inbox`：受信メールを一覧にする

```bash
co outlook inbox                 # last 10
co outlook inbox -n 25           # last 25  (alias: --last)
co outlook inbox -u              # only unread  (alias: --unread)
```

未読のメッセージには、緑の `●` が付きます。左端の `#` がメールの番号です。受信トレイと検索の一覧には、`Listing: <listing-id> (expires in 15 minutes ...)` という行も表示されます。番号は*その*一覧の行だけを指すので、`co outlook read 3 --listing <listing-id>` のように両方を渡してください。トークンは連携中のアカウントに紐付き、15 分で期限が切れます。後から取得した一覧（空の一覧も含む）によって、古いトークンの行が指すものが変わることはありません。`--listing` のない番号は、推測せずに拒否します。1.8.9 より前は、保存された 1 つの番号付けが `inbox --json` や空の検索の後も残り、`reply 1` が画面に見えている人とは別の人に返信することがありました（#1754）。`--json` の出力には完全なメッセージ ID が入り、一覧は固定されません。完全な ID は、トークンなしでどこでも使えます。

**オプション**

- `--last, -n`：表示する件数（標準は 10）
- `--unread, -u`：未読のメッセージだけ

### `co outlook read <#>`：1 通を読む

```bash
co outlook read 3 --listing <listing-id>
co outlook read 3 --listing <listing-id> --mark-read
co outlook read <message-id>
```

全文（送信者、件名、日付、本文）を表示します。その番号が表示された受信トレイまたは検索の一覧の `--listing` トークンを添えた `#` か、完全な Graph のメッセージ ID を指定します。標準では、メッセージは未読のままです。開いたときに既読にしたい場合は `--mark-read` を使います。このオプションには `Mail.ReadWrite` スコープが必要です。

### `co outlook reply <#> <message>`：返信する

```bash
co outlook reply 3 "Sounds good, see you then." --listing <listing-id>
co outlook reply <message-id> "Sounds good, see you then."
```

その一覧のメール（または完全なメッセージ ID）に、スレッド内で返信します。メッセージに `-` を渡すと、返信の本文を標準入力から読みます。`--at +2h`（または UTC の ISO 形式の時刻）を付けると、予約送信と同じように返信を予約できます。予約した返信は、Exchange がその時刻まで保持する返信の下書きです。そのため `Mail.ReadWrite` スコープが必要で、ほかの予約送信と同じく `co outlook scheduled` に出ます。

**オプション**

- `--listing`：表とともに表示される一覧 ID。`#` を使うときは必須
- `--all`：送信者だけでなく、メールの全員（元の To と Cc）に返信する
- `--cc`：CC の宛先（カンマ区切り）。返信は同じスレッドに残る
- `--bcc`：BCC の宛先（カンマ区切り）
- `--attach, -a FILE`：ローカルのファイルを添付する。複数の場合は繰り返す
- `--at`：配信を予約する：`+30m`、`+2h`、または UTC の ISO 形式の時刻

**第三者をコピーに入れる**：`--cc` と `--bcc` は Graph の返信アクション（`--at` を使う場合は、配信を遅らせた返信の下書き）に設定されます。そのため、メッセージは `In-Reply-To` / `References` ヘッダーを保ち、既存の会話に入ります。1.8.4b1 より前は、誰かをコピーに入れるには、件名に「RE:」を付けて新しく `co outlook send` するしかなく、受信者には履歴のない新しいスレッドに見えていました（#1247）。

```bash
co outlook reply 3 "Looping in Sam so he has the context." --listing <listing-id> --cc sam@example.com
```

**グループのスレッドに返信する**：通常の返信は、送信者にだけ届きます。`--all` は Graph の `replyAll` に送る（`--at` を使う場合は `createReplyAll` で下書きにする）ので、元の To と Cc の全員に、同じスレッドで返信が届きます。1.8.9b19 より前は、全員に届けるには、件名に「Re:」を付けて新しく `co outlook send` するしかなく、すべての受信者の側で新しいスレッドになっていました（#1834）。

```bash
co outlook reply 3 "Thanks both, Thursday works." --listing <listing-id> --all
```

`--all` は `--cc`、`--bcc`、`--attach`、`--at` と組み合わせられます。`--cc` を付けると、指定した人は元の Cc を置き換えず、そこに加わります。自分自身は Cc に入りません。

**添付ファイル**：使えるファイル、上限、フラグは `send` と同じで、返信としての扱いも変わりません。

```bash
co outlook reply 3 "Signed copy attached." --listing <listing-id> \
    --attach signed.pdf --attach cover.png
```

ファイルは Graph の返信アクションに載るので、メッセージは新しいメールにならず、元の会話に残ります。添付と `--at` は組み合わせられます。予約した返信にもファイルが残ります（予約する前に、返信の下書きに追加されます）。

### `co outlook send <to> <subject> <message>`：送信する

```bash
co outlook send bob@example.com "Subject line" "Body text"
```

3 つの引数は位置で決まり、すべて必須です。`to`、`--cc`、`--bcc` には、カンマ区切りで複数のアドレスを指定できます。

**オプション**

- `--cc`：CC の宛先（カンマ区切り）
- `--bcc`：BCC の宛先（カンマ区切り）
- `--attach, -a FILE`：ローカルのファイルを添付する。複数の場合は繰り返す
- `--at`：配信を予約する：`+30m`、`+2h`、または UTC の ISO 形式の時刻

**添付ファイル**：スクリーンショット、PDF、画像など、何でも添付できます。

```bash
co outlook send bob@example.com "Report" "See attached." \
    --attach report.pdf --attach screenshot.png
```

> Graph の `sendMail` の上限は、添付ファイルの合計で約 3MB です。人が CLI を実行する場合は、プロジェクトの外のファイルも明示的に指定できます。エージェント向けの `Outlook()` ツールで使えるのは、引き続きプロジェクト内のファイルだけです。

**予約送信**：メッセージは、遅延送信の時刻を持つ下書きとして作られ、Exchange がその時刻まで保持します。下書きの作成には `Mail.ReadWrite` スコープが必要で、`co auth microsoft` が標準で許可を求めます。このスコープが加わる前に発行されたトークンでは、もう一度 `co auth microsoft` が必要です。

```bash
co outlook send bob@example.com "Reminder" "Standup in 30." --at +30m
co outlook send bob@example.com "Launch" "We're live!" --at 2026-07-06T15:30:00Z
```

`+30m` / `+2h` は現在からの時間です。それ以外は UTC の ISO 形式の時刻として扱います。予約送信は最も取り消したくなりやすい送信なので、確認のメッセージに取り消し方も示します（#1314）。

```
✓ Scheduled for 2026-09-09T22:30:00Z to bob@example.com
  From: you@example.com
  Cancel before it goes out: co outlook scheduled, then co outlook cancel <#>
Next: co outlook scheduled
```

**下書きとして保存する**：`--draft` は、メッセージを送信せずに Outlook の下書きに入れます。後で自分で仕上げて送れます。`--cc`、`--bcc`、`--attach` を使え、同じ `Mail.ReadWrite` スコープが必要で、下書きを開くリンクが表示されます。`reply --draft` は、To と Cc を入れた状態で、返信をスレッドに残します。下書きが送信されることはないため、`--draft` と `--at` の組み合わせは拒否します（#2729）。

```bash
co outlook send bob@example.com "Intro" "Draft for me to edit" --draft
co outlook reply 3 "Draft reply" --listing <listing-id> --draft
co outlook drafts          # unsent drafts, newest first, numbered, with links; scheduled sends are left out
co outlook send-draft 1               # send draft 1 as it now reads in Outlook
co outlook send-draft 1 --at +2h      # or schedule it: it moves to co outlook scheduled
co outlook delete-draft 2             # delete draft 2
```

`send-draft` と `delete-draft` が受け付ける番号は、直近の `co outlook drafts` の一覧のものだけです。先にメッセージを読み、下書きでないもの（受信または送信したメール）は、送信も削除もせずに拒否します。

**長い本文**：メッセージに `-` を渡すと、本文を標準入力から読みます。

```bash
co outlook send alice@example.com "Weekly update" - < body.txt
```

### `co outlook sent`：送信メールを一覧にする

```bash
co outlook sent            # last 10
co outlook sent -n 25      # last 25
```

### `co outlook search <query>`：検索する

```bash
co outlook search "quarterly report"
co outlook search invoice -n 25
```

Microsoft Graph の検索で、件名と本文を照合します。

### `co outlook scheduled` / `co outlook cancel <#>`：予約送信を管理する

```bash
co outlook scheduled      # what's queued, and when it sends
co outlook cancel 1       # cancel it before Exchange sends it
```

予約された配信を待っているすべてのメール（遅延送信の下書き）を、宛先、件名、現地時刻の送信予定とともに、取り消し用の番号を付けて表示します。

```
                     ⏰ Outlook — scheduled sends
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━┓
┃ To                          ┃ Subject                ┃ Sends at     ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━┩
│ greta.holloway@unsw.edu.au │ RE: Access to the MCIC │ Jul 07 08:00 │
└─────────────────────────────┴────────────────────────┴──────────────┘
```

予約したメールは、配信の時刻まで下書きにあります。`cancel` は待機中のメッセージを削除するので、送信されることはありません。（Exchange の職場または学校のテナントには、削除を 403 で拒否するものがあります。その場合は、Outlook の "Cancel Send" を使ってください。）

### `co outlook calendar`：予定表

`co gcalendar` が Google で行うことの Microsoft 版で、サブコマンドも一つずつ対応しています（Google の `meet` にあたるのが `teams` です）。予定の ID は変わらない Graph の ID で、行番号ではありません。読み取りはすぐに実行されます。書き込みは標準でプレビューになり、実行するための `--yes` 付きのコマンドを表示します。

| コマンド | `MicrosoftCalendar` の Python メソッド |
| --- | --- |
| `list --days 7 -n 20` | `list_events` |
| `today` | `get_today_events` |
| `read EVENT_ID` | `get_event` |
| `meetings --days 7` | `get_upcoming_meetings` |
| `free 2026-09-10 --minutes 30` | `find_free_slots` |
| `create TITLE START END [--attendees … --location … --description …]` | `create_event` |
| `teams TITLE START END --attendees EMAILS` | `create_teams_meeting` |
| `update EVENT_ID --title … --start … --end …` | `update_event` |
| `delete EVENT_ID` | `delete_event` |

```bash
co outlook calendar                                 # bare = upcoming events
co outlook calendar today
co outlook calendar free 2026-09-10 --minutes 30
co outlook calendar create "Standup" 2026-09-10T09:00:00+10:00 2026-09-10T09:15:00+10:00
# {"mode": "preview", "operation": "create", ...}
# No changes made.
# Next: co outlook calendar create Standup 2026-09-10T09:00:00+10:00 2026-09-10T09:15:00+10:00 --yes
```

時刻について：ISO 形式のオフセットは UTC に変換され、オフセットのない時刻は UTC とみなします。Graph には、すべての予定を `timeZone: UTC` で送ります。表示される時刻には、必ずタイムゾーンが付きます。一覧では `UTC` と示し、オフセット付きで入力した作成は、そのオフセットで確認を表示するので（`Start: 2026-09-10 09:00 AM +10:00`）、入力した内容と照らし合わせられます。1.8.9 より前は時刻だけを表示していたため、シドニーの午後 4 時の会議が `06:00 AM` と出ていました（#1755）。`update` は省略した項目を保ちます。空の文字列を渡しても、項目は消えません。`free` の対象は、この予定表の 09:00～17:00 UTC だけで、出席者の予定表は見ません。`Calendars` スコープが必要です。

終了コード 0 は、読み取り、プレビュー、または書き込みの成功です。1 は処理の失敗で、復旧のコマンドを示します。2 は無効な引数です。Graph のエラーでは、HTTP ステータスと次のコマンドを表示し、応答の本文は表示しません。

## 同じ機能をエージェントで使う

CLI は [Outlook ツール](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/outlook.md) の薄いラッパーなので、`co outlook` でできることは、すべてエージェントでもできます。

```python
from connectonion import Agent, Outlook

outlook = Outlook()
agent = Agent("assistant", tools=[outlook])

agent.input("Check my inbox and send the report to alice@example.com")
```

直接呼び出すこともできます。

```python
outlook = Outlook()
outlook.list_inbox(last=10, unread=True)
outlook.add_contact("Nadia Marsh", "marsh@example.com")
outlook.list_contacts(max_results=25)
outlook.search_contacts("nadia")
outlook.send(
    "alice@example.com", "Report", "See attached.",
    attachments=["report.pdf"],
    send_at="2026-07-06T15:30:00Z",
)
```

## トラブルシューティング

失敗したときは、実際に壊れている層を示すので、表示された `Next:` 行がそのまま直し方になります（#1313）。失敗する可能性のある層は 3 つあり、それぞれに対応するコマンドがあります。

| 表示される原因 | 層 | 次のコマンド |
| --- | --- | --- |
| `Microsoft account not connected` | ローカルのレコードがない | `co auth microsoft` |
| `Microsoft <scope> permission missing`（Mail、`Contacts.ReadWrite`、`Calendars`） | レコードがそのスコープより古い | `co auth microsoft`。更新ではスコープを広げられない |
| `No OpenOnion API key …` / `OpenOnion authentication failed while refreshing provider access.` | OpenOnion のキーがない、または無効。Microsoft の許可には問題がない | `co auth` |
| `Microsoft authorization expired or was revoked.` | Microsoft がリフレッシュトークンを拒否した | `co auth microsoft` |
| `Microsoft access token is expiring and the saved record has no refresh token.` | ローカルのレコードが不完全 | `co auth microsoft` |
| `Microsoft Graph API error (HTTP nnn).` | Graph が呼び出しを拒否した。本文は表示しない | コマンド自身が示す次の手順（`co outlook inbox`、`co outlook calendar list`） |

そのほかの場合：

- **`No email #N in your inbox`** → 番号が範囲外です。`co outlook inbox` を実行して一覧を更新してください。
- **`co outlook cancel` が 403 で拒否される** → Exchange の職場または学校のテナントには、遅延送信のメッセージを API から削除できないようにしているものがあります。代わりに Outlook の "Cancel Send" を使ってください。個人の outlook.com アカウントでは、cancel は普通に動きます。

Teams 会議には、職場または学校の Microsoft アカウントが必要です。何かを作る前に、`co outlook calendar teams` は予定表の `allowedOnlineMeetingProviders` を読みます。`teamsForBusiness` が含まれていなければ（個人の outlook.com アカウントは `unknown` を返します）、「This Microsoft account can't create Teams meetings」と表示して終了コード 1 で終わり、予定は作られず、招待も送られません。この確認がないと、Graph は Teams の要求を無視したまま予定を作り、リンクのない招待をすべての出席者にメールしてしまいます。

Teams を使えるアカウントで作成しても、有効な会議のリンクがない予定が返された場合は、終了コード 1 で終わり、予定の ID を残します。`co outlook calendar read EVENT_ID` でその予定を確認し、作成を繰り返さないでください。予定の ID がない場合は、次の書き込みの前に予定表を一覧にする必要があります。
