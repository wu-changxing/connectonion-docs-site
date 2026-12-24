---
title: "Muse로 Gmail에서 첨부파일이 있는 미확인 메일만 찾으려면? | ConnectOnion"
description: "Muse에는 Gmail 커넥터가 있습니다. 매주 정산할 때는 CLI 검색을 스크립트에 넣고 메일 ID로 중복을 걸러 보세요."
heading: "Muse로 Gmail에서 첨부파일이 있는 미확인 메일만 찾으려면?"
lead: "Muse에는 Gmail 커넥터가 있습니다. 매주 정산할 때는 CLI 검색을 스크립트에 넣고 메일 ID로 중복을 걸러 보세요."
source: "b8bd6d952b08"
anchors: ["install-connectonion","check-the-mailbox","find-this-weeks-unread-attachments","do-i-need-mcp-or-a-muse-skill","faq","does-the-search-download-attachments","related"]
---

## 1. ConnectOnion 설치하기

Python 3.11 이상이 설치된 PC에서 직접 실행하거나 이 PC의 터미널을 쓸 수 있는 에이전트에게 맡기세요. 일반 Muse 채팅에서 co를 실행할 수 있는지는 확인하지 못했습니다. [Muse Code](https://dev.meta.ai/docs/muse-code)는 별도의 터미널 코딩 에이전트입니다.

```bash
pip install connectonion
co init
co commands
```

## 2. 계정 확인하기

영수증을 받는 계정으로 인증하고 안 읽은 메일 제목을 Gmail 화면과 대조하세요.

```bash
co auth google
co gmail inbox --unread
```

## 3. 최근 일주일만 검색하기

JSON에서 계정과 메일 ID를 확인하세요. 제목만으로 분류할 수 있다면 본문은 공유하지 않아도 됩니다.

```bash
co gmail search "is:unread has:attachment newer_than:7d" --json
```

## 4. MCP 서버나 전용 스킬이 필요한가요?

CLI만으로 실행할 수 있습니다. Muse와 Muse Code는 [연동 안내](/guides/muse-integrations)에 따라 공통 스킬 `connectonion-cli`를 `~/.muse/skills/`에 복사하세요. 스킬 자체는 권한을 부여하지 않습니다. `co skills link`는 Claude Code와 Codex용입니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)

## 자주 묻는 질문

### 첨부파일이 자동 저장되나요?

검색은 파일을 받거나 읽음 표시를 바꾸지 않습니다.

## 관련 문서

- [Gmail CLI](/cli/gmail)
- [Muse × Outlook](/guides/muse-outlook)
