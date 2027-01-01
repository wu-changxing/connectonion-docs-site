---
title: "AI エージェント向け Web 検索 CLI：JSON 出力 | ConnectOnion"
description: "ターミナルから Web を検索し、ページを Markdown で読めます。Google 検索に基づく Gemini の回答か、無料の DuckDuckGo の結果を、テキストまたは JSON で取得できます。"
heading: "AI エージェント向け Web 検索 CLI：co search と co fetch"
source: "8470d27048a5"
anchors: ["install-and-sign-in","search-engines","co-search-query","co-fetch-url"]
---

`co ai` の Web ツールをコマンドにしたものです。「Web を検索する」ためにシェルを呼び出すスキルは、これを実行できます。エージェントが見た内容も、そのまま確認できます。

```bash
co search "python json module"                 # auto: your key, else credits, else free
co search "python json module" --engine ddg    # free, no key
co search "rust 2024 edition" -n 5 --json      # structured, for scripts
co fetch https://docs.python.org/3/library/json.html
co fetch https://docs.python.org/3/library/json.html --prompt "What does indent do?"
```

## インストールとサインイン

```bash
pip install connectonion
co auth
```

`co search` と `co fetch` は安定版の ConnectOnion に含まれます。`co auth` で OpenOnion にサインインします。`co` エンジンは `OPENONION_API_KEY` でも使えます。

## 検索エンジン

| エンジン | 返す内容 | 認証 | 課金 | フォールバック |
| --- | --- | --- | --- | --- |
| `auto`（標準） | キーがあれば Serper、次に Brave を試し、その後 `co`、最後に DuckDuckGo | 実際に答えたエンジンによる | 実際に答えたエンジンによる | これがフォールバックの順です。`auto` が常に Google の結果を返すわけではありません。 |
| `co` | Google 検索に基づく Gemini の回答と、引用されたページ（OpenOnion `/api/v1/search`） | `co auth` または `OPENONION_API_KEY` | ConnectOnion のクレジット | なし。エンジンを指定した場合はフォールバックしません。 |
| `serper` | Google の通常検索結果 | `SERPER_API_KEY` | 自分の Serper キー | なし。エンジンを指定した場合はフォールバックしません。 |
| `brave` | Brave の結果 | `BRAVE_API_KEY` | 自分の Brave キー | なし。エンジンを指定した場合はフォールバックしません。 |
| `ddg` | DuckDuckGo の HTML 結果 | なし | 無料、キー不要 | なし。エンジンを指定した場合はフォールバックしません。 |

`auto` は、結果リストが空でも、最初に応答したエンジンで止まり、次のエンジンは試しません。

`--json` は `{engine, answer, results:[{title,url,snippet}], notes}` を出します。`co fetch URL` はページを Markdown で読みます。`--prompt` / `-p` はクレジットを使い、`--max-chars` の標準は 20000、`--json` も使えます。これは Google の公式ツールではありません。

コーディングエージェント向けの手順は、[コーディングエージェント向け Google 検索 CLI](/ja/guides/google-search-cli) を見てください。

## co search QUERY

| オプション | 意味 |
| --- | --- |
| `--engine, -e` | `auto`（標準）、`co`、`serper`、`brave`、`ddg`。[web_search](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/web_search.md) を参照 |
| `--count, -n` | 結果の件数、1～20（標準は 10） |
| `--json` | 標準出力に `{"engine", "answer", "results": [{"title","url","snippet"}], "notes"}` を出す（`answer` は `co` のときだけ） |

結果があれば終了コード 0 で終わり、標準エラー出力のヒントに `co fetch <first result>` を示します。検索エンジンが答えられなければ、次の手順を 1 つ示して終了コード 1 で終わります。クレジットが足りない場合：

```
$ co search "python docs" --engine co
Search failed (payment_required): Your ConnectOnion credits are used up. Add credits: co status. Free alternatives: ...
Next: co search 'python docs' --engine ddg
```

`co` は、検索のたびに ConnectOnion のクレジットを使います（残高は `co status` で確認できます）。`.env` に自分の `SERPER_API_KEY` か `BRAVE_API_KEY` があれば、そちらを先に使います：`co env set SERPER_API_KEY <key>`。

## co fetch URL

| オプション | 意味 |
| --- | --- |
| `--prompt, -p` | 質問。ページを表示する代わりに、小さなモデルがページをもとに答える |
| `--max-chars` | 表示するページのテキストの最大の長さ（標準は 20000） |
| `--json` | `{"url","status","content_type","title","markdown","redirect"}` |

プライベートアドレスとローカルアドレスは拒否します（終了コード 1、`Next: curl -sL <url>`）。別のサイトへのリダイレクトは、たどらずに表示し、ヒントに `co fetch <target>` を示します。JavaScript が必要なページには `co browser` を使ってください。
