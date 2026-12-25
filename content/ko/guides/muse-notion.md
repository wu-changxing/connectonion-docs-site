---
title: "Muse에 쓸 노션 페이지를 마크다운으로 받으려면? | ConnectOnion"
description: "Muse에는 Notion 커넥터가 있습니다. 기획안 변경 내역을 PC에서 비교할 때는 읽기 전용 CLI로 공유 페이지를 열어 보세요."
heading: "Muse에 쓸 노션 페이지를 마크다운으로 받으려면?"
lead: "Muse에는 Notion 커넥터가 있습니다. 기획안 변경 내역을 PC에서 비교할 때는 읽기 전용 CLI로 공유 페이지를 열어 보세요."
source: "90562675262a"
anchors: ["install-connectonion","locate-the-project-plan","preview-markdown","do-i-need-mcp-or-a-muse-skill","faq","why-did-a-search-for-a-paragraph-fail","related"]
---

## 1. ConnectOnion 설치하기

Python 3.11 이상이 설치된 PC에서 직접 실행하거나 이 PC의 터미널을 쓸 수 있는 에이전트에게 맡기세요. 일반 Muse 채팅에서 co를 실행할 수 있는지는 확인하지 못했습니다. [Muse Code](https://dev.meta.ai/docs/muse-code)는 별도의 터미널 코딩 에이전트입니다.

```bash
pip install connectonion
co init
co commands
```

## 2. 제목 검색하기

인증할 때 워크스페이스와 공유할 페이지를 고르세요. Roadmap 대신 제목 일부를 넣으세요.

```bash
co auth notion
co notion check
co notion search "Roadmap"
```

## 3. 마크다운 미리 보기

첫 결과가 기획안인지 확인하고 필요하면 행 번호를 바꾸세요. 공유 전에 하위 블록도 살펴보세요.

```bash
co notion page 1 --md
```

## 4. MCP 서버나 전용 스킬이 필요한가요?

CLI만으로 실행할 수 있습니다. Muse와 Muse Code는 [연동 안내](/guides/muse-integrations)에 따라 공통 스킬 `connectonion-cli`를 `~/.muse/skills/`에 복사하세요. 스킬 자체는 권한을 부여하지 않습니다. `co skills link`는 Claude Code와 Codex용입니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)

## 자주 묻는 질문

### 본문으로 검색이 안 되나요?

접근 가능한 페이지와 데이터베이스의 제목만 검색합니다. 공유 설정을 확인하세요.

## 관련 문서

- [Notion CLI](/cli/notion)
- [Muse × Google Drive](/guides/muse-google-drive)
