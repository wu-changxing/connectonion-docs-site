---
title: "WhatsApp CLI：Linux・Mac のターミナルからメッセージを送る | ConnectOnion"
description: "co whatsapp を使って、Linux や Mac のターミナルから WhatsApp のメッセージやファイルを送る方法。公式 Cloud API との違いとアカウント凍結のリスクも説明します。"
heading: "コマンドラインから WhatsApp メッセージを送る方法"
lead: "co whatsapp send で、リンク済みの WhatsApp 番号からメッセージを送れます。"
source: "8cc0e831f71b"
anchors: ["1-choose-the-account", "2-install", "3-link-the-dedicated-number", "4-check-the-recipient", "5-send-text-a-photo-or-a-file", "6-send-to-a-group-by-name-preview-199a12-only", "faq", "can-i-use-my-personal-number", "does-the-phone-have-to-stay-on", "can-i-message-many-people", "can-claude-code-or-another-ai-agent-send-these-messages", "what-was-checked-for-this-guide", "related"]
---

**アカウント凍結のリスク：** `co whatsapp` は、WhatsApp Web と同じ仕組みでパソコンをリンクする非公式のクライアントで、neonize と whatsmeow を使用しています。この使い方は WhatsApp の規約の対象外です。通常のアカウントを自動操作すると Business Messaging Policy に違反し、Meta によって番号が凍結されます。**必ず専用の番号を使ってください。** 顧客への連絡には、Meta の WhatsApp Cloud API を使ってください。

## 1. 送り方を選ぶ

| | `co whatsapp` | WhatsApp Cloud API |
|---|---|---|
| 番号 | QR コードでリンクする専用番号 | Meta に登録したビジネス番号 |
| 人が作成したグループ | 送信できる | 参加できない |
| 相手への最初のメッセージ | 自由なテキスト | Meta が承認したテンプレート |
| WhatsApp の規約上の扱い | 対象外、凍結のリスクあり | 公式にサポート |

## 2. インストール

Linux では、2 行目を `sudo apt install libmagic1` に置き換えてください。

```bash
pip install 'connectonion[whatsapp]'
brew install libmagic
```

ConnectOnion の初期化が必要な場合は `co init --no-host --no-rem` を実行します。オプションなしの `co init` は、バックグラウンドの Host と REM ノートブックも作成します。Host だけを省くには `--no-host`、REM だけを省くには `--no-rem` を付けます。

## 3. 専用番号をリンクする

スマートフォンの WhatsApp で「リンク済みデバイス」を開き、デバイスのリンクを選んで QR コードを読み取ります。画面を直接見られない場合は、専用番号を付けて `--phone` を実行し、ペアリングコードを使います。リスナーは起動したままにして、別のターミナルで次に進んでください。

```bash
co whatsapp listen
# または
co whatsapp listen --phone +61412345678
```

## 4. 送信先の番号を確認する

次のコマンドで、その番号が WhatsApp に登録されているか確認できます。相手に通知は届きません。

```bash
co whatsapp lookup +61412345678
```

## 5. テキスト、写真、ファイルを送る

以下の送信コマンドは、実行すると確認なしですぐに送信し、新しいメッセージの ID を表示します。送信先には、国番号付きの電話番号、保存済みの連絡先名、チャット ID のいずれかを指定します。グループの場合は `co whatsapp chats` で、`@g.us` で終わる ID を確認してください。表示されるのは、この受信トレイで確認されたチャットです。

```bash
co whatsapp chats
co whatsapp send +61412345678 "バックアップが完了しました"
co whatsapp send 1203630000000@g.us "バックアップが完了しました"
co whatsapp send +61412345678 --file report.pdf
co whatsapp send +61412345678 --image chart.png "今日のグラフ"
```

`--file` では 100 MB までの文書を、`--image` では 16 MB までの JPEG、PNG、WebP 画像を送れます。Markdown として解釈させたくない場合は `--plain` を付けます。送信先だけを指定すると、標準入力の内容を本文として送るので、スクリプトから通知を渡せます。自動実行する場合は確認済みの送信先を固定し、ジョブの失敗や再実行で不要な通知が送られないようにしてください。

```bash
echo "デプロイが完了しました" | co whatsapp send 1203630000000@g.us
```

## 6. グループ名で送る（プレビュー版 1.9.9a12 のみ）

グループ名を指定した送信は、**プレビュー版**（1.9.9a12 で確認）だけの機能です。安定版 1.9.8.post1 では、上の手順どおりグループのチャット ID を使います。プレビュー版は別の Python 環境にインストールしてください。

```bash
pip install --pre 'connectonion[whatsapp]'
co whatsapp group ls --search onboarding
co whatsapp send "Acme onboarding" "資料の準備ができました"
```

そのほかのコマンドは、[安定版のコマンド一覧](/ja/cli/whatsapp#stable-commands-198post1)にあります。

## よくある質問

### 個人の番号を使ってもいいですか？

専用の番号を使ってください。リンク済みデバイスからはその番号のすべてのチャットが見え、Meta に番号を凍結されることもあります。

### スマートフォンの電源は入れておく必要がありますか？

WhatsApp Web と同じく、アカウントの本体はスマートフォンです。リンクが期限切れにならないよう、ときどきスマートフォンで WhatsApp を開いてください。

### たくさんの人に一斉送信できますか？

一斉送信には Cloud API を使い、受信に同意した顧客にだけ送ってください。

### Claude Code などの AI エージェントからも送れますか？

送れます。[Claude Code と WhatsApp](/guides/claude-code-whatsapp)（英語）では、返信の下書きを作り、承認してから送る設定を説明しています。ほかのエージェントについては、[AI エージェントと WhatsApp を接続する](/ja/guides/ai-agent-whatsapp)をご覧ください。

### このガイドでは何を確認しましたか？

Linux で、安定版 1.9.8.post1 とプレビュー版 1.9.9a12 のヘルプを確認しました。WhatsApp アカウントのリンクと、実際のメッセージ送信は行っていません。

## 関連ページ

- [WhatsApp CLI リファレンス](/ja/cli/whatsapp)
- [Claude Code と WhatsApp](/guides/claude-code-whatsapp)
- [AI エージェントと WhatsApp を接続する](/ja/guides/ai-agent-whatsapp)
