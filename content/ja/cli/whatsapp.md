---
title: "WhatsApp CLI：ターミナルからメッセージを送受信する（co whatsapp）| ConnectOnion"
description: "WhatsApp CLI でターミナルからメッセージを送受信・返信できます。JSON 出力と QR コードでのリンクに対応。凍結のおそれがあるため、専用番号を使ってください。"
heading: "WhatsApp CLI（`co whatsapp`）"
source: "297eff162af1"
anchors: ["stable-commands-198post1", "read-this-before-you-link-a-number", "why-not-the-official-api", "setup", "the-directory", "which-message-a-reply-answers", "photos-documents-and-voice-notes", "joining-a-group-its-earlier-messages", "groups-find-the-chat-id", "groups-when-the-bot-answers", "sending-needs-the-listener-running", "upgrades-reach-the-listener", "a-new-person-check-the-number-save-a-name-then-send", "reading-a-chat-back-your-own-side-included", "sending-photos-and-files", "answer-every-message-with-a-program", "the-protocol-snapshot", "environment", "preview-199a12", "sending-to-a-group-by-its-name", "mentioning-someone-in-a-group", "voice-notes-as-text", "large-file-downloads", "process-messages-without-replying", "frequently-asked-questions", "is-there-a-whatsapp-cli", "can-claude-code-or-codex-use-a-whatsapp-cli", "can-i-send-a-whatsapp-message-from-the-command-line-on-linux-or-mac", "is-there-a-ban-risk", "can-it-work-in-groups", "what-was-checked", "use-from-an-ai-agent"]
---

`co whatsapp` は、ConnectOnion で WhatsApp のメッセージをターミナルから送受信するためのコマンドです。届いたメッセージはログとキューにファイルとして保存されるので、自分で確認しても、スクリプトや AI エージェントに読ませてもかまいません。

この CLI は非公式のクライアントです。番号をリンクする前に[アカウント凍結のリスク](#read-this-before-you-link-a-number)を確認し、必ず専用の番号を用意してください。以下は安定版 1.9.8.post1 の手順です。

```bash
pip install 'connectonion[whatsapp]'
co whatsapp listen    # インストール後、libmagic を入れて QR コードを読み取る
co whatsapp send +61412345678 "The backup finished"    # ここから下は別のターミナルで実行
co whatsapp receive -t 60
```

`send` と `reply` は確認を挟まず、すぐにメッセージを送ります。写真やファイルを送る方法は[コマンドラインから WhatsApp メッセージを送る](/ja/guides/send-whatsapp-message-command-line)をご覧ください。Claude Code に読み取りと返信を任せる場合は、[Claude Code と WhatsApp](/guides/claude-code-whatsapp)（英語）を参照してください。

## 安定版 1.9.8.post1 のコマンド

| コマンド | 動作 |
|---|---|
| `co whatsapp listen` | QR コード、または `--phone` のペアリングコードで番号をリンクし、接続を維持します。 |
| `co whatsapp check` | リンク済みデバイス、接続、リスナーの状態を確認します。 |
| `co whatsapp ls` | 未読メッセージを一覧表示します。メッセージはキューに残ります。 |
| `co whatsapp receive` | キューから次のメッセージを取り出し、JSON を 1 行で表示します。 |
| `co whatsapp send` | [テキスト、写真、ファイルを送信](/ja/guides/send-whatsapp-message-command-line)します。 |
| `co whatsapp reply` | 受信したメッセージに、同じチャットで返信します。 |
| `co whatsapp edit` | 自分が送ったメッセージのテキストを書き換えます。 |
| `co whatsapp delete` | チャットの全員に対してメッセージを削除します。 |
| `co whatsapp react` | メッセージにリアクションを付けます。 |
| `co whatsapp done` | 取り出したメッセージを、返信せずに処理済みにします。 |
| `co whatsapp chats` | この受信トレイが記録したチャットと、その ID を表示します。 |
| `co whatsapp log` | 受信メッセージを JSON で表示します。`--chat` で会話を絞り込めます。 |
| `co whatsapp lookup` | 相手に通知せず、電話番号が WhatsApp を使っているか調べます。 |
| `co whatsapp download` | 受信した写真、動画、ボイスメッセージ、文書をダウンロードします。 |
| `co whatsapp group create`, `group add` | グループを作成するか、自分が管理するグループにメンバーを追加します。 |
| `co whatsapp contacts add`, `ls`, `rm` | 電話番号に付ける名前を、ローカルで保存、表示、削除します。 |
| `co whatsapp consume` | メッセージごとに自分のプログラムを実行し、その出力を返信として送ります。 |

各コマンドのオプションは `co whatsapp <command> --help` で確認できます。プレビュー版だけの機能は[プレビュー版（1.9.9a12）](#preview-199a12)にまとめています。

## 番号をリンクする前に読んでください

**アカウント凍結のリスクがあります。** `co whatsapp` は neonize と whatsmeow を使う非公式のクライアントで、通常のアカウントを自動操作すると Meta に番号を凍結されることがあります。必ず専用の番号だけを使ってください。

ここでリンクするのは**コンパニオンデバイス**で、WhatsApp Web と同じ仕組みです。アカウントの本体はスマートフォンのままで、これは本体とは別に認められている 4 台のうちの 1 台になります。読み取りの前に知っておくべきことが 2 つあります。

**専用に用意した番号を使ってください。** 個人の番号や、社員が普段使う番号は使わないでください。リンク済みデバイスには、その番号が参加しているチャットがすべて見えます。個人の番号につなぐと、その人の私的な会話がキューを通ります。エージェントにつなげば、モデルにも渡ります。SIM を買うか、予備の端末を使ってください。

**WhatsApp の規約は、この使い方を認めていません。** 一般向けクライアントの自動化は Business Messaging Policy に反しており、Meta はそれを理由に番号を停止しています。番号が使い続けられるとは、誰にも約束できません。公式 API にはできない 1 つのことを実現する代償であり、標準でインストールせず、自分で選んで入れる追加パッケージにしているのもそのためです。

## 公式 API を使わない理由

WhatsApp Cloud API は正式にサポートされた方法で、グループが必要になるまでは、実際にこちらより優れています。ただし、人が作ったグループには参加できません。参加用のエンドポイント自体がないのです。できるのは自分でグループを作ることだけで、参加者は 8 人までです。そもそもグループを作るには Official Business Account が必要で、これは審査で認められるもので、ソリューションプロバイダーを通して申請します。「すでにある顧客グループにボットが入り、@ で呼ぶと答える」という使い方なら、Cloud API に方法はありません。これにはあります。

使える場面では、Cloud API を使ってください。顧客との 1 対 1 のやり取り、通知、自社のユーザーに提供するものなどです。

## セットアップ

```bash
pip install 'connectonion[whatsapp]'

# …and libmagic, which the extra cannot install for you:
brew install libmagic        # macOS
apt install libmagic1        # Debian/Ubuntu
dnf install file-libs        # Fedora/RHEL
pip install python-magic-bin # Windows (this one does bundle the library)

co whatsapp listen
```

追加パッケージは neonize をインストールします。neonize が読み込む `python-magic` は、システムライブラリ `libmagic` への*バインディング*です。pip が入れるのはバインディングだけで、つなぐ先のライブラリは OS が用意します。そのため、`pip install 'connectonion[whatsapp]'` が成功しても、最初の `co whatsapp listen` は止まり、libmagic の名前と、お使いのプラットフォームで実行するコマンドを表示します。一度インストールすれば、もう表示されません。

ターミナルに QR コードが表示されます。スマートフォンで **設定 → リンク済みデバイス → デバイスをリンク** と進み、読み取ってください。ペアリング情報は `~/.co/inbox/whatsapp/session.db`（または `WHATSAPP_SESSION` が指す場所）に保存されます。このファイル*そのもの*がリンク済みデバイスです。コピーすればデバイスをコピーしたことになり、削除すればデバイスのリンクが外れます。受信トレイのほかのファイルと一緒に、モード 0700 で作られます。

**その画面の前にいない場合は？** QR コードは約 20 秒ごとに変わり、画面を見ている必要があります。代わりに、リンクするスマートフォンの番号を指定して、コードを発行してください。

```bash
co whatsapp listen --phone +61412345678
```

```text
Pairing code: H7J4-6CTZ
On the phone with +61412345678: WhatsApp > Settings > Linked devices > Link a device > Link with phone number instead, then type the code. It lasts a few minutes.
```

コードは普通のテキストなので、スマートフォンを持っている人に送れます。その番号にアカウントがないなどの理由で WhatsApp がコードの発行を拒否すると、`listen` は終了コード 3 で止まり、WhatsApp の理由を表示します。コードはフォアグラウンドに表示されるので、`--phone` と `--restart` は同時に使えません。

```bash
co whatsapp check                # says what is missing, if anything
```

`check` は終了コード 3 で終わり、足りないものを示します。追加パッケージがない、デバイスがリンクされていない、同梱のプロトコル実装が古くなって失敗し始める時期に来ている、のいずれかです。

## ディレクトリ

```
~/.co/inbox/whatsapp/
├── received.jsonl      every message ever received
├── sent.jsonl          every reply
├── own.jsonl           what the account owner typed on their phone (a record, never queued)
├── new/                unread, one file each
├── cur/                taken by a consumer
├── outbox/             replies waiting for the listener (see below)
├── media/              photos, documents and voice notes, as they arrived
├── session.db          the linked device
├── contacts.json       names you saved with `contacts add`
└── log
```

ディレクトリの構成はほかのプロバイダーと同じです。共通するサブコマンドの詳細は、[Feishu CLI のリファレンス](/cli/feishu)にあります。

`chat` は、グループのメッセージではグループの JID（`1203630000000@g.us`）、ダイレクトメッセージでは相手の JID（`447700900123@s.whatsapp.net`）です。どちらの場合も、`reply` は質問された場所に届きます。

### 返信がどのメッセージへのものか

届いた返信には `quoted`（ID、送信者、本文、種類、`from_me`）が付き、`text` の直後に 1 行の `reply_to` が入ります。

```json
{"text":"Yes please","reply_to":"↩ replying to you: \"Cover for the launch video, v2\" (id 3EB0COVER)", …}
```

リアクションは `↩ reacting to …` と表示され、対象のメッセージの本文を自分のログから補います。`co whatsapp log` は、この機能ができる前に保存された返信にも、この行を加えます。短い返信に基づいて動く前に、`text` と `reply_to` を合わせて読んでください。

## 写真、文書、ボイスメッセージ

メディアのメッセージは、`kind` に種類（`image`、`video`、`audio`、`document`、`sticker`）が入って届きます。データは届いた時点で `media/` に取得し、記録にファイル名を残します。

```json
{"id":"3EB0…","chat":"447700900123@s.whatsapp.net","kind":"image","text":"",
 "media":{"path":"/Users/you/.co/inbox/whatsapp/media/3EB0….jpg",
          "mime":"image/jpeg","size":184320}}
```

これを受け取った側は、ファイルを開けます。画像を読めない場合でも、どのファイルを読まなかったのかは伝えられます。

文書は元の拡張子を保ちます（`.bin` ではなく `3EB0….pdf`）。送信時のファイル名は、記録の `media.name` に入ります（#2853）。

**届いた時点で、そして後からも。** WhatsApp は、しばらくするとサーバーからメディアを消します。そのため、ファイルはメッセージが届いた時点で取得します。記録には、後で取得するために必要な情報（`attachments`：WhatsApp のサーバー上のパス、鍵、ハッシュ）も残すので、リスナーが取りこぼしたものも後から取得できます。

```bash
co whatsapp download 3EB0C127D8F1A2B4E5F6             # → ~/.co/inbox/whatsapp/media/3EB0….pdf
co whatsapp download 3EB0C127D8F1A2B4E5F6 --to ./files
```

リスナーは要りません。WhatsApp のメディアサーバーへの HTTPS リクエスト 1 回と、ローカルでの復号だけで、ハッシュはすべて検証します。WhatsApp にもうファイルがなければ、終了コード 4 で終わります。メディアのないメッセージと、co が鍵を保存するようになる前に受信したメッセージでは、それぞれ別の説明を表示して終了コード 1 で終わります（#2853）。鍵は `received.jsonl` にあり、受信トレイのほかのファイルと同じくモード 0700 で守られています。これを読める人は、そのファイルを開けます。

**失敗したときは、そう伝えます。** 期限切れや取得できないファイルでは、記録に `{"media":{"error":"…"}}` と、`log` に 1 行を残し、ファイルは書き込みません。0 バイトの文書は、エラーより困ります。受け取る側が、中身のない文書として読んでしまうからです。

安定版 1.9.8.post1 では、64 MB を超えるファイルも同じように拒否されます。より大きなファイルのダウンロードについては、[プレビュー版（1.9.9a12）](#preview-199a12)をご覧ください。

**`kind` の意味。** 人が送ったものの種類を表します。`text`、`image`、`audio` などです。WhatsApp は、メッセージに配信用のメタデータも付けます（ほぼすべてのグループメッセージに付く `messageContextInfo` と、誰かがグループに初めて投稿したときの `senderKeyDistributionMessage`）。このメタデータが種類の名前になることはありません。#1858 より前はなっていて、ある所有者のグループメッセージの 46% が `kind: "messagecontextinfo"` として届き、`text` にだけ答える処理はそれを飛ばしていました。このメタデータしか含まないフレームはメッセージではなく、記録しません。#1837 より前は記録していました。その人の本当の最初のメッセージが同じ ID を持つため、本物のほうが重複として捨てられていました。

安定版では、ボイスメッセージは音声ファイル（`kind: "audio"`）として保存されます。受信時の文字起こしは[プレビュー版](#preview-199a12)の機能です。

## グループへの参加：それより前のメッセージ

誰かが、WhatsApp の「最近のメッセージを共有」をオンにしてこの番号をグループに追加すると、およそ 1 秒後に、その人のスマートフォンが、該当するメッセージを暗号化してまとめたものを 1 つ送ります。リスナーはそれをダウンロードして開き、各メッセージを `received.jsonl` に書き込みます。送信者、時刻、種類はそれぞれのもので、`"history": true` が付きます。キューには入れないので、アカウントが参加する前の質問に答えてしまうことはありません。`co whatsapp log --chat <id>` で確認できます。中の写真と文書には、`download` に必要な情報が残ります。まとまり自体も記録され（`kind: "history"`）、含まれていたメッセージの数か、読めなかった理由が入ります。受け入れるのは、そのグループの項目だけです（#2853）。

neonize（と whatsmeow）はこのまとまりを開けないので、co が自分で処理します。鍵の導出（「Group History」）と zlib で圧縮されたペイロードの扱いは、送信側を実装しているオープンソースのクライアントに基づいています。実際のスマートフォンから届いたものとは、まだ照合していません。鍵が間違っていれば MAC の検証に失敗し、記録にもそう書かれます。推測で補うことはありません。

## グループ：チャット ID を調べる

`co whatsapp chats` を実行すると、この受信トレイが記録したチャットが表示されます。グループの ID は `@g.us` で終わります。安定版では、この ID を `send` に渡してください。リンクした番号がグループに参加している必要があります。

```bash
co whatsapp chats
co whatsapp send 1203630000000@g.us "Files attached below"
```

## グループ：ボットが答えるとき

グループでは、メッセージがリンクした番号を @ でメンションしたとき、その番号の発言に返信したとき、または本文に番号を書いたときに、`mentioned` が true になります。ダイレクトメッセージでは常に true です。チャンネルに `mention_only` を設定すると、エージェントはそうしたメッセージにだけ答えます。設定しなければ、グループのすべてのメッセージに答えます。

接続が確立するまでは番号がわからないので、グループのメッセージはどれもボット宛てとはみなされません。その間、`mention_only` のチャンネルは、全員に答えるのではなく、何も答えません。

## 送信にはリスナーが必要

WhatsApp は、リンク済みデバイス 1 台につき 1 つの接続しか認めません。投稿先になる REST エンドポイントはなく、データはすべて、`co whatsapp listen` が保持するソケットを通ります。別のプロセスが同じセッションを開くと、同じデバイスとして名乗ることになり、リスナーから接続を奪ってしまいます。

そのため、`co whatsapp send` と `co whatsapp reply` は、自分では接続しません。本文を `outbox/` に書き込み、リスナーがそれを拾って送り、結果も同じ経路で戻ります。リスナーが動いていなければ、`receive` と同じように、先にバックグラウンドで起動します（#1860）。それ以前は、ある所有者の送信の失敗 7 件のうち 5 件が、誰も起動していないリスナーを 30 秒待っただけのものでした。リスナーが起動できない場合や、起動しても応答しない場合、`send` はそのことを表示します。

```
No listener answered in 30s, so nothing was sent. WhatsApp allows one connection
per linked device, so sending goes through the listener rather than opening a
second one. Next: co whatsapp listen
```

"Nothing was sent" は約束であり、必ず守られます。失敗を表示する前に、要求を 1 回の不可分な操作で `outbox/` から取り下げます。リスナーも同じ種類の操作で要求を引き取るので、要求を手にするのは必ずどちらか一方です。リスナーが先に引き取っていれば、`send` は失敗を報告せずに応答を待ちます。強制終了されたか、とうに失敗を知らされたかで送信元がいなくなった要求は、次のリスナーが `log` に 1 行残して捨てます。遅れて送られることはありません。

つまり、リスナーが動いていれば、`send` と `reply` は追加パッケージがなくても動きます。リスナーも追加パッケージもなければ、送れる見込みがないので、`check` と同じように、すぐに終了コード 3 で終わり、pip のコマンドを表示します。

## アップグレードをリスナーに反映する

リスナーは長く動き続けるプロセスです。`co` をアップグレードしても、動いているプロセスが読み込んだコードは変わりません。ある所有者のリスナーは、9 月 21 日から 6 回のリリースをまたいで動き続けていました。22 日に追加されたメディアのダウンロードは一度も動かず、送られてきた写真はすべてファイルなしで届きました。それでも `check` は、問題なしと表示していました（#1859）。これは WhatsApp だけでなく、すべてのプロバイダーの `listen` に当てはまります。

- リスナーは、起動したときのバージョンを `listener.json` に記録します。
- 1 分に 1 回、それをインストール済みのバージョンと比べます。アップグレードされていれば、送信中のものがなくなるのを待って、その場で自分を再起動します（同じ pid、同じセッションファイルで、再ペアリングは不要です）。ログには `installed 1.8.9b15, running 1.8.9b13: restarting` と残ります。WhatsApp は、オフラインのデバイス宛てのメッセージを保持し、再接続したときに届けるので、その間に失われるものはありません。
- バージョンが違っている間は、`check` が両方を表示します。
- 再起動したリスナーや自動で起動したリスナーは、前回の起動時のフラグ（`--raw`）を引き継ぎます。フラグは `listener.json` に記録されています（#1882）。以前は、置き換わったリスナーがフラグなしで動き、生データの保存と実名の表示が、気づかないうちに止まっていました。
- リスナーが終了するときは、必ず `log` に 1 行残します。`stopped by SIGTERM`、`stopped by listen --restart (pid N)`、または例外の内容です。`--restart` は、フォアグラウンドで動いているリスナー（tmux のペインなど）を止め、新しいリスナーをバックグラウンドで起動して、そのことを表示します。
- バックグラウンドのリスナーは、受信トレイのディレクトリで起動します。そのため、コマンドを実行したディレクトリに connectonion のチェックアウトがあっても、それを読み込むことはありません（#1878）。再起動を試みるのは、インストール済みのバージョンごとに 1 回です。その後もバージョンが違っていれば、ログにそう記録し、再試行はしません。
- この仕組みができる前に起動したリスナーは、自分では再起動できません。`check` は `listener started before version tracking` と表示します。次のコマンドで置き換えてください。

```bash
co whatsapp listen --restart     # stop the running listener, start a background one
```

新しいリスナーは、入力した `co` の Python で動きます。古いリスナーがどのインストールから動いていたかは関係ありません（別の venv はそのまま残り、使われなくなるだけです）。そのため、その `co` に whatsapp の追加パッケージが必要です。なければ、`--restart` は終了コード 3 で終わり、インストール用のコマンドを表示します。古いリスナーは動いたままで、止めただけで何も起動しない、ということにはなりません（#3001）。

## 初めての相手：番号を確認し、名前を保存してから送る

新しい顧客の携帯番号がわかれば、エージェントは、相手に何かが届く前に、その番号に WhatsApp があるか、誰のものかを調べ、名前を付けて保存できます（#2964）。

```bash
co whatsapp lookup +61412345678                     # or: 0412345678 --country AU
{"phone": "+61412345678", "on_whatsapp": true, "jid": "61412345678@s.whatsapp.net",
 "name": "Alex E.", "business": "", "about": "Building things", "has_photo": true, "saved_as": ""}

co whatsapp contacts add 61412345678@s.whatsapp.net --name "Alex Example" --note "Acme, new client"
co whatsapp send "Alex Example" "Hi Alex, it's the Acme team"
```

**`lookup PHONE...`** は、番号ごとに JSON を 1 行表示します。スマートフォンの連絡先の同期と同じ問い合わせを WhatsApp のサーバーに送るだけで、相手には何も送りません。無人で実行しても安全です。`send` と同じくリスナーを経由し、動いていなければ起動します。

- `on_whatsapp: false` は、エラーではなく回答です。行にそう表示され、アカウントのない番号が 1 つでもあれば、コマンドは終了コード **4** で終わります。終了コード 2 は番号として正しくないもの、1 はリスナーが応答しなかったことを表します。
- `name` は、このデバイスに同期された連絡先から取得します。この番号に一度も書き込んだことのない人では空になります。`business` は認証済みのビジネス名、`about` はプロフィールの紹介文、`has_photo` はプロフィール写真がこのアカウントから見えるかどうかです（プライバシー設定で隠された写真は false になります）。
- 番号には国番号を付けます（`+61412345678`、`0061…`）。先頭が 0 の番号は、`--country AU` で読み方を指定しない限り拒否します。`0412345678` をそのまま送ると、別のアカウントを指すか、どこにもつながらず、「WhatsApp を使っていない」のとまったく同じに見えてしまうためです。`--country` は、その国の電話番号の規則に従います（イタリアでは 0 を残します）。`whatsapp` の追加パッケージが必要なのはこの部分だけです。ない場合、`--country` はインストール方法を表示します。国番号付きの番号は、そのまま使えます。

**`contacts add WHO --name NAME [--note TEXT]`** は、名前をローカルの `~/.co/inbox/whatsapp/contacts.json` に保存します。WHO には、`lookup` が表示した `jid` か、電話番号を指定します。`contacts ls` は一覧（jid、名前、メモ）を表示し、`contacts rm NAME|JID|NUMBER` は 1 件を削除します。1 つの名前は 1 人を指すので、すでに使われている名前は拒否します。

保存した名前は、`chats`、`ls`、`log` でその人の表示名になり、リスナーが新しいメッセージに書き込む `sender_name` にもなります。電話番号と共通する数字のない LID でその人を示すグループからの書き込みでも、同じ名前になります。セッションの LID の対応表が、両者を結び付けるためです。`log --sender "Alex Example"` でも、その名前で探せます。

**`send` は、チャット ID のほかに、保存済みの名前か電話番号も受け取ります。** 電話番号や、jid ではなく番号で保存した連絡先は、先に確認します。リスナーが WhatsApp にアカウントを問い合わせ、返された jid に送ります。見つからなければ `+61498765432 is not on WhatsApp, so nothing was sent` と表示して拒否し、終了コード 1 で終わります。`sent.jsonl` には jid を記録します。

## 自分の発言も含めてチャットを読み返す

`co whatsapp log --chat <id> --since 2d` は、そのチャットの過去 2 日間のメッセージを古い順に表示します。このアカウントの発言も含まれます。`co` が送った返信（`sent.jsonl` から）と、所有者がスマートフォンで入力したもの（`own.jsonl` から）で、それぞれ `"from_me": true` が付き、1 回だけ表示されます。送信に失敗したものは表示しません。`--sender` は、特定の相手のメッセージに絞り込むので、自分の発言は除かれます（#3001）。

## 写真とファイルを送る

```bash
co whatsapp send 447700900123@s.whatsapp.net --image ./shortlist.png "Tonight's three options"
co whatsapp send 447700900123@s.whatsapp.net --file ./itinerary.pdf
co whatsapp send 120363…@g.us --image ./map.png --reply-to 3EB0C127D8F1A2B4E5F6
co whatsapp reply 3EB0C127D8F1A2B4E5F6 --image ./map.png "Here it is"
```

以前は、評価カード、地図のスクリーンショット、画像にした旅程表が、長い文字の塊に変わってしまっていました。データの詰まった文章は、グループチャットでまさに読み飛ばされるものです（#1856）。

- `--image PATH` は写真を送ります。JPEG、PNG、WebP で 16 MB まで、チャットの中にそのまま表示されます。それ以外の形式や、もっと大きな画像は `--file` で送ります。
- `--file PATH` は、100 MB までの任意のファイルを、ファイル名と種類を付けて文書として送ります。スマートフォンには、開くための選択肢が出ます。
- テキストはキャプションになります。省略でき、`--plain` を付けない限り、通常の送信と同じく Markdown として読まれます。`--image` や `--file` でキャプションを省略すると、キャプションなしになります。標準入力は読まないので、スクリプトが入力待ちで止まることはありません。
- `reply MESSAGE_ID --image PATH` / `--file PATH` は、受信したメッセージに添付付きで答えます。エージェントがテキストで答えるときと同じく、そのチャットで元のメッセージを引用します。
- `--reply-to` は、テキストと同じように、メッセージを引用します。`react` と `delete` は、表示された ID に使えます。`edit` が変えるのはテキストだけなので、使えません。
- テキストと同じ `outbox/` を通り、リスナーが動いていなければ、同じく起動します。要求にはファイルの絶対パスが入り、リスナーがそこからファイルを読みます。ID が表示されるまで、ファイルを動かさないでください。
- 送信するリスナーは、入力した `co` より古いインストールのことがあります（数週間前に起動した専用の venv など）。画像に対応する前のリスナーは、要求をテキストとして読み、`'text'` とだけ答えていました（#3001）。今の `send` は、先に動いているリスナーのバージョンを確認し、古すぎる場合はそのバージョンと `co whatsapp listen --restart` を示して、終了コード 1 で終わります。何もキューに入れません。
- キューに入れる前に確認します。ファイルがないか空、両方のオプションを同時に指定、WhatsApp がそのまま表示できない画像、上限を超えたファイルの場合は、直し方を示して終了コード 1 で終わります。何も送りません。
- `sent.jsonl` は、キャプションを `text` に、添付を `media: {kind, path, size}` に記録するので、`log` で送ったものを確認できます。

`co feishu send`、`co lark send`、`co discord send`、`co slack send` も同じ 2 つのオプションを受け取りますが、拒否して何も送りません。今のところ、実装しているのは WhatsApp だけです。

## プログラムですべてのメッセージに返信する

```bash
echo "on it" | co whatsapp reply 3EB0A1
co whatsapp consume -- claude -p
```

自動返信を許可した場合にだけ、`consume` を実行したままにしてください。プログラムが標準出力に書き出した内容は、そのまま送信者に届きます。

`.co/host.yaml` のあるプロジェクトでは、`consume` は `trust:` が認めた送信者にだけ返信します。送信者を追加するには `co trust add whatsapp:+<phone>` を使います。詳しくは `co trust --help` を参照してください。

## プロトコルのスナップショット

追加パッケージは、`neonize` を `>=` ではなく、正確なバージョンで固定しています。この wheel には、whatsmeow による WhatsApp プロトコルの実装を、ある時点でコンパイルしたものが入っています。バージョンを上げることはプロトコルを変えることなので、意図して行うべきです。

その反面、スナップショットは古くなります。WhatsApp が何かを変えると、古いものは、原因のわからない形で失敗します。`check` は、共有ライブラリからスナップショットの日付を読み取り、6 か月より古くなると知らせます。

もっと早く古くなることもあります。2026 年 11 月、WhatsApp は接続時に neonize 0.4.3 を `Client outdated (405)` で拒否し始めたため、固定するバージョンは 0.10.0 になりました。このように拒否されたリスナーは、成功しない接続を再試行せず、`WhatsApp rejected this client as outdated (405)` とアップグレード用のコマンドを表示して、終了コード 3 で止まります。`check` は、固定したバージョンより古い neonize がインストールされていれば知らせます。専用の venv で動くリスナーでは、co をアップグレードしても古いものが残るためです。セッションファイルは引き継げます。0.10.0 のリスナーは、0.4.3 でリンクしたセッションを、QR コードを読み取り直さずに開けます。

## 環境変数

| 変数 | 標準値 | 内容 |
| --- | --- | --- |
| `WHATSAPP_SESSION` | `~/.co/inbox/whatsapp/session.db` | リンク済みデバイスの保存場所 |
| `CO_INBOX_HOME` | `~/.co/inbox` | 受信トレイ全体の場所を変えます。すべてのプロバイダーが対象です |

## プレビュー版（1.9.9a12）

以下の機能はプレビュー版専用です（1.9.9a12 で確認）。安定版 1.9.8.post1 では使えません。試す場合は、別の Python 環境にインストールしてください。

```bash
pip install --pre 'connectonion[whatsapp]'
co --version
```

### グループ名で送る

`co whatsapp group ls` は、このアカウントが参加しているグループをリスナー経由で WhatsApp に問い合わせ、それぞれのチャット ID、メンバー数、名前を表示します。一覧にないグループは、アカウントが参加していないグループなので、送信できません。リンク済みデバイスとして送るため、アカウントがメンバーである必要があります。

```bash
co whatsapp group ls --search acme
co whatsapp group ls --json
co whatsapp send "Acme onboarding" "Files attached below"
```

`send` は、まず保存済みの連絡先、チャット ID、電話番号として調べ、その次にグループ名として調べます。大文字と小文字を区別せずに完全一致する名前が優先されます。なければ、その文字列を名前に含むグループが 1 つだけのときに、そこへ送ります。複数のグループが一致する場合は、何も送らずに候補を一覧にします。間違ったグループに送ったメッセージは、取り戻せないためです。その場合はチャット ID を使ってください。

### グループで誰かをメンションする

`--mention` を使うと、WhatsApp がその人に通知します。スマートフォンで `@` の後に名前をタップするのと同じです。国番号付きの電話番号、チャット ID、保存済みの連絡先名のどれかを、1 人につき 1 回指定します。

```bash
co whatsapp send "Acme onboarding" "Can you check the invoice?" --mention 61411111111
co whatsapp reply 3EB0C4A1 "Done" --mention Priya --mention 61422222222
```

WhatsApp が通知するのは、メッセージのメンションの一覧にある人だけです。本文に `@61411111111` のように書いた電話番号は、自動で一覧に入ります。保存済みの名前や LID を本文に書いても入りません。`--mention` なら、3 つとも一覧に入ります。まだ本文に表れていない人については、`@<number>` を本文の先頭に加えるので、グループのほかの人にも誰宛てかがわかります。メンションを付けられるのはテキストで、画像やファイルにはまだ付けられません。また、番号と LID を同じメッセージでメンションすることはできません。ほかの受信トレイは `--mention` を拒否し、何も送りません。リスナーは 1.9.9a1 以降で動いている必要があります。それより古ければ、送信前に拒否します。

### ボイスメッセージをテキストにする

ボイスメッセージは、文字のない `kind: "audio"` として届くので、エージェントには答える材料がありません。リスナーを `--transcribe` 付きで起動すると、届いた時点でボイスメッセージを文字に起こします。メッセージがキューに入る前に、文字起こしが `text` に入り、`transcribed: true` が付きます。受け取る側は、入力されたテキストと同じように読めます。ボイスメッセージごとにモデルを呼び出してクレジットを使うので、設定しない限りオフです。文字起こしに失敗すると、記録は元のまま `media.transcript_error` が付き、`.ogg` ファイルも残ります。このフラグは、`listen --restart` と自動アップグレードの後も引き継がれます。

```bash
co whatsapp listen --transcribe
```

### 大きなファイルのダウンロード

**大きなファイル。** 受信トレイが置かれたディスクを埋めてしまわないように、リスナーは 64 MB を超えるものを、届いた時点では取得しません。その記録には `{"media":{"skipped":"too large to fetch on arrival","size":…,"next":"co whatsapp download <id>"}}` と入り、鍵も残ります。`co whatsapp download` は、ファイル全体をメモリに載せずに、ディスクへ順に書き込みます。そのため、WhatsApp の上限である 2 GB までの文書（無圧縮の動画を送るときに使われる方法です）を取得できます。`--max-size 500M` で、より低い上限を設定できます。100 MB を超えるファイルでは、100 MB ごとに進み具合を表示します。検証に失敗した場合、途中までのファイルは残りません（#3079）。

```bash
co whatsapp download 3EB0C127D8F1A2B4E5F6 --to ./video --max-size 2G
```

### 返信せずにメッセージを処理する

`--no-reply` を付けると、プログラムの出力はチャットに送られず、ターミナルに表示されます。このオプションがない場合と、安定版を使っている場合は、出力がそのまま WhatsApp に送信されます。

```bash
co whatsapp consume --once --no-reply -- cat
```

## よくある質問

### WhatsApp の CLI はありますか？

ConnectOnion の `connectonion[whatsapp]` をインストールすると、ターミナルでメッセージの送受信と返信ができます。公式にサポートされている方法で顧客に連絡する場合は、Meta の WhatsApp Cloud API を使ってください。

### Claude Code や Codex から使えますか？

どちらもシェルから `co whatsapp` を実行できます。[Claude Code と WhatsApp](/guides/claude-code-whatsapp)（英語）、[Codex と WhatsApp](/ja/guides/codex-whatsapp)、[AI エージェントと WhatsApp を接続する](/ja/guides/ai-agent-whatsapp)を参照してください。MCP サーバーは不要です。両者の違いは [CLI と MCP の比較](/ja/guides/cli-vs-mcp)で説明しています。

### Linux や Mac のコマンドラインから送信できますか？

できます。WhatsApp 用の追加パッケージと libmagic をインストールして番号をリンクし、`co whatsapp send +61412345678 "The backup finished"` のように国番号付きの番号を指定します。詳しくは[送信ガイド](/ja/guides/send-whatsapp-message-command-line)をご覧ください。

### アカウントが凍結されることはありますか？

あります。WhatsApp の規約はこの非公式クライアントを認めておらず、通常のアカウントを自動化すると Meta が番号を凍結します。専用の番号だけを使ってください。

### グループでも使えますか？

リンクした番号をグループに追加し、`co whatsapp chats` で `@g.us` で終わる ID を調べれば送信できます。グループ名を指定して送るには[プレビュー版（1.9.9a12）](#preview-199a12)が必要です。

## 確認した内容

Linux 上で、安定版 1.9.8.post1 とプレビュー版 1.9.9a12 の `--help` を確認しました。今回の改訂では WhatsApp アカウントをリンクしておらず、メッセージも送信していません。

## AI エージェントから使う

返信の下書きを頼み、宛先と本文を確認してから送信を許可します。

- [AI × WhatsApp](/ja/guides/ai-agent-whatsapp)
- [Codex × WhatsApp](/ja/guides/codex-whatsapp)
- [Hermes Agent × WhatsApp](/ja/guides/hermes-agent-whatsapp)
- [OpenCode × WhatsApp](/ja/guides/opencode-whatsapp)
