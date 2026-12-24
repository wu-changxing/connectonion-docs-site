---
title: "Muse와 구글 드라이브를 쓸 때 대용량 영상은 어떻게 받나요? | ConnectOnion"
description: "Muse에는 Google Drive 커넥터가 있습니다. 회의 녹화본은 CLI로 디스크에 바로 내려받으면 모델에 영상 전체를 넘기지 않고 경로만 알려 줄 수 있습니다."
heading: "Muse와 구글 드라이브를 쓸 때 대용량 영상은 어떻게 받나요?"
lead: "Muse에는 Google Drive 커넥터가 있습니다. 회의 녹화본은 CLI로 디스크에 바로 내려받으면 모델에 영상 전체를 넘기지 않고 경로만 알려 줄 수 있습니다."
source: "f8ecf475a931"
anchors: ["install-connectonion","find-the-recording","save-the-right-file","do-i-need-mcp-or-a-muse-skill","faq","what-if-the-transfer-stops","related"]
---

## 1. ConnectOnion 설치하기

Python 3.11 이상이 설치된 PC에서 직접 실행하거나 이 PC의 터미널을 쓸 수 있는 에이전트에게 맡기세요. 일반 Muse 채팅에서 co를 실행할 수 있는지는 확인하지 못했습니다. [Muse Code](https://dev.meta.ai/docs/muse-code)는 별도의 터미널 코딩 에이전트입니다.

```bash
pip install connectonion
co init
co commands
```

## 2. 녹화본 찾기

공유받은 계정으로 인증하고 demo를 파일명에 들어가는 단어의 앞부분으로 바꾸세요.

```bash
co auth google
co gdrive search "demo"
```

## 3. 다운로드 폴더에 저장하기

첫 번째 파일을 받는 예입니다. 실제 행 번호를 쓰고 LISTING_ID에 검색 목록 ID를 넣으세요.

```bash
co gdrive get 1 --listing LISTING_ID --to ~/Downloads
```

## 4. MCP 서버나 전용 스킬이 필요한가요?

CLI만으로 실행할 수 있습니다. Muse와 Muse Code는 [연동 안내](/guides/muse-integrations)에 따라 공통 스킬 `connectonion-cli`를 `~/.muse/skills/`에 복사하세요. 스킬 자체는 권한을 부여하지 않습니다. `co skills link`는 Claude Code와 Codex용입니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)

## 자주 묻는 질문

### 중간에 끊기면요?

일반 영상은 .part 파일을 남겨 두고 같은 경로로 다시 받으세요. 목록이 만료됐다면 `1 --listing LISTING_ID` 자리에 전체 파일 ID를 넣으세요.

## 관련 문서

- [Google Drive CLI](/cli/gdrive)
- [Muse × Gmail](/guides/muse-gmail)
