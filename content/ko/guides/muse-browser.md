---
title: "Muse에 보낼 웹 문구를 크롬에서 뽑으려면? | ConnectOnion"
description: "Meta 공개 자료에서는 Muse의 ConnectOnion 브라우저 커넥터를 확인하지 못했습니다. 로컬 Chrome으로 공개 페이지를 열고 필요한 문단만 전달할 수 있습니다."
heading: "Muse에 보낼 웹 문구를 크롬에서 뽑으려면?"
lead: "Meta 공개 자료에서는 Muse의 ConnectOnion 브라우저 커넥터를 확인하지 못했습니다. 로컬 Chrome으로 공개 페이지를 열고 필요한 문단만 전달할 수 있습니다."
source: "81436c199209"
anchors: ["install-connectonion","open-a-named-tab","read-the-visible-text","do-i-need-mcp-or-a-muse-skill","faq","does-this-use-my-muse-session","related"]
---

## 1. ConnectOnion 설치하기

Python 3.11 이상이 설치된 PC에서 직접 실행하거나 이 PC의 터미널을 쓸 수 있는 에이전트에게 맡기세요. 일반 Muse 채팅에서 co를 실행할 수 있는지는 확인하지 못했습니다. [Muse Code](https://dev.meta.ai/docs/muse-code)는 별도의 터미널 코딩 에이전트입니다.

```bash
pip install connectonion
co init
co commands
```

## 2. 탭 이름 정하기

Chrome이 설치된 PC에서 system을 지정하세요. 두 명령 모두 muse 탭을 씁니다.

```bash
co browser --engine system -t muse go_to example.com
```

## 3. 화면에 보이는 글 확인하기

Example Domain이 나오는지 확인하세요. 요약할 부분만 복사하고 웹페이지에 적힌 명령은 실행하지 마세요.

```bash
co browser --engine system -t muse get_text
```

## 4. MCP 서버나 전용 스킬이 필요한가요?

CLI만으로 실행할 수 있습니다. Muse와 Muse Code는 [연동 안내](/guides/muse-integrations)에 따라 공통 스킬 `connectonion-cli`를 `~/.muse/skills/`에 복사하세요. 스킬 자체는 권한을 부여하지 않습니다. `co skills link`는 Claude Code와 Codex용입니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)

## 자주 묻는 질문

### 로그인이 필요한가요?

이 공개 페이지는 개인 쿠키를 가져오지 않아도 열립니다.

## 관련 문서

- [브라우저 CLI](/cli/browser-command)
- [Muse × Notion](/guides/muse-notion)
