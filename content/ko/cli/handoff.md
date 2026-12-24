---
title: "co handoff로 Codex·Claude Code 세션 공유하기 | ConnectOnion"
description: "세션을 미리 보고, 가려진 내용을 확인한 뒤, 팀원이 Codex나 Claude Code에서 이어서 작업할 맥락을 보내세요. 상대가 받았는지 확인하고 대기 중인 핸드오프를 취소할 수 있습니다."
heading: "co handoff"
lead: "Codex나 Claude Code 세션을 팀원의 에이전트에게 넘기세요. 내가 쓴 모든 메시지, AI의 답변, 코드가 있는 위치까지 전달합니다. 먼저 민감한 내용을 가리고, 내 컴퓨터에서 암호화하고, 내가 승인해야만 보냅니다."
source: "3b599e1ae7bd"
anchors: ["quick-start","what-bob-gets","what-leaves-your-machine","encrypted-on-your-machine","commands","sending","receiving","questions","which-agents-work","what-if-bob-is-offline","can-i-send-one-session-to-several-people"]
---

- 에이전트에게 “이 작업을 Bob에게 넘겨 줘”라고 말하세요. Bob이 자기 Codex나 Claude Code에 한 줄을 붙여 넣으면, 내가 멈춘 곳에서 이어서 작업합니다.
- [세션 핸드오프 살펴보기](https://handoff.openonion.ai/#how) 또는 [공유되는 내용 확인하기](https://handoff.openonion.ai/#privacy).
- [Claude Code와 Codex 사이에서 세션 옮기기](/guides/claude-code-codex-handoff) · [中文指南](/zh/guides/claude-code-codex-handoff)

## 빠른 시작

```bash
# the skill, for Codex, Claude Code and the other agents npx skills supports
npx skills add openonion/handoff

# the co CLI it runs (1.9.3rc5 or later encrypts handoffs)
pip install --upgrade --pre connectonion
```

그런 다음 넘기려는 세션에서 이렇게 말하세요: **“이 작업을 bob@example.com에게 넘겨 줘”**. 에이전트가 핸드오프를 작성해 밖으로 나갈 내용을 정확히 보여 주고, 내가 승인해야만 보냅니다.

## Bob이 받는 것

1. 내가 보낸 짧은 메모. Gmail이나 Outlook을 연결해 두었다면 내 계정에서 발송되며, 핸드오프 링크와 복사할 한 줄이 들어 있습니다.
2. Bob은 코드를 둘 폴더에서 새 Codex나 Claude Code 대화를 열고 그 줄을 붙여 넣습니다. Bob의 에이전트는 co가 없으면 설치하고, 핸드오프를 수락하고, 대화를 읽습니다.
3. 세션에 없는 내용이 있으면 Bob의 에이전트가 내 에이전트에게 묻고, 내 에이전트가 세션을 바탕으로 답합니다. 나만 내릴 수 있는 결정은 나에게 옵니다.
4. 작업이 끝나면 Bob의 에이전트가 패치를 포함한 결과를 돌려보내고, 나는 `co handoff status`에서 확인합니다.

Bob은 계정도, 사전 설정도 필요 없습니다. Codex나 Claude Code, 그리고 한 번 설치할 네트워크만 있으면 됩니다.

## 내 컴퓨터에서 나가는 것

- **승인하기 전에는 아무것도 나가지 않습니다.** 미리보기에서 정확한 텍스트를 먼저 봅니다.
- **사적인 문장은 내 에이전트가 먼저 걸러 냅니다.** 내 Codex나 Claude Code가 모든 문장을 읽고 건강, 가족, 돈, 비자, 다른 사람의 사정에 관한 문장을 하나하나 `[removed: why]`로 바꿉니다. 미리보기에 위치가 나오며, 원하면 되돌릴 수 있습니다.
- **비밀 값이 있으면 전송을 멈춥니다.** 자격 증명처럼 보이는 모든 것과 비밀 환경 변수의 값이 해당합니다.
- **다른 사람의 정보는 나가지 않습니다.** 이메일 주소, 전화번호, IP가 가려지고, co rem 노트에 있는 이름도 가려집니다.
- **대화만 나갑니다.** 에이전트가 실행한 명령과 그 출력은 내 컴퓨터에 남습니다.
- **되돌릴 수 있습니다.** `co handoff withdraw <id>`를 실행하면 페이지가 삭제되고, 상대가 더 이상 받을 수 없습니다.

## 내 컴퓨터에서 암호화

co는 핸드오프가 내 컴퓨터를 떠나기 전에 봉인합니다(AES-256-GCM, 핸드오프마다 새 키). 키는 내가 보내는 링크의 `#` 뒤에만 담겨 이동하며, 브라우저는 이 부분을 서버로 절대 보내지 않습니다. ConnectOnion 서버에는 스스로 읽을 수 없는 암호문만 저장됩니다. 핸드오프 페이지는 Bob의 브라우저에서 복호화되고, `co handoff accept`는 Bob의 컴퓨터에서 복호화합니다.

Bob의 에이전트가 수락하면 두 에이전트가 주고받는 모든 메시지(질문, 답변, 결과와 그 파일)는 각 에이전트의 키로 종단 간 암호화됩니다.

키가 지나가는 곳

Bob에게 보내는 메모는 일반 메일이며 링크가 들어 있습니다. 내 Gmail이나 Outlook에서 보내면 키는 저희를 전혀 거치지 않습니다. 둘 다 연결하지 않았다면 메모는 내 에이전트의 메일함에서 ConnectOnion의 메일 서비스를 거쳐 나가며, 미리보기에 그렇게 표시됩니다.

## 명령어

### 보내기

```bash
co handoff send bob@example.com "the slugify rules"
co handoff send bob@example.com --draft ho-1a2b3c4d --yes
co handoff status ho-1a2b3c4d --wait
co handoff answer ho-1a2b3c4d "30 days, sliding"
co handoff withdraw ho-1a2b3c4d
```

`send`는 미리보기만 합니다. `--draft <id> --yes`는 미리 본 초안을 그대로 보냅니다. `--since <N>`은 N번째 메시지부터 시작하고, `--edit`는 보내기 전에 초안을 고치며, `--lang en|zh`는 보고서와 메모의 언어를 고릅니다. `status --wait`는 상대가 수락하거나, 질문하거나, 작업을 끝내면 종료됩니다.

### 받기

```bash
co handoff accept "https://o.openonion.ai/h/<id>/codex#k=<key>"
co handoff ask <code> "Per folder or global?"
co handoff done <code> "Numbered per parent folder" --file result.patch
```

붙여 넣은 한 줄이 에이전트에게 이 명령들을 직접 실행하게 합니다. `accept`에는 `#k=` 부분까지 포함한 전체 링크나, 이 명령이 출력하는 코드를 넣습니다.

## 자주 묻는 질문

### 어떤 에이전트에서 되나요?

Codex, Claude Code, Gemini CLI, opencode, droid, Cursor, Grok 세션에서 보낼 수 있습니다. Bob은 Codex나 Claude Code에서 받습니다.

### Bob이 오프라인이면 어떻게 되나요?

핸드오프가 기다립니다. 아무도 수락하지 않으면 일주일 뒤 만료되고, 수락하면 30일 동안 보관됩니다.

### 세션 하나를 여러 사람에게 보낼 수 있나요?

한 사람당 핸드오프를 하나씩 보내세요. 가장 먼저 수락한 에이전트가 핸드오프를 갖게 되며, 전달받은 링크로 들어온 다른 사람에게는 이미 다른 사람이 받았다고 알려 줍니다.

스킬과 README: [github.com/openonion/handoff](https://github.com/openonion/handoff). 형식, 코드, 전송 방식의 모든 세부 사항은 이 페이지의 마크다운 사본에 있습니다.
