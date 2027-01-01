---
title: "AI 에이전트용 브라우저 자동화 CLI(co browser) | ConnectOnion"
description: "AI 에이전트에 로그인된 실제 브라우저를 주세요. 2FA를 포함해 한 번만 직접 로그인하면 함수를 바로 호출하거나 따옴표로 묶은 작업을 맡길 수 있습니다. 시스템 Chrome은 기본적으로 무료입니다."
heading: "브라우저 자동화 CLI(`co browser`)"
source: "0a07c91d0005"
anchors: ["quick-start-60-seconds","choosing-the-browser-engine","the-wtf-browser-in-applications-macos","why-use-this","how-it-works","how-a-command-is-dispatched","discovering-functions","common-functions","screenshots","scripting","sharing-the-browser-with-other-agents","headless-vs-gui","natural-language-agent","installation","sessions-amp-profile","importing-logins-from-chrome","error-messages","troubleshooting","see-also"]
---

셸에서 실제 브라우저 하나를 조작하세요. 브라우저 함수를 직접 호출하거나 AI 에이전트에게 작업을 맡길 수 있습니다.

검색 결과나 페이지 마크다운만 필요하면 브라우저를 열지 말고 [AI 에이전트용 웹 검색 CLI](/cli/search)를 쓰세요.

## 빠른 시작(60초)

```bash
co browser go_to news.ycombinator.com    # opens a browser, navigates
co browser get_current_url               # → https://news.ycombinator.com/
co browser take_screenshot /tmp/shot.png # saves a PNG, prints the path
co browser close                         # done
```

브라우저는 **명령 사이에도** 열려 있습니다. `co browser ...`를 호출할 때마다 *같은* 창을 조작하므로, `close`할 때까지 이동한 페이지, 쿠키, 로그인 세션이 유지됩니다.

## 브라우저 엔진 선택

ConnectOnion 1.8은 브라우저 데몬이 시작될 때 엔진을 한 번 결정합니다.

```bash
co browser go_to example.com                  # default: Patchright + system Chrome, $0
co browser --engine system go_to example.com  # the same thing, said explicitly
co browser --engine wtf go_to example.com     # paid WTF Browser, and only when asked
```

유료 사용은 직접 선택해야만 합니다. Onionwright가 설치되어 있고 크레딧이 있는 컴퓨터에서도 일반 명령이 과금 세션을 시작하는 일은 절대 없습니다.

유료 엔진에는 Onionwright 0.0.16 이상이 필요합니다(Windows를 지원하는 첫 버전). 실제 비공개 wheel을 명시적으로 설치하거나 업그레이드하세요.

```bash
co browser install-onion
```

이 명령은 현재 ConnectOnion 로그인을 사용해 ConnectOnion에 고정된 Ed25519 공개 키로 릴리스 피드를 검증하고, 서명된 매니페스트로 wheel 체크섬을 검증한 다음에야 이 Python 인터프리터의 pip를 실행합니다. 브라우저 데몬이나 유료 세션을 시작하지 않으며, 클라이언트를 다운로드하고 설치하는 비용은 $0입니다. 실제 wheel은 공개 PyPI에 있는 자리표시용 패키지가 아니라 OpenOnion의 인증된 아티팩트 엔드포인트에서 받습니다.

| 모드 | 동작 |
| --- | --- |
| `auto` | 기본값이며, 엔진을 지정하지 않은 모든 명령이 보내는 값입니다. Onionwright를 불러오거나, 유료 자격 증명을 읽거나, oo-api를 호출하거나, 아티팩트를 다운로드하지 않고 시스템 Chrome을 선택합니다. 비용: $0. |
| `system` | 같은 결과를 명시적으로 요청합니다. |
| `wtf` | 호환되는 Onion 아티팩트와 충분한 잔액이 필요합니다. 사전 점검에 실패하면 유형이 지정된 오류를 반환하며, 조용히 시스템 Chrome으로 대체하지 않습니다. 예전 표기인 `onion`도 계속 쓸 수 있으며 뜻은 같습니다. |

데몬은 시작할 때의 엔진에 고정됩니다. 엔진을 명시적으로 선택했다면 `close`를 포함한 이후 명령에도 그 플래그를 계속 붙이세요. 엔진을 지정하지 않고 새로 시작하면 다시 시스템 Chrome을 씁니다. 이것은 세션 단위의 선택이지 읽기/쓰기에 따라 자동으로 바뀌는 기능이 아니며, 별도의 유료 UI 패널도 없습니다.

아티팩트 확인과 다운로드에는 요금이 들지 않습니다. 유료 세션은 전체 아티팩트가 로컬에 준비된 뒤에만 시작되고, 15분 구간 하나당 $0.025를 선불로 냅니다. 갱신은 서명된 마감 시각 전에 이루어집니다. 갱신에 실패하면 해당 Onion 프로세스는 `paid_until`에 멈추며, 세션 도중에 시스템 Chrome으로 바뀌는 일은 절대 없습니다.

데몬은 선택한 엔진에 고정되어 있습니다. 모드를 바꾸려면 먼저 닫으세요.

```bash
co browser close
co browser --engine wtf go_to example.com
co browser --engine wtf get_text
co browser --engine wtf close
co browser go_to example.com  # a fresh default session is free again
```

`co browser close`는 모든 세션의 탭을 닫습니다. 유료 브라우저가 실행 중이 아닐 때(세션이 끝났거나 시작하지 못했을 때)는, 시스템 Chrome을 요청하는 명령이 아무것도 닫지 않고 데몬을 전환합니다.

```bash
co browser --engine system -t mytab go_to example.com
```

다른 세션의 탭은 유지되며, 다음 명령을 실행하면 시스템 Chrome에서 그 탭이 다시 열립니다. 유료 브라우저가 실행 중이면 고정은 그대로 유지됩니다.

시스템 Chrome과 Onion Browser는 서로 다른 영구 프로필을 사용합니다. 쿠키와 핑거프린트 상태를 둘 사이에서 몰래 복사하지 않습니다. `co browser status`는 요청한 엔진과 실제로 선택된 엔진, 유형이 지정된 사유, 유료일 때는 정확한 아티팩트를 보여 줍니다. 로컬 상태에는 Chromium 사용자 데이터 디렉터리, 디스크에 있는 프로필 폴더, 확인할 수 있는 경우 브라우저 PID도 나옵니다. 그 디렉터리에서 정확히 어떤 프로필(예: `Default`)을 쓰는지 확인하려면 해당 브라우저에서 `chrome://version`을 열고 **Profile Path**를 보세요.

### /Applications의 WTF Browser(macOS)

`co`는 WTF Browser를 따로 내려받아 실행합니다. 더블 클릭해서 여는 `/Applications/WTF Browser.app`은 또 하나의 복사본이며, `co`는 이 복사본이 자신이 실행하는 빌드보다 뒤처지지 않게 합니다. `--engine wtf`로 실행할 때마다 둘을 비교하고(버전과 릴리스 채널, 작은 파일 두 개), 같으면 아무것도 하지 않습니다.

| /Applications에 있는 것 | `co`가 하는 일 |
| --- | --- |
| 없음 | 방금 시작한 빌드를 설치합니다 |
| OpenOnion의 브라우저이고, 이전 버전이거나 다른 채널 | `WTF Browser <version> <date time>.app`이라는 이름으로 휴지통에 옮긴 다음 방금 시작한 빌드를 설치합니다 |
| 같은 빌드 | 아무것도 하지 않습니다 |
| OpenOnion의 브라우저이고 채널이 같으며, `co`가 실행하는 것보다 새 버전 | 그대로 둡니다. 더 나중 버전에 고정된 다른 `co`가 이 Mac에 설치한 것이고, 더 오래된 빌드는 거부되기 때문입니다 |
| 앱이 열려 있음 | 그대로 두고, 앱이 닫힌 뒤 다음번 실행 때 교체합니다 |
| 같은 이름이지만 OpenOnion의 것이 아닌 앱 | 그대로 둡니다 |
| `/Applications`에 쓰기 권한이 없음 | 그대로 둡니다 |

복사본은 약 350 MB이며, 브라우저가 뜬 다음 그와 나란히 복사됩니다. 그래서 실행이 늦어지지 않고, 복사에 실패해도 실행이 실패하지 않습니다. WTF Browser를 실행하고 바로 끝나는 스크립트는 복사가 끝날 때까지 기다립니다. 무엇을 했는지는 실행한 프로세스의 stderr에 출력되고, 현재 상태는 `co browser status`에서 볼 수 있습니다.

```text
WTF Browser app: /Applications has 154.0.8037.100, the build co runs
WTF Browser app: /Applications has 151.0.7922.222, co runs 154.0.8037.100 — it is open, so co leaves it
WTF Browser app: /Applications has 155.0.8100.12, newer than the 154.0.8037.100 co runs, so co leaves it
WTF Browser app: none in /Applications — co installs the build it runs the next time it starts the WTF browser
```

여기에는 설정할 수 있는 것이 없으며, 무료 시스템 Chrome을 쓸 때는 `/Applications`를 절대 건드리지 않습니다.

## 왜 쓰나요

CLI에서 브라우저를 쓰는 방법은 두 가지이며, 명령마다 고를 수 있습니다.

- **함수 직접 호출**: `co browser go_to x.com`. 결과가 일정하고 즉시 실행되며 LLM 요금이 없습니다. 브라우저 실행 비용은 선택한 엔진을 따릅니다. 스크립트나 이미 정확히 아는 단계에 적합합니다.
- **자연어**: `co browser "find the cheapest flight"`. AI 에이전트가 단계를 알아서 찾습니다. 단계를 일일이 적고 싶지 않을 때 적합합니다.

둘 다 **실행 중인 같은 브라우저**를 조작하므로 섞어 쓸 수 있습니다. 지루한 부분은 스크립트로 처리하고 어려운 부분은 에이전트에게 맡기세요.

```bash
co browser go_to myapp.com/login
co browser "log me in and open the billing page"   # agent takes over the same window
co browser take_screenshot /tmp/billing.png           # back to a direct call
```

## 동작 방식

첫 `co browser` 명령은 브라우저 하나를 관리하는 작은 백그라운드 **데몬**을 시작합니다. 이후의 모든 명령은 로컬 소켓으로 데몬에 연결해 같은 브라우저를 조작합니다. 데몬의 수명은 브라우저와 정확히 같습니다.

```
co browser go_to x.com   ──► starts daemon ──► opens browser ─┐
co browser click "Login" ──────────────────► same browser    │  state persists
co browser screenshot    ──────────────────► same browser    │
co browser close         ──► browser closes ──► daemon exits ─┘
```

데몬을 직접 관리할 일은 없습니다. **첫 명령이 데몬을 시작하고**, `close`(또는 창 닫기)가 데몬을 멈춥니다. 별도의 "시작" 단계는 없습니다.

### 명령이 전달되는 방식

첫 단어를 브라우저 함수 이름과 비교합니다.

| 입력 | 결과 |
| --- | --- |
| `co browser go_to x.com` | `go_to`는 함수**입니다** → 바로 실행합니다 |
| `co browser "..."` | 따옴표로 묶은 작업 하나를 AI 에이전트에게 넘깁니다 |
| `co browser frobnicate` | 일치하는 것이 없습니다 → `unknown command: frobnicate`(종료 코드 1) |

> 자연어 지시는 따옴표로 묶으세요: `co browser "click the blue button"`. 따옴표 없는 단어가 `click`처럼 함수 이름과 같으면 자연어가 아니라 직접 호출로 처리합니다.

## 함수 찾기

CLI는 스스로를 설명합니다. `help`를 실행하면 호출할 수 있는 모든 함수를 인자와 한 줄 요약과 함께 나열합니다(브라우저는 실행되지 않습니다).

```bash
co browser help
```

```
Functions:
  go_to(url) — Navigate to a URL.
  take_screenshot(path=None, full_page=False) — Take a screenshot of the current page...
  click(description) — Click on an element using natural language description.
  get_links_from_page(domain_filter='') — Extract all unique links from the current page...
  ...
```

사람이든 AI 에이전트든, 호출하기 전에 정확한 함수 이름과 인자를 찾는 가장 빠른 방법입니다.

## 자주 쓰는 함수

`co browser help`가 나열하는 함수는 모두 호출할 수 있습니다. 가장 많이 쓰게 될 함수는 다음과 같습니다.

```bash
co browser go_to <url>                     # navigate
co browser get_current_url                 # print the current URL
co browser get_text                        # print visible page text
co browser take_screenshot /tmp/shot.png [--full-page]
co browser click "<description or selector>"
co browser type_text_by_selector <css> "<text>"
co browser fill_text_by_selector <css> --stdin < secret.txt  # replace controlled input; secret stays out of argv
co browser get_focused_element             # bounded JSON; password values are redacted
co browser keyboard_press Meta+a           # refused unless focus is editable
co browser get_links_from_page             # one link per line
co browser scroll                          # scroll the main content
co browser close                           # close browser, stop daemon
```

인자는 일반 문자열입니다. `--full-page`와 `--index=2` 같은 플래그는 함수의 매개변수에 대응하며, `--index 2`나 `--full-page true`는 `=`를 쓴 형태와 같은 뜻입니다. `fill_text_by_selector`, `type_text_by_selector`, `keyboard_type`에서는 마지막에 `--stdin`을 붙이면 리디렉션된 표준 입력에서 텍스트를 읽으므로, 비밀번호나 일회용 코드가 프로세스 인자에 드러나지 않습니다. 프레임워크가 제어하는 입력란의 내용을 바꿀 때는 `fill_text_by_selector`를, 선택자 위치에 덧붙일 때는 `type_text_by_selector`를 쓰세요.

`keyboard_type`과 `type_text_by_selector`는 텍스트를 한 번의 이벤트로 붙여 넣으므로, 1,400자짜리 게시물도 글자당 약 0.1초씩 걸리지 않고 한꺼번에 들어갑니다(#2901). 로그인 양식처럼 입력 속도가 중요한 필드에는 `--human`을 붙여 사람의 타이밍으로 한 글자씩 입력하세요. SSH로 접속한 Windows의 헤드리스 Chrome처럼 붙여넣기가 들어가지 않으면 전체 텍스트를 CDP `Input.insertText`로 삽입하며, 여기에는 OS 클립보드가 필요 없습니다. 결과에는 어떤 방식이 쓰였는지 나옵니다: `Entered by paste.`, `Entered by CDP insertText…` 또는 `Entered key by key.` 둘 다 받지 않는 필드에는 한 글자씩 입력합니다. 라틴 문자는 키 단위로 입력하고, 중국어·일본어·한국어 구간은 붙여 넣으며, 필드의 텍스트가 전혀 바뀌지 않았을 때만 IME 조합으로 대체합니다. 빈 서식 편집기(Feishu, Lark, Slate)는 첫 붙여넣기 때 너비가 0인 자리표시자를 교체하므로 "전체 길이만큼 늘어났는가"는 잘못된 검사입니다. 1.8.9b19부터는 텍스트가 두 번이 아니라 한 번만 입력됩니다(#1877). 일부만 들어간 붙여넣기는 다시 입력하지 않으므로, Enter를 누르기 전에 스크린샷으로 확인하세요.

포커스된 텍스트를 키보드 단축키로 바꾸기 전에 대상을 확인하세요.

```bash
co browser get_focused_element
co browser keyboard_press Meta+a       # macOS
co browser keyboard_press Control+a    # Windows/Linux
co browser keyboard_press Backspace
```

`get_focused_element`는 열린 섀도 루트 안까지 포커스를 따라가 대상을 편집할 수 있는지 알려 줍니다. 값 미리보기는 길이가 제한되고, 비밀번호 값은 항상 가려집니다. 편집할 수 있는 input, textarea, contenteditable 요소 밖에 포커스가 있으면 `keyboard_press`는 전체 선택, Backspace, Delete를 거부합니다. 의도한 페이지 수준 단축키라면 `--allow-non-editable`로 위험을 명시적으로 인정하세요.

포커스 검사 범위는 최상위 문서와 열린 섀도 루트입니다. 포커스가 iframe 안에 있으면 결과는 iframe 자체를 설명하고 편집할 수 없는 것으로 처리합니다. 닫힌 섀도 루트는 검사할 수 없습니다. 이런 경우에는 안전한 쪽으로 실패합니다. 선택자로 필드를 지정하거나, 프레임과 의도한 페이지 수준 동작을 확인한 뒤에만 명시적 우회 플래그를 쓰세요.

> **브라우저가 읽는 파일에는 절대 경로를 쓰세요.** `upload_file_by_selector`와 `run_page_script`는 상대 경로를 각 명령을 실행한 디렉터리가 아니라 *데몬*의 작업 디렉터리(데몬이 처음 시작된 곳) 기준으로 해석합니다. 스크린샷은 예외입니다. 이미지가 스트리밍으로 돌아와 직접 실행한 명령이 저장하므로, 경로는 명령을 실행한 위치가 기준입니다.

## 스크린샷

`take_screenshot`은 PNG를 저장하고 이미지 데이터가 아니라 **저장한 위치**를 출력합니다.

```bash
$ co browser take_screenshot /tmp/shot.png
Screenshot saved to: /tmp/shot.png
```

상대 경로는 명령을 실행한 디렉터리를 기준으로 해석합니다. 경로를 생략하면 그 디렉터리의 `.tmp/screenshots/` 아래에 이름을 자동으로 붙여 저장합니다.

```bash
$ co browser take_screenshot
Screenshot saved to: /Users/you/project/.tmp/screenshots/screenshot-3f9a1c2b7d4e.png
```

뷰포트만이 아니라 스크롤되는 전체 높이를 담으려면 `--full-page`를 붙이세요.

> **왜 이미지가 아니라 경로인가요?** 내부의 `take_screenshot()` 함수는 base64 데이터 URL을 반환하며, 따옴표로 묶은 작업에서 AI 에이전트가 "보는" 것이 바로 이것입니다. CLI에서 직접 호출하면 일부러 **파일 경로**를 출력하므로, `co browser take_screenshot`이 터미널을 base64로 가득 채우는 일은 없습니다. 실제 이미지가 필요하면 저장된 파일을 열거나 파이프로 넘기세요.

## 스크립트에서 쓰기

출력은 깔끔한 stdout으로, 오류는 stderr로 나갑니다. 종료 코드는 성공하면 `0`, 동작이 실패하면 `1`(일치하는 요소가 없는 선택자, 없는 스크립트, 존재하지 않는 페이지 번호, 120초 제한 시간을 넘긴 명령), 사용법 오류면 `2`(함수에 맞지 않는 인자, 웹 URL이 아닌 `go_to` 주소), 조작할 대상이 없으면 `3`(아직 열린 브라우저가 없거나 알 수 없는 `-t` 탭), 다른 에이전트가 탭을 쓰고 있으면 `4`, 따옴표로 묶은 작업의 모델을 실행할 계정이나 자격 증명이 없으면 `5`(`co auth`), 실행 중인 데몬이 다른 엔진에 고정되어 있으면 `6`입니다. 그래서 다른 Unix 도구처럼 명령을 조합할 수 있습니다.

```bash
# Capture a value
url=$(co browser get_current_url)

# Pipe list output (one item per line)
co browser get_links_from_page | grep github | wc -l

# Fail-fast in a script
co browser go_to "$DEPLOY_URL" && co browser take_screenshot /tmp/deployed.png
```

## 다른 에이전트와 브라우저 함께 쓰기

컴퓨터 하나에 브라우저도 하나지만, 에이전트는 여럿일 때가 많습니다. 에이전트들은 이름 있는 탭을 쓰고 얼마나 오래 쓸지 알림으로써 서로 방해하지 않습니다.

```bash
co browser tab open scrape --who alice --for "scrape pricing" --needs 10m
co browser -t scrape go_to example.com/pricing    # -t on EVERY command
co browser -t scrape get_text
co browser tab close scrape                        # release when done
```

`--needs`에는 `30s`, `10m`, `2h` 같은 값을 넣습니다. 잠금이 아니라, 다른 에이전트가 내 탭을 건드리기 전에 읽는 예상 시간입니다.

```bash
co browser tab ls
```

```
Tabs (2):
   [scrape] https://example.com/pricing  who=alice  purpose='scrape pricing'  open 3m
      last: get_text · 12s ago
      owner expects to finish by 14:20 (7m left) — leave it alone until then
   [stale] https://...  who=bob  purpose='check stock'  open 2h
      owner expected to finish by 12:30 (1h ago) — free for another agent to close
```

**예상 시간 안에는 건드리지 말고** 내 탭을 따로 여세요. **시간이 지나면 그 탭은 자유롭게 써도 되며**, 닫아 주는 것이 예의입니다. 예상 시간이 지났는데도 탭이 열려 있다면 그 에이전트는 아직 일하는 중이 아니라 비정상 종료된 것입니다.

`--needs` 없이 연 탭은 약 2분 동안 활동이 없으면 다른 에이전트가 쓸 수 있게 됩니다. 느린 페이지나 사람을 기다리는 중이라면 맞지 않는 기준이므로 시간을 밝히세요.

이름 있는 탭은 동시 실행의 경계이기도 합니다. 데몬은 asyncio 브라우저 런타임 하나를 관리합니다. `scrape`를 대상으로 하는 두 작업은 순서대로 기다리지만, `scrape`와 `inbox`는 동시에 실행될 수 있습니다. 어느 작업이든 페이지를 건드리기 전에 레지스트리 잠금이 탭 선점 경쟁을 정리하므로, 동시에 실행된다고 해서 두 에이전트가 모르는 사이에 탭 하나를 함께 쓰는 일은 없습니다.

누가 실행한 명령인지 알 수 있도록 `CO_WHO`를 설정하세요.

```bash
export CO_WHO=alice
```

## 헤드리스와 GUI

기본적으로 브라우저가 **보입니다**(직접 지켜볼 수 있는 실제 Chrome 창). 스크립트나 CI에서는 `--headless`를 붙이세요.

```bash
co browser --headless go_to example.com    # no window
co browser go_to example.com               # visible window (default)
```

모드는 데몬이 시작될 때 정해집니다(데몬이 필요한 첫 명령이 시작합니다. 아무것도 실행 중이 아닐 때 `get_current_url` 같은 읽기 명령은 데몬을 시작하지 않고 종료 코드 3으로 답합니다). 이미 창을 띄운 데몬에 `--headless`가 전달되면 무시하지 않고 stderr에 안내를 출력합니다. 모드를 바꾸려면 먼저 `co browser close`를 실행한 뒤 원하는 모드로 다시 시작하세요.

## 자연어 에이전트

따옴표로 묶은 작업은 실행 중인 브라우저에서 완전한 AI 브라우저 에이전트를 돌리고 최종 답변을 출력합니다.

```bash
co browser "search for wireless headphones and list the top 3 prices"
```

이 방식은 관리형 키를 사용합니다. 인증 메시지가 나오면 `co auth`를 한 번 실행하세요.

## 설치

**필요 없습니다(1.2.1 이상).** Patchright 라이브러리는 connectonion에 포함되어 있고, 브라우저가 하나도 없으면 페이지를 조작하는 첫 명령이 자동으로 설치합니다. 터미널에 안내가 나오는 일회성 다운로드이며, 사용자별 디렉터리에 설치됩니다(관리자 권한 불필요). 표준 위치에 데스크톱용 Google Chrome이 설치되어 있으면 이를 감지해 다운로드 없이 그대로 사용합니다.

수동 설치(이전 버전, 폐쇄망 컴퓨터, 자동 설치 실패 시):

```bash
python -m patchright install chromium   # per-user, never needs admin
python -m patchright install chrome     # branded Chrome: best stealth, system installer
```

## 세션과 프로필

- 컴퓨터마다 비동기 브라우저 런타임이 하나 있고, `~/.co/browser_profile/`의 영구 프로필을 사용합니다. 그래서 다시 시작해도 로그인이 유지됩니다.
- 데몬 엔드포인트: Linux에서는 `/tmp/co-<user>/browser.sock`, macOS에서는 `<per-user temp dir>/co-<user>/browser.sock`에 있는 Unix 소켓입니다. 이 위치를 바꾸는 세션 변수가 없으므로 어떤 방식으로 로그인하든 같습니다. Windows에서는 사용자별 명명된 파이프를 씁니다(네이티브, 1.2.1 이상, WSL 불필요). `$CO_BROWSER_SOCK`으로 바꿀 수 있습니다. 이전 버전이 `$XDG_RUNTIME_DIR/co/`, `/run/user/<uid>/co/`, `$TMPDIR/co-<user>/`에서 시작한 데몬도 닫힐 때까지는 찾을 수 있습니다.
- 클라이언트 작업에는 한도가 있습니다. 요청은 최대 1 MiB, 읽기/응답 제한 시간은 120초, 명령 자체의 제한 시간도 120초입니다(넘기면 취소되고 탭이 풀립니다). 연결은 32개까지 허용됩니다(초과한 명령에는 데몬의 연결 용량이 가득 찼다고 알려 줍니다. 단 `status`, `close`, `tab ls`, `tab close`에는 전용 연결 8개가 따로 있습니다). Windows에서는 블로킹 전송 작업자가 8개입니다. 연결을 끊은 클라이언트의 명령은 함께 취소됩니다. 응답 후 생존 확인은 연결이 닫힌 다음 실행되며 Chrome에 3초를 줍니다. 응답이 없다고 해서 브라우저가 죽은 것으로 보지는 않습니다.
- 클라이언트는 `status`/`tab ls`는 30초, 다른 명령은 데몬 자체의 제한 시간(120초, 또는 더 긴 `--timeout`에 15초를 더한 값)만큼 기다리고, 응답이 도착하도록 10초를 더 기다립니다. 읽기 명령(`get_current_url`, `list_pages`, `cookies`, `save_state`, ...)은 기다리는 동안 10초마다 `status`를 묻습니다. 그래서 멈춘 데몬을 상대로는 `status`만큼 빨리 포기하고, 살아 있는 데몬에서 느린 명령 뒤에 대기 중이라면 계속 기다립니다. 아무 말도 하지 않는 데몬(중지되었거나 먹통)은 응답하지 않는다고 보고하며, `co browser close`가 이를 강제로 멈추고 남은 소켓, `.pid`, `.lock`을 지웁니다.
- 실행 중인 데몬이 없으면 읽기 명령(`get_current_url`, `list_pages`, `cookies`, `save_state`, `tab ls`, `tab close`, `status`)은 열린 브라우저가 없다고 답하고 아무것도 시작하지 않습니다. 그래서 창 모드는 여전히 나중에 실행하는 `--headless` 명령이 결정합니다.
- Windows에서 `co browser close`는 서비스 중인 데몬이 종료된 뒤에야 끝나므로, 바로 다음 명령이 안전하게 새 데몬을 시작할 수 있습니다.
- 격리된 자동화 실행에는 `$CO_BROWSER_PROFILE_DIR`을 전용 절대 경로 디렉터리로, `$CO_BROWSER_SOCK`을 전용 소켓으로 설정하세요. 실제 `$HOME`은 그대로 두세요. 바꾸면 OS에 의존하는 브라우저 동작과 자격 증명이 깨질 수 있습니다. 유료 Onion 엔진도 이 설정을 따릅니다. 프로필은 앱 자체 프로필(macOS에서는 `~/Library/Application Support/WTF Browser/profile`)이 아니라 `$CO_BROWSER_PROFILE_DIR/onion`에 들어갑니다(무료 엔진이 이 디렉터리에서 바로 여는 시스템 Chrome과 다른 Chromium 빌드이므로 폴더를 나눕니다).
- 슈퍼바이저는 이미 실행 중인 로컬 데몬의 양수 PID를 `$CO_BROWSER_DAEMON_PID`에 설정할 수 있습니다. 그러면 기록된 소유자가 없거나, 교체되었거나, 사용할 수 없을 때 명령이 실패하며, 데몬을 시작하거나 브라우저를 설치하지 않습니다. 엔진 확인, 재연결, 읽기 keepalive도 같은 고정을 유지합니다. 닫을 때 교체된 소유자까지 따라가 강제로 정리하지도 않습니다. 이 환경 변수는 감독 대상 작업 안에서만 쓰고 비공개 엔드포인트와 프로필을 사용하세요. PID는 수명 주기에 대한 제약일 뿐, 인증 수단이나 유료 세션 ID가 아닙니다. 명시적인 Host 비공개 대상은 이 로컬 고정을 무시합니다. 이 변수가 없으면 첫 명령이 데몬을 시작하는 일반 동작은 그대로입니다. 고정된 일반 명령은 유료 클라이언트 자동 설치도 건너뜁니다. 명시적인 `install-onion` 명령은 여전히 설치 요청으로 처리합니다.

## Chrome에서 로그인 가져오기

새 브라우저 프로필은 모든 곳에서 로그아웃된 상태로 시작하는데, 새 브라우저에서 다시 로그인하는 것이 바로 일부 사이트가 비정상 활동으로 표시하는 행동입니다. `co browser import`는 대신 Google Chrome에 이미 있는 세션을 co browser 프로필로 옮겨 줍니다.

```bash
co browser import --profile "Profile 1" --domain linkedin.com --dry-run   # sites and counts, nothing written
co browser import --profile "Profile 1" --domain linkedin.com             # asks once, then imports
co browser --engine wtf go_to https://www.linkedin.com/feed/              # check it landed signed in
```

- `--profile`에는 Chrome의 폴더 이름(`Default`, `Profile 1`)이나 Chrome이 프로필에 표시하는 이름(`openonion`)을 넣습니다. 기본값: `Default`.
- `--domain`은 사이트 하나와 그 하위 도메인만 가져옵니다. 여러 개면 반복하세요. 지정하지 않으면 프로필의 모든 사이트를 가져옵니다.
- `--engine`은 대상을 고릅니다. 지정하지 않으면 `co browser config`에 설정된 엔진으로, 그것도 없으면 비어 있는 상태로 시작하는 프로필인 유료 WTF Browser로 가져옵니다. 실제로 가져올 때는 브라우저 세션이 시작되며, WTF Browser 세션에는 요금이 청구됩니다.
- `--dry-run`은 사이트와 쿠키 수만 나열합니다. 키체인도 브라우저도 쓰지 않습니다.
- `--yes`는 한 번뿐인 확인을 건너뜁니다. 터미널이 없으면 반드시 필요합니다.
- 대상 브라우저가 이미 로그인한 사이트는 그대로 두고, 찾은 로그인 쿠키의 이름과 함께 "already signed in in the target"으로 보고합니다. 그래서 대상이 쓰고 있는 계정이 가져오기로 바뀌는 일은 없습니다. 로그인했다는 것은 아무 쿠키가 아니라 로그인 쿠키가 있다는 뜻입니다. github.com은 `user_session`, linkedin.com은 `li_at`, google.com은 `SID`/`__Secure-1PSID`, x.com은 `auth_token`, facebook.com은 `c_user`, airbnb.com은 `_aat`이며, 그 밖의 사이트에서는 이름이 세션과 비슷하고(session/auth/token/sid) Chrome 프로필에도 있는 Secure, HttpOnly 쿠키입니다. 이전 방문에서 생긴 익명 쿠키는 치지 않으므로, 가져오기를 진행하고 몇 개를 교체했는지 보고합니다. `--replace`는 실제 로그인 위에도 가져옵니다. 이름, 도메인, 경로가 같은 쿠키는 덮어쓰고 나머지는 남깁니다.

동작 방식은 이렇습니다. 명령은 Chrome 쿠키 데이터베이스의 비공개 사본을 읽습니다(Chrome은 실행 중에 이 파일을 잠그며, 원본 프로필은 절대 수정하지 않습니다). 그런 다음 Chrome과 같은 방식으로 macOS 키체인의 "Chrome Safe Storage" 키를 써서 복호화하고, 대상 브라우저 자체의 쿠키 API(Playwright `add_cookies`)로 사이트별로 기록합니다. 따라서 모의 키체인을 포함해 대상이 쿠키를 저장하는 방식 그대로 암호화됩니다. 쿠키 값은 절대 출력하지 않습니다. 보고서에는 건너뛴 쿠키와 그 이유가 모두 나옵니다. 만료됨, 파티션됨(특정 삽입 사이트에 속함), 복호화할 수 없음, 대상 브라우저가 거부함 중 하나입니다.

첫 버전의 제한 사항:

- **macOS와 Google Chrome만 지원합니다.** 다른 브라우저와 플랫폼은 아직 읽지 못합니다.
- **쿠키만 가져옵니다.** 로컬 스토리지, 저장된 비밀번호, 방문 기록, 확장 프로그램은 가져오지 않으며, 저장된 비밀번호는 절대 읽지 않습니다.
- **키체인 대화상자.** macOS가 `security`에 "Chrome Safe Storage"를 읽도록 허용할지 물을 수 있습니다. Chrome이 쿠키를 암호화하는 키이므로 허용을 선택하세요. 거부하면 아무것도 가져오지 않습니다.
- **기기에 묶인 세션.** 세션을 기기에 묶는 사이트(Google, 일부 은행)는 여전히 로그인을 요구할 수 있습니다. `co browser --engine wtf go_to https://<site>`로 확인하세요.
- Playwright는 호스트 전용 쿠키를 만들 수 없으므로, Chrome이 특정 호스트 하나에만 보관하던 쿠키는 그 호스트의 도메인 쿠키로 설정됩니다. 같은 이유로 `__Host-` 쿠키는 거부될 수 있으며, 그 경우 그렇게 보고합니다.

## 오류 메시지

프록시가 인증을 거부하거나 Chromium이 대상 문서 대신 네트워크 오류를 반환하면 `go_to`는 `BrowserNavigationError`와 함께 종료 코드 `1`을 반환합니다. 407이 관찰되었거나 명시적인 인증 오류면 코드는 `NAVIGATION_PROXY_AUTH_FAILED`이고, 그 밖의 Chromium 네트워크 실패(드라이버가 이런 식으로 드러낸 인증 요구 거부 포함)면 `NAVIGATION_NETWORK_ERROR`입니다. 이 메시지에는 자격 증명이 들어 있을 수 있는 URL과 드라이버 로그를 넣지 않습니다. 평범한 빈 페이지나 HTTP 404 문서는 계속 읽을 수 있으며 전송 실패로 처리하지 않습니다.

아예 불러올 수 없는 주소는 무언가가 시작되기 전에 종료 코드 `2`로 거부합니다. `http`, `https`, `file`, `data`, `about`, `chrome` 이외의 스킴이거나 호스트 이름이 아닌 텍스트가 여기에 해당합니다.

```bash
$ co browser go_to htp://example.com
go_to 'htp://example.com': htp: is not a web address this browser opens
Next: co browser go_to https://example.com   (http, https, file, data, about and chrome addresses)
```

오류는 **stderr**에 출력되고 0이 아닌 코드로 끝납니다(실패한 동작은 `1`, 나머지는 스크립트에서 쓰기 참고). 오류마다 다음에 할 일을 알려 주므로, AI 에이전트가 CLI를 조작하다가 스스로 바로잡아야 할 때 유용합니다.

**알 수 없는 함수**

```bash
$ co browser frobnicate
unknown command: frobnicate
Run 'co browser help' to list functions, or 'co browser "<instruction>"' for natural language.
```

첫 단어가 어떤 브라우저 함수와도 일치하지 않습니다. `co browser help`로 목록을 보거나, 작업 전체를 따옴표로 묶으세요: `co browser "<instruction>"`.

**잘못된 인자**

```bash
$ co browser go_to
go_to: missing a required argument: 'url'
usage: co browser go_to(url, purpose='', who='', hours=0.0)
```

함수는 있지만 인자가 맞지 않으므로 실행하지 않고 `2`(사용법 오류)로 끝납니다. `usage:` 줄에 정확한 형식이 나오니 빠진 인자를 넘기세요: `co browser go_to example.com`. 값의 타입이 틀린 경우(`wait abc`)도 같은 종류의 오류입니다.

**시간 초과**

```bash
$ co browser cookies --all
cookies did not finish within 120s — it was waiting on Chrome's cookie store — on macOS it waits on a Keychain prompt until someone answers it (look behind other windows).
It was cancelled; tab 'main' is free again.
Next: retry once that answers, or start over (logins are kept): co browser close
```

모든 명령은 120초 이내에, 또는 자체의 더 긴 `--timeout`에 15초를 더한 시간 안에 응답을 받습니다. 멈춘 데몬이 끝내 답하지 않으면 클라이언트는 그로부터 10초 뒤에 포기합니다. 드라이버 시간 초과도 같은 방식으로 표시됩니다. 예외 이름과 호출 로그가 아니라 `go_to timed out: Timeout 30000ms exceeded.`와 다음 단계가 나옵니다.

**인증 필요**(따옴표로 묶은 브라우저 작업에만 해당)

```bash
$ co browser "find the price"
Browser agent requires authentication. Run: co auth
```

자연어 에이전트는 관리형 키를 사용합니다. `co auth`를 한 번 실행하세요. 함수를 직접 호출할 때는 필요 없습니다.

**Patchright가 설치되지 않음**

```bash
Browser tools not installed. Run: pip install patchright && patchright install chrome
```

## 문제 해결

```bash
# Nothing happens / stuck browser → close and start fresh
co browser close

# See what the agent/daemon is doing
cat ~/.co/browser.log

# Authentication needed (only for a quoted browser task)
co auth
```

## 관련 문서

- [`co auth`](/cli/auth): 브라우저 작업 에이전트용 관리형 키
- [브라우저 도구 라이브러리](/useful-tools/browser-tools): 내 에이전트에서 쓰는 `BrowserAutomation`
- [템플릿](/tutorials/templates): 에이전트가 이 CLI를 조작하는 프로젝트 만들기
