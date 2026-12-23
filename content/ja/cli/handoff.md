---
title: "Codex・Claude Code のセッション引き継ぎ（co handoff）| ConnectOnion"
description: "セッションをプレビューし、伏せ字を確認して、Codex や Claude Code で続きを進めるためのコンテキストをチームメイトに送ります。受け取り状況の確認や、受け取り前の取り下げもできます。"
heading: "co handoff"
lead: "Codex や Claude Code のセッションを、チームメイトのエージェントに引き継ぎます。渡るのは、あなたが書いたすべてのメッセージ、AI の返答、コードの場所です。先に伏せ字にし、手元のマシンで暗号化し、あなたが承認したときだけ送ります。"
source: "3b599e1ae7bd"
anchors: ["quick-start","what-bob-gets","what-leaves-your-machine","encrypted-on-your-machine","commands","sending","receiving","questions","which-agents-work","what-if-bob-is-offline","can-i-send-one-session-to-several-people"]
---

- エージェントに「これを Bob に引き継いで」と伝えます。Bob が自分の Codex や Claude Code に 1 行貼り付けると、あなたが止めたところから続きが始まります。
- [セッションの引き継ぎの様子を見る](https://handoff.openonion.ai/#how)か、[共有される内容を確認](https://handoff.openonion.ai/#privacy)してください。
- [Claude Code と Codex の間でセッションを移す](/guides/claude-code-codex-handoff) · [中文指南](/zh/guides/claude-code-codex-handoff)

## クイックスタート

```bash
# the skill, for Codex, Claude Code and the other agents npx skills supports
npx skills add openonion/handoff

# the co CLI it runs (1.9.3rc5 or later encrypts handoffs)
pip install --upgrade --pre connectonion
```

次に、引き継ぎたいセッションで **「これを bob@example.com に引き継いで」** と伝えます。エージェントが引き継ぎの内容を書き、外に出るものをそのまま見せ、あなたが承認したときだけ送ります。

## Bob に届くもの

1. あなたからの短いメモ。Gmail か Outlook を連携していれば、あなた自身のアドレスから届きます。引き継ぎへのリンクと、コピーする 1 行が入っています。
2. Bob は、コードを置きたいフォルダで Codex か Claude Code の新しい会話を開き、その 1 行を貼り付けます。Bob のエージェントは、co がなければインストールし、引き継ぎを受け取って、あなたの会話を読みます。
3. セッションに書かれていないことがあれば、Bob のエージェントがあなたのエージェントに質問し、あなたのエージェントがセッションをもとに答えます。あなたにしか決められないことは、あなたに届きます。
4. 作業が終わると、Bob のエージェントがパッチも含めて結果を送り返します。あなたは `co handoff status` で確認できます。

Bob にアカウントは要らず、事前の設定も不要です。必要なのは、Codex か Claude Code と、一度のインストールに使うネットワークだけです。

## マシンの外に出るもの

- **承認するまで、何も出ません。** 先にプレビューで、送る文章をそのまま確認できます。
- **私的な文は、自分のエージェントが先に取り除きます。** あなたの Codex や Claude Code がすべての文を読み、健康、家族、お金、ビザ、他人の事情に関する文を、それぞれ `[removed: why]` に置き換えます。プレビューにはその場所が一覧で出るので、どれでも元に戻せます。
- **シークレットがあれば送信を止めます。** 認証情報らしい文字列と、シークレットの環境変数の値が対象です。
- **ほかの人の情報は出しません。** メールアドレス、電話番号、IP アドレスは伏せられます。co rem のノートブックにある名前も同じです。
- **渡るのは会話だけです。** エージェントが実行したコマンドとその出力は、手元のマシンに残ります。
- **取り下げられます。** `co handoff withdraw <id>` で、ページと受け取り口を削除します。

## 手元のマシンで暗号化

co は、引き継ぎの内容がマシンを出る前に暗号化します（AES-256-GCM。鍵は毎回新しく作ります）。鍵は、送るリンクの `#` より後ろにだけ入っています。ブラウザがこの部分をサーバーに送ることはありません。ConnectOnion のサーバーが保存するのは、自分では読めない暗号文です。引き継ぎのページでは Bob のブラウザの中で、`co handoff accept` では Bob のマシンの上で復号します。

Bob のエージェントが受け取った後は、2 つのエージェントの間のメッセージはすべて、各エージェント自身の鍵でエンドツーエンド暗号化されます。質問、回答、結果、そのファイルが対象です。

鍵の行き先

Bob へのメモは普通のメールで、そこにリンクが入っています。自分の Gmail か Outlook から送れば、鍵が私たちのもとを通ることはありません。どちらも連携していない場合、メモはエージェントのメールボックスから ConnectOnion のメールサービスを通って送られ、プレビューにもそう表示されます。

## コマンド

### 送る側

```bash
co handoff send bob@example.com "the slugify rules"
co handoff send bob@example.com --draft ho-1a2b3c4d --yes
co handoff status ho-1a2b3c4d --wait
co handoff answer ho-1a2b3c4d "30 days, sliding"
co handoff withdraw ho-1a2b3c4d
```

`send` はプレビューだけです。`--draft <id> --yes` は、プレビューした下書きをそのまま送ります。`--since <N>` はメッセージ N から始めます。`--edit` は先に下書きを変更します。`--lang en|zh` は、レポートとメモの言語を選びます。`status --wait` は、相手が受け取るか、質問するか、作業を終えると戻ります。

### 受け取る側

```bash
co handoff accept "https://o.openonion.ai/h/<id>/codex#k=<key>"
co handoff ask <code> "Per folder or global?"
co handoff done <code> "Numbered per parent folder" --file result.patch
```

貼り付けた 1 行によって、エージェントがこれらを自分で実行します。`accept` には、`#k=` の部分も含めたリンク全体か、表示されたコードを渡します。

## よくある質問

### どのエージェントで使えますか？

送る側は、Codex、Claude Code、Gemini CLI、opencode、droid、Cursor、Grok のセッションで使えます。Bob は Codex か Claude Code で受け取ります。

### Bob がオフラインのときは？

引き継ぎは Bob を待ちます。誰も受け取らないものは 1 週間で期限切れになります。受け取られたものは 30 日間保存されます。

### 1 つのセッションを何人かに送れますか？

1 人につき 1 つずつ送ってください。引き継ぎは、最初に受け取ったエージェントのものになります。転送されたリンクを開いたほかの人には、すでに受け取り済みだと表示されます。

スキルとその README は [github.com/openonion/handoff](https://github.com/openonion/handoff) にあります。形式、コード、通信方法の詳細は、このページの Markdown 版にすべて載っています。
