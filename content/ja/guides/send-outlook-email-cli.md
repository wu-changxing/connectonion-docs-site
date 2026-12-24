---
title: "Outlook メールをコマンドラインから送信する方法 | ConnectOnion"
description: "co auth microsoft でサインインし、co outlook で送信、下書き、送信予約、返信ができます。AI エージェントも同じコマンドを使います。自分で送りたいときは、まず --draft を付けてください。"
heading: "CLI や AI エージェントから Outlook メールを送る方法"
lead: "co auth microsoft でサインインし、co outlook で送信、下書き、送信予約、返信ができます。AI エージェントも同じコマンドを使います。自分で送りたいときは、まず --draft を付けてください。"
source: "5575ffe9d4b5"
anchors: ["install-co-and-sign-in","send-a-message","save-a-draft-instead","schedule-or-cancel","reply-in-the-thread","let-an-agent-draft-and-keep-send-behind-approval","faq","how-do-i-send-outlook-email-from-the-terminal","can-an-ai-agent-send-the-mail","how-do-i-send-a-saved-draft","does-a-personal-outlookcom-account-work","related"]
---

`co auth microsoft` を実行し、次に宛先、件名、本文を付けて `co outlook send` を実行します。`--draft` を付けると、送信せずに Outlook の下書きフォルダに保存します。`--at` は送信を予約します。`co outlook reply` はスレッドの中で返信します。ターミナルのコマンドを実行できる AI エージェントも、同じコマンドを使います。`--draft` を付けない `co outlook send` は、あなたの名前で送信します。

Python 3.11 以降が必要です。`python3 --version` で確認できます。

## 1. co をインストールしてサインインする

`--core` が求めるのは、メール、予定表、連絡先、ユーザー（people）の権限だけです。すべてのサインインでは、OneNote、OneDrive、Teams、To Do の権限も求めます。下書きや送信予約したメールを送るには、`co auth microsoft` で許可する Mail.ReadWrite スコープが必要です。

```bash
pip install connectonion
co init
co auth microsoft --core
```

## 2. メールを送る

宛先、件名、本文の 3 つの引数はすべて必須です。`--cc` と `--bcc` には、アドレスをカンマ区切りで渡します。`--attach` は繰り返し指定できます。Graph の送信の上限は、添付ファイルの合計で約 3 MB です。

```bash
co outlook send bob@example.com "Subject line" "Body text"
co outlook send bob@example.com "Report" "See attached." --attach report.pdf
```

## 3. 送らずに下書きを保存する

`--draft` は、メールを Outlook の下書きフォルダに入れ、リンクを表示します。このコマンドで送信されることはありません。`--draft` と `--at` を一緒に使うと拒否されます。下書きを一覧にし、`co outlook drafts` に出た番号で送信か削除をします。

```bash
co outlook send bob@example.com "Intro" "Draft for me to edit" --draft
co outlook drafts
co outlook send-draft 1
co outlook delete-draft 2
```

## 4. 送信を予約する、取り消す

`--at` には、`+30m`、`+2h`、または UTC の ISO 形式の時刻を指定できます。メールは、あなたが取り消すか Exchange が送信するまで、送信予約の一覧で待機します。

```bash
co outlook send bob@example.com "Reminder" "Standup in 30." --at +30m
co outlook scheduled
co outlook cancel 1
```

## 5. スレッドの中で返信する

行番号を使うには、`inbox` か `search` に表示された一覧の ID が必要です。`--all` は、元の To と Cc の全員に返信します。`reply --draft` は、返信を送信せずに残します。

```bash
co outlook inbox
co outlook reply 3 "Sounds good, see you then." --listing <listing-id>
co outlook reply 3 "Draft reply" --listing <listing-id> --draft
```

## 6. エージェントには下書きを任せ、送信は承認制にする

エージェントには、`--draft` を使い、コマンドを見せるように頼みます。長い本文は `-` として渡すと、コマンドが標準入力から読み取ります。例：`co outlook send alice@example.com "Weekly update" - < body.txt`。

## FAQ

### ターミナルから Outlook メールを送るには？

`co auth microsoft` を実行した後、宛先、件名、本文を付けて `co outlook send` を実行します。`--draft` か `--at` を付けない限り、すぐに送信されます。

### AI エージェントがメールを送れますか？

はい。`co outlook send` を実行できれば送れます。メールは、サインイン中のアカウントから送信されます。文面を確認するまでは、`--draft` を使うことをおすすめします。

### 保存した下書きを送るには？

`co outlook drafts` は、未送信の下書きを一覧にします。`co outlook send-draft 1` は、下書き 1 を、今 Outlook にある内容のまま送信します。その下書きの送信を予約するには、`--at +2h` を付けます。

### 個人の Outlook.com アカウントでも使えますか？

はい、メールは使えます。例外は Teams 会議で、職場または学校のアカウントが必要です。[Outlook のガイド](/guides/claude-code-outlook)をご覧ください。

## 関連ページ

- [Claude Code や Codex と Outlook を連携する](/guides/claude-code-outlook)
- [co outlook リファレンス](/cli/outlook)
- [AI エージェントと Gmail・Outlook を連携する](/guides/ai-agent-gmail)
- [中文版：命令行发送 Outlook 邮件](/zh/guides/send-outlook-email-cli)

更新日 2026-12-23。コマンドは public/cli/outlook.md と、このサイトの Outlook のガイドに照らして確認しました。このページのために、実際のメールを送信してはいません。
