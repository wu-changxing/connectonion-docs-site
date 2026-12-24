---
title: "Telegram CLI：送信と自動返信（co telegram）| ConnectOnion"
description: "自分のボットで使う Telegram CLI です。スクリプトからメッセージを送れるほか、Claude Code や Codex に受信と返信を任せられます。Webhook は要りません。"
heading: "Telegram CLI（`co telegram`）"
source: "d0be9b5c17ea"
anchors: ["setup","send-from-the-terminal","use-it-as-an-agent-tool","listen-the-bot-as-a-directory-of-files","upgrades-reach-the-listener"]
---

> **`send` は安定版で、`listen`、`receive`、`reply`、`done`、`consume` は実験的機能です。** 後者は模擬環境でテストしたもので、実際のボットではまだ試していません。編集、削除、リアクションは未実装で、実行するとその旨を表示します。

自分のボットを使い、ターミナルやエージェントからプレーンテキストの Telegram メッセージを送ります。相手から届いたものは、ファイルのディレクトリとして受け取れます。Telegram を直接呼び出すので、OpenOnion のクレジットも認証情報も使いません。

## セットアップ

1. Telegram で [@BotFather](https://t.me/BotFather) にメッセージを送り、ボットを作ります。
2. グローバルの認証情報ファイルに、ボットのトークンを入れます。

   ```dotenv
   # ~/.co/keys.env
   TELEGRAM_BOT_TOKEN=123456789:your-token
   ```
3. ボットとのチャットを始めるか、送信先のグループにボットを追加するか、送信先のチャンネルの管理者にします。ボットが書き込めない場所へのメッセージは、Telegram が拒否します。

トークンは秘密の情報です。`co status` と `co keys` は、見つかったかどうかを示しますが、標準では値を伏せます。`--reveal` は、認証情報の全体がどうしても必要なときに、人に見られないターミナルでだけ使ってください。

## ターミナルから送る

```bash
co telegram send 123456789 "The deployment needs attention"
co telegram send @my_channel "Version 1.7 is ready for review"
```

最初の引数は、数字のチャット ID か、チャンネルのユーザー名です。グループとチャンネルの ID は `-` で始まりますが（`-100123`）、オプションではなく ID として扱われます。トークンが設定されていなければ、終了コード 3 で終わります。Telegram が拒否した場合は終了コード 1 で、Telegram の理由と `Next: co telegram check` を表示します。スクリプトは、メッセージが受け付けられたかどうかを判別できます。

## エージェントのツールとして使う

```python
from connectonion import Agent, send_telegram

agent = Agent("operator", tools=[send_telegram])
agent.input("Tell @my_channel that the deployment needs review")
```

直接呼び出すこともできます。

```python
from connectonion import send_telegram

result = send_telegram("@my_channel", "Deployment complete")
if not result["success"]:
    print(result["error"])
```

メッセージはプレーンテキストで送られます。HTML や Markdown の解析モードは有効になりません。

## 待ち受け：ボットをファイルのディレクトリとして使う

同じボットで受信もできます。`co telegram listen` は、同じトークンで Telegram の `getUpdates` をロングポーリングし、すべてのメッセージを `~/.co/inbox/telegram/` に書き込みます。`received.jsonl` に 1 行（ログ。削除されません）と、`new/` に 1 ファイル（キュー）です。ファイルを読めるものなら、何でも返信できます。サブコマンドは [`co feishu`](feishu.md) と同じです。上で説明した `send` の動作は変わりません。

```bash
co telegram check                  # token, listener, connection, unread count
co telegram listen                 # hold the long poll, write the directory; Ctrl-C stops
co telegram receive                # block for the next message, take it, print one JSON line
echo "on it" | co telegram reply -100123.55   # quotes the message it answers, in its chat
co telegram done -100123.55        # took it, decided not to answer
co telegram consume -- claude -p   # one command per message, stdout is the reply
co telegram ls                     # what is waiting
co telegram chats                  # which conversations exist
co telegram log -f                 # everything, as it arrives
```

```json
{"id":"-100123.55","chat":"-100123","thread":null,"sender":"4242","sender_name":"Ellis Yew",
 "text":"@OpsBot look at the deploy","kind":"text","quoted":null,"mentioned":true,
 "at":"2026-09-02T10:31:07Z"}
```

- **ID は `<chat>.<message_id>` です。** Telegram はチャットごとにメッセージの番号を振ります。番号だけだと、2 つ目のグループの `55` は、最初のグループの重複とみなされて捨てられてしまいます。`reply` は、この ID を Telegram が求める引用の形に戻します。
- **`thread`** は、グループにトピックがあればフォーラムのトピック、なければ `null` です。
- **`mentioned`** は、個人チャットでは true です。グループでは、メッセージがボットのユーザー名を @ で指定したとき、`/command@YourBot` の形のとき、ボット自身のメッセージに返信したときに true になります。プライバシーモードがオン（BotFather の標準）だと、グループから届くのは、もともとコマンド、@メンション、ボットへの返信だけです。すべてを見せたい場合は、`/setprivacy` でオフにし、ボットを追加し直してください。
- **`kind`** は `text`、または届いたものの Telegram での名前です（`photo`、`voice`、`document`、`sticker` など）。本文にはキャプションが入り、なければ `[photo]` のようになります。ファイル自体はまだダウンロードされません。

`receive` と `consume` は、リスナーが動いていなければ起動します。トークンが取り消されているか間違っていると、リスナーは 1 秒以内に拒否されます。その場合、届くはずのないメッセージを待たずに、理由を表示して終了コード 3 で終わります。取得位置は、意図的にメモリ上だけに置いています。Telegram は受領確認のない更新を 1 日間保持するので、リスナーが 1 時間止まっていても追いつけます。記録済みのものは受信トレイが捨てます。1 日より長く止まっていた場合、その間に届いたものは失われます。Telegram にも、もう残っていません。

次の 2 つの失敗では、リスナーは再試行せずに終了コード 3 で終わります。再起動しても直らないためです。トークンが取り消された場合（Telegram が 401 を返す）と、ほかの誰かがこのボットの更新を読んでいる場合（409。同じトークンの別の `co telegram listen` か、ボットに設定された Webhook）です。Telegram は更新を 1 つの読み手にしか渡さないので、リスナーが 2 つあると、それぞれに会話の半分ずつがばらばらに届きます。

`co telegram edit`、`delete`、`react` は、ほかのプロバイダーとサブコマンドをそろえるためにあります。認証情報を求める前に対応の有無を調べ、終了コード `1` で、`co telegram <verb> is not implemented. WhatsApp is the only provider with it so far; ... Next: co telegram send` と表示します。

## アップグレードをリスナーに反映する

動いているリスナーは、起動したときのコードを使い続けます。そのため、アップグレードの後は、送信中のものがなくなった時点で、その場で自分を再起動します。バージョンが違っている間は、`check` が両方を表示します。バージョンの記録に対応する前に起動したリスナーには、これができません。次のコマンドで置き換えてください。

```bash
co telegram listen --restart     # stop the running listener, start a background one on the installed code
```

細かい動作は、どのプロバイダーでも同じです。[WhatsApp：アップグレードをリスナーに反映する](whatsapp.md#upgrades-reach-the-listener)を参照してください。

自分のエージェントに答えさせるには、`~/.co/host.yaml` の `listen:` の下にチャンネルを `telegram` として書き、`co ai` を実行します。やり方は Feishu とまったく同じです。
