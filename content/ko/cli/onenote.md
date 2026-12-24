---
title: "OneNote CLI: 페이지 읽고 만들기(co onenote) | ConnectOnion"
description: "터미널에서 전자 필기장을 나열하고, 페이지를 텍스트로 읽고, 새 페이지를 만드는 OneNote(원노트) CLI입니다. 직접 쓰거나 AI 에이전트에게 맡길 수 있습니다."
heading: "OneNote CLI(`co onenote`)"
source: "ae8acce21f79"
anchors: ["rem-source-commands","for-agents","when-it-refuses"]
---

터미널에서 내 OneNote 전자 필기장을 다룹니다. 에이전트는 `OneNote()`로 같은 접근 권한을 얻습니다(#1887). `Notes.ReadWrite` 권한이 필요하며, `co auth microsoft`가 1.8.9b20부터 요청합니다. 회사나 학교 계정이라면 `Notes.ReadWrite.All`도 됩니다. 개인 Microsoft 계정(outlook.com)은 `Notes.ReadWrite`만 받아들입니다. 1.8.9b19의 로그인은 `.All`만 요청했으므로 OneNote가 거부할 수 있습니다. 계속 실패하면 다시 로그인하세요(#1910).

```bash
co onenote ls                                  # notebooks; sections numbered 1, 2, ...
co onenote pages 2                             # pages in section 2, numbered 1, 2, ...
co onenote read 1                              # read page 1 from that list
co onenote create 2 "Week 5" "Results went here."  # confirm the target section, then create
co onenote                                     # recent pages across all notebooks
co onenote pages                               # same, with --limit 20 by default
co onenote ls --ids                            # also print section IDs for scripts
co onenote pages 2 --ids                       # also print page IDs for scripts
```

- `ls`는 전자 필기장 전체의 섹션에 번호를 매기고, `pages`는 페이지에 번호를 매깁니다. 긴 Graph ID는 기본적으로 숨기며 `--ids`로 볼 수 있습니다. 번호는 같은 종류의 마지막 목록을 가리키고, 15분 동안 저장되며, 선택한 Microsoft 계정에 묶여 있습니다. 빈 목록이 나오면 이전 번호는 사라집니다. 목록마다 `Listing:` ID도 출력됩니다. 그 뒤에 다른 목록을 봤더라도 `--listing <id>`를 쓰면 정확히 그 행을 지정할 수 있습니다. 페이지 ID와 섹션 ID는 여전히 직접 쓸 수 있습니다.
- 섹션은 정확한 이름이나 ID로도 찾을 수 있습니다. 같은 이름의 섹션이 여러 개면 일치하는 것을 모두 보여 주고 거부합니다. `ls`의 번호나 섹션 ID를 쓰세요.
- 페이지도 정확한 제목이나 ID로 읽을 수 있습니다. 같은 제목이 여러 개면 일치하는 ID를 모두 보여 주고 거부합니다. `pages`의 번호를 쓰면 이런 문제가 없습니다.
- 섹션 번호만으로 페이지를 만들면 전자 필기장과 섹션을 보여 주고 확인을 요청하며, 기본값은 No입니다. 대화형이 아닌 스크립트에서는 섹션 ID나, `--listing <id>`와 함께 쓴 번호를 사용하세요.
- `read`는 페이지의 HTML을 텍스트로 변환합니다. 이미지와 첨부 파일은 이름만 보여 주고 다운로드하지 않습니다.
- `create`는 텍스트를 문단으로 씁니다. 기존 페이지는 절대 바꾸지 않습니다.
- Graph는 느릴 수 있습니다. 호출은 최대 60초까지 기다리며, 시간이 초과되면 Python 트레이스백 대신 복구 안내 한 줄을 출력합니다. `create`가 시간 초과되면 다시 시도하기 전에 섹션을 확인하세요. 페이지가 이미 만들어졌을 수 있습니다.
- 회사나 학교 계정에 `.All` 권한이 있으면 Class Notebook과 나에게 공유된 전자 필기장도 포함됩니다. 개인 계정은 `Notes.ReadWrite`를 씁니다.

이름이 편할 때는 이름을 쓸 수도 있습니다.

```bash
co onenote pages "Lab notes"
co onenote read "Week 5"
co onenote create "Lab notes" "Week 6" "From a script"
```

## REM 소스 명령

`co onenote changes`와 `co onenote show`는 REM 소스가 제공해야 하는 JSON 명령 두 개입니다(DD-081). 범위는 명령줄로 넘깁니다. REM의 상태를 읽지 않고 아무것도 쓰지 않으므로, 일반 셸에서도 똑같이 동작합니다.

```bash
co onenote ls --ids                                                  # find the section ID
co onenote changes --since 2026-11-20T00:00:00Z --section 1-example --json
co onenote show 0-example --section 1-example --json
```

- `changes --json`은 `{"since", "until", "items": [{"id", "version", "time", "title", "link"}]}`를 오래된 변경부터 출력합니다. 페이지 메타데이터만 읽고 페이지 내용은 절대 읽지 않습니다. `until`은 읽기를 시작하기 전의 시각이며, 다음 `--since`에 넣으면 됩니다. `version`과 `time`은 Graph의 `lastModifiedDateTime`으로, OneNote가 내놓는 유일한 페이지 수정 표시입니다.
- `show --json`은 `{"id", "version", "time", "created", "title", "text", "author": null, "link", "section_id", "notebook_id"}`를 출력합니다. `<id>`나 `onenote:<id>`를 받습니다. `--section`을 쓰면 다른 섹션에 있는 페이지는 내용을 읽기 전에 거부합니다. Graph는 페이지 작성자를 알려 주지 않으므로 `author`는 `null`입니다.
- 섹션은 로그인한 계정 자신의 전자 필기장 목록(`co onenote ls`)에 있어야 합니다. 자격 증명처럼 보이는 텍스트나 제목은 `[withheld: possible credential]`로 바꿉니다. Microsoft 호스트의 https가 아니거나 토큰이 든 링크는 `null`로 돌려줍니다.
- 종료 코드 0은 `items`가 비어 있는 경우를 포함해 끝까지 읽었다는 뜻입니다. 1은 로그인, 스코프, Graph, 페이지 처리 실패입니다. 바뀐 페이지가 1000개를 넘으면 잘라 내지 않고 거부합니다. 2는 시간대 없는 `--since`처럼 잘못된 인자입니다. 실패는 `Next:` 한 줄과 함께 stderr로 가고, stdout에 일부 결과가 나오는 일은 없습니다.

## 에이전트용

```python
from connectonion import Agent, OneNote

agent = Agent("notes", tools=[OneNote()])
agent.input("What did I write about the week 5 results?")
```

`OneNote()`는 `list_notebooks`, `list_sections`, `list_pages`, `list_recent_pages`, `read_page`, `read_page_by_title`, `create_page`를 제공합니다. 터미널의 행 번호는 이 에이전트 메서드에 영향을 주지 않습니다. `Outlook()`과 같은 자격 증명, 토큰 갱신, 요청 제한 재시도를 사용합니다.

## 거부될 때

| 메시지 | 해결 방법 |
| --- | --- |
| `Missing Microsoft Notes.ReadWrite scope` | `co auth microsoft`(다시 로그인하세요. 1.8.9 이전의 로그인은 OneNote 권한을 요청하지 않았습니다) |
| `OneNote refused this sign-in (HTTP 401)` | 개인 계정에서 `Notes.ReadWrite`를 받으려면 `co auth microsoft`를 실행하세요. |
| `No section named …` | 정확한 이름과 ID는 `co onenote ls`로 확인하세요 |
| `Several sections are named …` | 대신 섹션 ID를 넣으세요 |
