---
title: "Google 검색 CLI: 터미널에서 Google 검색하는 방법"
description: "코딩 에이전트를 위해 터미널에서 Google을 검색하세요. Google 검색에 기반한 Gemini 답변, Serper 검색 결과, 무료 대안을 JSON 예시와 함께 비교합니다."
heading: "Google 검색 CLI: 명령줄에서 Google 검색하기"
lead: "`co search \"python json.dumps indent\" --engine co`를 실행하면 터미널에서 Google 검색을 이용할 수 있습니다. Gemini가 Google 검색 결과를 바탕으로 답변을 작성하고, 인용한 페이지를 함께 반환합니다. `--engine`을 생략하면 ConnectOnion의 기본값인 `auto`가 사용되며, 설정된 키와 로그인 상태에 따라 Serper, Brave 또는 DuckDuckGo로 검색할 수 있습니다."
source: "79573b5fb140"
anchors: ["install-connectonion-and-sign-in", "search-google-from-the-command-line", "compare-the-search-engines", "search-for-free-with-duckduckgo", "use-the-cli-in-claude-code-or-codex", "enterprise-and-forward-deployed-engineering-use", "compare-with-googler-ddgr-and-serpapi", "faq", "is-co-search-an-official-google-tool", "do-i-need-an-api-key", "what-happens-when-my-connectonion-credits-run-out", "does-it-work-on-windows-macos-and-linux", "related"]
---

## ConnectOnion 설치 및 로그인

ConnectOnion 1.9.8.post1에는 Python 3.11 이상이 필요합니다. 안정 버전을 설치하고 OpenOnion에 로그인하세요.

```bash
pip install connectonion
co auth
co --version
```

서버나 CI 환경에서는 직접 로그인하는 대신 환경 변수 `OPENONION_API_KEY`에 OpenOnion 인증 정보를 넣어도 됩니다.

## 명령줄에서 Google 검색하기

출처가 포함된 답변이 필요하면 `--engine co`를 사용하세요. CLI가 검색어를 OpenOnion의 `/api/v1/search` 엔드포인트로 보내면, Gemini가 Google 검색 결과를 근거로 답변합니다. 검색할 때마다 ConnectOnion 크레딧이 차감되며, 잔액은 `co status`로 확인할 수 있습니다. 반환되는 내용은 Gemini의 답변과 인용 페이지이므로 Google 검색 순위를 확인하는 용도로는 맞지 않습니다.

```bash
co search "python json.dumps indent" --engine co -n 2 --json
```

아래는 **출력 구조 예시**이며, 각 필드에 어떤 값이 들어가는지 보여 주기 위한 문구를 넣었습니다.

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

라이브러리 이름이나 오류 메시지로 검색해 Google의 일반 웹 검색 결과를 목록으로 받으려면 본인의 Serper 키를 사용하세요.

```bash
export SERPER_API_KEY="YOUR_SERPER_API_KEY"
co search "python json.dumps indent" --engine serper -n 3 --json
```

`YOUR_SERPER_API_KEY`는 Serper 계정에서 발급받은 키로 바꾸면 됩니다.

Serper 출력의 **구조 예시**:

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

모든 엔진이 같은 JSON 필드를 반환합니다. `engine`에는 실제로 응답한 엔진이 표시되고, `answer`에 내용이 들어가는 엔진은 `co`뿐입니다. `auto`에서 오류가 발생해 다른 엔진으로 넘어가면 그 이유가 `notes`에 기록됩니다. `--json`을 빼면 터미널에서 읽기 좋은 텍스트로 출력됩니다.

`--engine`은 `-e`로 줄여 쓸 수 있습니다. `--count`(`-n`)로는 결과 개수를 1~20개 사이에서 지정하며, 기본값은 10개입니다. `co search`에는 뉴스, 날짜, 언어, 국가, 도메인으로 결과를 거르는 필터가 없습니다. 전체 옵션은 ConnectOnion의 [AI 에이전트용 웹 검색 CLI](/ko/cli/search) 문서를 참고하세요.

## 검색 엔진 비교

| 엔진 | 제공업체 | 반환 내용 | 인증 | 과금 | 실패 시 전환 |
| --- | --- | --- | --- | --- | --- |
| `auto`(기본값) | Serper, Brave, OpenOnion, DuckDuckGo 순 | 사용 가능한 엔진 중 처음으로 성공한 응답 | Serper와 Brave는 해당 키가 있을 때만 사용. 로그인했거나 `OPENONION_API_KEY`가 있으면 `co` 시도 | 실제 실행된 엔진에 따라 다름 | 오류가 나면 다음 엔진을 시도하고 이유를 `notes`에 기록(ConnectOnion에 로그인하지 않은 경우에는 기록 없이 건너뜀) |
| `co` | OpenOnion, Google 검색에 기반한 Gemini 사용 | 생성된 답변과 인용 페이지 | `co auth` 또는 `OPENONION_API_KEY` | 검색마다 ConnectOnion 크레딧 차감 | 전환하지 않으며 실패하면 오류 반환 |
| `serper` | Serper | Google 일반 웹 검색 결과 | 본인의 `SERPER_API_KEY` | 본인의 Serper 계정 | 전환하지 않으며 실패하면 오류 반환 |
| `brave` | Brave Search | Brave 웹 검색 결과 | 본인의 `BRAVE_API_KEY` | 본인의 Brave Search API 계정 | 전환하지 않으며 실패하면 오류 반환 |
| `ddg` | DuckDuckGo | DuckDuckGo 웹 검색 결과 | 필요 없음 | 무료 | 전환하지 않으며 실패하면 오류 반환 |

오류 없이 빈 결과 목록이 반환되면 `auto`는 그 결과를 그대로 사용하고 검색을 마칩니다. 스크립트에서 특정 검색 서비스를 꼭 사용해야 한다면 엔진을 직접 지정하세요. 직접 지정한 엔진에서 요청이 실패하면 명령이 오류와 함께 종료됩니다.

## DuckDuckGo로 무료 검색하기

계정을 만들기 전에도 DuckDuckGo를 이용해 CLI를 써 볼 수 있습니다.

```bash
co search "python json.dumps indent" --engine ddg -n 3 --json
```

`ddg`는 DuckDuckGo의 HTML 검색 페이지를 읽어 오며, API 키나 로그인이 필요하지 않습니다. 결과에는 제목, URL, 요약이 포함되고 `answer`는 비어 있습니다. DuckDuckGo는 스크립트를 통한 검색을 제한할 수 있으므로, 오류가 나거나 `results`가 비어 있으면 1분 정도 기다렸다가 다시 시도하세요. 결과가 없어도 종료 코드는 0이므로 목록 자체를 확인해야 합니다.

## Claude Code 또는 Codex에서 사용하기

Claude Code나 Codex가 사용하는 셸의 PATH에서 `co`를 실행할 수 있는지 확인한 뒤, 에이전트에 다음과 같이 요청하세요.

```text
Python json.dumps의 indent 인수가 어떤 역할을 하는지 찾아 주세요.
1. co search --help를 실행해 사용 가능한 옵션을 확인하세요.
2. co search "python json.dumps indent" --engine co --json을 실행하세요.
3. engine과 notes 필드를 확인하세요. 명령이 실패하거나 결과가 없으면 알려 주세요.
4. 가장 관련성 높은 URL을 co fetch URL로 읽고, 답변에 해당 URL을 인용하세요.
```

`co fetch URL`은 공개 웹 페이지를 가져와 Markdown으로 변환합니다.

```bash
co fetch https://docs.python.org/3/library/json.html --max-chars 4000
co fetch https://docs.python.org/3/library/json.html --json
co fetch https://docs.python.org/3/library/json.html --prompt "What does indent do?"
```

`--max-chars`는 출력할 페이지 텍스트의 길이를 제한하며 기본값은 20000자입니다. `--json`을 붙이면 `url`, `status`, `content_type`, `title`, `markdown`, `redirect`를 반환합니다. 페이지 내용에 대해 소형 모델에 질문하려면 `--json` 없이 `--prompt` 또는 `-p`를 사용하세요. 이때 ConnectOnion 크레딧이 차감됩니다. 다른 사이트로 리디렉션되면 `co fetch`가 새 URL을 알려 주므로, 해당 페이지를 가져올지 직접 판단할 수 있습니다. JavaScript가 필요한 페이지는 `co browser`로 열 수 있으며, 사설 주소와 로컬 주소에 대한 요청은 거부됩니다.

두 명령은 각각 한 가지 일만 맡습니다. `co search`는 자료를 찾고, `co fetch`는 그중 한 페이지를 읽습니다. 에이전트는 `--help` 출력을 프롬프트로 삼아 사용법을 익힙니다. CLI 자체가 실행 가능한 코드이기 때문에, 에이전트가 실행한 명령을 내 터미널에서 다시 실행하면 스크린샷 없이도 텍스트로 결과를 확인할 수 있습니다. 이전에는 이런 에이전트에 웹 검색 기능을 추가하려면 별도의 MCP 검색 서버를 설정하곤 했습니다. 두 명령의 사용법은 [웹을 검색하고 페이지를 Markdown으로 읽는 가이드](/guides/co-search-fetch-web)(영어)에서도 다룹니다.

## 기업 및 현장 배포 엔지니어를 위한 활용법

현장 배포 엔지니어(FDE)는 고객사에 시스템을 도입할 때 두 명령을 스크립트나 스킬에 넣어 조사 절차를 통일할 수 있습니다. 예를 들어 예약된 스크립트가 검색 결과를 저장하면, 고객사 저장소에 있는 에이전트 스킬이 그 파일을 읽고 고객사가 승인한 문서 사이트의 페이지만 가져오게 할 수 있습니다. 다음 Bash 스크립트는 검색에 실패하면 중단됩니다.

```bash
#!/usr/bin/env bash
set -euo pipefail

query="$1"
co search "$query" --engine co -n 5 --json > search-results.json
cat search-results.json
```

JSON은 표준 출력으로, 오류는 표준 오류로 출력됩니다. 선택한 엔진이 응답하지 못하면 명령은 종료 코드 1로 끝납니다. 인증 정보는 실행 환경의 환경 변수나 비밀 정보 저장소에 보관하고, 공유 스크립트에서 엔진을 고정해 두면 매번 고객사가 승인한 검색 서비스를 사용하게 됩니다.

가져온 페이지와 검색 결과 요약은 신뢰할 수 없는 데이터로 다루세요. 페이지 안에 파일을 업로드하라거나 작업을 변경하라는 등 에이전트를 겨냥한 지시가 들어 있을 수 있습니다. 에이전트가 이런 내용을 참고 자료로만 사용하도록 스킬에 명시하고, 파일을 수정하거나 데이터를 전송하거나 내부 시스템에 접근하는 명령에는 승인 절차를 유지하세요.

## googler, ddgr, SerpApi와 비교

[googler](https://github.com/jarun/googler)는 사람이 터미널에서 검색 결과를 살펴보기 위해 만든 무료 Google 검색 도구입니다. 결과 페이지를 넘기거나, 프롬프트에서 새 검색을 하거나, 결과를 브라우저로 열 수 있습니다. Google 뉴스(`-N`), 기간 제한(`-t`), 날짜 범위(`--from`, `--to`), 국가와 언어 옵션도 지원합니다. 터미널에서 직접 결과를 넘겨 가며 검색하거나 조건을 걸어 검색하려면 googler가 더 적합합니다. 다만 원본 `jarun/googler` 저장소는 2022년 3월 5일 소유자가 보관 처리해 현재 읽기 전용이며, 마지막 릴리스는 2021년 1월에 나온 v4.3.2입니다. googler는 Google 검색 페이지를 읽어 오기 때문에 Google 쪽에서 페이지를 바꾸면 작동하지 않을 수 있습니다.

[ddgr](https://github.com/jarun/ddgr)은 DuckDuckGo에서 비슷한 대화형 검색을 제공하며, DuckDuckGo Bangs, 기간 및 지역 필터, JSON 출력을 지원합니다. 현재도 유지 관리되고 있으며 2026년 12월 25일에 v2.3이 출시되었습니다.

[SerpApi](https://serpapi.com/search-api)는 애플리케이션에서 상세한 검색 결과가 필요할 때 쓰는 HTTP API입니다. Google Search API로 위치와 날짜를 지정해 검색하면 일반 웹 검색 결과, 지역 검색 결과, 주요 뉴스를 JSON으로 받을 수 있습니다. 호출할 때는 본인의 SerpApi API 키를 사용합니다.

에이전트가 명령을 실행하고 JSON을 기다리는 경우에는 `co search`를 쓰면 여러 검색 서비스 중에서 선택하면서도 같은 형식의 출력을 받을 수 있고, 페이지는 별도의 명령으로 읽을 수 있습니다. googler와 ddgr도 `--json`을 지원하며, 이 옵션을 쓰면 대화형 프롬프트가 꺼집니다. 따라서 스크립트에서 둘 중 하나의 검색 엔진만 필요하다면 해당 도구를 사용해도 됩니다.

## 자주 묻는 질문

### co search는 Google 공식 도구인가요?

ConnectOnion은 독립적인 오픈소스 프로젝트이며 Google 공식 도구가 아닙니다. 내 사이트의 클릭 수와 노출 수 같은 Google Search Console 데이터는 별도의 `co gsc` 명령으로 확인합니다. 이 명령은 1.9.9 미리보기 버전에 실험적 기능으로 포함되어 있습니다.

### API 키가 필요한가요?

DuckDuckGo는 계정이나 키 없이 `co search "query" --engine ddg`로 바로 사용할 수 있습니다. `--engine co`를 쓰려면 `co auth`로 로그인하거나 `OPENONION_API_KEY`를 설정하세요. Serper에는 `SERPER_API_KEY`가, Brave에는 `BRAVE_API_KEY`가 필요합니다.

### ConnectOnion 크레딧이 모두 소진되면 어떻게 되나요?

`--engine co`를 지정했다면 명령이 종료 코드 1로 끝나고 표준 오류에 다음 메시지가 출력됩니다.

```text
Search failed (payment_required): Your ConnectOnion credits are used up. Add credits: co status. Free alternatives: co search "<query>" --engine ddg (no key needed), or put SERPER_API_KEY or BRAVE_API_KEY (both have free tiers) in .env and use --engine serper / brave.
Next: co search 'python json.dumps indent' --engine ddg
```

`auto`에서는 같은 상황이 발생하면 DuckDuckGo로 검색하고, `co`가 실패한 이유를 출력의 `notes`에 기록합니다. `co status`를 실행해 크레딧을 충전하거나 `--engine ddg`, `--engine serper`, `--engine brave` 중 하나를 지정해 다시 검색하세요. Serper와 Brave의 요금은 ConnectOnion 크레딧과 별도로 청구됩니다.

`co` 요청이 90초 후 시간 초과되더라도 서버에서 검색을 마치고 요금을 차감할 수 있으므로, 여러 검색을 한꺼번에 재시도하기 전에 잔액을 확인하세요.

### Windows, macOS, Linux에서 사용할 수 있나요?

네. Windows, macOS, Linux 모두 Python 3.11 이상이 있으면 pip로 ConnectOnion을 설치할 수 있으며, 검색 및 페이지 가져오기 명령도 동일합니다. Windows PowerShell에서는 `$env:SERPER_API_KEY="YOUR_SERPER_API_KEY"`로 환경 변수를 설정합니다. 기업 활용 부분의 스크립트는 Bash용이므로 Windows에서는 WSL이나 Git Bash에서 실행하세요.
