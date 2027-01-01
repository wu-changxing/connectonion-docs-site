---
title: "AI 에이전트용 웹 검색 CLI: JSON 출력 | ConnectOnion"
description: "터미널에서 웹을 검색하고 페이지를 마크다운으로 읽습니다. Google 검색에 근거한 Gemini 답변이나 무료 DuckDuckGo 결과를 텍스트 또는 JSON으로 받을 수 있습니다."
heading: "AI 에이전트용 웹 검색 CLI: co search와 co fetch"
source: "8470d27048a5"
anchors: ["install-and-sign-in","search-engines","co-search-query","co-fetch-url"]
---

`co ai`의 웹 도구를 명령으로 쓸 수 있습니다. 셸로 "웹을 검색"하는 스킬이라면 실행할 명령이 생기고, 에이전트가 본 것을 사람도 그대로 볼 수 있습니다.

```bash
co search "python json module"                 # auto: your key, else credits, else free
co search "python json module" --engine ddg    # free, no key
co search "rust 2024 edition" -n 5 --json      # structured, for scripts
co fetch https://docs.python.org/3/library/json.html
co fetch https://docs.python.org/3/library/json.html --prompt "What does indent do?"
```

## 설치와 로그인

```bash
pip install connectonion
co auth
```

`co search`와 `co fetch`는 안정 버전 ConnectOnion에 들어 있습니다. `co auth`로 OpenOnion에 로그인합니다. `co` 엔진은 `OPENONION_API_KEY`로도 쓸 수 있습니다.

## 검색 엔진

| 엔진 | 반환 내용 | 인증 | 과금 | 대체 |
| --- | --- | --- | --- | --- |
| `auto`(기본값) | 해당 키가 있으면 Serper, 다음 Brave를 시도하고, 그다음 `co`, 마지막에 DuckDuckGo | 실제로 답한 엔진에 따라 다름 | 실제로 답한 엔진에 따라 다름 | 이것이 대체 순서입니다. `auto`가 항상 Google 결과를 돌려주지는 않습니다. |
| `co` | Google 검색에 근거한 Gemini 답변과 인용 페이지(OpenOnion `/api/v1/search`) | `co auth` 또는 `OPENONION_API_KEY` | ConnectOnion 크레딧 | 없음. 엔진을 지정하면 다른 엔진으로 넘어가지 않습니다. |
| `serper` | Google 일반 검색 결과 | `SERPER_API_KEY` | 본인 Serper 키 | 없음. 엔진을 지정하면 다른 엔진으로 넘어가지 않습니다. |
| `brave` | Brave 결과 | `BRAVE_API_KEY` | 본인 Brave 키 | 없음. 엔진을 지정하면 다른 엔진으로 넘어가지 않습니다. |
| `ddg` | DuckDuckGo HTML 결과 | 없음 | 무료, 키 불필요 | 없음. 엔진을 지정하면 다른 엔진으로 넘어가지 않습니다. |

`auto`는 결과 목록이 비어 있어도 처음 응답한 엔진에서 멈추며, 다음 엔진은 시도하지 않습니다.

`--json`은 `{engine, answer, results:[{title,url,snippet}], notes}`를 출력합니다. `co fetch URL`은 페이지를 마크다운으로 읽습니다. `--prompt` / `-p`는 크레딧을 쓰고, `--max-chars` 기본값은 20000이며 `--json`도 있습니다. Google 공식 도구가 아닙니다.

코딩 에이전트용 안내는 [코딩 에이전트용 Google 검색 CLI](/ko/guides/google-search-cli)를 보세요.

## co search QUERY

| 옵션 | 의미 |
| --- | --- |
| `--engine, -e` | `auto`(기본값), `co`, `serper`, `brave`, `ddg`. [web_search](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/web_search.md) 참고 |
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
