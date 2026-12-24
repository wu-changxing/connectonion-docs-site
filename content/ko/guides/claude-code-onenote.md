---
title: "Claude Code·Codex OneNote 연동 방법 | ConnectOnion"
description: "Claude Code나 Codex가 터미널에서 OneNote 전자 필기장을 나열하고, 페이지를 일반 텍스트로 읽고, 새 페이지를 만들게 하세요. 기존 페이지는 절대 바꾸지 않습니다."
heading: "Claude Code나 Codex를 OneNote에 연결하는 방법"
lead: "Claude Code나 Codex가 터미널에서 OneNote 전자 필기장을 나열하고, 페이지를 일반 텍스트로 읽고, 새 페이지를 만들게 하세요. 기존 페이지는 절대 바꾸지 않습니다."
source: "d6a669739d73"
anchors: ["install-co-and-sign-in","find-a-section","read-a-page","create-a-page","ask-your-agent","faq","can-it-edit-a-page","onenote-refuses-my-sign-in-what-should-i-do","how-does-an-agent-confirm-a-new-page","creating-a-page-timed-out-is-it-lost","do-i-need-a-onenote-mcp-server","is-there-a-skill-for-onenote","related"]
---

`co auth microsoft`를 한 번 실행하세요. 그러면 Claude Code나 Codex가 `co onenote`로 전자 필기장과 섹션을 나열하고, 페이지를 일반 텍스트로 읽고, 새 페이지를 만들 수 있습니다. 이미 있는 페이지는 절대 바꾸지 않습니다. 개인 계정과 회사 계정 모두 쓸 수 있습니다. 페이지 안의 내용은 검색할 수 없으므로 에이전트에게 섹션을 알려 주세요.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co를 설치하고 로그인하기

전체 로그인을 쓰세요. `--core`에는 OneNote가 빠져 있습니다.

```bash
pip install connectonion
co init
co skills link
co auth microsoft
```

## 2. 섹션 찾기

섹션 번호는 모든 전자 필기장에 걸쳐 매겨집니다. 번호는 15분 동안 유효합니다.

```bash
co onenote ls
co onenote pages 2
```

![ls, pages, read, create를 나열하고 create는 기존 페이지를 바꾸지 않는다고 안내하는 co onenote --help](/guides-img/onenote.png)

## 3. 페이지 읽기

텍스트를 가져옵니다. 이미지와 첨부 파일은 이름만 나오고 다운로드하지는 않습니다.

```bash
co onenote read 1
```

## 4. 페이지 만들기

섹션 번호를 쓰면 명령이 전자 필기장과 섹션을 보여 주고 확인을 요청합니다.

```bash
co onenote create 2 "Week 5" "Results went here."
```

## 5. 에이전트에게 요청하기

예를 들면 이렇게 말하세요. "내 Lab notes 섹션에서 이번 달 페이지를 읽고, 풀리지 않은 질문을 모두 나열한 페이지 하나를 써 줘."

## 자주 묻는 질문

### 페이지를 수정할 수 있나요?

아니요. 새 페이지만 만듭니다.

### OneNote가 로그인을 거부하면 어떻게 하나요?

`co auth microsoft`를 다시 실행하세요. 예전 로그인에는 OneNote가 없을 수 있습니다.

### 에이전트는 새 페이지를 어떻게 확인하나요?

에이전트는 확인 질문에 답할 수 없습니다. `co onenote ls --ids`에 나오는 섹션 ID를 쓰게 하면 질문을 건너뜁니다.

### 페이지를 만들다가 시간이 초과되었습니다. 사라진 건가요?

다시 시도하기 전에 섹션을 먼저 확인하세요. Microsoft가 느릴 때가 있어서 페이지가 이미 만들어졌을 수 있습니다.

### OneNote MCP 서버가 필요한가요?

아니요. `co onenote`는 평범한 명령어입니다. 사용법은 `co onenote --help`에 나오고, 셸이 있는 에이전트라면 무엇이든 실행할 수 있습니다. 이미 MCP 서버를 쓰고 있다면 그대로 써도 됩니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### OneNote용 스킬이 있나요?

아직 없습니다. 에이전트에게 `co onenote --help`를 읽으라고 하세요. 모든 옵션이 설명되어 있습니다.

## 관련 문서

- [co onenote 레퍼런스](/cli/onenote)
- [Claude Code·Codex Outlook 연동](/guides/claude-code-outlook)
- [Claude Code·Codex Obsidian 연동](/guides/claude-code-obsidian)

2026-12-23 업데이트. 전자 필기장 목록은 ConnectOnion 1.9.9a5에서 개인 계정으로 실행했습니다. 나머지 명령어는 도움말과 대조해 확인했습니다.
