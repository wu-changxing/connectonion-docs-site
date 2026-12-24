---
title: "Microsoft Teams CLI：チャットの閲覧と送信（co teams）| ConnectOnion"
description: "職場または学校のアカウントで使う Microsoft Teams CLI です。チャットを読み、チームとチャネルを一覧にし、プレビューを確認してからメッセージを送れます。"
heading: "Microsoft Teams CLI（`co teams`）"
source: "56bb0ec049a3"
anchors: ["setup","terminal-usage","row-numbers-ids-and-safety","for-agents","what-it-does-not-do","when-it-refuses"]
---

ターミナルから、Microsoft Teams の 1 対 1、グループ、会議のチャットを読み、プレビューを経てプレーンテキストのメッセージを送り、参加中のチームとそのチャネルを一覧にできます。`co auth microsoft` と同じ、職場または学校のサインインを使います（#1907）。エージェントは `Teams()` で同じアクセスを得られます。

`check`、`chats`、`ls`、`read`、`teams`、`channels` は読み取り専用です。`send` は標準でプレビューを表示し、`--yes` を付けるまで何も送信しません。

## 設定

**職場または学校**の Microsoft アカウント（Entra ID）を連携します。

```bash
co auth microsoft
co teams check
```

`co teams check` は保存済みのトークンを調べ、テナントの種類（`work_or_school` または `personal`）と、Teams の 4 つの委任されたスコープ（`Chat.Read`、`ChatMessage.Send`、`Team.ReadBasic.All`、`Channel.ReadBasic.All`）のうちどれが許可されたかを示します。組織が完全な同意をブロックしていて `co auth microsoft --core` でサインインした場合は、テナントが完全なサインインを許可するまで、`Chat.Read` に `✗` が表示されます。

## ターミナルでの使い方

```bash
co teams                                       # recent chats, numbered 1, 2, ...
co teams chats --unread --since 7d             # unread chats active in the last 7 days
co teams ls --ids                              # alias for chats, with full chat IDs
co teams read 1                                # read chat 1 as plain text, oldest first
co teams send 1 "RC27 is green"                # preview target chat ID and message text
co teams send 1 "RC27 is green" --yes          # actually post the message
co teams teams                                 # joined Teams, numbered 1, 2, ...
co teams channels 1                            # channels in team 1
```

どのサブコマンドでも、`--json` で構造化した出力を得られます。ID が含まれ、`Next:` は `stderr` に出るので、`stdout` は有効な JSON のままです。

```bash
co teams check --json
co teams chats --limit 20 --json
co teams read 19:abc@thread.v2 --json
co teams send 19:abc@thread.v2 "On my way" --json
co teams teams --json
co teams channels <team-id> --json
```

## 行番号、ID、安全性

- `chats`（`ls`）、`teams`、`channels` は、行に `1, 2, …` と番号を付けます。長い Graph ID は、`--ids` を付けない限り表示しません。
- 行番号は `~/.co/teams-listings` に 15 分間保存され（ID だけで、メッセージの本文や話題は含みません）、選択中の Microsoft アカウントに紐付きます。アカウントを切り替えるか、一覧を取り直して結果が空だった場合、古い行番号は無効になります。複数のコマンドで特定の一覧を固定するには、`Listing:` 行の値を `--listing <id>` で渡すか、Graph のチャット ID やチーム ID を直接渡します。
- `chats` は `GET /me/chats?$expand=lastMessagePreview&$orderby=lastMessagePreview/createdDateTime desc` を要求します。`lastMessagePreview.createdDateTime` が `viewpoint.lastMessageReadDateTime` より新しい場合（またはメッセージのあるチャットをまだ開いていない場合）に `[UNREAD]` を付けます。
- `read` は `GET /chats/{id}/messages?$top={limit}` を取得し、HTML タグを取り除き、`@mentions` と添付ファイル名を読みやすいプレーンテキストに直し、メッセージを時系列順（古い順）に表示します。
- `send` には `ChatMessage.Send` が必要です。`--yes` がなければ、送信先のチャットと本文を表示し、`POST /chats/{id}/messages` を呼び出さずに `0` で終わります。`-` を渡すと（または標準入力にパイプで渡すと）、本文を `stdin` から読みます。
- リクエストの送信後に、`send --yes` が通信のタイムアウトや上流のゲートウェイのタイムアウトになった場合、`co teams` は確認なしの再試行を勧めません。メッセージがすでに届いている可能性があるので、まず `co teams read` を案内します。

## エージェント向け

```python
from connectonion import Agent, Teams

agent = Agent("teams-assistant", tools=[Teams()])
agent.input("Check my unread Teams chats from today and summarize them.")
```

`Teams()` は、`Outlook` の認証情報のレコード、トークンの更新、スロットリング時の再試行を組み込んでいますが、`Outlook` のメール用メソッドは公開しません。公開メソッドは `check`、`list_chats`、`chat_items`、`read_chat`、`message_items`、`send_message`、`list_teams`、`team_items`、`list_channels`、`channel_items` です。

ツールの承認ポリシーでは、`Teams.send_message`（および `bash` での `co teams send`）は、人の承認が必要な外部への作用（`ask`）で、かつ `as_owner` の操作に分類されます。所有者以外による無人のチャットのターンが、自分の名前でメッセージを投稿することはできません。

## 対応しないこと

- **個人の Microsoft アカウント（`outlook.com`、`hotmail.com`、`live.com`）：** Microsoft Graph の Teams のチャット API とチーム API は、職場または学校の Entra ID テナントでしか動きません。個人アカウントは、消費者向けの MSA テナント `9188040d-6c67-4c5b-b112-36a304b66dad`（または MSA のコンパクトチケット）を持ちます。成功する見込みのない再認証を繰り返させず、Graph を呼び出す前にすぐ拒否します。
- **テナント管理者の同意なしでのチャネルのメッセージの閲覧：** `co teams channels` は、ユーザーだけで許可できる `Channel.ReadBasic.All` で、チームのチャネルを一覧にします。チャネルの投稿と返信の閲覧（`GET /teams/{id}/channels/{id}/messages`）には `ChannelMessage.Read.All` が必要で、Microsoft はこれをテナント管理者の同意に限っています。そのため `co teams` は、通常のユーザーのサインインでチャネルのスレッドを読めるかのようには見せません。
- **`co teams listen` によるポーリングのループ：** Microsoft の API 利用規約と Graph の Teams のポーリング方針は、変更の確認のために Teams のリソースを **1 日 1 回**より多くポーリングすることを禁じています。ポーリングを続けると、スロットリングや API アクセスの停止を招くおそれがあります。Graph の変更通知には、公開された Webhook のエンドポイントが必要です。代わりに、必要なときに `co teams chats` と `co teams read` を使ってください。

## 拒否されたとき

| メッセージ | 対処 |
| --- | --- |
| `Microsoft Teams Graph APIs require a work or school Microsoft account … (tenant 9188040d-6c67-4c5b-b112-36a304b66dad)` | 組織の職場または学校のアカウントで `co auth microsoft` からサインインする。個人の `outlook.com` アカウントは Graph の Teams API の対象外 |
| `Missing Microsoft Chat.Read scope` / `Missing Microsoft ChatMessage.Send scope` | Teams のスコープが含まれるように、`--core` を付けずに `co auth microsoft` を実行する |
| `No recent Teams chats list` / `Listing unavailable, expired, or for another account` | `co teams chats`（または `co teams teams`）で新しい行番号を得るか、完全な Graph ID を渡す |
| `Microsoft Teams did not confirm whether the message was sent` | もう一度送る前に `co teams read <chat>` を実行する。メッセージがすでにチャットにある可能性がある |
