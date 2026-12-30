---
title: "AI エージェント向け Web 検索 CLI（co search、co fetch）| ConnectOnion"
description: "ターミナルから検索し、どのページも Markdown で読める Web 検索 CLI です。クレジットを使う Google 検索に基づく回答か、無料の DuckDuckGo を選べます。"
heading: "Web 検索 CLI（`co search`、`co fetch`）"
source: "dca55f0c1c31"
anchors: ["co-search-query","co-fetch-url"]
---

`co ai` の Web ツールをコマンドにしたものです。「Web を検索する」ためにシェルを呼び出すスキルは、これを実行できます。エージェントが見た内容も、そのまま確認できます。

```bash
co search "python json module"                 # auto: your key, else credits, else free
co search "python json module" --engine ddg    # free, no key
co search "rust 2024 edition" -n 5 --json      # structured, for scripts
co fetch https://docs.python.org/3/library/json.html
co fetch https://docs.python.org/3/library/json.html --prompt "What does indent do?"
```

## co search QUERY

| オプション | 意味 |
| --- | --- |
| `--engine, -e` | `auto`（標準）、`co`、`serper`、`brave`、`ddg`。[web_search](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/web_search.md#web_searchquery-engineauto-count10) を参照 |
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
