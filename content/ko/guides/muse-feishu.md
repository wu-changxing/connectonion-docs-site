---
title: "Muse를 페이슈(Feishu)나 Lark 단체방에 연결할 수 있나요? | ConnectOnion"
description: "Meta 공개 문서에서 Muse의 페이슈·Lark 기본 커넥터를 찾지 못했습니다. 해외 지사에서 보낸 멘션은 봇 수신함으로 확인해 보세요."
heading: "Muse를 페이슈(Feishu)나 Lark 단체방에 연결할 수 있나요?"
lead: "Meta 공개 문서에서 Muse의 페이슈·Lark 기본 커넥터를 찾지 못했습니다. 해외 지사에서 보낸 멘션은 봇 수신함으로 확인해 보세요."
source: "21191cf5ca9d"
anchors: ["install-connectonion","authorize-the-bot","verify-a-mention","do-i-need-mcp-or-a-muse-skill","faq","can-i-read-an-entire-groups-history","related"]
---

## 1. ConnectOnion 설치하기

Python 3.11 이상이 설치된 PC에서 직접 실행하거나 이 PC의 터미널을 쓸 수 있는 에이전트에게 맡기세요. 일반 Muse 채팅에서 co를 실행할 수 있는지는 확인하지 못했습니다. [Muse Code](https://dev.meta.ai/docs/muse-code)는 별도의 터미널 코딩 에이전트입니다.

```bash
pip install connectonion
co init
co commands
```

## 2. 테스트방에 봇 초대하기

앱에서 QR 코드를 스캔하세요. Lark라면 별도 인증 정보로 마지막 줄 대신 `co lark listen`을 실행하세요.

```bash
co auth feishu
co feishu listen
```

## 3. 멘션이 들어왔는지 확인하기

창을 열어 둔 채 방에서 봇을 태그해 ‘일정 변경’을 보내세요. 같은 PC의 다른 창에서 보낸 사람과 문구를 확인하세요. Lark는 `co lark ls`를 씁니다.

```bash
co feishu ls
```

## 4. MCP 서버나 전용 스킬이 필요한가요?

CLI만으로 실행할 수 있습니다. Muse와 Muse Code는 [연동 안내](/guides/muse-integrations)에 따라 공통 스킬 `connectonion-cli`를 `~/.muse/skills/`에 복사하세요. 스킬 자체는 권한을 부여하지 않습니다. `co skills link`는 Claude Code와 Codex용입니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)

## 자주 묻는 질문

### 예전 대화도 나오나요?

봇에 도착해 대기 중인 메시지만 나옵니다. 조회해도 목록에 남고 답장은 전송되지 않습니다.

## 관련 문서

- [Feishu/Lark CLI](/cli/feishu)
- [Muse × Slack](/guides/muse-slack)
