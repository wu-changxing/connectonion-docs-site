---
title: "WorkBuddy と WeChat の連携、Mac での履歴の読み方 | ConnectOnion"
description: "Claw を使って WeChat からタスクを頼めます。Mac で自分のチャットを読むために必要なこと、アカウントへのリスク、許可したチャットを REM がどう扱うかも説明します。"
heading: "WorkBuddy と WeChat：タスクを頼む、チャットの履歴を読む"
lead: "Claw を使って WeChat からタスクを頼めます。Mac で自分のチャットを読むために必要なこと、アカウントへのリスク、許可したチャットを REM がどう扱うかも説明します。"
source: "da2f235146a7"
anchors: ["scan-the-qr-code-to-assign-tasks","install-connectonion","check-access-in-your-local-terminal","consider-the-account-risk-before-capturing-missing-keys","check-the-group-and-message-range-yourself","ask-workbuddy-for-a-group-summary","rem-and-wechat","update-notes-on-demand","faq","why-is-wechat-missing-when-i-try-to-add-a-source","why-are-messages-from-my-phone-missing","related"]
---

**WeChat からタスクを頼むには**、WorkBuddy デスクトップ版の Claw（微信助理）で QR コードを読み取ります。この設定は、私たち自身では試していません。このチャンネルから見えるのは、あなたがアシスタントに送ったメッセージだけです。

**すでにあるチャットを読むには**、別のツールが必要です。WorkBuddy に、個人の WeChat の履歴を読む機能は組み込まれていません。第三者の選択肢は、ほとんどが Windows 用の MCP ツールかスキルです。macOS では、WorkBuddy がその Mac でターミナルのコマンドを実行できるなら、読み取り専用の CLI `co wechat` を使える可能性があります。実際に使えるかどうかは、テストしていません。

Python 3.11 以降が必要です。`python3 --version` で確認できます。

## 1. QR コードを読み取ってタスクを頼む

WorkBuddy デスクトップ版で、左下の自分のアイコンをクリックし、Claw の設定を開いて、WeChat のチャンネルを選びます。WeChat でコードを読み取ってください。[Tencent の公開時のチュートリアル](https://ithome.com/0/931/431.htm)は、iOS では WeChat 8.0.70 以降が必要で、ClawBot プラグインは段階的に提供中だとしていました。タスクを頼みたいだけなら、ここまでで完了です。

## 2. ConnectOnion をインストールする

チャットの履歴を読むには、自分の Mac で WeChat にサインインします。`co wechat` は、Mac 版 WeChat の自分のチャットをターミナルから読みます。できるのは、一覧、閲覧、検索、連絡先の検索です。読み取り専用で、送信、返信、削除はできません。動くのは macOS だけです。読めるのは、この Mac に保存されているメッセージだけです。エージェントが読んだ文章は、そのエージェントが使うモデルに送られます。共有する許可を得ているものだけを選んでください。

```bash
pip install connectonion
```

## 3. ローカルのターミナルでアクセスを確認する

先に、REM を含めて [co init が設定する内容](/cli/init)を確認してください。「システム設定」→「プライバシーとセキュリティ」→「フルディスクアクセス」で、ターミナルをオンにします。`doctor` で、アクセスと保存済みの鍵を確認します。

```bash
co init
co skills link
co wechat doctor
```

## 4. 足りない鍵を取得する前に、アカウントへのリスクを検討する

鍵の取得では、WeChat を終了し、署名し直した一時的なコピーを実行します。この方法は Tencent のサポート対象外で、利用規約で禁止されている可能性があります。先に[アカウントへのリスクの詳細](/guides/claude-code-wechat)を読んでください。リスクを受け入れる場合は、画面の案内に従い、スマートフォンでそのコピーにサインインします。スマートフォンから履歴を移した後は、もう一度鍵の取得が必要になることがあります。

```bash
co wechat key capture
```

## 5. グループとメッセージの範囲を自分で確かめる

コマンドは 1 つずつ実行してください。最近のチャットを一覧にし、1 をグループの番号に置き換えて、直近 50 件のメッセージを読みます。番号は 15 分間使えます。最後のコマンドは、すべてのチャットから「合同」（契約）を検索します。1 つのグループだけにとどめたいときは、実行しないでください。

```bash
co wechat
co wechat read 1 --limit 50
co wechat search 合同
```

## 6. WorkBuddy にグループの要約を頼む

WorkBuddy がこの Mac でコマンドを実行できるなら、次のように頼んでみてください。「Contract Review グループの直近 50 件のメッセージだけを読んで。合意した修正、担当者、期限を一覧にして。メッセージの時刻を付け、足りない情報は未確認と書いて」。実行できない場合は、自分で出力を確認し、共有を許可された、伏せ字済みの抜粋だけを渡してください。

## 7. REM と WeChat

実験的な機能の [REM](https://rem.openonion.ai/zh/)（`co rem`）は、WeChat を情報源の一つとして使い、連絡先ごとにページを作ります。夜間か、頼まれたときに、許可されたチャットを読み、元のメッセージへの参照を付けたメモをローカルに保存します。対象になるグループは、あなたが明示的に選んで承認したものだけで、メッセージは、この Mac に同期されたものだけです。

先に情報源を確認してください。WeChat がすでに承認されていれば、2 つ目のコマンドで、処理を待っているメッセージのメタデータをプレビューできます。プレビューは、メッセージの本文を読まず、モデルを呼び出さず、メモも書きません。

```bash
co rem sources
co rem collect --source wechat --dry-run
```

## 8. 必要なときにメモを更新する

許可の内容を確認したら、一晩分の処理を実行します。これは、WeChat 以外の承認済みの情報源も処理し、設定されたモデルを呼び出し、メモを保存します。

```bash
co rem catchup --nights 1
```

## FAQ

### 情報源を追加しようとしても WeChat が見つからないのはなぜですか？

REM のコマンドは、バージョンによって違います。確認した `co rem sources --help` の出力には WeChat がありますが、`co rem sources add --help` にはありません。インストール済みのバージョンで、対応する情報源と承認の選択肢を確認してください。

### スマートフォンのメッセージが見つからないのはなぜですか？

メッセージが Mac 版 WeChat に同期されているかを確認してください。履歴を移した後は、[WeChat CLI のリファレンス](/cli/wechat)を見ながら、鍵のない新しいデータベースがないかを確認します。

## 関連ページ

- [WeChat と AI エージェントを連携する方法](/guides/wechat-ai-agent)
- [Claude Code や Codex で WeChat を読む](/guides/claude-code-wechat)
- [REM コマンドのリファレンス](/cli/rem)

更新日 2026-12-23。コマンドは ConnectOnion のドキュメントと REM のヘルプに照らして確認しました。WorkBuddy の QR コードでの接続と、ローカルでのコマンドの実行はテストしていません。
