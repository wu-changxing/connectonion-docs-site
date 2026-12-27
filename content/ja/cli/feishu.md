---
title: "Feishu CLI・Lark CLI：ボットで受信と返信 | ConnectOnion"
description: "QR コードでボットを作り、メッセージを JSON で受け取り、ターミナルから返信できる Feishu・Lark CLI です。Claude Code や Codex でも使えます。"
heading: "Feishu・Lark CLI（`co feishu`、`co lark`）"
source: "7b02e36352f7"
anchors: ["setup","the-directory","the-verbs","sending-to-a-person-or-a-group-by-name","changing-a-message-after-it-has-gone-out","markdown-not-plain-text","your-own-agent-no-flags","any-other-agent-two-lines","what-the-tool-does-for-you","the-free-edition39s-api-quota","lark","keeping-it-running","upgrades-reach-the-listener","what-it-does-not-do","integration-acceptance","recovering-a-disconnected-listener"]
---

Feishu のボットを、ファイルのディレクトリに変えます。ボットに届いたメッセージは、どれもログの 1 行とキューの 1 ファイルになります。ファイルを読めるプログラムなら、何でも返信できます。`co lark` は、Lark（中国国外版の Feishu）向けの同じツールで、認証情報は別に持ちます。

このツールは、公式 SDK の長時間接続で Feishu を直接呼び出します。接続は内側から張るので、NAT の内側にあるノート PC でも動きます。公開アドレスも OpenOnion の認証情報も要らず、料金もかかりません。

## 設定

```bash
co auth feishu
```

Feishu の SDK（`lark-oapi`）は connectonion に同梱されているので、ほかにインストールするものはありません。

`co auth feishu` は QR コードとリンクを表示します。Feishu か Lark で読み取って承認すると、アプリケーションができます。自分のテナントにあり、所有者は自分です。認証情報は `~/.co/keys.env` に書き込まれます。

**すでにボットがある場合：** `co auth feishu --app-id cli_…` を使うと、新しく作らずに既存のボットを認可します。参加済みのグループも、付与済みの権限もそのまま残ります。新しいアプリケーションはどのグループにも入っていないので、たいていはこちらが適しています。`lark-cli` がインストールされていれば、`co auth feishu` が設定済みのアプリケーション ID を一覧にするので、そこからコピーできます。読み取るのは ID だけです。隣にあるシークレットはキーチェーンへの参照で、それを平文のファイルにコピーすると安全性が下がるためです（#1497）。開発者コンソールを開く必要も、ほかにコピーするものもありません。まず Feishu で始め、テナントが Lark にあれば自動で Lark に切り替わるので、最初にどちらかを選ぶ必要もありません。

続いて、ボットをグループに追加して @ でメンションするか、ダイレクトメッセージを送ります。

```bash
co feishu check                  # says what is missing, if anything
```

`check` は、足りないものがあればその名前を示し、終了コード 3 で終わります。

<details> <summary>すでにあるアプリケーションを使う</summary>

`co auth feishu` は常に新しいアプリケーションを作ります。所有するアプリケーションを一覧にする API が Feishu にないためです。既存のものを使うには、手作業で設定します。

1. [https://open.feishu.cn/app](https://open.feishu.cn/app)（Lark は [https://open.larksuite.com/app](https://open.larksuite.com/app)）で、**bot** 機能を有効にします。
2. *Permissions* で、`im:message.group_at_msg:readonly`（ボットを @ でメンションしたグループメッセージ）、`im:message:send_as_bot`（返信）、**`im:message.group_msg`** を追加します。最後の権限は、切断後に空白期間のメッセージを読み戻すためのもので、これがないと復旧はまったく動きません。影響の大きいスコープで、アプリケーションが参加しているグループの全メッセージを読めるようになります。ボットに直接メッセージを送る人がいるなら、`im:message.p2p_msg:readonly` も追加します。
3. *Events* で **long connection** を選び、`im.message.receive_v1` を購読します。リクエスト URL は要りません。届くメッセージはどの種類でも受信トレイのレコードになり、それぞれの `kind` が付きます。text、post、image、file、audio、media、sticker などです。ファイルと画像のリソースキーは `attachments` に残ります。必要なら、WhatsApp のリスナーが記録するのと同じチャットのイベントも購読できます。届き方は同じです。
   | Lark のイベント | 受信トレイの `kind` | ボット宛てか |
   | --- | --- | --- |
   | `im.message.reaction.created_v1` | `reaction`（この受信トレイが把握しているメッセージへのもの） | いいえ |
   | `im.message.recalled_v1` | `recall` | いいえ |
   | `im.chat.member.bot.added_v1` | `joined` | はい |
   | `im.chat.member.bot.deleted_v1`、`im.chat.member.user.added_v1` / `deleted_v1` / `withdrawn_v1`、`im.chat.updated_v1`、`im.chat.disbanded_v1` | `group-info` | いいえ |
   `im.message.reaction.deleted_v1` と `im.message.message_read_v1` は、受信を確認したうえで破棄します。それ以外のイベントは、ログに SDK の `processor not found` が残り、Feishu が再送を続けるので、購読を解除してください。Lark にはボット向けのメッセージ編集イベントがないため、編集は届きません。
4. テナントに公開し、認証情報を `~/.co/keys.env` に書き込みます。手入力のアプリシークレットは出どころを確認できないため、`co env set` は標準でこの 2 つの名前を拒否します。そこで、どこから得たものかを明示します。

   ```bash
   co env set FEISHU_APP_ID cli_xxx --from-console
   co env set FEISHU_APP_SECRET xxx --from-console --secret
   ```

   `--secret` を付けると、値をファイルに残さず暗号化します。エディタで書き込んでもかまいません。

   ```dotenv
   FEISHU_APP_ID=cli_xxx
   FEISHU_APP_SECRET=xxx
   # Lark uses its own pair
   LARK_APP_ID=cli_yyy
   LARK_APP_SECRET=yyy
   ```

</details>

## ディレクトリ

```text
~/.co/inbox/feishu/
├── received.jsonl   every message received, one JSON line, appended, never deleted
├── sent.jsonl       every message sent, and every send that failed
├── done.jsonl       durable completion IDs, including messages handled without replying
├── queue.lock       short kernel lock for queue mutations (never delete lock files)
├── new/             messages nobody has taken yet, one file each
│   └── 1756808267-om_9f8e
├── cur/             taken but not yet replied; back to new/ after an hour
├── bad/             files that were in new/ but are not messages (a zero-byte file from a full disk); one log line each
├── log              the tool's own log: connected, reconnecting, send failed
├── listen.lock      held by the running listener (a kernel lock)
└── listen.pid       the running listener's pid, for you
```

組み込みの受信、完了、古い取得の復旧は、同じ短時間のカーネルロックで調整されます。取得時刻の記録とファイル名の変更の間に、復旧の走査が割り込むことはありません。完了は、キューから取り除く前に `done.jsonl` へ書き出されます。そのため、処理側があえて返信しないと決めたメッセージが、再配信で復活することはありません。記録されるのは完了であり、返信したことにはなりません。ロックファイルは残りますが、プロセスが終了すればカーネルが所有権を解放します。

ツールが扱うのは、`<arrival>-<id>` という名前のファイルだけです。`new/` に入ったほかのもの（`.DS_Store`、エディタのスワップファイル、メモなど）には触れません。取得も、走査も、削除もしません。

`new/` のファイルと `received.jsonl` の行は、バイト単位で同じです。

```json
{"id":"om_9f8e","chat":"oc_a1b2","thread":null,"sender":"on_7c6d",
 "sender_name":"Eric Fu","text":"@OpsAgent look at today's failed deploys",
 "kind":"text","quoted":null,"mentioned":true,"at":"2026-09-02T10:31:07Z"}
```

`sender_name` はその ID の持ち主の名前で、プラットフォームに名前がなければ空です。キーになるのは引き続き `sender` です。名前は重複することも変わることもあります。

`quoted` は、返信元のメッセージ `{"id", "sender", "text", "kind", "from_me"}` を持ちます。返信でなければ `null` です。同じグループでも、ボットへの返信とほかの人への返信は別のできごとで、`from_me` がそれを区別します。`mentioned` も同じ値を参照します。

以下で説明するメッセージの種類、添付、種類付きの送信者 ID の動作には、任意で導入する **1.9.3rc15** のプレビュー版が必要です。公開後に `python -m pip install --upgrade 'connectonion==1.9.3rc15'` でインストールしてください。

`kind` は、何が届いたかを示します。文字として読めるものは `text`、それ以外はプラットフォーム自身の呼び名で、`image`、`sticker`、`audio` などの実際の種類がそのまま入ります。Feishu は `[file]` のような代替テキストを残すことがあるので、処理方法は代替テキストではなく `kind` で判断してください。ファイルや画像を含むリッチな投稿は `kind: post`、文字だけの投稿は `text` です。

Feishu と Lark のメッセージには、プラットフォームが提供した場合、`attachments` と `sender_ids` も入ります。`listen --raw` を付けなくても、キュー、`receive`、`consume` を通して保たれます。

```json
{
  "kind": "file",
  "attachments": [
    {
      "type": "file",
      "key": "file_v3_example",
      "name": "receipts.zip"
    }
  ],
  "sender_ids": {
    "union_id": "on_example",
    "open_id": "ou_example"
  }
}
```

`attachments` には、元のリソースへの参照が入ります。リッチな投稿にある個別のファイル一覧や埋め込み画像も含みます。各項目には `type` と `key` があり、わかる場合は `name` も付きます。種類は `file`、`image`、`audio`、`media`、`folder` です。フォルダへの参照は、ダウンロードできるファイルではありません。同じ種類とキーへの参照が重複しても、1 メッセージにつき 1 回だけ現れます。公開されるのはこれらのメタデータだけで、プロバイダーの無関係な内容は含みません。リスナーは ZIP をファイルとして記録するだけで、中身のダウンロード、展開、アップロード、実行はしません。それらの処理と必要な検証は、受け取るプログラムの役目です。

ホストに組み込まれた受信トレイの処理も、文字以外のメッセージや添付のあるメッセージでは、正規化した JSON レコードをエージェントに渡します。文字だけのメッセージは、これまでどおりテキストとして渡します。これにより、`raw` を公開したり送信者の権限を変えたりせずに、エージェントへの最後の入力の段階でも元の添付キーを使えます。

`chat` は送信元です。そこに返信すれば、答えは質問のそばに届きます。`sender` はこれまでどおり `union_id` を優先し、なければ `open_id` を使います。履歴の応答では、どちらか一方しか得られないことがあります。`sender_ids` は実際に提供された ID を種類付きで示します。アプリ単位の紐付けを使うアプリケーションは、既存のキーを変えずに `sender_ids.open_id` を確認できます。別のアプリから得た ID を、同じアプリの紐付けとして扱わないでください。`mentioned` は、ボットが @ でメンションされたかどうかです（ダイレクトメッセージでは常に true）。`listen --raw` で起動しない限り、Feishu のそれ以外の情報は残りません。グループ名や連絡先カードが、意図せずプロンプトに入ることはありません。

履歴の復旧では、このリスナーがすでに記録した会話を問い合わせます。最初のジャーナル書き込みが中断する直前に記憶した会話も含みます。元のメッセージ ID、時刻、種類、添付への参照を保ち、受信トレイと同じ重複排除を使います。新しい受信トレイが、過去のチャットを自動で見つけて取り込むことはありません。移行する場合は、既知の会話と復旧の起点を明示的に設定する必要があります。

中身を処理するのに、以下のコマンドは必須ではありません。

```bash
ls ~/.co/inbox/feishu/new/                # how many are waiting
tail -f ~/.co/inbox/feishu/received.jsonl # watch live
grep on_7c6d ~/.co/inbox/feishu/received.jsonl | jq -r .text
co feishu receive --no-start -t 0       # claim with a fresh visibility timestamp
co feishu done MESSAGE_ID              # finish durably without sending a reply
```

標準のディレクトリは `$AGENT_CONFIG_PATH` に従い、通常は `~/.co` です。別のアプリケーション群を使う場合は、専用のルートを指定します：`CO_INBOX_HOME=~/.co/inbox-ops co feishu listen`。この変数が移すのは 1 つのチャネルではなく、ルート全体です。1 つだけ移して残りをそのままにすると、中途半端に設定されたマシンになるだけだったためです。

## サブコマンド

```bash
co feishu listen                 # hold the connection, write the directory; Ctrl-C stops
co feishu receive                # block until a message arrives, take it, print it as one JSON line
co feishu receive -t 300         # give up after 5 minutes (exit 124, like timeout(1)); -t 0 looks once
co feishu send oc_a1b2 "all green"
echo "all green" | co feishu send oc_a1b2          # text from stdin, like mail
co feishu reply om_9f8e "fixed"                     # back to the chat and thread that message came from
co feishu done om_9f8e           # took it, decided not to answer; do not bring it back
co whatsapp edit om_9f8e "the corrected text"   # replace a message this account sent
co whatsapp delete om_9f8e       # delete a message for everyone
co feishu check                  # credentials, connectivity, listener, unread; exit 3 on a problem
co feishu ls                     # unread: id, chat, sender, text
co feishu log -f                 # the tool's log, following
co feishu listen --raw           # also keep Feishu's own payload on each received.jsonl line
co feishu receive --no-start     # wait for a message but never start a listener (a cron job, a test)
co feishu consume -- ./answer.sh   # the loop: receive, run the command, reply with its stdout
```

`receive` は、すでにキューにあるメッセージなら、リスナーなしで取得します。キューが空で `listen` が動いていなければ、バックグラウンドで起動するので、デーモンのことを気にする必要はありません。そのリスナーがすぐに終了した場合（SDK がない、認証情報が拒否されたなど）、`receive` と `consume` はログから理由を表示し、リスナーの終了コードで終わります。人の対応が必要なら 3、それ以外は 1 です。`receive` が待っている間にリスナーが停止した場合も、タイムアウトまで待たずに 1 秒以内に気付きます。フォアグラウンドの `listen` は、動作を見るときやサービスマネージャーで使うためのものです。リスナーは 1 ディレクトリにつき 1 つです。同じディレクトリで 2 つ目の `listen` を実行すると、`already listening (pid N)` と表示し、終了コード 1 で終わります。

終了コードは、どのサブコマンドでも同じです。

| 終了コード | 意味 | 対処 |
| --- | --- | --- |
| 0 | 完了 |  |
| 1 | プラットフォームまたはリスナーが拒否。その文言が標準エラー出力に出る | 内容を読む。`log` にも同じ行がある |
| 2 | 使い方の誤り：不明なフラグ、送る内容がない | `co feishu <verb> --help` |
| 3 | 未設定：認証情報、SDK、ボット機能のいずれかがない | `check` が足りないものを示す |
| 124 | `receive -t N` で N 秒間何も届かなかった | `timeout(1)` と同じ |

`listen` がトレースバックを表示することはありません。Feishu が認証情報を拒否すると、1 行だけ書き出し（`Feishu refused the credentials: 10003 invalid param`）、`log` を案内し、ロックを解放して、終了コード 1 で終わります。長時間接続は試みません。Feishu に拒否されたばかりの組み合わせでは接続できず、試みると SDK 自身の再試行によって、拒否の事実が 2 分おきの `connect failed` の行に埋もれてしまうためです。

`reply ID` に必要なのは ID だけです。チャットとスレッドは `received.jsonl` から読み取ります。`--again` を付けない限り、同じメッセージへの 2 度目の返信は拒否するので、ループを再実行しても二重投稿にはなりません。取得したメッセージが、返信も `done` もされないまま 1 時間たつと、処理側が停止したとみなして `new/` に戻ります。返信しないと決めたことを伝えるのが `done` です。`done` は、この受信トレイに届いていない ID を拒否します（終了コード 1、`Next: co feishu ls`）。受け付けるとその ID が処理済みと記録され、後で同じ ID の本物のメッセージが届いた日に捨てられてしまうためです。`send` と `reply` は、Feishu が新しいメッセージに付けた ID を表示します。拒否された場合は、Feishu が示した理由とともに終了コード 1 で終わります。

### 名前を指定して人やグループに送る

`send` は、チャット ID に限らず、頼まれた相手をそのまま宛先に取れます（#3000）。

```bash
co feishu send alex@example.com "Hello"        # an email
co feishu send +61412345678 "Hello"            # a phone; +country code outside mainland China
co feishu send "Ops Room" "Deploy done"        # a group the bot is in, by its exact name (any case)
co feishu send on_7c6d "Hello"                 # a person's id, the `sender` of a received message
co feishu send ou_4f2a "Hello"                 # an open id, as other tools print it
co feishu send oc_a1b2 "Hello"                 # a chat id, as before
co feishu send Alex "Hello"                    # a saved contact (below)
```

次の順に試します。ID またはメールアドレスなら、そのまま使います。次に、保存済みの連絡先を探します。電話番号の形をしていれば、照会します。それ以外は、グループ名とみなします。名前に一致するものがない場合や、同じ名前のグループが 2 つある場合は、選べる ID を示して拒否し、何も送信しません。`sent.jsonl` には、名前から解決した ID が記録されます。

送信せずに人やグループを探すには、次を使います。

```bash
co feishu lookup alex@example.com     # → on_… (the id send takes); exit 1 if the bot cannot see them
co feishu groups                      # every group the bot is in: chat id, name, "external" for a shared group
co feishu contacts add Alex alex@example.com
co feishu contacts add "Sam Lee" +61412345678   # the number is looked up once, now
co feishu contacts add Ops oc_a1b2
co feishu contacts ls
co feishu contacts rm Alex
```

`groups` は Feishu に問い合わせるので、まだ誰も書き込んでいないグループも出ます。`chats` に出るのは、この受信トレイがメッセージを受け取ったことのある会話だけです。連絡先は `~/.co/inbox/feishu/contacts.json` にあるローカルの名前で、Feishu 側は何も変わりません。`co lark` は別の連絡先を持ちます。

`co auth` が付与するスコープのほかに、それぞれ次のものが必要です。

| 目的 | スコープ | ない場合 |
| --- | --- | --- |
| メールアドレスまたは ID に送る | 不要 |  |
| 電話番号を照会する、電話番号に送る、電話番号を連絡先に保存する | `contact:user.id:readonly` | スコープ名と、許可するためのリンクを示して拒否 |
| `groups`、グループ名を指定して送る | `im:chat:readonly` | 同じ |

リンク先は、`check` が履歴の復旧用に表示するのと同じ、1 クリックで済むページです。承認してから、もう一度コマンドを実行してください。Feishu が存在すると答えるのにボットから見えない人は、アプリの連絡先範囲の外にいます（Developer Console > Permissions）。ボットがメッセージを送れない人（エラー 230013）は、アプリの利用可能範囲の外にいます（App Release > Version Management）。拒否のメッセージにも、そう表示されます。

### 送信済みのメッセージを変更する

`edit` は、このアカウントが送ったメッセージの本文を置き換えます。`delete` は、全員の画面からメッセージを削除します。どちらも、`send` または `reply` が表示した ID を使います。

```bash
ID=$(co whatsapp send 61400000000@s.whatsapp.net "deploy finished at **14:02**")
co whatsapp edit "$ID" "deploy finished at **14:20**"
co whatsapp delete "$ID"
```

WhatsApp は、編集に送信者本人の印を付けて確認します。そのため、**編集できるのは自分が送ったメッセージだけ**です。受け取ったメッセージを編集しようとすると、ID の誤りではなく、その旨が表示されます。このアカウントがグループの管理者なら、`delete` でほかの人のメッセージも削除できます。可否は WhatsApp が決め、拒否するときは WhatsApp 自身の理由を返します。

**今のところ WhatsApp だけの機能です。** `co feishu edit`、`delete`、`react`（および `co lark` の同じサブコマンド）は、認証情報を求める前にプロバイダーの対応状況を確認します。終了コード `1` で終わり、`co feishu <verb> is not implemented. WhatsApp is the only provider with it so far; Feishu and Lark have the endpoint for it (...) and nobody has wired it up. Next: co feishu send` と表示します。そのため、未実装の機能が、ID の誤りや認証情報の不足に見えることはありません。

### プレーンテキストではなく Markdown

`send`、`reply`、`edit` は、テキストを Markdown として読み、WhatsApp 独自の記号に変換します。書き手はたいていモデルで、モデルは Markdown を書くためです。変換しなければ、`**ready**` はアスタリスクが付いたまま届きます。

| 書く内容 | 届く内容 |
| --- | --- |
| `**ready**` | 太字の *ready* |
| `*maybe*` | 斜体の *maybe* |
| `~~dropped~~` | 取り消し線付きの dropped |
| `# Deploy failed` | 太字の *Deploy failed* |
| `- one` | one |
| `[the run](https://…)` | the run: https://… |

コードブロックの中や `` `backticks` `` の中は変換しません。`--plain` を付けると、入力した文字をそのまま送ります。

Feishu と Lark は Markdown を自分で描画するため、変換はしません。`send` と `reply` は、`md` 要素を 1 つ持つ `post` メッセージとして送られ、太字、斜体、リスト、リンク、コードブロックは書式付きで届きます。表は Feishu の `md` 要素では使えないため、`| a | b |` の表は文字の行のまま届きます。`--plain` は、入力した文字をそのまま `text` メッセージとして送ります。

## 自分のエージェントで使う（フラグ不要）

エージェントが応答するチャネルを `~/.co/host.yaml` に書きます。名前と信頼レベルをすでに書いている、同じファイルです。

```yaml
name: oo
trust: open
listen:
  feishu:
    chats: [oc_a1b2]      # absent or empty = every group the bot is in
    mention_only: true    # a group needs an @; a direct message is already one
  lark: {}
```

あとは、いつもどおり起動します。

```bash
co ai                     # answers the channels in the file
co server                 # so does a deployed Host
```

コマンドラインは、設定のためではなく、ファイルの内容をその実行だけ上書きするためのものです。`co ai --listen lark` は今回だけ Lark にのみ応答し、`co ai --no-listen` は何にも応答しません。コマンドラインで指定したチャネルも、オプションはファイルから読みます。チャネル名が不明な場合や、`host.yaml` を解析できない場合は、どれが問題かを示して起動を中止します。誰からも届かないエージェントは、そうしなければ正常に動いているものと見分けがつかないためです。

会話ごとに別のセッションを持つので、続きの質問は前の質問を覚えています。1 つのグループの 2 つのスレッドが混ざって、話がかみ合わなくなることもありません。あるチャットに別のチャットのメッセージが見えることはなく、新しいチャットは、最後に話したチャットの続きではなくシステムプロンプトから始まります。ホストでは、各ターンが対話形式のものと並んで `.co/session_results.jsonl` に記録され、`via: feishu` と送信者が付きます。

1.8.5 では、ボットに話しかけられる人なら誰でも指示を出せます。自社で作ったアプリケーションの範囲は、自分のテナントと、ボットが招待されたグループに限られます。つまり相手は社内の人であり、インターネット全体ではありません。送信者の許可リストは 1.9 で加わります。

どちらも `receive` と同じように、頼っているリスナーを見張ります。停止したものは再起動します。終了コード 3 で終わったもの（SDK がない、トークンが拒否されたなど）は、理由とともに一度だけ `feishu: the listener exited 3: …` と報告し、直して再起動するまでそのチャネルには応答しません。Web UI、ほかのチャネル、ホスト自体は動き続けます。それ以外の理由で終了し、再起動できないものは、一度だけ報告して 1 分ごとに再試行します。その間も、キューにあるメッセージには応答します。

## ほかのエージェントで使う（2 行）

```bash
m=$(co feishu receive)                       # {"id":"om_9f8e","chat":"oc_a1b2","text":"...",...}
echo "done, all green" | co feishu reply om_9f8e
```

ループをツールに任せることもできます。

```bash
co feishu consume -- claude -p                 # one claude per message; its stdout is the reply
co feishu consume -- codex exec -
co feishu consume -- ./answer.sh
```

`consume` は、メッセージの JSON を標準入力に渡してコマンドを実行します。設定する変数は `CO_PROVIDER`、`CO_CHAT`、`CO_THREAD`、`CO_SENDER`、`CO_MSG_ID`、`CO_CHAT_DIR`（コマンドが自分の状態を置ける、チャットごとのディレクトリ）です。標準出力が空でなければ、それを返信として送り、メッセージは完了します。標準出力が空で終了コードが 0 なら、返信しないと判断したことになり、これも完了として `log` に記録されます。終了コードが 0 以外の場合や、Feishu が返信を拒否した場合は、何も送らず、ループを続けながら標準エラー出力にメッセージ ID を報告し、メッセージは取得済みのまま残します。処理側が停止したときと同じく、1 時間後に `new/` へ戻るので、一時的な失敗は再試行され、質問が知らないうちに失われることはありません。そもそも実行できないコマンド（実行権限のない `./answer.sh` など）は、メッセージを取得する前に、終了コード 2 で拒否します。

`consume` は 1.8.5b1 では `serve` という名前でした。古い名前は別名としても残っていません。このプロジェクトは隠しコマンドを出荷せず、`serve` が公開されていたのは、任意参加のベータ版 1 つで数時間だけだったためです。名前を変えたのは、ここでは何も「serve」していないからです。キューからメッセージを取り出して 1 件ずつコマンドに渡すものであり、この設計では一貫してコンシューマーと呼びます。`lark-cli event consume` も同じ呼び方です。教えてもらわなければわからない名前より、ほかのエージェントが推測できる名前のほうが役に立ちます。

`consume` は、コマンドを一度に 1 つずつ実行します。これまで書かれたコマンドは常に単独で動いてきたもので、同時に 2 つ動かすと安全でないものもあるためです。`--workers N` を付けると、N 件の会話に同時に応答します。N の値にかかわらず、1 つの会話の中ではメッセージの順序が保たれます。

コマンドの実行中、`consume` は動いていることを知らせ続けます。そのため前述の 1 時間は、メッセージを取得した時点ではなく、最後に動作を確認した時点から数えます。90 分かかるコマンドが中断されることはなく、プロセスが停止したものは、これまでどおり次のコンシューマーに渡されます。4 回渡しても完了しなかったメッセージは、ログに `gave up` の行を残して完了とします。そのメッセージには受け取る側を必ず壊す何かがあり、渡し続けても 1 時間ごとに次のコンシューマーを永遠に壊すだけだからです。

## ツールが代わりに行うこと

- Feishu の 3 秒の制限内に受信を確認します。ハンドラーでは 2 つのファイルを書くだけで、エージェントは別の場所で動きます。
- 受信を確認する前に、ログの行とキューのファイルを書きます。そのため、確認後にクラッシュしても何も失われません。
- 再配信されたメッセージを、ID とログを照合して捨てます。再起動した後でも重複は取り除かれます。
- 取得したのに返信されていないメッセージを、1 時間後に `new/` へ戻します。作業中に処理側が停止しても、メッセージは消えません。
- 自動で再接続し、試行のたびに `log` に書きます。
- レート制限を受けた送信を、間隔を広げながら 3 回再試行します。Feishu の上限はグループごとに毎秒 5 件で、そのグループにいるすべてのボットで共有します。
- キャッシュしたテナントトークンが無効だと Feishu が答えたら、新しいものを取得します。コンソールでアプリシークレットを更新しても、古いトークンの 2 時間が過ぎるまで `consume` の返信がすべて失敗する、ということはありません。
- カーネルが保持するロックで、1 ディレクトリにつきリスナーを 1 つに保ちます。リスナーが SIGKILL で停止しても、マシンが再起動しても、ロックは残りません。次の `receive` は、もう存在しない pid を待たずに新しいリスナーを起動します。
- 再配信を、本来の意味である復旧として扱います。ログの行は書けたのにキューのファイルが書けなかった場合（その間にクラッシュした場合）、再配信されたメッセージは重複として捨てず、キューに入れます。重複とみなすのは、キューにあるもの、取得済みのもの、返信済みのものだけです。
- `reply --again` を、本当に 2 件目の投稿にします。Feishu は 1 つの返信キーにつき 1 時間に 1 件しか受け付けません。同じテキストの再試行は同じキーを使うため捨てられますが、`--again` は新しいキーを使うので届きます。

## 無料版の API 割り当て

Feishu の無料版（基础免费版）では、2024 年 11 月から、カウント対象の API 呼び出しが**テナント内の自社製アプリすべての合計で月 10,000 回**に制限されています。使い切ると、その月の残りの間、カウント対象の呼び出しは拒否されます（エラー `99991403`）。有料版ではこの制限がなくなります。Feishu は 2026 年 6 月に、期間限定の変更として無料版の上限を 1,000,000 回に引き上げました。現在自分に適用されている数は、管理コンソール（管理后台 > 费用中心

> 权益数据）で確認できます。

Feishu が公開しているカウント対象の一覧に基づく、このツールの消費は次のとおりです。

| 呼び出し | カウント対象か | タイミング |
| --- | --- | --- |
| 長時間接続でのメッセージの受信 | いいえ（イベントの購読） | メッセージごと |
| `tenant_access_token` | いいえ（認証） | プロセスごとに最大 1 回 |
| `bot/v3/info` | はい | `listen` の起動ごとと `check` ごとに 1 回 |
| `messages/{id}/reply`、`messages`（送信） | はい | `reply` または `send` ごとに 1 回 |
| `contact/v3/users/batch_get_id` | はい | `lookup` ごと、電話番号への `send` ごと、電話番号の `contacts add` ごとに 1 回 |
| `im/v1/chats` | はい | `groups` ごと、グループ名への `send` ごとに、100 グループあたり 1 回 |

つまり、月 10,000 回は返信 10,000 件にあたり、待ち受けには費用がかかりません。`check` をタイマーで繰り返さないでください。1 分ごとに自分を確認するボットのせいで、1 か月分を 1 週間で使い切った例があります。

## Lark

`co lark` は同じツールで、違いは 3 つです。ドメインは `open.larksuite.com`、認証情報は `LARK_APP_ID` と `LARK_APP_SECRET`、ディレクトリは `~/.co/inbox/lark/` です。上で説明したサブコマンド、フラグ、ファイル、終了コードはすべて同じです。Feishu のテナントと Lark のテナントは、2 つのアプリケーションと 2 つのディレクトリになり、共有するものはありません。エラーメッセージには接続先のプラットフォーム名が出るので、`co lark` のユーザーが Feishu のコンソールに案内されることはありません。

## 動かし続ける

`receive`、`consume`、`co ai`、ホストは、停止したリスナーを再起動します。そのため、ほとんどの構成では処理用のループがあれば十分です。処理の有無にかかわらず接続を保つには、すでに使っているサービスマネージャーのもとで `listen` を動かします。macOS の場合：

```xml
<!-- ~/Library/LaunchAgents/ai.openonion.co-feishu-listen.plist -->
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>ai.openonion.co-feishu-listen</string>
  <key>ProgramArguments</key><array><string>/usr/local/bin/co</string><string>feishu</string><string>listen</string></array>
  <key>KeepAlive</key><true/>
  <key>StandardErrorPath</key><string>/tmp/co-feishu-listen.err</string>
</dict></plist>
```

```bash
launchctl load ~/Library/LaunchAgents/ai.openonion.co-feishu-listen.plist
```

Linux では、`Restart=always` を指定した `systemd --user` のユニットが同じ役割を果たします。どちらの場合も、プロセスが自分で `~/.co/keys.env` を読むので、ユニットに秘密情報は含まれません。リスナーは標準出力に何も書きません。動作の記録は `log` にあります。

## アップグレードをリスナーに反映する

動作中のリスナーは、起動したときのコードを使い続けます。そのためアップグレード後は、送信中のものがなくなった時点でその場で再起動します。両者のバージョンが違う間は、`check` が両方を表示します。バージョンの記録が始まる前に起動したリスナーにはこれができないので、次のコマンドで置き換えてください。

```bash
co feishu listen --restart     # stop the running listener, start a background one on the installed code
```

詳細はどのプロバイダーでも同じです。[WhatsApp：アップグレードをリスナーに反映する](whatsapp.md#upgrades-reach-the-listener) をご覧ください。

## 対応しないこと

誰がエージェントに指示できるかは決めません。Feishu の `group_at_msg` スコープにより、ボットに届くのは @ でメンションされたメッセージに限られます。送信者の許可リストなど、それより細かい制御は、ディレクトリの中身を処理する側の役目です。画像、ファイル、カードは運びません（文字以外のメッセージは、`[image]` のように種類が角括弧付きで届きます）。返信の途中経過を少しずつ流すこともしません。

メッセージは、自分だけが読めるディレクトリに、平文で保存されます。ログは増え続けるので、ほかのログと同じように `logrotate` でローテーションしてください。

## 1.8.5 の統合受け入れ

この実装は、安定版 1.8.4 の上に統合を進めているところです。合成テストでは、返信しなかった場合の永続的な完了、部分的な書き込みの後の再配信、途中で切れた JSONL の末尾、危険な ID の衝突、古い取得の走査と取得時刻の記録の競合を確かめています。未読の不正なファイルは、receive と ls のどちらでも隔離され、正常なメッセージは引き続き使えます。キューとログへの書き込みは、配信の処理が戻る前に書き出されます。

実際のチャネルでの配信と、ネットワークが途切れている間のプロバイダーの挙動は、別の受け入れ条件として残っています。ローカルの並行処理テストでは、任意の長さの切断の間ずっと Feishu がイベントを保持するとは確認できません。合成テストを実行するためだけに、既存のリスナーやポーリングの自動処理を止めるべきではありません。

## 切断されたリスナーを復旧する

候補版は、起動時と SDK の再接続後に履歴を照合します。使うのは、この受信トレイにすでに記録された会話だけです。ボットがアクセスできるすべてのチャットを見つけて取り込むことはありません。初回の実行では、リスナーの起動時刻が履歴の新しい起点になります。再起動するときは、受信トレイと一緒に `recovery.json` を残してください。削除すると、その復旧の起点が失われます。

履歴の各ページは、WebSocket のイベントと同じ、メッセージ ID による重複排除と永続的な完了記録を通ります。照合が成功すると、チェックポイントが進みます。ページの取得に失敗した場合、権限がない場合、保存に失敗した場合は、チェックポイントを変えず、次の再接続か再起動のときにもう一度試します。タイマーでは再試行しません。履歴の 1 ページごとに、テナントの割り当てから API 呼び出しが 1 回消費されるためです。1 回の実行での呼び出しは最大 40 回で、新しい会話から順に、会話ごとに最大 2 ページ（100 メッセージ）です。Lark が拒否した会話（230001 は無効なコンテナ、230002 はボットがチャットにいない）は、一度だけログに残して飛ばし、ほかの会話の復旧は続けます。スレッドとして読むのは、本物のスレッド ID（`omt_…`）だけです。復旧の失敗が残っていれば、`co lark check` が報告します。

**同じアプリに別のクライアントが接続している場合。** Lark は、各イベントを app_id ごとに 1 つの長時間接続にだけ配信します。2 つ目のプロセス（別のマシンや古いスクリプト）が同じボットとして接続すると、気付かないうちにメッセージの一部がそちらに流れます。このリスナーの接続中に送られたボット宛てのメッセージを復旧の実行で見つけると、`WARNING message <id> reached the bot but not this listener — another client may be connected with this app_id` とログに残し、`co lark check` でも表示します。メッセージ自体は復旧によって届きます。根本的に直すには、もう一方のクライアントを止めてください。この処理は WebSocket のコールバックの外で動くため、履歴の取得が、新しく届くイベントの受信確認を遅らせることはありません。

復旧には、ボットのスコープ **`im:message.group_msg`** と、既知の各会話へのアクセスが必要です。スコープがなければ毎回 `230027 … need scope: im:message.group_msg` で失敗し、チェックポイントは進まずに保たれます。`co <provider> check` は、許可するためのリンクを表示します。1 クリックで済み、Developer Console は要りません。`co auth` で作ったアプリケーションは、最初からこのスコープを要求します。

グループの復旧で受け入れるのは、このボットをメンションしたメッセージだけです。無関係なグループの会話が、エージェントの作業になることはありません。既知のダイレクトチャットは、ダイレクトメッセージとしての扱いを保ちます。既知のスレッドと、履歴で見つかったスレッドは、別々にページをたどります。受信トレイが一度も見ていない会話のメッセージ、削除されたメッセージ、プロバイダーがもう公開していない履歴は、復旧を約束できません。これらの制限は `co feishu` にもあてはまります。

2026 年 9 月 15 日に、稼働中の Lark テナントで測定しました。リスナーを停止し、90 秒の空白の間にメッセージを投稿し、リスナーを再起動したところ、`history recovery complete: 1 new message(s)` と表示され、メッセージはちょうど 1 回だけキューに入りました。そのメッセージについて WebSocket の `received` の行はなかったので、届けたのはプラットフォームの再配信ではなく復旧です。この条件を設けるきっかけになった 9 月 8 日の損失は、上記のスコープがなかったことで説明できます。当時は、どの設定手順でもこのスコープが付与されませんでした。[実行の記録](https://github.com/openonion/connectonion/blob/main/docs/acceptance/1.8.5/lark-live-2026-09-15.md) をご覧ください。

主張していないこと：この実行で再現したのは、停止したリスナーと固まったリスナーであり、通信が切断されて再接続も拒否される状況ではありません。示しているのは、プラットフォームが再配信しない場合には復旧が届ける、ということです。
