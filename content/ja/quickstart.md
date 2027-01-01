---
title: "ConnectOnion のインストールと co の使い方 | ConnectOnion"
description: "Python パッケージをインストールして co init を実行し、AI エージェントを Gmail、ブラウザ、チャットアプリと連携します。設定の確認もターミナルでできます。"
heading: "クイックスタート"
lead: "環境を確認し、Outlook と Gmail を連携したら、メール、ブラウザ、ファイル、チャットを同じ co コマンドで操作できます。"
source: "af89a1b5b962"
anchors: ["install","give-your-agent-an-identity","inspect-and-choose-your-environment","send-and-read-email","connect-gmail","connect-outlook","the-aha-moment-work-across-environments","drive-a-browser","chat-apps","use-it-from-claude-code-and-codex","chat-with-your-agent","find-other-commands","next"]
---

どの手順も、ターミナルで実行する `co` コマンドです。まずエージェントが使う環境を確認します。次に Outlook、Gmail、ブラウザなどのサービスを連携し、そのコマンドを実行します。Python を書く必要も、API キーも要りません。掲載している出力は CLI が実際に表示するもので、アドレスだけ短くしています。

## 1. インストール

```bash
pip install connectonion
```

Python 3.11 以降が必要です。これで `co` コマンドが入ります。

## 2. エージェントに ID を作る

```bash
co init
```

```text
🚀 Welcome to ConnectOnion!
✨ Setting up global configuration...
  ✓ Generated master keypair
  ✓ Your address: 0xcbef...3318
  ✓ Created ~/.co/keys.env
✓ Saved to ~/.co/keys.env
✓ Authenticated (Balance: $5.00)
✓ Global configuration: ~/.co/keys.env
```

このコマンド 1 つで、エージェントは次の 3 つを手に入れます。

- 鍵ペアと `0x` アドレス。どこでもエージェントの ID になります
- マネージドモデル用に **5 ドル分のクレジット**が付いた OpenOnion アカウント。OpenAI、Anthropic、Google のキーがなくても始められます
- `0x…@mail.openonion.ai` の専用メールボックス

`co status` でまとめて確認できます。

```text
│ Agent Address:
│ 0xcbef…3318
│ Email: 0xcbef…@mail.openonion.ai
│ Balance: $5.0000
```

`co status` は、見つかった認証情報（OpenAI、Anthropic、Gemini、Telegram、Discord など）もすべて一覧にします。値は表示しません。

## 3. 環境を確認して選ぶ

```bash
co env                      # values hidden, with their source
co env path                 # the selected settings file
```

プロジェクトのディレクトリにいても、コマンドは標準でグローバルの `~/.co/keys.env` を使います。`co init ./` は、今のプロジェクトに ConnectOnion を明示的に追加するコマンドです。その後の CLI コマンドで、プロジェクトの `.env` が自動的に選ばれるわけでは**ありません**。そのファイルを使うには、コマンドごとに `--env-file` を前に付けます。

```bash
co init ./
co --env-file ./.env env
co --env-file ./.env outlook
```

選んだファイルはグローバルのファイルの代わりに使われます。足りない値がグローバルの設定で補われることはありません。`co env` は標準で値を伏せて表示します。普通の設定には `co env set KEY VALUE` を使いますが、Google と Microsoft は `co auth` で連携してください。トークンの情報がまとまって保存されます。表示させた値や `co env get` の出力を、共有のログに残さないでください。→ [co env](/cli/env) · [環境の選び方](/cli/environment)

## 4. メールを送受信する

```bash
co email inbox
```

```text
Inbox: no emails
Send one: co email send <to> "<subject>" "<body>"
```

```bash
co email send you@example.com "Hello" "Sent by my agent."
```

メールボックスは OpenOnion がホストしているので、メールプロバイダーも DNS レコードも要りません。→ [co email](/cli/email)

## 5. Gmail を連携する

```bash
co auth google
```

```text
Opening Google consent. Credentials will be saved only on this computer.
Google connected. Actual granted scopes saved locally. Next: co status
```

同意の手続きは OpenOnion の Google アプリを通るので、Google Cloud のプロジェクトや同意画面を作る必要はありません。認証情報は、CLI が生成した使い捨ての鍵で暗号化されて届きます。続けて次を実行します。

```bash
co gmail inbox                 # recent mail, numbered, with a listing ID
co gmail read 1 --listing <id> # one email's full body
co gmail reply 1 "Thanks, on it." --listing <id>
co gcalendar today             # today's events
co gdrive list                 # recent Drive files
```

→ [co gmail](/cli/gmail) · [co gcalendar](/cli/gcalendar) · [co gdrive](/cli/gdrive)

## 6. Outlook を連携する

```bash
co auth microsoft                  # once, opens Microsoft consent
co outlook                         # recent inbox, numbered with a listing ID
co outlook read 1 --listing <id>   # use the ID printed by your own inbox
co outlook calendar today          # today's calendar
```

メールを読んでも、`--mark-read` を付けない限り既読にはなりません。Outlook には、送信、返信、連絡先の専用コマンドもあります。プロジェクト用に別のアカウントを使うときは、認証とすべての操作で同じ指定を付けてください。

```bash
co --env-file ./.env auth microsoft
co --env-file ./.env outlook
```

→ [co outlook](/cli/outlook)

## 真価がわかる瞬間：環境をまたいで働く

必要なサービスを連携したら、コーディングエージェントにこう頼む場面を想像してください。「Telegram ボットに届いた経緯を読み、公式ドキュメントを確認し、チームメイトのエージェントに許可されたチェックを頼んで、最後に要約を私にメールして」。画面に見えるコマンドは、`co telegram receive`、`co search` と `co fetch`、`co call`、そして宛先を明示した `co email send` になります。 検索の手順は [AI エージェント向け Web 検索 CLI](/cli/search) を見てください。

![動作確認済みの co search プレビュー版が、GitHub と公式サイトを情報源に ConnectOnion とは何かを答えている画面](https://www.connectonion.com/aha-search.gif)

この GIF が示すのは、**読み取り専用の `co search ConnectOnion` の回答を確認したもの**だけで、ワークフロー全体ではありません。設定した検索エンジンによっては、アカウントのクレジットを使います。`co search` は **1.8.9 のプレビュー版**の機能です。Telegram の `receive` は実験的機能で、自分が管理するボットに届いたメッセージだけを読みます。リモートエージェントは接続できる状態で、頼むコマンドを許可している必要があります。そのエージェントの Codex を使う場合は、さらに相手側で Codex がインストールされ、認証され、許可されていなければなりません。メールの送信は、別途許可が必要な操作です。この GIF では、Telegram のメッセージもリモートエージェントもメールも使っていません。

## 7. ブラウザを操作する

```bash
co browser go_to https://example.com
co browser get_text
co browser "find the pricing page and summarise the plans"
```

`co browser` は実際のブラウザを 1 つ開いたままにします。2 段階認証も含めて手動で一度ログインすれば、以後のコマンドでもログイン状態が続きます。`co browser help` で機能の一覧が出ます。→ [co browser](/cli/browser-command)

## 8. チャットアプリ

```bash
co whatsapp listen             # scan the QR once; every message becomes a file
co whatsapp receive            # the next message, as one JSON line
co telegram send <chat> "Deploy finished."
```

Feishu、Lark、Discord も同じサブコマンド（`listen`、`receive`、`send`、`reply`）を使います。SMS は `co sms pair` です。→ [co whatsapp](/cli/whatsapp) · [co telegram](/cli/telegram) · [co discord](/cli/discord) · [co feishu](/cli/feishu) · [co sms](/cli/sms)

## 9. Claude Code や Codex から使う

```bash
co skills link
```

```text
            Linking 30 bundled skill(s)
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳━━━━━━━━┓
┃ Skill                          ┃ claude ┃ codex  ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇━━━━━━━━┩
│ agent-identity                 │ linked │ linked │
│ co-browser                     │ linked │ linked │
│ co-google                      │ linked │ linked │
│ co-inbox                       │ linked │ linked │
│ …                              │        │        │
Next: What is linked now:  co skills list
```

ここまでの操作はすべてシェルコマンドです。コーディングエージェントに必要なのは、シェルとこのスキルだけです。Claude Code や Codex に「Gmail を確認して」と頼めば、エージェントが自分で `co gmail inbox` を実行できます。→ [co skills](/cli/skills)

## 10. エージェントとチャットする

```bash
co ai
```

`co ai` は ConnectOnion の AI コーディングエージェントを起動し、`chat.openonion.ai` のリンクを表示します。ブラウザで開くか、ほかの人に送ってください。相手は何もインストールせずに使えます。`co ai "summarise my unread mail"` は、プロンプトを 1 回だけ実行して終了します。→ [co ai](/cli/ai)

## 11. ほかのコマンドを探す

```bash
co commands                    # every command and subcommand, one per line
co <command> --help            # the reference for any of them
co doctor                      # if something is off
```

メモリ（`co wiki`）、自分のサーバー（`co deploy --to`、`co server ssh`）、定期実行（`co schedule`）、リモートエージェント（`co call`）などが見つかります。→ [co コマンド一覧](/cli)

## 次のステップ

- **別のモデルを使う：** `co env set` で、自分の OpenAI、Anthropic、Google のキーを `~/.co/keys.env` に保存します。マネージドの `co/` モデルも引き続き使えます。
- **Python で自分のエージェントを作る：** 同じ機能を Python のツールとして使えます。`co create my-agent` を実行してから、[Python SDK](/agent) をお読みください。
