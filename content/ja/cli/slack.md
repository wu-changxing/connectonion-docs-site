---
title: "Slack CLI：閲覧・検索・返信（co slack）| ConnectOnion"
description: "自分の Slack アプリを使う、実験的な Slack CLI です。チャンネルの履歴の閲覧、メッセージの検索、スレッドへの返信ができます。公開 URL は要りません。"
heading: "Slack CLI（`co slack`）"
source: "d7d68ccdec9c"
anchors: ["setup","by-hand","what-lands","what-a-message-looks-like","sending","reading-the-workspace","when-the-connection-drops","upgrades-reach-the-listener"]
---

> **実験的機能です。** `co slack` は模擬環境でテストしたもので、実際のワークスペースではまだ試していません。編集、削除、リアクションは未実装で、実行するとその旨を表示します。自分のワークスペースで待ち受けと返信を試せるように、1.8.9 に入れています。うまく動かない点があれば教えてください。読み取り用のサブコマンド（`channels`、`history`、`thread`、`search`）と `co auth slack` はさらに新しく、同じく実際のワークスペースでは未検証です。

自分の Slack アプリを、ファイルのディレクトリに変えます。ボットに見えるメッセージは、ログの 1 行と、キューの 1 ファイルになります。ファイルを読めるものなら、何でも返信できます。サブコマンドは [`co discord`](discord.md) と同じで、対象のプラットフォームだけが違います。

```bash
co slack check                          # both tokens, listener, connection, unread count
co slack listen                         # hold the Socket Mode connection; every message → ~/.co/inbox/slack/
co slack receive                        # block for the next message, take it, print one JSON line
echo "on it" | co slack reply C0123456789:1727500000.123456   # a reply, in that message's thread
co slack send C0123456789 "deployment finished"
co slack done C0123456789:1727500000.123456   # took it, decided not to answer
co slack consume -- claude -p           # one command per message, stdout is the reply
co slack ls                             # what is waiting
co slack chats                          # which channels have spoken
co slack log -f                         # everything, as it arrives

co slack channels                       # the channels and DMs the bot is in, from Slack
co slack history ops -n 20              # what #ops said lately, oldest first
co slack thread C0123456789:1727500000.123456   # a message and its replies
co slack search "deploy failed" --in ops       # needs SLACK_USER_TOKEN
```

リスナーは Slack の **Socket Mode** を使い、WebSocket で Slack へ自分から接続します。公開 URL も、開放するポートも、OpenOnion の認証情報も要りません。

## セットアップ

```bash
co auth slack
```

記入済みのマニフェストからアプリを作るリンクが表示されます。Socket Mode はオン、イベントは購読済み、Messages タブもオンで、受信トレイと読み取り用のサブコマンドに必要なスコープがすべて入っています。あとは数回のクリックと、3 回の貼り付けです。

1. リンクを開きます。Slack の **Create from a manifest** の画面に、マニフェストが入った状態で表示されます（実際のワークスペースで確認済み）。ワークスペースを選び、**Next**、**Create** の順にクリックします。"This manifest was created by a 3rd party" と "Socket Mode … requires additional setup" という 2 つの警告は想定どおりです。後者の設定は手順 3 で行います。（フォームが空で開いた場合は、**From a manifest** → JSON を選び、表示されたマニフェストを貼り付けてください。）
2. **Install App** → **Install to Workspace** → **Allow** と進みます。**Bot User OAuth Token**（`xoxb-…`）をコピーします。`co slack search` を使うなら、**User OAuth Token**（`xoxp-…`）もコピーします。
3. **Basic Information** → **App-Level Tokens** → **Generate Token and Scopes** と進み、`connections:write` を追加して、`xapp-…` トークンをコピーします。これはマニフェストでは作れません。

トークンは、入力が表示されないプロンプトで 1 つずつ尋ねます。引数では渡せません（シェルの履歴に残るためです）。ターミナルがない場合は、パイプで渡します。順序は自由で、先頭の文字で区別します。

```bash
printf '%s\n' "$BOT" "$APP" "$USER" | co auth slack
```

どのトークンも、何かを書き込む前に Slack で確認します。ボットトークンとユーザートークンには `auth.test`、アプリレベルトークンには `apps.connections.open` を使います。Slack が拒否したトークンがあれば、終了コード 1 で終わり、何も保存しません。トークンに足りないスコープ（Slack の `x-oauth-scopes` ヘッダーから読み取ります）は、追加する手順とともに一覧にし、使えるトークンはそのまま保存します。保存先は、選んだ env ファイルです（`co --env-file` で指定しない限り `~/.co/keys.env`）。

```dotenv
SLACK_BOT_TOKEN=xoxb-...     # reads channels, posts replies
SLACK_APP_TOKEN=xapp-...     # opens the Socket Mode connection
SLACK_USER_TOKEN=xoxp-...    # optional: co slack search runs as you
```

プロンプトで Enter を押すと、設定済みのトークンがそのまま残ります。後からユーザートークンだけを追加するために実行し直しても、ほかは変わりません。

続けて、聞かせたい、または読ませたいチャンネルごとにボットを招待します。そのチャンネルで `/invite @YourBot` と入力してください。`co slack check` は両方のトークンをテストし、ボットトークンに足りない読み取りスコープがあれば表示します。

トークンを読むのは、ローカルのプロセスだけです。OpenOnion に送られることも、受信トレイに書き込まれることも、エラーに含まれることもありません。`co status` と `co keys` は、見つかったかどうかを示し、値は伏せます。

### 手動で設定する

マニフェストが作るのは、手動で作るのと同じアプリです。

| アプリ設定の場所 | 設定内容 |
| --- | --- |
| Socket Mode | オン。`connections:write` のあるアプリレベルトークンを使う |
| OAuth & Permissions → Bot Token Scopes | `chat:write`、`app_mentions:read`、`im:history`、`channels:history`。読み取り用のサブコマンドには `channels:read`、`groups:read`、`im:read`、`groups:history`、`users:read` も必要 |
| OAuth & Permissions → User Token Scopes | `search:read`（`co slack search` を使う場合だけ） |
| Event Subscriptions → bot events | `message.im`、`app_mention`。任意で `message.channels` |
| App Home | Messages Tab をオンにし、"Allow users to send … messages" にチェックを入れる |

スコープを変えるたびに、Slack は再インストールを求めます。必ず実行してください。しないと、新しいスコープがトークンに入りません。

## 届くもの

- **ボットへのダイレクトメッセージ**：必ず届き、`mentioned: true` になります。
- **ボットを @メンションしたチャンネルのメッセージ**：必ず届き、`mentioned: true` になります。
- **ボットが始めたか、返信したことのあるスレッドのメッセージ**：`message.channels` を購読していれば届き、`mentioned: true` になります。毎回 @メンションしなくても会話を続けられます。
- **ボットに見える、それ以外のチャンネルのメッセージ**（`message.channels` がある場合）：Discord と同じく `mentioned: false` で書き込みます。そのため `log` と `chats` にはチャンネルの様子が表示されますが、`co ai` と `consume` が答えるのはボット宛てのものだけです。
- **届かないもの**：ボットのメッセージ（このボットも含みます）、編集、削除、参加、その他のシステム用サブタイプ。

`message.channels` と `app_mention` の両方がオンだと、Slack は @メンションを、それぞれのイベントとして 2 回送ります。ID は同じなので、受信トレイに残るのは 1 つです。

## メッセージの形

```json
{"id":"C0123456789:1727500000.123456","chat":"C0123456789","thread":"1727499000.000100",
 "sender":"U0123456789","sender_name":"","text":"<@U0BOT00000> check the failed deployment",
 "kind":"text","quoted":null,"mentioned":true,"at":"2024-09-28T05:06:40Z"}
```

- **`id`** は `<channel>:<ts>` です。Slack の `ts` はチャンネルの中でしか一意でないので、ID にチャンネルを含めています。
- **`chat`** はチャンネル ID です。ダイレクトメッセージは `D…`、チャンネルは `C…`、非公開チャンネルは `G…` で始まります。
- **`thread`** は、メッセージがスレッド内にあればスレッドの先頭の `ts`、なければ `null` です。
- **`sender_name`** は、Slack がイベントにプロフィールを含めたときだけ入ります。名前を調べるには別のスコープが必要になるので、調べません。
- **`kind`** は `text`、またはテキストなしで共有されたファイルを表す `image` / `audio` / `video` / `document` です。ファイルだけの場合、本文は `[image]` などになります。ファイルはダウンロードしません（`files:read` が必要になるためです）。

## 送信

`co slack reply <id>` は、メッセージの**スレッドの中**で答えます。スレッドから来たものはそのスレッドに、単独のメッセージならその下に新しいスレッドを作って返信します。これは Slack 自身の推奨に沿っています（返信に返信せず、スレッドの先頭に返信する）。`co slack send <channel> "text"` は、チャンネルに直接投稿します。`--reply-to <id>` を付けると、そのメッセージのスレッドに投稿します。

本文は入力したまま Slack に渡ります。Slack が解釈するのは独自の *mrkdwn*（`*bold*`、`<https://x|link>`、メンションの `<@U123>`）で、Markdown ではありません。

Slack は、1 メッセージを 4,000 文字未満にするよう勧めています。40,000 文字を超えるものは、拒否せずに切り詰めます。気づかないうちに途中で切れた回答は、エラーより困ります。そのため `co slack` は、40,000 文字を超えるものを送信前に拒否します。それ以下の長いメッセージは、Slack の "Show more" で折りたたまれます。レート制限（HTTP 429）は、1 回目なら Slack の `Retry-After` の時間だけ待って（最大 30 秒）再試行し、2 回目はエラーとして報告します。

Slack の投稿には、重複を防ぐキーがありません（Discord のノンスに当たるものが Slack にはありません）。Slack が受け付けた後で返信がタイムアウトした場合、再試行すると二重に投稿されます。先にスレッドを確認してください。

`co slack edit`、`delete`、`react` は、ほかのプロバイダーとサブコマンドをそろえるためにあります。認証情報を求める前に対応の有無を調べ、終了コード `1` で、`co slack <verb> is not implemented. WhatsApp is the only provider with it so far; ... Next: co slack send` と表示します。

## ワークスペースを読む

受信トレイにあるのは、リスナーが動いている間に届いたもののうち、ボット宛てのものか、ボットが聞いている場所での発言だけです。`channels`、`history`、`thread`、`search` は、Web API を通して Slack に直接問い合わせます。そのため、その場にいなかったエージェントでも、「今日のデプロイについて #ops で何と言っていた？」に答えられます。

```bash
co slack channels                        # id, #name or @person, kind, member count
co slack history ops -n 50               # latest 50, oldest first
co slack thread C0123456789:1727500000.123456
co slack search "deploy failed" --in ops --from alice -n 10
```

メッセージごとに、現地時刻、投稿者、ID、返信数を表示し、その下に本文を字下げして表示します。

```text
2024-09-28 15:10  Alice  C0123456789:1727500200.000200  (2 replies)
  @Bob deploy failed on staging
```

`--json` は同じ内容を 1 行に 1 オブジェクトずつ、受信トレイと同じフィールド名で表示します。

```json
{"id":"C0123456789:1727500200.000200","chat":"C0123456789","thread":null,"at":"2024-09-28T05:10:00Z",
 "sender":"U0ALICE001","sender_name":"Alice","text":"@Bob deploy failed on staging","replies":2}
```

- **ID ではなく名前。** 投稿者と `<@U…>` のメンションは、表示名で示します。名前はボットトークンを使い、1 回の実行につき 1 人 1 回だけ調べます（`users.info` を使うので、ボットのスコープに `users:read` があります）。検索も同じ方法で名前を調べるため、ユーザートークンのほかにボットトークンも必要です。
- **シークレットとして保存したトークンも使えます。** どのトークンも `co env get` と同じ順で読みます。プロセスの環境変数、env ファイル、`co env set NAME value --secret` の保存先の順です。
- **次の手順は最後に出ます。** 読み取り用のサブコマンドは、最後に `Next:` を 1 行表示し、出力に含まれる実際の ID を使って案内します（開くスレッド、またはスレッドで答えるための `send --reply-to`）。`--json` では、この行は標準エラーに出るので、標準出力は 1 行に 1 つの JSON オブジェクトのままです。
- **チャンネルは名前で指定できます。** `history` と `thread` は、ID か名前を受け取ります。`ops`、または引用符で囲んだ `'#ops'` です。bash では、引用符のない `#` はコメントの始まりになるためです。
- **読んだものに答える。** ID は、受信トレイと同じ `<channel>:<ts>` です。`co slack send <channel> "text" --reply-to <id>` は、そのメッセージのスレッドで答えます。`co slack reply` は、受信トレイに届いたメッセージのためのものです。受信トレイ側で返信済みの印を付けるからです。
- **スレッド。** `thread` に返信の ID を渡すと、スレッド全体を先頭から読みます。`history` はスレッドの最初のメッセージと返信数を表示します。返信そのものは `thread` で読みます。
- **検索はあなたとして実行されます。** Slack の `search.messages` はボットトークンを拒否します。そのため `search` は、この呼び出しにだけ `SLACK_USER_TOKEN`（`xoxp-`、スコープは `search:read`）を使います。見えるのは、ボットのチャンネルだけでなく、あなたに見えるものです。このトークンがなければ、終了コード 1 で終わり、追加方法を表示します。`--in` と `--from` は、Slack 自身の `in:#ops` と `from:@alice` になります。ほかの修飾子（`before:`、`has:link`）は、検索文の中に書けます。

[co-slack スキル](https://github.com/openonion/connectonion/blob/main/connectonion/useful_skills/co-slack/SKILL.md)は、よくある 2 つの頼みごとの手順をエージェントに教えます。「今日 #ops で何と言っていた？」と「X についてのメッセージを探して、そのスレッドに返信して」です。

ここにあるものは、すべて読み取り専用です。Slack が拒否した場合、エラーに理由と次に実行するものを表示し、終了コード 1 で終わります。

| Slack の応答 | 意味 | 次にすること |
| --- | --- | --- |
| `missing_scope` | Slack が示したスコープがトークンにない | OAuth & Permissions で追加し、Reinstall to Workspace を実行してから `co slack check` |
| `not_in_channel` | ボットが招待されていない | そのチャンネルで `/invite @YourBot` |
| `channel_not_found` | このトークンでは、そのチャンネルが見つからない | `co slack channels` |
| `invalid_auth`、`token_revoked` | トークンが使えなくなった | `co auth slack` |

レート制限（HTTP 429）は、1 回目なら Slack の `Retry-After` の時間だけ、最大 30 秒待ちます。2 回目はエラーとして報告します。

## 接続が切れたとき

Slack が送るイベントは、受信トレイに書き込んだ**後**で、エンベロープ ID を使って受領を伝えます。書き込みに失敗した場合（ディスクがいっぱいなど）は Slack に伝えないので、Slack がイベントをもう一度送ります。受信トレイにすでにあるメッセージは、重複としてログに残し、キューには二度入れません。

Slack は、数時間ごとに Socket Mode の接続を更新します。`disconnect` メッセージが届くと、リスナーは新しい URL を求めて再接続します。ネットワークが切れたときも同じで、最大 30 秒まで間隔を延ばしながら再接続します。リスナーを完全に再起動した場合、Slack 自身が再試行するもの以外は再送されません。

再接続では直らない失敗もあります。その場合、`listen` は終了コード 3 で終わり、対処方法を表示します。Slack が拒否するトークン（`invalid_auth`、`token_revoked`）、`xapp-` トークンが必要な場所に入れた `xoxb-` トークン（`not_allowed_token_type`）、アプリの設定で Socket Mode がオフになっている場合（`link_disabled`）です。

## アップグレードをリスナーに反映する

動いているリスナーは、起動したときのコードを使い続けます。そのため、アップグレードの後は、送信中のものがなくなった時点で、その場で自分を再起動します。バージョンが違っている間は、`check` が両方を表示します。バージョンの記録に対応する前に起動したリスナーには、これができません。次のコマンドで置き換えてください。

```bash
co slack listen --restart     # stop the running listener, start a background one on the installed code
```

細かい動作は、どのプロバイダーでも同じです。[WhatsApp：アップグレードをリスナーに反映する](whatsapp.md#upgrades-reach-the-listener)を参照してください。

自分のエージェントに答えさせるには、`~/.co/host.yaml` の `listen:` の下にチャンネルを `slack` として書き、`co ai` を実行します。やり方は Feishu とまったく同じです。
