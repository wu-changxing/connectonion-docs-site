---
title: "co コマンド一覧：エージェント CLI ハーネス | ConnectOnion"
description: "co の全 42 コマンドとサブコマンドの一覧です。co commands の出力から生成しています。Gmail、Outlook、WhatsApp、Telegram、Discord、実際のブラウザ、ドライブ、サーバーへの SSH、Claude Code などに対応します。"
heading: "co コマンド一覧"
source: "8fb4a8d2405b"
anchors: ["identity-amp-account","mail-amp-calendar","chat-apps","browser-amp-network","files-amp-media","coding-agents-amp-memory","build-amp-test","run-amp-ship"]
---

ConnectOnion はエージェント CLI ハーネスです。最上位のコマンドは 42 個で、すべて `co` で始まります。このページは 1.8.8 の `co commands` から生成したもので、説明はその概要文の訳です。ターミナルで `co commands` を実行すれば同じ一覧が出ます。各コマンドの詳細は `--help` を付けて確認してください。

スクリプトやエージェントから Web を検索したり、ページを Markdown で読んだりするには、[AI エージェント向け Web 検索 CLI](/cli/search) を使います。

```bash
pip install connectonion
co init          # your agent's keypair and 0x address
co auth          # sign in; $5 of model credit, no API key
co commands      # this page, in your terminal
```

## ID とアカウント

| コマンド | 内容 | サブコマンド |
| --- | --- | --- |
| [`co init`](/cli/init) | グローバルの ~/.co/keys.env を初期化します。プロジェクトで使うときは co init ./ を実行します。 | — |
| [`co setup`](/cli/setup) | グローバルの ~/.co/ を設定します。ID、agent.json、スキルのライブラリが含まれます。 | — |
| [`co auth`](/cli/auth) | OpenOnion にサインインする（login、status、logout）か、サービスと連携します。 | login · status · logout · google · microsoft · feishu · lark |
| `co keys` | エージェントの鍵と認証情報を表示します。 | — |
| [`co env`](/cli/env) | 選んだ env ファイルの設定を表示、変更、削除します（--env-file を指定しなければグローバルの ~/.co/keys.env）。 | show · path · get · set · rotate · unset |
| `co status` | 認証情報の取得元、アカウントの状態、デプロイを確認します。 | — |
| `co trust` | 信頼リストを管理します（contacts、whitelist、blocklist、admins）。 | list · level · add · remove · block · unblock · admin |
| `co transfer` | 別のエージェントのアドレスにクレジットを送る（取り消し不可、実行前に確認あり）か、送付履歴を一覧にします。 | — |
| `co doctor` | インストールの状態を診断します。 | — |
| `co commands` | サブコマンドを含む全コマンドを、概要付きで 1 行ずつ表示します。 | — |
| `co reset` | アカウントをリセットします（元に戻せない操作です）。 | — |

## メールとカレンダー

| コマンド | 内容 | サブコマンド |
| --- | --- | --- |
| [`co email`](/cli/email) | エージェントのアドレスでメールを送受信します。 | send · inbox · read · addresses · default · name · share · unshare · upgrade · sent |
| [`co gmail`](/cli/gmail) | 自分の Gmail アカウントでメールを送受信します。 | inbox · read · reply · send · sent · search · mark · archive · star · attachments · download · unanswered · draft · label |
| [`co outlook`](/cli/outlook) | 自分の Outlook アカウントを使います。メール、予約送信、連絡先、予定表に対応します。 | send · inbox · read · download · reply · scheduled · cancel · sent · search · contact · calendar |
| [`co onenote`](/cli/onenote) | ノートブックとページを番号付きで一覧にし、ページを読む、または作成します。 | ls · pages · read · create |
| [`co gcalendar`](/cli/gcalendar) | Google カレンダーの予定と Meet のリンクを扱います。 | list · today · read · meetings · free · create · meet · update · delete |

## チャットアプリ

| コマンド | 内容 | サブコマンド |
| --- | --- | --- |
| [`co whatsapp`](/cli/whatsapp) | WhatsApp を受信トレイとして使います。待ち受け、受信、送信、返信ができます。 | listen · receive · send · reply · edit · delete · react · done · check · ls · chats · log · consume · group |
| [`co telegram`](/cli/telegram) | Telegram ボット。送信のほか、実験的機能として待ち受け、受信、返信ができます。 | send · listen · receive · reply · done · check · ls · chats · log · consume |
| [`co discord`](/cli/discord) | 実験的機能：Discord ボットを受信トレイとして使います。待ち受け、受信、送信、返信ができます。 | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co feishu`](/cli/feishu) | Feishu ボットを受信トレイとして使います。待ち受け、受信、送信、返信ができます。 | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co lark`](/cli/feishu) | Lark（Feishu のグローバル版）ボットを受信トレイとして使います。待ち受け、受信、送信、返信ができます。 | listen · receive · send · reply · done · check · ls · chats · log · consume |
| [`co sms`](/cli/sms) | スマートフォンをペアリングし、エージェントの暗号化された SMS 受信トレイを読みます。 | pair · inbox · devices |

## ブラウザとネットワーク

| コマンド | 内容 | サブコマンド |
| --- | --- | --- |
| [`co browser`](/cli/browser-command) | 開いたままの 1 つのブラウザを操作します。 | do · tab · network · cookies · status · close · config · help |
| `co remote-browser` | リモートエージェント上にある、所有者に紐付いたブラウザセッションを OIP 経由で管理します。 | config · start · status · sessions · stop · diagnose |
| [`co proxy`](/cli/proxy) | このコンピュータのインターネット接続を、許可したエージェントと共有します。 | share · status · stop · diagnose |
| [`co call`](/cli/call) | リモートエージェントでコマンドを 1 つ実行し、結果を表示します（LLM は使いません）。 | — |

## ファイルとメディア

| コマンド | 内容 | サブコマンド |
| --- | --- | --- |
| [`co gdrive`](/cli/gdrive) | Google ドライブのファイルを一覧、検索、ダウンロード、アップロードします。 | list · search · info · get · put · rm |
| [`co syno`](/cli/synology) | Synology NAS に接続し、状態の確認と日常的なファイル操作をします。 | login · logout · status · ls · info · search · download · upload · mkdir · copy · move · get · put · shares · nas · network · storage · service · share |
| [`co youtube`](/cli/youtube) | 保存済みの Google ログインで YouTube Data API を使います。 | channel · list · video · put · update |
| [`co tiktok`](/cli/tiktok) | 実験的機能：TikTok の投稿プランと、読み取り専用の準備状況チェック。何もアップロードしません。 | post · inspect |

## コーディングエージェントとメモリ

| コマンド | 内容 | サブコマンド |
| --- | --- | --- |
| `co claude` | 実験的機能：ConnectOnion のセッションコネクタを通して Claude Code を実行します。 | run |
| [`co skills`](/cli/skills) | 既存の SKILL.md ファイルを検索、コピー、一覧、リンクします。作成やベンチマークはしません。 | discover · copy · manifest · list · link |
| [`co sub`](/cli/sub) | 公開スキルをフォローします。最初に co sub sync <0xaddress> を一度実行し、以後は co sub で保存済みの公開元をすべて更新します。 | sync · list · remove |
| `co announce` | ~/.co/agent.json と SKILL.md の本文（publish:true）をリレーに公開します。 | — |
| [`co rem`](/cli/rem) | 実験的な機能：許可したメールとコーディングセッションから作る、エージェントのメモリです。 | init · investigate · open · list · show · search · start · stop · status · sync · logs · doctor · advanced · scan · map-skills · stub · reflect · reflections · propose · review · abstract · capture · sources · config |

## 開発とテスト

| コマンド | 内容 | サブコマンド |
| --- | --- | --- |
| [`co ai`](/cli/ai) | AI コーディングエージェントを起動するか、プロンプトを 1 回だけ実行します。 | — |
| [`co create`](/cli/create) | 新しいプロジェクトを作成します。 | — |
| [`co copy`](/cli/copy) | 組み込みのツールやプラグインをコピーしてカスタマイズします。 | — |
| [`co audit`](/cli/audit) | CLI がエージェントハーネスに向いているかを調べます。--help ページを実行し、使い方、例、説明のあるフラグ、すべてのサブコマンドにたどり着けるかを採点します。 | — |
| [`co benchmark`](/cli/benchmark) | スキルを編集する前に、評価の基準を書きます。 | list · check |
| [`co eval`](/cli/benchmark) | 実際のエージェントでベンチマークを実行し、採点レポートを確認します。 | run · report · legacy |

## 実行とデプロイ

| コマンド | 内容 | サブコマンド |
| --- | --- | --- |
| [`co deploy`](/deploy) | --to を付けて自分のサーバーにデプロイします。ConnectOnion Cloud は終了しました。 | — |
| [`co server`](/cli/server) | デプロイ先のサーバーを登録、一覧、事前チェックします。 | add · ls · check · new · ssh · fix-key · forget · destroy |
| [`co schedule`](/cli/schedule) | このエージェントの定期作業を .co/schedule.yaml で管理します。表示、チェック、即時実行、一時停止、再開ができます。 | list · check · run · pause · resume |

リンクのないコマンドには、まだガイドがありません。`--help` がリファレンスです。
