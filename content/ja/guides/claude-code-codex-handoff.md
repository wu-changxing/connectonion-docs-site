---
title: "Claude Code と Codex のセッション引き継ぎ・共有 | ConnectOnion"
description: "Codex のセッションを Claude Code へ、またはその逆へ引き継げます。伏せ字済みの下書きを確認し、自分かチームメイトに送り、プロジェクトのフォルダで再開します。"
heading: "Claude Code と Codex の間でセッションを移す、チームメイトと共有する"
lead: "Codex のセッションを Claude Code へ、またはその逆へ引き継げます。伏せ字済みの下書きを確認し、自分かチームメイトに送り、プロジェクトのフォルダで再開します。"
source: "380bf72224ee"
anchors: ["install-the-skill-and-cli","preview-the-session-in-the-project-folder","check-the-redactions-and-approve-the-exact-draft","paste-the-line-and-resume-the-conversation","ask-a-question-or-return-the-result","protect-the-handoff-link","faq","can-i-import-a-codex-session-into-claude-code-on-another-computer","how-do-i-share-a-claude-code-session-with-a-colleague","can-i-export-a-claude-code-conversation-to-markdown","related"]
---

**Codex のセッションを Claude Code で続けるには、自分宛てに送ります。** 伏せ字済みの下書きを確認して承認し、`send` が表示する 1 行を、同じプロジェクトのフォルダで開いた Claude Code の新しい会話に貼り付けます。逆の場合は、Claude Code から始めて Codex に貼り付けます。実験的な機能である `co handoff` は、1 台のマシンの中でも[暗号化された引き継ぎサービス](https://handoff.openonion.ai)を使います。オフラインでの読み込みはできません。

Python 3.11 以降が必要です。`python3 --version` で確認できます。

## 1. スキルと CLI をインストールする

コーディングエージェントに [handoff スキル](https://github.com/openonion/handoff)をインストールし、ConnectOnion の CLI を更新します。この pip コマンドはプレリリース版も許可します。受け取る側には、ネットワーク接続と、Codex か Claude Code が必要です。

```bash
npx skills add openonion/handoff
pip install --upgrade --pre connectonion
```

## 2. プロジェクトのフォルダでセッションをプレビューする

元のセッションで「[bob@example.com](mailto:bob@example.com) への引き継ぎを準備して、プレビューを見せて」と頼みます。自分宛てに送るなら、下のターミナルの例を使えます。`you@example.com` は、自分のメールアドレスか保存済みの連絡先に置き換えてください。宛先は必須で、`0x` で始まる完全なエージェントのアドレスも指定できます。

Claude Code から始めるときは、代わりに `--agent claude` を使います。`--agent` を付けなければ、co はこのフォルダで最も新しい対応セッションを選びます。以前のセッションを選ぶには、`--session` に ID かパスを指定します。

```bash
co handoff send you@example.com "Continue the slugify tests in Claude Code" --agent codex
```

## 3. 伏せ字を確認し、その下書きを承認する

最初のコマンドはプレビューだけです。宛先、自分のメッセージ、引用された返答（長いものは短縮されることがあります）、レポート、コードの場所、添付される変更を確認してください。直すときは、`--edit` を付けてもう一度プレビューします。未プッシュのコミットとコミットしていない変更を除くには、`--no-code` を使います。レポートと通知の言語は、`--lang en` か `--lang zh` だけに対応しています。

内容に納得できたときだけ、同じ宛先を使い、例の ID を確認済みの下書きの ID に置き換えて実行します。送信には `--draft <id> --yes` が必要です。

```bash
co handoff send you@example.com --draft ho-1a2b3c4d --yes
```

## 4. 1 行を貼り付けて会話を再開する

`send` が表示した行か、通知に含まれる行をコピーします。同じフォルダで、もう一方のツールの新しい会話を開いて貼り付けます。チームメイトは、自分のプロジェクトのフォルダを開いてください。エージェントは、プロンプトに含まれるコードを使って `co handoff accept <code>` を実行します。受け取ると、受け取った側のエージェントのアドレスが送信者に伝わります。

Codex ではサイドバーか `/resume` で `Handoff from <sender>: <title>` を探します。Claude Code では `claude --resume` を実行します。会話が見つからないときは、プロジェクトのフォルダで、受け取った引き継ぎの ID を指定して `co handoff thread <id> --agent claude` を実行します。Codex の場合は `--agent codex` を使います。

## 5. 質問する、結果を返す

受け取った側は、プロンプトのコードを使って `co handoff ask <code> "Should we keep underscores?"` や `co handoff done <code> "Added slugify tests"` を実行します。パッチを返すときは `--file result.patch` を付けます。送った側は、引き継ぎの ID を使って `co handoff status <id>` や `co handoff answer <id> "Yes, keep them"` を実行します。

## 6. 引き継ぎのリンクを守る

自動で伏せ字にした後も、プレビューを確認してください。認証情報が見つかると、送信は止まります。ツールの呼び出しとその出力は、手元のマシンに残ります。引き継ぎは手元のマシンで暗号化されますが、通知は普通のメールです。リンクには鍵が含まれているので、リンクも貼り付け用の行も他人に見せないでください。保存期間には限りがあります。期限より前にページを削除して受け取れないようにするには、`co handoff withdraw <id>` を使います。配信済みのメールとダウンロード済みのコピーは残ります。

## FAQ

### Codex のセッションを、別のコンピュータの Claude Code に読み込めますか？

はい。自分宛てに送り、2 台目のコンピュータのプロジェクトのフォルダで、Claude Code に 1 行を貼り付けます。送るときも受け取るときも、それぞれのデバイスがサービスに接続できる必要があります。

### Claude Code のセッションを同僚と共有するには？

同僚のアドレスを指定して `co handoff send bob@example.com "Review the slugify tests" --agent claude` を実行します。プレビューを確認し、同じアドレス宛てにその下書きを承認します。同僚は、Codex か Claude Code に 1 行を貼り付けられます。

### Claude Code の会話を Markdown に書き出せますか？

Markdown に書き出すコマンドはありません。送信せずに、Markdown のプレビューをコピーすることはできます。

## 関連ページ

- [co handoff コマンドのリファレンス](/cli/handoff)

更新日 2026-12-23。コマンドは co 1.9.8a26+rempages.1 のヘルプと照合しています。
