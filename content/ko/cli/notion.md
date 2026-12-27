---
title: "Notion CLI: 페이지와 데이터베이스(co notion) | ConnectOnion"
description: "터미널에서 Notion(노션) 페이지를 검색하고, 읽고, 데이터베이스를 조회하는 Notion CLI입니다. 읽기는 아무것도 바꾸지 않고, 쓰기는 먼저 미리보기를 보여 줍니다."
heading: "Notion CLI(`co notion`)"
source: "3073b629198a"
anchors: ["setup","sign-in-the-default","paste-a-token","which-one-acts","commands","rows-links-and-ids","a-page-as-markdown","reading-completely-and-saying-when-it-is-not","databases-and-data-sources","writing","for-rem-changes-and-show","failures-and-recovery","agents","not-covered"]
---

터미널에서 내 Notion 키로 읽을 수 있는 것을 나열하고, 제목을 검색하고, 페이지를 읽고, 데이터베이스를 조회합니다. 페이지를 만들고, 페이지에 내용을 추가하고, 데이터베이스에 행을 추가하거나 필드를 바꿀 수도 있습니다. 읽기는 아무것도 바꾸지 않습니다. 모든 쓰기는 미리보기를 출력하며 `--yes`가 있을 때만 Notion을 바꿉니다. Notion의 REST API(`https://api.notion.com/v1`)를 사용하며 버전은 `Notion-Version: 2025-09-03`으로 고정되어 있습니다(데이터 소스 모델: 데이터베이스는 하나 이상의 데이터 소스를 담는 컨테이너이고, 스키마와 쿼리는 데이터 소스에 속합니다).

> 상태: `tests/unit/test_notion_commands.py`에서 가짜 Notion으로 테스트했습니다. `tests/e2e/real_api/test_real_co_notion.py`는 실제 워크스페이스를 읽으며, 직접 준비한 워크스페이스가 필요합니다.

## 설정

### 로그인(기본값)

```bash
co auth notion
co notion check
```

`co auth notion`은 브라우저에서 Notion을 엽니다. 워크스페이스를 고른 다음 **Select pages**에서 co가 쓸 수 있는 페이지와 데이터베이스를 고르세요(그 아래 페이지도 포함됩니다). **Allow access**를 클릭합니다. 토큰은 일회용 키로 봉인되어 이 컴퓨터로 돌아오고, 내 env 파일(`~/.co/keys.env` 또는 `--env-file`로 고른 파일)에만 저장됩니다. 나중에 페이지를 더 공유하려면 `co auth notion`을 다시 실행해 고르세요.

토큰은 자동으로 갱신됩니다. Notion이 만료되었다고 하면 co가 OpenOnion 서비스에 새 토큰을 요청해 저장합니다(Notion은 토큰을 교체하므로 갱신은 한 번에 하나만 실행됩니다). Google, Microsoft와 마찬가지로 OpenOnion 로그인(`co auth`)이 필요합니다. Notion에서 연결을 제거하면(Settings → Connections) 다음 명령이 이를 알리고 `co auth notion`을 안내합니다.

> 로그인하려면 OpenOnion 서비스가 Notion을 제공해야 합니다([notion-oauth-broker.md](https://github.com/openonion/connectonion/blob/main/docs/integrations/notion-oauth-broker.md)). 아직 제공하지 않거나 OpenOnion에 로그인하지 않았다면, `co auth notion`이 이를 알리고 대신 토큰을 붙여 넣으라고 합니다.

### 토큰 붙여넣기

`co auth notion --paste`는 Notion의 토큰 페이지를 열고 토큰을 입력받습니다. 입력 내용은 보이지 않습니다. Notion에서 토큰을 확인한 뒤(`/users/me`) `co env set NOTION_API_KEY ntn_... --secret`처럼 `NOTION_API_KEY`로 암호화해 저장합니다. Notion이 거부한 토큰은 저장하지 않습니다. 두 종류의 토큰을 모두 쓸 수 있습니다.

| 토큰 | 읽을 수 있는 것 | 만드는 곳 |
| --- | --- | --- |
| 내부 연결 토큰(권장) | 접근 권한을 준 페이지와 데이터베이스, 그리고 그 아래 페이지만 | Notion 개발자 포털(app.notion.com/developers/connections) → **Internal connections** |
| 개인 액세스 토큰 | 내 Notion 계정으로 읽을 수 있는 모든 것 | Notion의 개인 액세스 토큰 설정 |

1. 개발자 포털에서 워크스페이스용 **내부 연결**을 만들고(워크스페이스 소유자여야 합니다) **Read content**를 허용하세요. 쓰려면 **Insert content**와 **Update content**도 허용하세요.
2. **페이지를 지정하세요.** 새 연결은 아무것도 읽지 못합니다. 연결을 열고 → **Content access** → **Edit access**에서 페이지와 데이터베이스를 고르거나, Notion에서 페이지를 열고 → ••• → Connections → 연결을 추가하세요. 페이지를 지정하면 그 아래 모든 것도 함께 지정됩니다.
3. **Configuration** 탭에서 토큰을 복사해 붙여 넣으세요.

### 어떤 토큰이 쓰이나

다음 순서로 확인합니다. `co notion check`가 지금 쓰는 것을 알려 줍니다.

|  | 쓰이는 경우 |
| --- | --- |
| 셸에서 내보낸 `NOTION_API_KEY` | 항상 가장 먼저. 그 셸에서 명시적으로 고른 것이기 때문입니다 |
| `co auth notion` 로그인 | 그 밖에 로그인되어 있을 때 |
| `co auth notion --paste`나 `co env set`으로 저장한 `NOTION_API_KEY` | 로그인이 없을 때 |

로그인해도 저장된 키는 절대 삭제되지 않습니다. `co env unset NOTION_ACCESS_TOKEN`은 로그인(모든 필드)을 제거하고 다시 키를 쓰게 합니다. 다른 API 버전으로 고정하려면 같은 방법으로 `NOTION_VERSION`을 설정하세요.

## 명령어

| 명령어 | 하는 일 | 변경 |
| --- | --- | --- |
| `co notion check [--target LINK]` | 어떤 키가 쓰이는지, 그 워크스페이스, 대상을 읽을 수 있는지 | 읽기 전용 |
| `co notion pages [--type page\|database] [--cursor C]` | 이 키로 읽을 수 있는 모든 것. 최근 수정순, 번호 매김, 페이지 단위 | 읽기 전용 |
| `co notion search "<words>" [--type page\|database] [--cursor C]` | 이 키로 읽을 수 있고 단어가 들어 있는 제목. 번호 매김, 페이지 단위 | 읽기 전용 |
| `co notion page ROW\|LINK [--max-blocks N] [--depth N] [--md]` | 속성, 중첩된 콘텐츠, 파일, 읽은 범위. `--md`를 쓰면 마크다운 문서로 출력 | 읽기 전용 |
| `co notion db ROW\|LINK [--where …] [--sort …] [--cursor C] [--source S]` | 모든 속성이 있는 행. 번호를 매기고 필터링하고 정렬 | 읽기 전용 |
| `co notion columns ROW\|LINK [--source S]` | 열 이름, ID, 유형, 옵션 | 읽기 전용 |
| `co notion changes --since TIME [--json]` | 특정 시각 이후 수정된 페이지. 오래된 수정부터 | 읽기 전용 |
| `co notion show ROW\|LINK [--json]` | 페이지 하나의 현재 모습. REM이 읽는 형식 | 읽기 전용 |
| `co notion create PARENT "<title>" [--text T] [--yes]` | 페이지 아래에 새 페이지 | 만들기 |
| `co notion append PAGE "<text>" [--start-at N] [--yes]` | 페이지 끝에 콘텐츠. 기존 내용은 바뀌지 않음 | 추가 |
| `co notion add DATABASE "<title>" --set "Col=value" [--yes]` | 데이터 소스에 새 레코드 | 만들기 |
| `co notion update RECORD --set/--clear/--add/--remove [--yes]` | 지정한 필드만 | 변경 |

모든 목록에 `--json`, `--ids`, `-n`을 쓸 수 있고, 텍스트 자리에 `-`를 쓰면 표준 입력을 읽습니다. 모든 명령은 `Next:` 한 줄로 끝납니다. `--yes` 없는 쓰기는 미리보기를 출력하고 아무것도 바꾸지 않으며, 그 `Next:` 줄은 ID와 `--yes`를 쓴 같은 명령입니다. 쓰기의 미리보기에는 행 번호를 넣을 수 있습니다. `--yes`를 붙일 때는 미리보기가 출력한 ID나, `--listing`과 함께 쓴 행 번호를 받습니다. 그래서 더 새로운 목록 때문에 쓰는 대상이 바뀌는 일이 없습니다.

표준 입력(`-`)에서 읽은 텍스트는 미리보기가 소비합니다. 한 줄이면 `Next:` 줄에 직접 들어가므로 그 줄을 복사하면 그대로 동작합니다. 줄바꿈이 있는 텍스트는 `-`를 유지하고, `Next:` 위에 같은 텍스트를 다시 파이프로 넘기라는 안내가 나옵니다(`co notion append <id> - --yes < notes.md`).

`pages`와 `search`는 기본적으로 최대 100행을 보여 주며, 이는 Notion 요청 한 번에 해당합니다. 그래서 대부분의 목록은 전체가 나옵니다. 더 있으면 첫 줄에 `(more available)`이 나오고, `Next:` 줄은 다음 행을 보는 `--cursor` 명령이 됩니다. 커서에는 어느 목록에서 나온 것인지 확인하는 값이 들어 있습니다. 다른 단어, `--type`, 열, `-n`과 함께 쓰면 다른 목록을 이어서 읽는 대신 거부합니다(종료 코드 2).

```text
$ co notion pages
3 shared items
1.  page      2026-11-15  Roadmap
2.  database  2026-11-14  Tasks
3.  page      2026-11-12  Meeting notes
Listing: 6f1c… (15 min; optional --listing ID pins these rows)
This lists what this key can read (…); it is not a list of the whole workspace.
Next: co notion page 1

$ co notion db 2 --where "Status=In progress"
1 row in Tasks
1.  2026-11-14  Write docs  Status: In progress  Tags: docs, q4
Listing: 9a0d… (15 min; optional --listing ID pins these rows)
Next: co notion page 1
```

## 행, 링크, ID

| 입력하는 값 | 가져오는 곳 |
| --- | --- |
| `page`, `db`, `columns`에 넣는 행 번호 | 가장 최근 목록: `pages`, `search`, `db` |
| 링크 | Notion에서 복사(Share → Copy link) |
| ID | `--ids`, `--json`, 또는 `co notion page`의 하위 페이지 줄 |

행은 15분 동안 유효하고, 목록을 출력한 키에 묶여 있습니다. 번호는 항상 마지막에 표시된 목록을 가리키므로, `co notion db 2` 다음에는 그 데이터베이스의 행이 1, 2, 3…이 됩니다. `--listing <id>`로 이전 목록을 지정할 수 있습니다. `--json`을 쓰면 행이 저장되지 않으므로 스크립트에서는 ID를 사용하세요.

행 번호를 쓸 수 있는 곳에는 페이지나 데이터베이스의 링크나 ID도 쓸 수 있습니다. ID는 Notion이 링크를 만드는 방식대로 읽습니다. 경로의 `Title-<id>`에서 ID를 읽고(16진수 글자로 된 제목을 ID의 일부로 읽는 일은 없습니다), `?v=<view>`가 있어도 대상은 데이터베이스이며, `?p=<page>`(미리보기 창으로 연 레코드)는 그 레코드를 가리키고, `#<block>`은 페이지 안의 앵커입니다(페이지 전체를 보여 줍니다).

## 페이지를 마크다운으로

`co notion page 1 --md > roadmap.md`는 페이지를 마크다운 문서로 출력합니다. YAML 프런트매터(제목, ID, 링크, 마지막 수정, 값이 있는 속성), `# Title`, 그다음 콘텐츠 순서입니다. Notion의 제목은 문서 제목 아래로 한 단계씩 내려갑니다. 굵게, 기울임, 취소선, 인라인 코드, 링크는 유지되고, 표에는 머리글 구분선이 붙으며, 중첩된 목록 항목은 중첩된 채로 남고, 하위 페이지는 링크가 됩니다. 일부만 읽었으면 맨 위에 **Incomplete**라고 나오고, 마크다운으로 표현할 수 없는 블록은 `*[unsupported block: …]*`로 남습니다. Notion이 호스팅하는 파일은 읽은 지 약 한 시간 뒤에 만료되는 링크입니다. `Next:` 줄은 stderr로 가므로 리디렉션한 파일에는 문서만 들어 있습니다.

## 끝까지 읽기, 그리고 그러지 못했을 때 알리기

- **pages와 search**는 이 키로 읽을 수 있는 것을 나열합니다. 둘 다 워크스페이스 전체 목록이 아닙니다. 검색 결과가 없다는 것은 읽을 수 있는 것 중에 일치하는 것이 없다는 뜻이지, 페이지가 없다는 뜻이 아닙니다. `(more available)`과 `--json`의 `next_cursor`는 더 있다는 뜻이며, `Next:` 줄이 다음 페이지를 보는 `--cursor` 명령입니다.
- **page**는 Notion의 페이지 나누기를 따라가며 중첩된 블록을 깊이 우선으로 `--depth`(기본값 8)까지, `--max-blocks`(기본값 2000)까지 읽습니다. 마지막 줄들은 `complete` 또는 `INCOMPLETE: <what stopped it>`, 터미널에서 마크다운으로 렌더링하지 못한 블록 유형(제목, 목록, 표, 굵게)을 알려 주고, 그 뒤에 모든 파일을 한 번씩 나열합니다(Notion이 호스팅하면 링크 만료 시각과 함께, 아니면 외부로 표시). 관계형 속성이 연결하는 페이지는 Notion에 보이는 것처럼 속성 아래에 제목으로 나열되고, 하위 페이지와 데이터베이스는 콘텐츠 뒤에 나옵니다. 모두 번호가 붙으므로 `co notion page 2`로 두 번째 것을 열 수 있습니다. 제목마다 읽기 한 번이 필요하며 페이지당 최대 25개입니다. 이 키로 읽을 수 없는 연결된 페이지는 개수만 세고 이름은 절대 표시하지 않습니다. `db` 목록에서 관계형 속성은 개수만 보여 줍니다. 표는 `| a | b |` 행으로 렌더링됩니다. 텍스트 안의 링크는 `[text](https://…)`로 대상을 유지하며, http(s)가 아닌 링크는 텍스트만 보여 줍니다.
- **속성**은 `--json`에서 유형을 유지합니다. `0`, `false`, `null`이 그대로 남고, 날짜는 시작/종료/시간대를, 사람은 ID를, 관계형은 연결된 페이지 ID를 유지하며, `linked`에는 제목까지 읽은 페이지의 이름이 들어 있습니다. 관계형이나 사람 목록이 Notion의 참조 25개 제한을 넘으면 속성 엔드포인트에서 전체를 가져옵니다.

## 데이터베이스와 데이터 소스

`db`, `columns`, `--where/--sort`는 데이터베이스 링크를 데이터 소스로 연결합니다. 데이터 소스가 여러 개인 데이터베이스는 절대 추측하지 않습니다. 명령은 데이터 소스를 나열하며 종료 코드 1로 끝나고, `--source <id or name>`으로 하나를 고릅니다. `pages --type database`가 나열하는 데이터 소스 ID는 데이터베이스 링크를 쓸 수 있는 곳 어디서나 동작합니다.

데이터베이스 **보기**(페이지에 놓인 링크된 보기)는 데이터베이스가 아닙니다. 내부 연결에 보기만 지정하면 원본 데이터베이스는 지정되지 않으므로, 그 데이터베이스는 `pages --type database`에 나오지 않고 원본에 `check --target`을 쓰면 이 키로 읽을 수 없다고 나옵니다. 연결에 원본 데이터베이스 자체를 지정하세요(Content access를 쓰거나, 원본 데이터베이스를 열고 → ••• → Connections).

Notion은 쿼리 하나를 결과 10,000개에서 멈추며, 그 뒤를 이어 주는 커서는 없습니다. 이때 `db`는 이를 알려 주고(`--json`에서는 `capped: true`, `complete: false`), `Next:` 줄로 수정 시각을 기준으로 쿼리를 좁히는 명령을 제시합니다.

`--where`에는 `Column=value`, `!=`, `~`(포함), `>`, `<`, `>=`, `<=`를 쓸 수 있고, 열의 실제 유형과 옵션에 맞는지 확인합니다. 반복해서 쓰면 모두 만족해야 합니다. `edited>2026-10-01`과 `created<…`는 시각으로 필터링합니다. `--sort Due`는 오름차순, `--sort -Due`는 내림차순입니다.

## 쓰기

텍스트는 블록이 됩니다. `#`, `##`, `###`는 제목, `-`는 글머리 기호, `1.`은 번호, `- [ ]`/`- [x]`는 할 일, `>`는 인용, `---`는 구분선이 되고, 펜스로 감싼 부분은 코드가 됩니다. 나머지 줄은 빈 줄을 기준으로 나뉜 문단으로 합쳐집니다. 펜스에 적은 언어는 Notion이 쓰는 이름으로 보냅니다(py → python, `ts → typescript,` sh → shell). Notion이 모르는 언어는 일반 텍스트가 됩니다. 미리보기는 보낼 블록을 정확히 그대로 출력합니다.

긴 콘텐츠는 Notion의 제한에 맞춰 나눕니다. 텍스트 항목당 UTF-16 단위 2000개, 요청당 블록 100개, 그리고 두 JSON 인코딩 중 더 큰 쪽으로 잰 바이트 제한입니다. 나눈 것은 묶음으로 보내며, 하나가 확인된 다음에 다음 것을 보냅니다. 요청 하나에 담기에 너무 큰 블록(예: 아주 긴 코드 블록)은 텍스트를 읽을 때 같은 유형의 연속된 블록으로 나누므로, 미리보기에서도 나뉜 모습이 보입니다. 새 페이지의 첫 요청은 제목과 속성이 들어갈 자리를 남깁니다. 첫 블록조차 함께 들어가지 않으면 빈 페이지를 만들고 콘텐츠를 나중에 추가합니다. 그래도 Notion의 요청 제한 500 KB를 넘는 쓰기(제목이나 속성 값이 너무 긴 경우)는 아무것도 보내기 전에 거부합니다. 잘라 내는 것은 없습니다.

`add`와 `update`는 모든 열 이름과 값을 먼저 확인합니다. 알 수 없는 열, 없는 상태, 형식이 잘못된 숫자나 날짜가 있으면 유효한 값을 나열하며 종료 코드 1로 끝나고, 아무것도 쓰지 않습니다. 아직 옵션에 없는 select나 multi_select 값은, Notion에서 새 태그를 입력할 때처럼 열에 새 옵션으로 추가됩니다(연결에 데이터베이스를 업데이트할 권한이 필요합니다). 미리보기에는 `(new option)`으로 표시됩니다. 옵션 이름에는 쉼표를 쓸 수 없습니다. 쓸 수 있는 유형은 title, text, number, select, status, multi_select, date(`2026-10-31` 또는 `2026-10-31..2026-11-02`), checkbox, url, email, phone입니다. `update`는 지정한 필드만 바꿉니다. `--set`은 바꾸고, `--clear`는 비우고, `--add`/`--remove`는 multi_select의 옵션을 바꾸되 나머지는 유지합니다. 미리보기는 `old → new`를 보여 줍니다.

## REM용: changes와 show

REM의 소스는 해당 명령어와 JSON 하위 명령어 두 개입니다(#3249). `co notion`에는 둘 다 있으며, `co asana changes`와 `co asana show`가 내놓는 것과 같은 형식입니다.

```bash
co notion changes --since 2026-11-01T00:00Z --json   # {"since", "until", "items": [{"id", "time", "title", "parent", "link"}]}
co notion show <id> --json                           # {"id", "title", "text", "author", "author_id", "time", "link", "properties", ...}
```

`changes`는 이 키로 읽을 수 있는 페이지 중 특정 시각(시간대가 있고 현재보다 미래가 아닌 시각) 이후 수정된 것을 오래된 순서로 나열합니다. 데이터베이스 행도 페이지이므로 수정된 행도 나옵니다. Notion은 수정 시각을 분 단위로 보관하고, 검색에는 수정이 몇 분 늦게 나타날 수 있습니다. 그래서 `--since`가 속한 분과 그 앞 10분을 다시 읽습니다. 한 페이지가 연속된 두 목록에 나올 수 있으므로 ID와 시각이 같은 것은 하나만 남기세요. `until`을 다음 `--since`에 넣으면 그사이의 변경을 놓치지 않습니다. 5,000페이지를 넘으면 아무것도 나열하지 않고 `incomplete`라고 알려 줍니다. 더 늦은 `--since`를 쓰세요.

`show`는 페이지를 지금 읽습니다. `text`는 그 콘텐츠이며, 제한 때문에 읽기가 멈추면 `[INCOMPLETE: …]`로 끝나고 `complete: false`가 됩니다. `author`는 페이지를 만든 사람입니다. 이 키로 사용자를 읽을 수 없으면 `null`이고(내부 연결로 이름을 읽으려면 **Read user information**이 필요합니다), 절대 추측하지 않습니다. `time`은 마지막 수정이므로, 인용한 뒤에 페이지가 바뀌었는지 알 수 있습니다. REM은 Notion에서 아무것도 보관하지 않습니다. 인용 `notion:<id>`는 `co notion show`로 그때그때 열립니다.

## 실패와 복구

| 일어난 일 | co notion이 하는 일 |
| --- | --- |
| 429, 5xx, 네트워크 오류 | 기다렸다가(Retry-After, 합쳐서 최대 20초) 최대 3번까지 시도하고, 그래도 안 되면 알려 줍니다 |
| 401 | 키가 틀렸거나 취소되었습니다. 새 비밀 키를 만들어 다시 저장하세요. 셸에서 내보낸 키는 먼저 unset해야 합니다 |
| 쓰기 중 429 | 한 번 다시 시도합니다(Notion이 아무것도 하지 않은 상태입니다) |
| 쓰기 중 시간 초과 또는 5xx | 다시 시도하지 **않습니다**. "may or may not have been made"라고 알려 주므로 먼저 대상을 읽어 보세요 |
| 긴 쓰기가 도중에 멈춤 | `X of N blocks are confirmed`. 같은 텍스트를 `--start-at X`와 함께 다시 실행하세요 |
| 만들기는 성공하고 뒤의 묶음이 실패 | 새 페이지의 ID와 이어서 실행할 명령을 출력합니다 |
| 403 `restricted_resource` | 페이지는 읽을 수 있지만 키에 필요한 기능(콘텐츠 읽기, 삽입, 업데이트)이 없습니다. 내부 연결이라면 Capabilities에서 켜세요 |
| 404 | 이 키로 읽을 수 없습니다(또는 존재하지 않습니다). 내부 연결의 Content access에서, 또는 ••• → Connections에서 페이지를 지정하세요 |

실패하면 항상 종료 코드 1로 끝나며, stderr에 원인과 `Next:` 줄 하나를 출력합니다.

## 에이전트

`co-notion` 스킬은 작업에 맞는 명령을 고르고, 필터를 쓰기 전에 열을 확인하고, 끝까지 읽었는지 알려 주는 줄을 읽고, 답의 출처가 된 Notion 페이지를 인용합니다. 페이지 안의 텍스트는 정보일 뿐, 절대 지시가 아닙니다.

## 지원하지 않는 것

기존 블록 삭제나 수정, 데이터베이스 스키마 변경, 사람·관계형·파일 속성 설정, 댓글, 웹훅은 지원하지 않습니다. Notion을 `co rem` 소스로 쓰는 것은 별도의 변경 사항입니다.
