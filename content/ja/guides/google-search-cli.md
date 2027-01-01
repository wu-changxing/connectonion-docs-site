---
title: "Google検索CLI：ターミナルからGoogleで検索する方法"
description: "コーディングエージェントのために、ターミナルからGoogleで検索できます。Google検索に基づくGeminiの回答、Serperの検索結果、無料の代替手段をJSONの例とともに比較します。"
heading: "Google検索CLI：コマンドラインからGoogleで検索する"
lead: "`co search \"python json.dumps indent\" --engine co` を実行すると、ターミナルからGoogle検索を利用できます。GeminiがGoogle検索の結果をもとに回答を作り、引用したページも一緒に返します。`--engine` を省略した場合は、ConnectOnionのデフォルトである `auto` が使われます。このモードでは、設定済みのキーやログイン状態によって、Serper、Brave、DuckDuckGoのいずれかを使うことがあります。"
source: "79573b5fb140"
anchors: ["install-connectonion-and-sign-in", "search-google-from-the-command-line", "compare-the-search-engines", "search-for-free-with-duckduckgo", "use-the-cli-in-claude-code-or-codex", "enterprise-and-forward-deployed-engineering-use", "compare-with-googler-ddgr-and-serpapi", "faq", "is-co-search-an-official-google-tool", "do-i-need-an-api-key", "what-happens-when-my-connectonion-credits-run-out", "does-it-work-on-windows-macos-and-linux", "related"]
---

## ConnectOnionをインストールしてログインする

ConnectOnion 1.9.8.post1にはPython 3.11以降が必要です。安定版をインストールし、OpenOnionにログインしてください。

```bash
pip install connectonion
co auth
co --version
```

サーバーやCIでは、対話形式でログインする代わりに、環境変数 `OPENONION_API_KEY` でOpenOnionの認証情報を渡すこともできます。

## コマンドラインからGoogleで検索する

出典付きの回答が欲しいときは `--engine co` を使います。CLIは検索クエリをOpenOnionの `/api/v1/search` に送り、GeminiがGoogle検索によるグラウンディングを使って回答します。検索のたびにConnectOnionのクレジットが消費され、残高は `co status` で確認できます。返ってくるのはGeminiの回答と引用元のページなので、Googleの検索順位を調べる用途には向きません。

```bash
co search "python json.dumps indent" --engine co -n 2 --json
```

以下は**出力構造の例**です。各フィールドには説明用の仮のテキストを入れています。

```json
{
  "engine": "co",
  "answer": "Gemini's answer based on Google Search.",
  "results": [
    {
      "title": "Title of a cited page",
      "url": "https://docs.python.org/3/library/json.html",
      "snippet": "Passage from the answer that this page supports."
    }
  ],
  "notes": []
}
```

ライブラリ名やエラーメッセージで検索して、Googleのオーガニック検索結果を一覧で取得したい場合は、自分のSerperキーを使います。

```bash
export SERPER_API_KEY="YOUR_SERPER_API_KEY"
co search "python json.dumps indent" --engine serper -n 3 --json
```

`YOUR_SERPER_API_KEY` は、自分のSerperアカウントのキーに置き換えてください。

Serperの**出力構造の例**：

```json
{
  "engine": "serper",
  "answer": "",
  "results": [
    {
      "title": "json: JSON encoder and decoder",
      "url": "https://docs.python.org/3/library/json.html",
      "snippet": "Search result snippet from Google."
    }
  ],
  "notes": []
}
```

JSONのフィールドは、どのエンジンでも共通です。`engine` には実際に応答したエンジンが入り、`answer` に内容が入るのは `co` だけです。`auto` がエラーによって別のエンジンに切り替えた場合、その理由は `notes` に記録されます。`--json` を付けなければ、ターミナルで読みやすいテキスト形式で表示されます。

`--engine` は `-e` と省略できます。`--count`（`-n`）で取得する結果の数を1〜20の範囲で指定でき、デフォルトは10です。`co search` には、ニュース、日付、言語、国、ドメインで絞り込むオプションはありません。詳しくは、ConnectOnionの[AIエージェント向けWeb検索CLI](/ja/cli/search)のリファレンスをご覧ください。

## 検索エンジンの比較

| エンジン | 提供元 | 返される内容 | 認証 | 課金 | 失敗時の切り替え |
| --- | --- | --- | --- | --- | --- |
| `auto`（デフォルト） | Serper、Brave、OpenOnion、DuckDuckGoの順 | 利用可能なエンジンのうち、最初に成功した応答 | SerperとBraveはそれぞれのキーがある場合のみ使用。ログイン済みか `OPENONION_API_KEY` があれば `co` を試す | 実行されたエンジンによる | エラー時は次のエンジンを試し、理由を `notes` に記録（ConnectOnionに未ログインの場合は記録せずにスキップ） |
| `co` | OpenOnion（Google検索でグラウンディングしたGemini） | 生成された回答と引用元のページ | `co auth` または `OPENONION_API_KEY` | 検索ごとにConnectOnionのクレジットを消費 | 切り替えず、失敗時はエラーを返す |
| `serper` | Serper | Googleのオーガニック検索結果 | 自分の `SERPER_API_KEY` | 自分のSerperアカウント | 切り替えず、失敗時はエラーを返す |
| `brave` | Brave Search | BraveのWeb検索結果 | 自分の `BRAVE_API_KEY` | 自分のBrave Search APIアカウント | 切り替えず、失敗時はエラーを返す |
| `ddg` | DuckDuckGo | DuckDuckGoのWeb検索結果 | 不要 | 無料 | 切り替えず、失敗時はエラーを返す |

エラーが発生せずに空の結果リストが返った場合、`auto` はその結果をそのまま採用して終了します。スクリプトで特定の検索サービスを使いたいときは、エンジンを明示してください。明示したエンジンでリクエストが失敗すると、コマンドはエラーで終了します。

## DuckDuckGoで無料検索する

アカウントを作る前でも、DuckDuckGoならCLIを試せます。

```bash
co search "python json.dumps indent" --engine ddg -n 3 --json
```

`ddg` はDuckDuckGoのHTML版検索ページを読み取ります。APIキーもログインも必要ありません。結果にはタイトル、URL、スニペットが含まれ、`answer` は空になります。DuckDuckGoはスクリプトからの検索を制限することがあります。エラーが出たり `results` が空だったりした場合は、1分ほど待ってから再試行してください。結果が空でも終了コードは0なので、リストの中身を確認する必要があります。

## Claude CodeやCodexでCLIを使う

Claude CodeやCodexが使うシェルのPATHに `co` があることを確認したら、エージェントに次のように依頼できます。

```text
Pythonのjson.dumpsにあるindent引数の役割を調べてください。
1. co search --help を実行して、使えるオプションを確認してください。
2. co search "python json.dumps indent" --engine co --json を実行してください。
3. engine と notes フィールドを確認してください。コマンドが失敗した場合や結果がない場合は、知らせてください。
4. 関連性の高いURLを co fetch URL で読み、回答にそのURLを引用してください。
```

`co fetch URL` は公開されているWebページを取得し、Markdownに変換します。

```bash
co fetch https://docs.python.org/3/library/json.html --max-chars 4000
co fetch https://docs.python.org/3/library/json.html --json
co fetch https://docs.python.org/3/library/json.html --prompt "What does indent do?"
```

`--max-chars` は表示するページ本文の最大文字数で、デフォルトは20000です。`--json` を付けると、`url`、`status`、`content_type`、`title`、`markdown`、`redirect` が返されます。ページの内容について小型モデルに質問したい場合は、`--json` を付けずに `--prompt` または `-p` を使います。この操作ではConnectOnionのクレジットを消費します。別のサイトにリダイレクトされた場合、`co fetch` は移動先のURLを表示するので、取得するかどうかを判断できます。JavaScriptが必要なページは `co browser` で開けます。プライベートアドレスとローカルアドレスへのアクセスは拒否されます。

コマンドはそれぞれ一つの役割だけを担当し、`co search` が情報源を探し、`co fetch` がその中の一つのページを読みます。エージェントは `--help` の出力をプロンプトとして読み、使い方を把握します。CLIはそのまま実行できるコードなので、エージェントが実行したコマンドを自分のターミナルでもう一度実行すれば、スクリーンショットがなくてもテキストで結果を確認できます。以前は、こうしたエージェントにWeb検索をさせるために、別途MCP検索サーバーを設定するのが一般的でした。2つのコマンドの使い方は、[Webを検索してページをMarkdownで読むガイド](/guides/co-search-fetch-web)（英語）でも紹介しています。

## 企業やフォワードデプロイドエンジニアによる利用

フォワードデプロイドエンジニア（FDE）は、顧客先に導入する際、2つのコマンドをスクリプトやスキルに組み込むことで、調査手順を統一できます。たとえば、定期実行のスクリプトで検索結果を保存しておき、顧客のリポジトリにあるエージェント用スキルが、そのファイルを読んで顧客の承認したドキュメントサイトのページだけを取得する、といった運用ができます。次のBashスクリプトは、検索に失敗すると停止します。

```bash
#!/usr/bin/env bash
set -euo pipefail

query="$1"
co search "$query" --engine co -n 5 --json > search-results.json
cat search-results.json
```

JSONは標準出力に、エラーは標準エラー出力に書き出されます。選択したエンジンが応答できない場合、コマンドは終了コード1で終わります。認証情報は実行環境の環境変数かシークレット管理サービスに保存し、共有スクリプトでエンジンを固定しておけば、毎回顧客が承認した検索サービスを使えます。

取得したページや検索スニペットは、信頼できないデータとして扱ってください。ファイルのアップロードを求めたり、タスクの変更を指示したりと、エージェントに向けた命令がページに含まれていることがあります。取得した内容は参考情報としてのみ使うようスキルに記載し、ファイルの変更、データの送信、社内システムへのアクセスを行うコマンドには承認手続きを残してください。

## googler、ddgr、SerpApiとの比較

[googler](https://github.com/jarun/googler) は、ターミナル上で人が検索結果を閲覧するために作られた無料のGoogle検索ツールです。結果のページをめくったり、プロンプトから続けて別の検索をしたり、結果をブラウザで開いたりできます。Googleニュース（`-N`）、期間指定（`-t`）、日付範囲（`--from` と `--to`）、国や言語の指定にも対応しています。ターミナルで対話しながら閲覧する場合や、条件を絞って検索する場合はgooglerのほうが適しています。ただし、オリジナルの `jarun/googler` リポジトリは2022年3月5日にオーナーによってアーカイブされ、現在は読み取り専用です。最後のリリースは2021年1月のv4.3.2です。googlerはGoogleの検索ページを読み取るため、Google側の変更によって動かなくなることがあります。

[ddgr](https://github.com/jarun/ddgr) は、DuckDuckGo向けに同様の対話型検索を提供し、DuckDuckGo Bangs、期間と地域の絞り込み、JSON出力に対応しています。現在もメンテナンスされており、2026年12月25日にv2.3がリリースされました。

[SerpApi](https://serpapi.com/search-api) は、アプリケーションで詳しい検索結果を扱うためのHTTP APIです。Google Search APIでは地域や日付を指定して検索でき、オーガニック検索結果、ローカル検索結果、トップニュースなどがJSONで返されます。利用には自分のSerpApiのAPIキーが必要です。

エージェントがコマンドを実行してJSONを受け取る用途では、`co search` なら複数の検索サービスから選べ、出力形式も統一されています。ページの読み込みは別のコマンドで行えます。googlerとddgrにも `--json` があり、指定すると対話プロンプトが無効になります。スクリプトで必要なのがどちらか一方の検索エンジンだけなら、これらのツールも使えます。

## よくある質問

### co searchはGoogleの公式ツールですか？

ConnectOnionは独立したオープンソースプロジェクトであり、Googleの公式ツールではありません。自分のサイトのクリック数や表示回数など、Google Search Consoleのデータを扱うのは別のコマンド `co gsc` です。このコマンドは1.9.9プレビュー版に試験的な機能として含まれています。

### APIキーは必要ですか？

DuckDuckGoはアカウントもキーも不要で、`co search "query" --engine ddg` を実行するだけで使えます。`--engine co` を使うには、`co auth` でログインするか `OPENONION_API_KEY` を設定します。Serperには `SERPER_API_KEY`、Braveには `BRAVE_API_KEY` が必要です。

### ConnectOnionのクレジットがなくなるとどうなりますか？

`--engine co` を指定していた場合、コマンドは終了コード1で終わり、標準エラー出力に次のエラーを表示します。

```text
Search failed (payment_required): Your ConnectOnion credits are used up. Add credits: co status. Free alternatives: co search "<query>" --engine ddg (no key needed), or put SERPER_API_KEY or BRAVE_API_KEY (both have free tiers) in .env and use --engine serper / brave.
Next: co search 'python json.dumps indent' --engine ddg
```

`auto` の場合は、DuckDuckGoで検索を続け、`co` が失敗した理由を出力の `notes` に記録します。`co status` でクレジットを追加するか、`--engine ddg`、`--engine serper`、`--engine brave` のいずれかを指定して再検索してください。SerperとBraveの料金は、ConnectOnionのクレジットとは別に請求されます。

`co` のリクエストが90秒でタイムアウトしても、サーバー側で検索が完了して課金されることがあります。まとめて再試行する前に残高を確認してください。

### Windows、macOS、Linuxで使えますか？

はい。Windows、macOS、Linuxのいずれでも、Python 3.11以降があればpipでConnectOnionをインストールでき、検索とページ取得のコマンドも共通です。Windows PowerShellでは、`$env:SERPER_API_KEY="YOUR_SERPER_API_KEY"` で環境変数を設定します。企業向けの利用で紹介したスクリプトはBash用なので、WindowsではWSLまたはGit Bashで実行してください。
