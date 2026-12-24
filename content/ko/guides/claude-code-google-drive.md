---
title: "Claude Code·Codex용 Google Drive CLI | ConnectOnion"
description: "Claude Code나 Codex에서 구글 드라이브(Google Drive) CLI, 즉 gdrive CLI로 큰 파일을 업로드하고 다운로드하세요. Docs는 마크다운으로 받으며, 파일의 바이트는 모델 컨텍스트에 들어가지 않습니다."
heading: "Claude Code나 Codex를 Google Drive에 연결하는 방법"
lead: "Claude Code나 Codex에서 Google Drive CLI(gdrive CLI)로 큰 파일을 업로드하고 다운로드하세요. Docs는 마크다운으로 받으며, 파일의 바이트는 모델 컨텍스트에 들어가지 않습니다."
source: "8c871e5960c3"
anchors: ["install-connectonion-and-sign-in","connect-your-google-account","find-a-file","download-it","ask-your-agent","upload-the-result","faq","is-there-a-google-drive-cli","can-this-gdrive-cli-upload-and-download-large-files","why-use-the-cli-instead-of-putting-the-file-in-the-model-context","what-format-do-google-files-arrive-in","can-chatgpt-use-this-too","can-the-agent-delete-my-files","can-it-edit-a-cell-in-a-google-sheet","how-is-this-different-from-google-drive39s-mcp-server","is-there-a-skill-for-google-drive","related"]
---

`co auth google`을 한 번 실행하면 Claude Code나 Codex가 gdrive CLI라고도 부르는 이 Google Drive CLI를 쓸 수 있습니다. `co gdrive search`로 파일을 찾고, `co gdrive get`으로 다운로드하고, `co gdrive put`으로 업로드합니다. CLI가 로컬 파일을 읽고 쓰므로, 큰 파일을 업로드하거나 다운로드할 때 MCP 페이로드나 모델의 컨텍스트 창에 제한받지 않습니다. 중단된 다운로드는 이어서 받습니다. Google 문서는 마크다운으로, Google 시트는 CSV로 다운로드되므로 코딩 에이전트가 바로 읽을 수 있습니다. Google Cloud 프로젝트를 만들 필요가 없습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. ConnectOnion을 설치하고 로그인하기

이 컴퓨터에서 `co init`을 이미 실행한 적이 있다면 건너뛰세요.

```bash
pip install connectonion
co init
```

## 2. Google 계정 연결하기

같은 로그인으로 Gmail, Calendar, YouTube도 쓸 수 있습니다. Drive가 추가되기 전에 Google을 연결했다면 한 번 더 실행하세요. 예전 로그인은 새 권한을 스스로 얻지 못합니다.

```bash
co auth google
```

## 3. 파일 찾기

검색은 파일 이름에 있는 단어의 앞부분과 일치하는 것을 찾습니다. HelloWorld라는 파일은 "Hello"로는 찾을 수 있지만 "World"로는 찾을 수 없습니다. 문서 내용은 검색하지 않습니다.

```bash
co gdrive search "Q3 budget"
```

## 4. 다운로드하기

전체 파일 ID를 쓰거나, 행 번호를 행 위에 출력된 목록 ID와 함께 쓰세요. 파일은 받는 대로 디스크에 기록됩니다. 다운로드가 중단되면 같은 명령을 다시 실행해 이어서 받으세요. 이미 있는 로컬 파일은 절대 덮어쓰지 않으며, 새 사본의 이름에 번호가 붙습니다.

```bash
co gdrive get 1 --listing <listing-id> --to ./notes/
```

## 5. 에이전트에게 요청하기

스킬을 링크한 다음 "Drive에서 프로젝트 브리프를 다운로드해서 할 일 목록으로 바꿔 줘"라고 해 보세요.

```bash
co skills link
```

## 6. 결과 업로드하기

`put`은 Drive의 재개 가능 업로드 프로토콜로 로컬 파일을 바로 업로드하므로 파일을 먼저 확인하세요.

```bash
co gdrive put report.pdf --name "Q3 report.pdf"
```

## 자주 묻는 질문

### Google Drive CLI가 있나요?

`co gdrive`가 gdrive CLI라고도 부르는 Google Drive CLI입니다. `co auth google`을 실행하면 나나 Claude Code, Codex가 터미널에서 검색, 다운로드, 업로드를 할 수 있습니다.

### 이 gdrive CLI로 큰 파일을 업로드하고 다운로드할 수 있나요?

네. `co gdrive get`은 파일을 받는 대로 디스크에 쓰고, 중단되면 이어서 받습니다. `co gdrive put`은 Drive의 재개 가능 업로드 프로토콜로 로컬 파일을 업로드합니다.

### 파일을 모델 컨텍스트에 넣지 않고 CLI를 쓰는 이유는 무엇인가요?

CLI는 로컬 파일을 직접 읽고 씁니다. 큰 파일을 업로드하거나 다운로드할 때 MCP 페이로드나 모델의 컨텍스트 창에 제한받지 않습니다.

### Google 파일은 어떤 형식으로 받나요?

Docs는 마크다운, Sheets는 CSV(첫 번째 시트만), Slides와 Drawings는 PDF가 됩니다. 다른 파일은 그대로 다운로드됩니다. 폴더와 Forms는 다운로드할 수 없습니다.

### ChatGPT에서도 쓸 수 있나요?

Codex는 내 컴퓨터에서 명령을 실행하므로 쓸 수 있습니다. 브라우저의 ChatGPT는 `co`를 실행할 수 없으니 ChatGPT의 Google Drive 연결 기능을 쓰세요.

### 에이전트가 내 파일을 삭제할 수 있나요?

`co gdrive rm`은 파일을 바로 Drive 휴지통으로 옮기며, Drive는 30일 뒤에 삭제합니다. 내가 모르는 사이에 실행되는 것을 원하지 않으면 명령 승인을 켜 두세요.

### Google 시트의 셀을 수정할 수 있나요?

파일 단위로 동작하는 `co gdrive`로는 안 됩니다. 1.9.9 프리뷰의 [co gsheet](/guides/claude-code-google-sheets)는 행을 읽고 쓸 수 있습니다.

### Google Drive의 MCP 서버와 무엇이 다른가요?

MCP 서버는 클라이언트마다 설정합니다. `co gdrive`는 셸이 있는 에이전트라면 무엇이든 실행할 수 있는 명령어 하나입니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### Google Drive용 스킬이 있나요?

네, `co-google`입니다. `co skills link`를 실행하면 이 스킬이 Claude Code와 Codex에 추가되어, 두 에이전트가 `co gdrive`를 언제 써야 하는지 알게 됩니다. 선택 사항입니다. 스킬이 없어도 요청하면 에이전트가 이 명령어를 실행할 수 있습니다.

## 관련 문서

- [Google Drive CLI](/cli/gdrive)
- [Claude Code·Codex Gmail 연동](/guides/claude-code-gmail)
- [Claude Code·Codex로 Synology NAS 파일 검색·다운로드·업로드하기](/guides/claude-code-synology)

2026-12-23 업데이트. 명령어는 ConnectOnion 1.9.8의 도움말과 대조해 확인했습니다.
