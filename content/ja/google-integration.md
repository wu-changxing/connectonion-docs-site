---
title: "Google 連携：Gmail・ドライブ・カレンダー | ConnectOnion"
description: "AI エージェントから Gmail でメールを送り、カレンダーの予定を読めます。設定は 30 秒です。ConnectOnion での Google 連携を、Python の例と設定方法とあわせて説明します。"
heading: "手元に保存する Google ログインは 1 つだけ"
source: "5e24cf5790c7"
anchors: ["connect-and-choose-a-tool","credentials-stay-on-this-computer","review-before-writing","upgrade-and-recover"]
---

Gmail、ドライブ、カレンダー、YouTube は、1 回の同意手続きと、手元に保存した 1 つのログインを共有します。

ConnectOnion 1.8.3 で使えます。一度アップグレードすれば、手元の Google ログインを使い回せます。

## 連携してツールを選ぶ

```bash
co auth
co auth google
co gmail inbox
co gdrive list
co gcalendar list
co youtube channel
```

| CLI | Python | デフォルトのスコープ |
| --- | --- | --- |
| [co gmail](/cli/gmail) | Gmail | gmail.readonly, gmail.send, gmail.modify |
| [co gdrive](/cli/gdrive) | GDrive | drive |
| [co gcalendar](/cli/gcalendar.md) | GoogleCalendar | calendar |
| [co youtube](/cli/youtube.md) | YouTube | youtube |

本人確認のために、userinfo.email と userinfo.profile も要求します。どれも対応サービスに対する広い権限ですが、すべての Google API に及ぶわけではありません。実際に許可されたスコープが保存され、拒否された権限があるものとして扱われることはありません。

```bash
co auth google --scopes youtube.readonly
```

## 認証情報はこのコンピュータに残る

CLI は、一時的な鍵とループバックのコールバックを作ります。ブローカーは Google のコードを交換し、認証情報一式をその鍵で暗号化して、CLI に直接送ります。Google の認証情報の行やスコープの列がデータベースに書き込まれることはありません。

アクセストークン、リフレッシュトークン、有効期限、スコープ、アカウントのメールアドレスは、~/.co/keys.env または AGENT_CONFIG_PATH/keys.env に、所有者だけが読み書きできる権限で保存されます。プロジェクトに .env があれば、それも更新されます。途中でキャンセルしても、以前のログインはそのまま残ります。

更新時には、手元のリフレッシュトークンを TLS 経由でステートレスなブローカーに送ります。Google アプリケーションのシークレットはサーバー側に置かれたままです。ユーザーのトークンがサーバーに存在するのは交換中の一時だけで、認証情報として残ることはありません。コンテンツのリクエストは、コンピュータから Google に直接送られます。

## 書き込む前に確認する

カレンダーの変更は、--yes を付けるまで手元でのプレビューにとどまります。YouTube へのアップロードとメタデータの編集には、プレビューのダイジェストを正確に --confirm で指定する必要があります。Gmail の下書きの送信では確認を求められます。Gmail の直接の送信と返信、ドライブへの書き込みはすぐに実行されるので、承認された操作のときだけ呼び出してください。

カレンダーはメインのカレンダーを使います。空き時間の対象は 09:00–17:00 UTC で、ほかの参加者の予定は含みません。YouTube で読み取るのはメタデータで、動画の本体ではありません。同意したからといって、アップロードの承認、処理、割り当てが保証されるわけではありません。TikTok は含まれません。

## アップグレードと復旧

ブローカーを使うには、ローカルトークンに対応した CLI が必要です。ポーリングを使う古いクライアントや、本文なしで更新する古いクライアントは、アップグレードしてください。既存のデータベースの行には手を付けず、移行もリセットもしません。手元にある既存のリフレッシュトークンは引き続き使えます。

```bash
co status
co auth google
```

ブラウザと CLI は同じコンピュータで使ってください。同意の待ち時間は最大 5 分です。トークンのファイルを決して表示しないでください。連携を取り消すには、Google アカウントの権限設定を使い、手元の GOOGLE_* の項目を削除します。ダッシュボードから、このコンピュータの認証情報を消すことはできません。
