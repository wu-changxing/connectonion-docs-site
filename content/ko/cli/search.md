---
title: "AI 에이전트용 웹 검색 CLI(co search, co fetch) | ConnectOnion"
description: "터미널에서 웹을 검색하고 어떤 페이지든 마크다운으로 읽는 웹 검색 CLI입니다. 크레딧으로 Google 검색 기반 답변을 받거나, DuckDuckGo를 무료로 쓸 수 있습니다."
heading: "웹 검색 CLI(`co search`, `co fetch`)"
source: "dca55f0c1c31"
anchors: ["co-search-query","co-fetch-url"]
---

`co ai`의 웹 도구를 명령으로 쓸 수 있습니다. 셸로 "웹을 검색"하는 스킬이라면 실행할 명령이 생기고, 에이전트가 본 것을 사람도 그대로 볼 수 있습니다.

```bash
co search "python json module"                 # auto: your key, else credits, else free
co search "python json module" --engine ddg    # free, no key
co search "rust 2024 edition" -n 5 --json      # structured, for scripts
co fetch https://docs.python.org/3/library/json.html
co fetch https://docs.python.org/3/library/json.html --prompt "What does indent do?"
```

## co search QUERY

| 옵션 | 의미 |
| --- | --- |
| `--engine, -e` | `auto`(기본값), `co`, `serper`, `brave`, `ddg`. [web_search](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/web_search.md#web_searchquery-engineauto-count10) 참고 |
| `--count, -n` | 결과 1~20개(기본값 10) |
| `--json` | stdout에 `{"engine", "answer", "results": [{"title","url","snippet"}], "notes"}`(`answer`는 `co`에서만) |

결과가 있으면 종료 코드 0이고, stderr의 팁이 `co fetch <first result>`를 알려 줍니다. 엔진이 답하지 못하면 종료 코드 1이며, 다음 단계 하나를 알려 줍니다. 크레딧이 떨어졌을 때:

```
$ co search "python docs" --engine co
Search failed (payment_required): Your ConnectOnion credits are used up. Add credits: co status. Free alternatives: ...
Next: co search 'python docs' --engine ddg
```

`co`는 검색할 때마다 ConnectOnion 크레딧을 차감합니다(잔액은 `co status`에 나옵니다). `.env`에 직접 발급받은 `SERPER_API_KEY`나 `BRAVE_API_KEY`가 있으면 그것을 먼저 씁니다: `co env set SERPER_API_KEY <key>`.

## co fetch URL

| 옵션 | 의미 |
| --- | --- |
| `--prompt, -p` | 질문. 페이지를 출력하는 대신 작은 모델이 페이지를 읽고 답합니다 |
| `--max-chars` | 출력할 페이지 텍스트의 최대 길이(기본값 20000) |
| `--json` | `{"url","status","content_type","title","markdown","redirect"}` |

사설 주소와 로컬 주소는 거부합니다(종료 코드 1, `Next: curl -sL <url>`). 다른 사이트로 가는 리디렉션은 따라가지 않고 출력만 하며, 팁은 `co fetch <target>`입니다. JavaScript가 필요한 페이지에는 `co browser`를 쓰세요.
