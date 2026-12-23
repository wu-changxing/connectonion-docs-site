---
title: "Claude Code와 Codex 간 세션 옮기는 방법 | ConnectOnion"
description: "Codex 세션을 클로드 코드(Claude Code)로 옮기거나 그 반대로 옮기세요. 민감한 내용을 가린 초안을 검토하고, 나에게나 팀원에게 보낸 뒤 프로젝트 폴더에서 이어서 작업하면 됩니다."
heading: "Claude Code와 Codex 사이에서 세션을 옮기거나 팀원과 공유하기"
lead: "Codex 세션을 Claude Code로 옮기거나 그 반대로 옮기세요. 민감한 내용을 가린 초안을 검토하고, 나에게나 팀원에게 보낸 뒤 프로젝트 폴더에서 이어서 작업하면 됩니다."
source: "380bf72224ee"
anchors: ["install-the-skill-and-cli","preview-the-session-in-the-project-folder","check-the-redactions-and-approve-the-exact-draft","paste-the-line-and-resume-the-conversation","ask-a-question-or-return-the-result","protect-the-handoff-link","faq","can-i-import-a-codex-session-into-claude-code-on-another-computer","how-do-i-share-a-claude-code-session-with-a-colleague","can-i-export-a-claude-code-conversation-to-markdown","related"]
---

**Codex 세션을 Claude Code에서 이어 가려면 나에게 보내세요.** 민감한 내용을 가린 초안을 검토하고 승인한 다음, `send`가 출력한 줄을 같은 프로젝트 폴더에서 새로 연 Claude Code 대화에 붙여 넣으세요. 반대로 하려면 Claude Code에서 시작해 Codex에 붙여 넣으면 됩니다. 실험 기능인 `co handoff`는 컴퓨터 한 대 안에서 옮길 때도 [암호화된 핸드오프 서비스](https://handoff.openonion.ai)를 씁니다. 오프라인으로 가져오는 방법은 없습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. 스킬과 CLI 설치하기

코딩 에이전트에 [핸드오프 스킬](https://github.com/openonion/handoff)을 설치하고 ConnectOnion CLI를 업데이트하세요. 이 pip 명령은 사전 릴리스 버전도 허용합니다. 받는 사람에게는 네트워크 연결과 Codex 또는 Claude Code가 필요합니다.

```bash
npx skills add openonion/handoff
pip install --upgrade --pre connectonion
```

## 2. 프로젝트 폴더에서 세션 미리 보기

원래 세션에서 “[bob@example.com](mailto:bob@example.com)에게 보낼 핸드오프를 준비하고 미리보기를 보여 줘”라고 요청하세요. 또는 아래 터미널 예시로 나에게 보내세요. `you@example.com`을 내 이메일이나 저장된 연락처로 바꾸면 됩니다. 받는 사람은 꼭 지정해야 하며, 전체 `0x` 에이전트 주소를 써도 됩니다.

Claude Code에서 시작하려면 대신 `--agent claude`를 쓰세요. `--agent`가 없으면 co가 이 폴더에서 가장 최근의 지원되는 세션을 고릅니다. 더 오래된 세션을 고르려면 `--session`에 ID나 경로를 넘기세요.

```bash
co handoff send you@example.com "Continue the slugify tests in Claude Code" --agent codex
```

## 3. 가려진 내용을 확인하고 그 초안 그대로 승인하기

첫 번째 명령은 미리보기만 합니다. 받는 사람, 내 메시지, 인용된 답변(긴 답변은 줄어들 수 있음), 보고서, 코드 위치, 첨부된 변경 사항을 확인하세요. 고치려면 `--edit`를 붙여 다시 미리 보세요. 푸시하지 않은 커밋과 커밋하지 않은 변경 사항을 빼려면 `--no-code`를 쓰세요. 보고서와 알림은 `--lang en`과 `--lang zh`만 지원합니다.

내용이 만족스러울 때만, 받는 사람은 그대로 두고 예시 ID를 검토한 초안의 ID로 바꿔 실행하세요. 보내려면 `--draft <id> --yes`가 필요합니다.

```bash
co handoff send you@example.com --draft ho-1a2b3c4d --yes
```

## 4. 줄을 붙여 넣고 대화 이어 가기

`send`가 출력했거나 알림에 들어 있는 줄을 복사하세요. 같은 폴더에서 다른 도구의 새 대화를 열고 붙여 넣으세요. 팀원은 자기 프로젝트 폴더를 열어야 합니다. 에이전트가 프롬프트에 있는 코드로 `co handoff accept <code>`를 실행합니다. 수락하면 보낸 사람이 내 에이전트 주소를 알게 됩니다.

Codex 사이드바나 `/resume`에서 `Handoff from <sender>: <title>`을 찾거나, Claude Code에서는 `claude --resume`을 실행하세요. 대화가 보이지 않으면 프로젝트 폴더에서 수락한 핸드오프 ID로 `co handoff thread <id> --agent claude`를 실행하세요. Codex에서는 `--agent codex`를 쓰세요.

## 5. 질문하거나 결과 돌려보내기

받는 사람은 프롬프트에 있는 코드로 `co handoff ask <code> "Should we keep underscores?"`와 `co handoff done <code> "Added slugify tests"`를 실행합니다. 패치를 돌려보내려면 `--file result.patch`를 붙이세요. 보낸 사람은 핸드오프 ID로 `co handoff status <id>`와 `co handoff answer <id> "Yes, keep them"`을 실행합니다.

## 6. 핸드오프 링크 보호하기

민감한 내용이 자동으로 가려진 뒤에도 미리보기를 검토하세요. 자격 증명이 감지되면 전송이 막힙니다. 도구 호출과 그 출력은 내 컴퓨터에 남습니다. 핸드오프는 내 컴퓨터에서 암호화되지만 알림은 일반 이메일입니다. 링크에 키가 들어 있으니 링크와 붙여 넣을 줄을 다른 사람에게 공개하지 마세요. 보관 기간에는 제한이 있습니다. 페이지를 미리 삭제하고 더 이상 받을 수 없게 하려면 `co handoff withdraw <id>`를 쓰세요. 이미 전달된 메일과 다운로드한 사본은 남습니다.

## 자주 묻는 질문

### 다른 컴퓨터의 Claude Code로 Codex 세션을 가져올 수 있나요?

네. 나에게 보낸 다음, 두 번째 컴퓨터의 프로젝트 폴더에서 Claude Code에 그 줄을 붙여 넣으세요. 보내거나 받을 때 두 기기 모두 서비스에 접속할 수 있어야 합니다.

### Claude Code 세션을 동료와 어떻게 공유하나요?

동료의 주소를 넣어 `co handoff send bob@example.com "Review the slugify tests" --agent claude`를 실행하세요. 미리보기를 검토하고, 같은 주소로 그 초안을 승인하세요. 동료는 그 줄을 Codex나 Claude Code에 붙여 넣으면 됩니다.

### Claude Code 대화를 마크다운으로 내보낼 수 있나요?

마크다운으로 내보내는 명령은 없습니다. 보내지 않고 마크다운 미리보기를 복사할 수는 있습니다.

## 관련 문서

- [co handoff 명령어 레퍼런스](/cli/handoff)

2026-12-23 업데이트. 명령어는 co 1.9.8a26+rempages.1의 도움말을 기준으로 확인했습니다.
