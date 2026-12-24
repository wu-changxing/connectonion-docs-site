---
title: "OpenAI Skydive と CLI の比較：アプリ自動化のトークン消費"
description: "デスクトップのライブ映像と、絞り込んだコマンドの結果を比べます。Gmail の例を試し、画面で Skydive に指示するか、チーム用にスクリプトを保存するかを判断できます。"
heading: "Skydive と CLI の比較：モデルは何を見る必要がある？"
lead: "デスクトップのライブ映像と、絞り込んだコマンドの結果を比べます。Gmail の例を試し、画面で Skydive に指示するか、チーム用にスクリプトを保存するかを判断できます。"
source: "928f1b0ce921"
anchors: ["skydive-vs-command-line-where-the-tokens-go","give-a-coding-agent-access-to-the-apps-it-needs","build-the-recurring-workflow-at-the-command-line","faq","what-is-openai-skydive","how-to-use-skydive-with-someone-supervising","what-are-the-skydive-alternatives-for-app-automation","skydive-vs-codex-or-skydive-vs-claude-for-inbox-work","skydive-vs-muse-or-skydive-vs-duet-for-a-team-workflow","how-do-skydive-pricing-and-usage-limits-work","is-the-command-line-cheaper-in-tokens-than-computer-use","related"]
---

最新の未読メールを確認したいとします。コマンドなら、モデルが見る前に、結果を受信トレイの 1 件に絞れます。プロンプトに入るものをこうして制御できるので、繰り返しの作業でトークンを節約するなら、私たちはまず CLI を選びます。レイアウトを見ながら調整する必要があるなら、画面そのものが役立つコンテキストになります。

## 1. Skydive とコマンドライン：トークンはどこで使われるか

[OpenAI の説明](https://openai.com/index/meet-skydive/)によると、Skydive は、クリックや入力をしている間も、デスクトップ全体のライブ映像をモデルに送り続けます。音声を使うと、音声のトークンも加わります。Pro と Business Premium では、Skydive は ChatGPT Work や Codex と共通の利用枠を使います。[バックグラウンドでの聞き取りは、無音の間も利用量に数えられます](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows)。この利用枠からわかるのは、いつ上限に達しそうかです。受信トレイを一度調べるのに何トークンかかるかはわかりません。

シェルがあれば、モデルが書くのは短いコマンドだけです。検索、並べ替え、不要な行の削除は、モデルが結果を見る前にコンピュータ側でできます。[ConnectOnion をインストール](/quickstart)した Unix シェルで試してみてください。次の例はコマンドの一覧を検索するもので、受信トレイは開きません。エージェントに返るのは、次の 1 行だけのはずです。`co gmail inbox List recent inbox emails, numbered for read/reply.`

```bash
co commands | grep '^co gmail inbox '
```

## 2. コーディングエージェントに必要なアプリを使わせる

シェルだけでは受信トレイを読めません。[Gmail を連携](/guides/claude-code-gmail)すると、同じエージェントが `co gmail inbox --unread -n 1` で未読を 1 件だけ取得できます。返ってくるのは、多くてもメール 1 件分の項目と一覧の情報です。関係がありそうなら、[Gmail CLI](/cli/gmail) で ID を指定してそのメールを読みます。そうでなければ、本文はプロンプトに入りません。

アカウントで許されている中から、範囲が最も狭いコマンドを選んでください。

| 作業 | コマンドとアクセス範囲 |
| --- | --- |
| ファイルを探す、その日の会議を確認する | [`co gdrive search invoice`](/guides/claude-code-google-drive) はファイル名を検索します。[`co gcalendar today`](/guides/claude-code-google-calendar) は今日の予定を一覧にします。 |
| ボットの受信トレイを確認する | [`co feishu`](/guides/claude-code-feishu) と `co lark` は[公式のボット SDK](https://github.com/larksuite/oapi-sdk-python) を使い、設定したボットを通じて動きます。 |
| ローカルのチャットを読む | [`co wechat`](/guides/claude-code-wechat) は macOS 専用で、読み取り専用です。チャットの一覧、閲覧、検索、連絡先の検索ができます。送信、返信、削除はできません。 |
| WhatsApp の受信トレイをリンクする | [`co whatsapp`](/guides/ai-agent-whatsapp) はコンパニオンデバイスをリンクします。専用の番号を使ってください。メッセージを自動化する前に、[WhatsApp Business Messaging Policy](https://business.whatsapp.com/policy) を確認してください。違反すると、利用できなくなることがあります。 |

## 3. 繰り返しのワークフローをコマンドラインで作る

卸売業者を担当するフォワードデプロイドエンジニア（FDE）なら、事務担当者がメールで届いた注文を社内の ERP と照合する様子を見るところから始めるかもしれません。ERP に API も CLI もなければ、担当者が見守る中で Skydive を試します。担当者は、どの注文が訂正なのかを示し、変更される前に止めることができます。

毎日の実行には、承認された社内のデータソースに対する、読み取り専用の注文照会を作ります。注文 ID を渡すと、ステータスを返すものです。CLI がエンジニアリングの標準と呼べる理由は、ここにあります。

- **アトミック。** 注文の照会を、受信トレイの検索とは別にテストします。
- **トークンの消費がごくわずか。** 記録はローカルで照合し、モデルには食い違いだけを見せます。
- **`--help` がそのままプロンプト。** エージェントは、必要になったときに引数と例を調べられます。
- **CLI そのものが実行可能なコード。** テスト済みのコマンドをスクリプトに保存します。差分をレビューし、バージョン管理し、内容がわかっている注文で再実行し、定期実行に組み込みます。

ライブのセッションでの一連のクリックは、次のエンジニアに実行できる手順を残しません。リポジトリに入れたスクリプトなら、例外を再現し、照合のルールを 1 か所で変えられます。

## FAQ

### OpenAI Skydive とは何ですか？

[Mac と Windows 向けの ChatGPT のデスクトップインターフェース](https://learn.chatgpt.com/docs/features/skydive)です。Skydive がアプリを操作している間、話しかけたり入力したりして、様子を見ながら指示できます。

### 人が見守りながら Skydive を使うには？

ChatGPT を更新し、プロフィールの横にある Skydive を選び、権限の確認に従います。クリックを頼む前に、書き出しのボタンがどこにあるかを示すよう頼んでみてください。Stop を選ぶとタスクが終わります。アカウントとシステムの要件は、[OpenAI の設定手順](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows)をご覧ください。

### アプリの自動化で Skydive の代わりになるものは？

目的がデータの取得で、オープンソースの代替を探しているなら、[ConnectOnion](https://github.com/openonion/connectonion) がエージェントにシェルコマンドを提供します。上の受信トレイの確認もできます。スライドのどこにグラフを置くかのように、目で見て決める作業では、人が画面を見てください。

### 受信トレイの作業には、Skydive と Codex、Skydive と Claude のどちらを使うべきですか？

定期的な要約なら、[Codex](/guides/connect-codex-to-apps) や [Claude Code](/guides/connect-claude-code-to-apps) に、関係するメールを返すテスト済みのコマンドを渡します。受信トレイのレイアウトを一度だけ、指示しながら変えたいときは Skydive を選びます。

### チームのワークフローには、Skydive と Muse、Skydive と Duet のどちらがよいですか？

それぞれのツールで、同じ引き継ぎのテストをしてみてください。自分の作業が終わった後、チームメイトが新しい ID で注文の確認を再実行し、モデルに何が入ったかを正確に調べられるでしょうか。それが重要なら、どのアシスタントを使う場合でも、照会はスクリプトに残してください。

### Skydive の料金と利用上限はどうなっていますか？

対象のプランは [OpenAI の利用条件のガイド](https://learn.chatgpt.com/docs/features/skydive)で、共通の利用量とクレジットは[ヘルプセンター](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows)で確認してください。プランに含まれる利用量を使い切った後も、利用できるクレジットがあれば、タスクはそれを使って続けられます。

### コマンドラインは、コンピュータ操作（computer use）よりトークンを節約できますか？

節約できることがあります。ローカルで絞り込めば、関係のないデータはプロンプトに入りません。メールボックス全体をコンテキストに流し込むと、その利点がなくなることもあります。この作業について、トークン数を実測して比べたデータはありません。

## 関連ページ

- [CLI と MCP の比較](/guides/cli-vs-mcp)
- [エージェント CLI ハーネスとは？](/guides/what-is-an-agent-cli-harness)

更新日 2026-12-23。コマンドは ConnectOnion 1.9.8 と照合しています。コマンド一覧の例は、アカウントを連携しなくても動きます。
