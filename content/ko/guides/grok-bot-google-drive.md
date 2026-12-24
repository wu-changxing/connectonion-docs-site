---
title: "Grok Bot Google Drive 연동: CLI 사용법 | ConnectOnion"
description: "Grok Bot 문서에는 구글 드라이브(Google Drive)가 연결 앱으로 나옵니다. co gdrive는 파일을 디스크로 다운로드하고 디스크에서 업로드하므로 큰 파일이 모델 컨텍스트를 거치지 않아도 됩니다."
heading: "Grok Bot에서 co gdrive로 Google Drive를 쓰는 방법"
lead: "Grok Bot 문서에는 Google Drive가 연결 앱으로 나옵니다. co gdrive는 파일을 디스크로 다운로드하고 디스크에서 업로드하므로 큰 파일이 모델 컨텍스트를 거치지 않아도 됩니다."
source: "97fc21ca4fcd"
anchors: ["know-which-drive-path-you-are-using","install-co-and-connect-google","find-a-file","download-to-disk-then-read-locally","upload-a-local-file","faq","does-grok-bot-already-connect-to-google-drive","why-download-instead-of-pasting-the-file-into-the-chat","does-upload-retry-in-chunks","what-do-google-docs-download-as","related"]
---

Grok Bot의 개요에는 Bot이 연결할 수 있는 도구 중 하나로 Google Drive가 나옵니다. 이와 별개로 `co gdrive`는 `co auth google`을 마친 뒤 터미널에서 Drive 파일을 나열하고, 검색하고, 다운로드하고, 업로드합니다. 다운로드한 파일은 디스크에 저장됩니다. Google 문서는 마크다운, 시트는 CSV가 되고, 다른 파일은 원래 바이트 그대로입니다. 파일을 모델 컨텍스트에 붙여 넣지 않아도 되므로 컨텍스트 크기가 전송의 한계가 되지 않습니다. 에이전트는 여전히 자신이 열기로 한 것만 읽습니다. 이 페이지는 청크 단위 업로드 재시도가 된다고 주장하지 않습니다. `co gdrive put`은 로컬 파일을 업로드하며, Drive CLI 문서에는 중단된 업로드를 이어서 재시도하는 기능이 나와 있지 않습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. 어떤 Drive 방식을 쓰는지 알기

Grok Bot의 [개요](https://docs.grok.com/grok-bot/overview)에 따르면 Bot은 Slack, Notion, Google Drive, Teams 등을 연결했을 때 가장 잘 동작합니다. 그 커넥터는 Grok Bot의 것입니다. `co gdrive`는 ConnectOnion의 CLI입니다. `co`가 설치되어 있고 Google에 로그인된 컴퓨터에서 Bot이 명령을 실행할 수 있을 때 CLI를 쓰세요. Grok Bot FAQ에 따르면 내 컴퓨터에서는 허용한 경우에만 명령이 실행됩니다. 클라우드 컴퓨터도 명령을 실행할 수 있지만, `co`를 실행하는 컴퓨터에 Google 로그인이 있어야 합니다.

## 2. co를 설치하고 Google 연결하기

Drive가 스코프에 추가되기 전에 로그인했다면 `co auth google`을 다시 실행하세요. 토큰 갱신으로는 Drive 권한이 추가되지 않습니다.

```bash
pip install connectonion
co init
co auth google
```

## 3. 파일 찾기

검색은 파일 이름에 있는 단어의 앞부분과 일치하는 것을 찾습니다. 문서 내용은 검색하지 않습니다.

```bash
co gdrive
co gdrive search "Q3 budget"
```

## 4. 디스크로 다운로드한 다음 로컬에서 읽기

행과 함께 출력된 목록 ID나 전체 파일 ID를 넘기세요. 바이트는 파일에 기록됩니다. 무언가가 그 파일을 읽기 전까지 모델이 보는 것은 파일 전체가 아니라 명령의 출력입니다. 같은 이름의 로컬 파일이 있어도 덮어쓰지 않습니다.

```bash
co gdrive get 1 --listing <listing-id> --to ./notes/
```

## 5. 로컬 파일 업로드하기

`co gdrive put`은 Drive의 최상위 위치에 업로드하고 링크를 출력합니다. 파일을 먼저 확인하세요. 업로드 응답을 받지 못했다면, 사본이 중복으로 생기지 않도록 다시 업로드하기 전에 Drive 목록을 확인하세요. 문서에 나온 청크 단위 업로드 재시도 기능은 아닙니다.

```bash
co gdrive put report.pdf --name "Q3 report.pdf"
```

## 자주 묻는 질문

### Grok Bot은 이미 Google Drive에 연결되나요?

네. Grok Bot의 공개 개요에는 연결할 도구로 Google Drive가 나옵니다. 이 페이지는 명령을 실행할 수 있고 파일을 디스크에 두고 싶을 때 쓰는 CLI 방식을 다룹니다.

### 파일을 채팅에 붙여 넣지 않고 다운로드하는 이유는 무엇인가요?

다운로드하면 파일이 로컬에 기록됩니다. 모델 컨텍스트에 파일 전체가 들어가지 않아도 전송을 마칠 수 있습니다. 작업에 내용이 필요하다면 에이전트가 로컬 파일을 읽어야 합니다.

### 업로드가 청크 단위로 재시도되나요?

Drive CLI 문서는 자체 바이트가 있는 파일의 이어받기 다운로드를 설명합니다. 청크 단위 업로드 재시도는 나와 있지 않습니다. `put`이 중단된 업로드를 이어서 한다고 가정하지 마세요.

### Google Docs는 어떤 형식으로 다운로드되나요?

마크다운입니다. Sheets는 첫 번째 시트만 CSV로, Slides와 Drawings는 PDF로 받습니다.

## 관련 문서

- [Claude Code나 Codex를 Google Drive에 연결하기](/guides/claude-code-google-drive)
- [co gdrive 레퍼런스](/cli/gdrive)
- [Grok Bot과 Muse 비교](/guides/grok-bot-vs-muse)
- [中文版：Grok Bot 和 Google Drive](/zh/guides/grok-bot-google-drive)

2026-12-23 업데이트. ConnectOnion 명령어는 이 사이트의 public/cli(WeChat, Drive, Outlook)와 안정 버전 1.9.8의 도움말을 기준으로 확인했습니다. Grok Bot, Muse, Claude Duet에 관한 설명은 이 페이지에 링크한 각 제품의 공개 페이지를 바탕으로 합니다. 이 페이지를 위해 그 에이전트들에서 co를 실행해 보지는 않았습니다. 이 페이지는 가격, 속도, 답변 품질을 비교하지 않습니다.
