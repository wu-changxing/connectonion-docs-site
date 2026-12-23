---
title: "원격 AI 에이전트에서 명령 실행하기(co call) | ConnectOnion"
description: "셸에서 원격 에이전트에 명령 하나를 실행하고 결과를 출력합니다. LLM도 세션도 없이 원격 명령줄처럼 씁니다."
heading: "co call"
lead: "셸에서 원격 에이전트에 명령 하나를 실행하고 결과를 출력합니다. LLM도 세션도 없이 원격 명령줄처럼 씁니다."
source: "ef21f3611bd6"
anchors: ["quick-start","how-it-works","gated-by-the-remotes-whitelist","driving-a-remote-browser","options","scripting","identity","when-to-use","see-also"]
---

## 빠른 시작

```bash
co call 0x3d40... co status
co call 0x3d40... co browser go_to https://example.com
co call --out shot.png 0x3d40... co browser take_screenshot
co call 0x3d40... uptime
```

`co call`은 **`co browser`의 원격 버전**입니다. `co browser take_screenshot`이 이 컴퓨터에서 하는 일을 `co call <address> co browser take_screenshot`은 원격 에이전트에서 합니다. 동사는 같고, 앞에 주소 하나만 더 붙습니다.

## 동작 방식

```text
co call <address> <command...>
        │           │
        │           └── runs on the REMOTE agent, verbatim
        └────────────── the agent's 0x address (or an announced alias)
```

명령은 Python `connect()` 클라이언트가 쓰는 것과 같은 인증된 WebSocket으로 전송되고(직접 또는 릴레이 경유), 원격의 직접 실행 경로에서 실행되며, 원본 출력이 그대로 돌아옵니다. 내부적으로는 이렇습니다.

```python
connect(address).call("bash", command="<command...>")
```

## 원격의 화이트리스트로 제한

무엇을 실행할 수 있는지는 원격이 정합니다. 모든 `co call`은 **그 에이전트의 `.co/host.yaml` `permissions`** 화이트리스트로 확인합니다. 그 에이전트의 LLM이 묻지 않고 자동 실행할 명령을 정할 때 쓰는 목록과 같습니다. `co ...` 명령(`co browser <verb>` 포함)은 기본으로 허용되며, 읽기 전용 셸 명령도 허용됩니다. 목록에 없는 것은 오류로 돌아옵니다.

```bash
$ co call 0x3d40... rm -rf /
blocked: command not in the permission whitelist. Allow it by adding a rule to .co/host.yaml permissions.
$ echo $?
1
```

더 많은 것을 열어 주려면 **원격 쪽의** 화이트리스트(`.co/host.yaml`)를 수정하세요. 예를 들어 `"Bash(git status)"`를 추가합니다.

## 원격 브라우저 조작하기

브라우저 제어는 `co browser`를 거칩니다. 원격에서는 이것이 계속 유지되는 브라우저 **데몬**(탭과 수명 주기를 스스로 관리하는 별도 프로세스)과 통신합니다.

```bash
co call 0x3d40... co browser go_to https://news.ycombinator.com
co call 0x3d40... co browser click "text=login"
co call --out home.png 0x3d40... co browser take_screenshot
```

스크린샷은 base64로 돌아옵니다. `co call`은 결과가 이미지인 것을 알아채고 파일로 저장한 뒤 경로를 출력합니다. `--out PATH`를 지정했으면 그곳에, 아니면 `./screenshot.png`에 저장합니다.

## 옵션

옵션은 주소 **앞에** 씁니다. 주소 뒤의 모든 것은 원격 명령으로 그대로 전달되므로, 명령이 자체 플래그를 유지합니다(`co call 0x.. ls -la`가 동작합니다).

| 옵션 | 기본값 | 설명 |
| --- | --- | --- |
| --out PATH | ./screenshot.png | 이미지 결과(스크린샷)를 PATH에 저장합니다 |
| --timeout SEC | 60 | 결과를 기다리는 시간(초) |
| --relay URL | wss://oo.openonion.ai | 릴레이 서버 |

## 스크립트에서 쓰기

stdout이 깔끔하고 표준 종료 코드를 쓰므로, 파이프로 넘기거나 분기 조건으로 써도 안전합니다.

```bash
status=$(co call 0x3d40... co status)
co call 0x3d40... co browser get_links_from_page | grep github
co call --out /tmp/s.png 0x3d40... co browser take_screenshot && open /tmp/s.png
```

종료 코드: `0` 정상 · `1` 실패(도구 오류 / 화이트리스트에 없음 / 연결) · `2` 사용법 오류.

## ID

`co call`은 로컬 ID(프로젝트의 `.co`, 없으면 `~/.co`)로 요청에 서명합니다. 원격이 strict 신뢰 수준으로 실행 중이면 이 서명이 필요합니다. open / careful 에이전트에는 키가 필요 없으며 바로 동작합니다.

## 언제 쓰나

- **co call**: 정확한 명령을 알고 있고 결과를 바로 원할 때 씁니다(스크립트, 다른 에이전트를 조종하는 에이전트, 원격 제어 단계).
- **Python `connect().input(prompt)`**: 원격 에이전트에게 단계가 정해지지 않은 작업을 맡기고 그 에이전트의 LLM이 단계를 정하게 할 때 씁니다. [멀티 에이전트 네트워킹](/connect)을 참고하세요.

### 관련 문서

- [connect()와 remote.call()](/connect): 이 CLI가 감싸는 Python API
- [co browser](/tools/browser): 이 명령이 본뜬 로컬 브라우저 CLI
- [host()](/host): 모든 호출을 제한하는 화이트리스트 설정
