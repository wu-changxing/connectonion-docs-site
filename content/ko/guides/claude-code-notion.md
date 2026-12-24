---
title: "Claude Code·Codex Notion 연동: MCP 서버 없이 연결하기 | ConnectOnion"
description: "클로드 코드(Claude Code)나 Codex를 노션(Notion)에 연동하는 방법입니다. 에이전트가 볼 수 있는 페이지를 고른 뒤 co notion으로 검색하고, 읽고, 데이터베이스를 조회하게 하세요. MCP 서버는 필요 없습니다."
heading: "MCP 서버 없이 Claude Code나 Codex를 Notion에 연결하기"
lead: "에이전트가 볼 수 있는 Notion 페이지를 고른 뒤, Claude Code나 Codex가 co notion으로 검색하고, 읽고, 데이터베이스를 조회하게 하세요. MCP 서버는 필요 없습니다."
source: "3e22540740db"
anchors: ["install-co-and-choose-pages","check-what-it-can-see","search-and-read","query-a-database","ask-your-agent","faq","can-it-search-inside-pages","can-it-write-to-notion","i-would-rather-paste-a-token-can-i","how-is-this-different-from-notion39s-mcp-server","is-there-a-skill-for-notion","related"]
---

`co auth notion`을 실행하고 공유할 페이지를 고르세요. 그러면 Claude Code나 Codex가 `co notion`으로 페이지 제목을 검색하고, 페이지를 읽고, 데이터베이스를 조회할 수 있습니다. 내가 선택한 페이지와 그 하위 페이지만 볼 수 있습니다. 안정 버전은 Notion을 읽기만 하며, 페이지를 만들고 수정하는 기능은 1.9.9 프리뷰에 있습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co를 설치하고 페이지 고르기

브라우저에서 Notion이 열립니다. 워크스페이스를 고르고 Select pages를 선택한 뒤 접근을 허용하세요. 나중에 더 공유하려면 명령을 다시 실행하면 됩니다.

```bash
pip install connectonion
co init
co skills link
co auth notion
```

## 2. 무엇을 볼 수 있는지 확인하기

목록이 비어 있다면 대개 고장이 아니라 공유한 페이지가 없다는 뜻입니다.

```bash
co notion check
co notion pages
```

## 3. 검색하고 읽기

검색은 페이지 본문이 아니라 제목을 대상으로 합니다. 행 번호, 링크, ID 중 하나로 결과를 여세요.

```bash
co notion search "roadmap"
co notion page 1
```

![읽기 명령과 --yes 전까지 미리보기만 하는 쓰기 명령을 나열하는 1.9.9 프리뷰의 co notion --help](/guides-img/notion.png)

## 4. 데이터베이스 조회하기

`columns`는 실제 열 이름을 보여 줍니다. 에이전트가 정확히 필터링할 수 있도록 이 이름을 알려 주세요.

```bash
co notion pages --type database
co notion columns 1
co notion db 1
```

## 5. 에이전트에게 요청하기

예를 들면 이렇게 말하세요. "co notion으로 프로젝트 데이터베이스를 읽고, 이번 주가 마감인데 담당자가 없는 항목을 모두 나열해 줘."

## 자주 묻는 질문

### 페이지 안의 내용을 검색할 수 있나요?

아니요. Notion의 검색은 제목만 찾습니다. 에이전트가 제목으로 관련 있어 보이는 페이지를 찾은 뒤 읽게 하세요.

### Notion에 쓸 수 있나요?

1.9.9 프리뷰에서는 가능합니다. `create`, `append`, `add`, `update`는 미리보기를 보여 주고 `--yes`가 있을 때만 Notion을 변경합니다.

### 토큰을 직접 붙여 넣고 싶은데 가능한가요?

네. `co auth notion --paste`는 내부 연결 토큰을 받습니다. 내부 연결은 Notion에서 페이지를 공유해 주기 전까지 아무것도 볼 수 없습니다.

### Notion의 MCP 서버와 무엇이 다른가요?

MCP 서버는 클라이언트마다 설정합니다. `co notion`은 셸이 있는 에이전트라면 무엇이든 실행할 수 있는 명령어 하나입니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### Notion용 스킬이 있나요?

네, `co-notion`입니다. `co skills link`를 실행하면 이 스킬이 Claude Code와 Codex에 추가되어, 두 에이전트가 `co notion`을 언제 써야 하는지 알게 됩니다. 선택 사항입니다. 스킬이 없어도 요청하면 에이전트가 이 명령어를 실행할 수 있습니다.

## 관련 문서

- [Notion CLI](/cli/notion)
- [CLI와 MCP 비교](/guides/cli-vs-mcp)
- [Claude Code에 앱 연결하기](/guides/connect-claude-code-to-apps)

2026-12-22 업데이트. 스크린샷은 Mac의 ConnectOnion 1.9.9a5에서 찍었습니다. 명령어는 안정 버전 1.9.8의 도움말과 대조해 확인했습니다.
