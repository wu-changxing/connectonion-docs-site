---
title: "Discord CLI：閲覧とサーバー管理（co discord）| ConnectOnion"
description: "自分のボットで使う実験的な Discord CLI です。チャンネルの閲覧、メッセージの投稿、ロールとメンバーの管理ができます。サーバーの変更は、先にプレビューを表示します。"
heading: "Discord CLI（`co discord`）"
source: "f54074982278"
anchors: ["read-messages-already-on-this-computer","preview-a-history-import","connect-a-server","preview-apply-and-verify","inbox","bot-inbox-setup","as-your-own-account-experimental","what-a-message-looks-like","sending","when-the-connection-drops","upgrades-reach-the-listener"]
---

**実験的機能です。** サーバーの管理にはボットを使います。個人アカウントをリンクしても、変わるのは受信トレイの ID だけです。管理用の ID は `co discord bot` で、受信トレイは `co discord check` で確認します。

## このコンピュータにあるメッセージを読む

```bash
co discord inbox --dm --since 7d --json
co discord search "agenda" --dm -n 10
co discord read 345 --json
co discord chats
co discord inbox --chat 234 --sender Ellis
```

これらのコマンドは、ローカルで受信したメッセージを、処理済みのものも含めて読みます。キューには触れず、リスナーも起動しません。メッセージ ID とチャンネル ID には、結果に表示されたものを使ってください。一覧は新しい順です。ローカルの保存データには、このマシンの以前の接続の記録が含まれることがあります。

`--dm` は、確認できた個人どうしの 1 対 1 の DM だけを含みます。グループ DM、サーバーのチャンネル、ボットの DM、種類のわからない古いメッセージは除きます。待ち受けが止まっていた間のメッセージは抜けます。自分が送ったものも含め、古いメッセージは Discord アプリで確認してください。ローカルの結果が空でも、ログの外にメッセージがないとは言えません。今の接続は `co discord check` で確認します。

同梱の **co-discord** スキルが、Codex と Claude Code に使い方を教えます。これだけをリンクするには `co skills link --only co-discord`、同梱スキルをすべてリンクするには `co skills link` を実行します。両方の取り込み元は `co skills discover --no-save` で確かめられます。

## 履歴の取り込みをプレビューする

Discord は[個人アカウントの自動化を禁止](https://support.discord.com/hc/en-us/articles/115002192352-Automated-User-Accounts-Self-Bots)しており、アカウントを停止することがあります。抜けた部分は、その危険のない Discord アプリで確認してください。次のコマンドは、オフラインのプレビューです。

```bash
co discord backfill --limit 20
co discord backfill --chat 234 --before 345 --limit 20
```

`--yes` を付けると、リンクした個人アカウントで Discord に接続し、このマシンに平文で保存します。標準では、最近の 1 対 1 の DM 1 件について、最新の 50 件を調べます。`--chats` で会話を 10 件まで、`--chat` で DM のチャンネル ID を 1 つ指定できます。1 回に調べるのは `--limit` 件（1〜1000）までで、双方の発言と、読めるテキストのない記録も含みます。さらにさかのぼるには、返された chat ID と before ID を使います。1 ページが埋まっていても、それが最後のページのことがあります。拒否やレート制限があると取り込みは止まり、自動では再試行しません。

```bash
co discord inbox --dm --include-sent
co discord search "agenda" --dm --include-sent --json
```

保存するのは、メッセージの本文と添付ファイルの目印です。ボット、Webhook、空のイベントは飛ばします。添付ファイルはダウンロードせず、後から編集された本文も更新しません。取り込みを繰り返しても、同じ ID のものは飛ばします。処理待ちのキューには触れず、既読通知も送りません。リンクを解除しても、履歴はディスクに残ります。リスナーが扱うのは、これまでどおりリアルタイムの通信だけです。

## サーバーを接続する

1. [Discord Developer Portal](https://discord.com/developers/applications) でボットを作ります。
2. `co discord setup` を実行して保存先を確認します。次に `co discord setup --yes` を実行し、入力が表示されないプロンプトにボットのトークンを貼り付けます。検証が済むと、選んだ env ファイル（通常は `~/.co/keys.env`）の `DISCORD_BOT_TOKEN` が置き換わります。シェルで上書きしている場合は、先に解除してください。
3. setup または `co discord bot` が表示するインストール用リンクを開き、サーバーを選んで、必要な権限を「サーバー設定」で付与します。リンク自体が追加の権限を求めることはありません。ロールを変更するには、管理したいロールより上にボットのロールを置きます。メンバーの一覧には Server Members Intent が必要です。
4. `co discord server list` を実行します。以下の例の ID は、結果に表示されたものに置き換えてください。サーバーのコマンドは、受信トレイのリスナーなしで動きます。

| やりたいこと | 最初に見るヘルプ |
| --- | --- |
| サーバー、監査ログ、イベント、アクティブなスレッド、絵文字を調べる | `co discord server --help` |
| チャンネルとカテゴリの管理、履歴の閲覧、メッセージのピン留めや送信 | `co discord channel --help` |
| ロールの作成、編集、削除 | `co discord role --help` |
| ロールの割り当て、ニックネームとタイムアウトの設定、キック、BAN、BAN の解除 | `co discord member --help` |
| 招待の一覧、作成、取り消し | `co discord invite --help` |

## プレビュー、適用、確認

ボットによる管理の変更は、`--yes` を付けない限り、すべてオフラインのプレビューになります。プレビューが調べるのはローカルの引数だけです。権限は、適用するときに Discord が確認します。確定する前に、対象の ID を確かめてください。**受信トレイの `send` と `reply` は、すぐに送信されます。**

```bash
co discord server list
co discord channel list 123
co discord channel create 123 notes --reason "Weekly meeting notes"
co discord channel create 123 notes --reason "Weekly meeting notes" --yes
co discord channel list 123 --json
```

```bash
co discord member list 123 --limit 50
co discord role list 123
co discord member grant 123 345 456
co discord member show 123 345
co discord member timeout 123 345 10
co discord member timeout 123 345 0
co discord invite create 234 --uses 1 --hours 24
```

`--permissions` を付けてロールを編集すると、10 進数の権限ビットフィールド全体が置き換わります。grant と revoke は、1 回に 1 人ずつ割り当てを変更します。0 分のタイムアウトは、タイムアウトの解除です。ユーザーを BAN しても、メッセージの履歴は残ります。招待コードは他人に見せないでください。

```bash
co discord channel history 234 --limit 20
co discord channel send 234 "New release"
co discord edit 345 "Updated release" --channel 234
co discord react 345 "👍" --channel 234
co discord react 345 "👍" --channel 234 --remove
co discord channel pin 234 345
co discord delete 345 --channel 234
```

リアルタイムの履歴から得たメッセージ ID には、`--channel` を付けます。付けない場合、CLI はローカルの受信トレイのログからチャンネルを探します。メッセージを編集できるのは投稿者だけです。他人のメッセージを削除するには、Manage Messages の権限が必要です。チャンネルの履歴とサーバーの一覧は、1 ページだけを返します。カーソルについては、各コマンドのヘルプを確認してください。

管理用のコマンドはすべて `--json` に対応しています。標準出力には結果を 1 つだけ、標準エラーには案内を表示します。終了コード 0 にはプレビューも含まれます。1 はリクエストか保存の失敗、2 は入力の誤り、3 はボットのトークンがないことを表します。タイムアウトしたときは、書き込みを繰り返す前にサーバーを確認してください。HTTP 429 では、表示された時間だけ待ちます。CLI が管理操作の書き込みを自動で再試行することはありません。

## 受信トレイ

自分のボットを、または（実験的機能で、Discord の規約に反しますが）自分のアカウントを、ファイルのディレクトリに変えます。ボットに見えるメッセージは、ログの 1 行と、キューの 1 ファイルになります。ファイルを読めるものなら、何でも返信できます。サブコマンドは [`co feishu`](feishu.md) と同じで、対象のプラットフォームだけが違います。

```bash
co discord check                        # token, listener, connection, unread count
co discord listen                       # hold the Gateway connection; every message → ~/.co/inbox/discord/
co discord receive                      # block for the next message, take it, print one JSON line
echo "on it" | co discord reply 123456789012345678   # a reply to that message, in its channel
co discord send 234567890123456789 "deployment finished"
co discord done 123456789012345678      # took it, decided not to answer
co discord consume -- claude -p         # one command per message, stdout is the reply
co discord ls                           # what is waiting
co discord chats                        # which channels have spoken
co discord log -f                        # everything, as it arrives
```

リスナーは Discord の Gateway へ自分から接続します。公開エンドポイントを開く必要はなく、OpenOnion の認証情報も使いません。

### ボットの受信トレイの設定

1. [https://discord.com/developers/applications](https://discord.com/developers/applications) でアプリケーションを作り、**Bot** のページでボットを追加します。
2. 同じページの **Privileged Gateway Intents** で、**Message Content Intent** をオンにします。オフのままだと、Discord はコード 4014 で接続を閉じ、`co discord listen` はその旨を表示して止まります。
3. ボットをサーバーに招待します（OAuth2 → URL Generator、スコープは `bot`）。権限は View Channels、Read Message History、Send Messages です。
4. グローバルの認証情報ファイルにトークンを入れます。

   ```dotenv
   # ~/.co/keys.env
   DISCORD_BOT_TOKEN=...
   ```

トークンを読むのは、ローカルのプロセスだけです。OpenOnion に送られることも、受信トレイに書き込まれることも、エラーに含まれることもありません。`co status` と `co keys` は、見つかったかどうかを示し、値は伏せます。

## 自分のアカウントとして使う（実験的機能）

> **警告。** これは通常のユーザーアカウントを自動化するものです（「セルフボット」）。Discord の規約で禁止されており（[サポート記事 115002192352](https://support.discord.com/hc/articles/115002192352)）、Discord はアカウントを制限または停止することがあります。大事なアカウントをリンクする前に、**まず捨ててもよいアカウントをリンク**し、1〜2 週間動かしてください。

```bash
co discord link --yes                 # shows a QR; scan it with the Discord phone app
co discord link --token --yes         # or paste a token (hidden input, or piped on stdin)
co discord check                      # says "acting as your own Discord account @you"
co discord listen                     # DMs and group DMs → ~/.co/inbox/discord/
co discord reply 123456789012345678 "yes, after lunch"
```

`link` は上の警告を表示し、`--yes` か、プロンプトでの `y` を求めます。QR コードは Discord 自身の「QR コードでログイン」です。スマートフォンに、これからログインするアカウントが表示されるので、そこで確認します。すると co は、co だけが使う新しいセッションのトークンを受け取ります。Discord が CAPTCHA を求めた場合、co はそう表示し、何もリンクしません。代わりに `--token` を使ってください。`~/.co/keys.env` に `DISCORD_USER_TOKEN=...` を書くこともできます。ほかのクライアントが使っていないトークンにしてください。1 つのセッションを 2 つのクライアントで共有すると、アカウントが不審とみなされます。

トークンは `~/.co/inbox/discord/user-session.json` に保存され、読めるのは自分だけです（モード 0600）。このトークンがあれば、アカウントのすべてを操作できます。リンクを解除するには、このファイルを削除します。ファイルがある間、受信トレイの操作にはリンクしたアカウントを使います。サーバーの管理と、`channel send`、`edit`、`delete`、`react` には、常にボットを使います。

できることと、しないことは次のとおりです。

- **受信する**のは、ダイレクトメッセージとグループ DM です。サーバー内のメッセージは、`~/.co/keys.env` の `DISCORD_USER_CHANNELS=<id>,<id>` にチャンネル ID がない限り無視します。このアカウント自身のメッセージがキューに入ることはありません。
- **返信と送信**ができるのは、アカウントがすでに参加している DM とグループ DM（リスナーが把握します）、および許可リストにあるチャンネルだけです。送る前に毎回「入力中…」を表示し、文章の長さに応じて少し待ちます。
- **送信の上限**は、チャンネルごとに毎分 3 件、全体で毎分 10 件です。上限を超えた送信は、キューに入れずに拒否します。
- **拒否する**のは、新しい DM の開始、フレンド申請の送信、サーバーへの参加、ほかのチャンネルへの投稿です。どれも、アカウントが停止される原因になる操作です。
- **完全に停止する**のは、Discord が異議を示したときです。401、「アカウントが無効」や「アカウントを確認してください」という応答、CAPTCHA、Gateway の切断コード 4004 が該当します。co はリスナーを止め、理由を `user-stopped.json` に書き込み、自分から再ログインすることはありません。公式アプリでアカウントの問題を解決してから、`co discord link --yes` をもう一度実行してください。
- Gateway には、Web クライアントとして名乗ります（Chrome、オンライン状態は非表示）。名乗るクライアントのビルド番号は `connectonion/inbox/discord_user.py` の定数 1 つで、Discord が新しいビルドを出すと古くなります。

## メッセージの形

```json
{"id":"123456789012345678","chat":"234567890123456789","thread":null,
 "sender":"456789012345678901","sender_name":"Ellis","text":"@OpsBot check the failed deployment",
 "kind":"text","quoted":null,"mentioned":true,"at":"2026-09-05T05:00:00.000000+00:00"}
```

- **`id`** は Discord のメッセージ ID で、プラットフォーム全体で一意です。
- **`chat`** はチャンネル ID です。Discord ではスレッドも独立したチャンネルなので、スレッド内のメッセージの `chat` はスレッドの ID になります。そこに返信すると、スレッドの中で答えることになります。
- **`mentioned`** は、ダイレクトメッセージでは true です。サーバーでは、メッセージがボットをメンションしたか、ボットのメッセージに返信したときに true になります。ロールへのメンションと `@everyone` は数えません。
- **`kind`** は `text`、またはテキストのない添付ファイルを表す `image` / `audio` / `video` / `document` です。添付だけの場合、本文は `[image]` などになります。ファイルはまだダウンロードされません。
- ボット（このボットも含みます）と Webhook からのメッセージは、書き込まれません。

## 送信

返信は、答える対象のメッセージを参照しますが、誰にも通知しません。返信相手にも、ロールにも、`@everyone` にも、本文に何が書いてあっても通知しません。Discord の 1 メッセージの上限は 2000 文字です。それより長いものは、送信前に拒否します。レート制限（HTTP 429）は、1 回目なら待ってから再試行し、2 回目はエラーとして報告します。

返信には、メッセージと本文から作ったノンスが付きます。タイムアウトの後に再試行しても、二重に投稿されることはなく、Discord がすでに投稿したメッセージが返ります。`co discord reply --again` は意図的な 2 回目の投稿で、新しいノンスを使います。

## 接続が切れたとき

リスナーは、Discord が指定する間隔でハートビートを送ります。応答がなければ、配信の止まった接続を待ち続けずに自分でソケットを閉じ、再接続してセッションを**再開**します。取りこぼした分は Discord が再送します。受信トレイにすでにあるメッセージが再送されると、重複としてログに残し、キューには二度入れません。セッションの状態はメモリ上にあるので、リスナーを完全に再起動すると、新しいセッションになります。何も動いていなかった間に届いたものは、再送されません。

再接続では直らない切断もあります。その場合、`listen` は終了コード 3 で終わり、対処方法を表示します。4004（トークンの拒否）、4014（Message Content intent がオフ）、シャーディングと intent のエラー 4010〜4013 です。

## アップグレードをリスナーに反映する

動いているリスナーは、起動したときのコードを使い続けます。そのため、アップグレードの後は、送信中のものがなくなった時点で、その場で自分を再起動します。バージョンが違っている間は、`check` が両方を表示します。バージョンの記録に対応する前に起動したリスナーには、これができません。次のコマンドで置き換えてください。

```bash
co discord listen --restart     # stop the running listener, start a background one on the installed code
```

細かい動作は、どのプロバイダーでも同じです。[WhatsApp：アップグレードをリスナーに反映する](whatsapp.md#upgrades-reach-the-listener)を参照してください。

自分のエージェントに答えさせるには、`~/.co/host.yaml` の `listen:` の下にチャンネルを `discord` として書き、`co ai` を実行します。やり方は Feishu とまったく同じです。
