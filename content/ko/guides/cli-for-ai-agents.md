---
title: "내 CLI는 AI 에이전트에 맞을까? co audit로 점검 | ConnectOnion"
description: "AI 에이전트가 아는 것은 CLI가 출력하는 내용뿐입니다. co audit는 모든 하위 명령어를 포함해 --help 페이지를 실행하고 채점합니다. 출력 여부, 멈춤 없음, 파일 생성 없음, 사용법, 예제, 문서화된 플래그를 봅니다."
heading: "CLI가 AI 에이전트에 맞는지 확인하는 방법"
lead: "AI 에이전트가 아는 것은 CLI가 출력하는 내용뿐입니다. co audit는 모든 하위 명령어를 포함해 --help 페이지를 실행하고 채점합니다. 출력 여부, 멈춤 없음, 파일 생성 없음, 사용법, 예제, 문서화된 플래그를 봅니다."
source: "ae4f9157eae9"
anchors: ["install-connectonion","audit-a-cli","read-the-result","ask-a-model-to-review-the-pages-optional","check-only-what-changed","faq","what-makes-a-cli-usable-by-an-ai-agent","does-co-audit-read-the-source-code","what-does-it-run-on-my-machine","which-help-formats-does-it-understand","is-it-in-the-stable-release","related"]
---

명령줄 도구를 다루는 에이전트가 아는 것은 그 도구가 출력하는 내용뿐입니다. 그러니 에이전트와 같은 방식으로 도움말 페이지를 점검하세요. `co audit <command>`는 해당 명령어와 거기에 나열된 모든 하위 명령어에서 `--help`를 실행합니다. 매번 빈 홈과 작업 디렉터리에서 입력 없이 실행하고, 모든 페이지를 채점합니다. 출력하고 종료하는지, 20초 안에 끝나는지, 읽는 동안 파일을 쓰지 않는지, 사용법 줄과 예제가 있는지, 예제가 문서화된 플래그만 쓰는지를 봅니다. 소스 코드는 절대 읽지 않습니다. ConnectOnion 1.8.9에 포함되어 있습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. ConnectOnion 설치

`co audit`는 안정 버전인 1.8.9에 있습니다.

```bash
pip install --upgrade connectonion
```

## 2. CLI 감사하기

평소 입력하는 그대로 명령어 이름을 넣으세요. co뿐만 아니라 PATH에 있는 어떤 프로그램에서든 동작합니다.

```bash
co audit yt-dlp
co audit gh pr
co audit co gmail
```

## 3. 결과 읽기

종료 코드 0은 적합하다는 뜻입니다. 1이면 문제마다 고치는 방법을 함께 나열하고, 찾은 모든 페이지에 대한 규칙별 점수를 표로 보여 줍니다.

```bash
gh: 228 pages
  prints         227/228
  hangs          228/228
  writes           1/228
  usage          228/228
  example        127/228
✗ not yet fit for an agent harness: 329 problems
```

## 4. 모델에게 페이지 검토 맡기기(선택)

모든 규칙을 통과한 페이지는 모델로 보내집니다. 모델은 규칙으로 판단할 수 없는 것을 봅니다. 첫 줄이 명확한지, 명령이 무엇을 읽거나 바꾸는지 설명하는지, 예제가 현실적이고 간단한지를 판단하고 구체적인 수정안 하나를 돌려줍니다. 이 단계는 모델을 호출합니다.

```bash
co audit gh pr --review
```

## 5. 바뀐 것만 점검하기

도움말 지문 값의 목록을 저장해 두면, 그 뒤에 추가되거나 바뀐 명령어만 감사할 수 있습니다.

```bash
co audit co --inventory > before.json
co audit co --since before.json
```

## 자주 묻는 질문

### 어떤 CLI가 AI 에이전트에게 쓸 만한가요?

도움말이 출력된 뒤 종료되고, 입력을 기다리지 않고 빨리 끝나며, 파일을 쓰지 않고, 사용법 줄과 문서화된 플래그만 쓰는 동작하는 예제를 보여 줘야 합니다. 모든 하위 명령어는 상위 명령어의 도움말에서 찾아갈 수 있어야 합니다. 이것이 co audit가 점검하는 규칙입니다.

### co audit는 소스 코드를 읽나요?

아니요. 각 명령어를 도움말이 출력하는 내용만으로 판단합니다. 에이전트가 가진 정보와 같습니다.

### 내 컴퓨터에서 무엇을 실행하나요?

해당 명령어와 거기에 나열된 각 하위 명령어의 `<command> --help`(또는 `-h`)만 실행합니다. 매번 빈 홈과 작업 디렉터리에서 입력 없이 실행합니다. 도움말을 읽는 것만으로 파일이 생기면 `writes` 규칙이 보고합니다.

### 어떤 도움말 형식을 이해하나요?

Typer와 Rich 패널, `Commands:` 형식의 섹션(uv, click, kubectl), `CORE COMMANDS` 행(gh), argparse의 `{build,serve}`를 이해합니다.

### 안정 버전에 있나요?

아직 아닙니다. co audit는 1.8.9 프리뷰에 포함되어 있습니다. `pip install --pre connectonion`으로 설치하세요.

## 관련 문서

- [co audit 레퍼런스](/cli/audit)
- [에이전트 CLI 하네스란?](/guides/what-is-an-agent-cli-harness)
- [전체 co 명령어](/cli)

2026-09-26 업데이트. 명령어는 ConnectOnion 1.8.8에서 확인했습니다.
