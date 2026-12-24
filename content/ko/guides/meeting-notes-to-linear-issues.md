---
title: "AI로 회의록을 Linear 이슈로 바꾸기 | ConnectOnion"
description: "Obsidian이나 Granola에서 회의록을 읽고, Claude Code가 이슈 초안을 쓰게 하고, 미리보기를 확인한 뒤 Linear에 만드세요. 명령어도 함께 제공합니다."
heading: "Claude Code로 회의록을 Linear 이슈로 바꾸는 방법"
lead: "Obsidian이나 Granola에서 회의록을 읽고, Claude Code가 이슈 초안을 쓰게 하고, 미리보기를 확인한 뒤 Linear에 만드세요. 명령어도 함께 제공합니다."
source: "2d078386fb07"
anchors: ["install-co-and-connect-linear","read-the-note","let-the-agent-draft-without-creating","check-the-list-then-create","faq","can-this-run-without-me","does-it-work-with-notion-or-google-docs-notes","can-i-use-jira-or-asana","how-do-i-avoid-duplicates-next-week","related"]
---

`co obsidian`이나 `co granola`로 노트를 읽고, Claude Code가 할 일마다 Linear 이슈 초안을 하나씩 쓰게 한 다음, `co linear create`로 만드세요. 모든 create 명령은 `--yes`를 넣기 전까지 미리보기를 보여 주므로, 팀에 전달되기 전에 목록을 승인할 수 있습니다. 같은 할 일이 두 회의에서 나오는 일이 잦으니, 에이전트가 먼저 Linear를 검색하게 하세요.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co를 설치하고 Linear 연결하기

Obsidian은 로그인이 필요 없습니다. Granola를 쓴다면 `GRANOLA_API_KEY`도 저장하세요. [Granola 가이드](/guides/claude-code-granola)를 참고하세요.

```bash
pip install connectonion
co init
co skills link
co env set LINEAR_API_KEY lin_api_... --secret
co linear check
```

## 2. 노트 읽기

노트가 있는 앱에 맞는 명령을 쓰세요.

```bash
co obsidian read "2026-12-21 Weekly sync" --vault Studio --folder Meetings
# or
co granola show <note-id>
```

![늦어진 데모, 가격 약속, 풀리지 않은 질문이 담긴 주간 회의 노트를 출력하는 co obsidian](/guides-img/meeting-notes.png)

## 3. 만들지 않고 초안만 쓰게 하기

아래 내용을 Claude Code나 Codex에 붙여 넣으세요.

```text
Read the note "2026-12-21 Weekly sync" with co obsidian (vault Studio, folder Meetings).
For each action someone agreed to, search Linear for an existing issue first.
Then run co linear create for the new ones, team ENG, without --yes.
Show me the previews in one list, with the sentence from the note that each one comes from.
Leave out ideas and open questions.
```

## 4. 목록을 확인하고 만들기

각 이슈를 노트의 해당 문장과 비교하세요. 모델은 "아마도"를 할 일로 바꾸거나 담당자를 추측하는 경향이 있습니다. 그런 다음 어떤 것을 만들지 에이전트에게 알려 주거나 명령을 직접 실행하세요.

```bash
co linear create "Send pricing to the team" --team ENG --assignee sam@example.com --yes
```

## 자주 묻는 질문

### 나 없이도 실행할 수 있나요?

초안 작성은 예약할 수 있습니다. 만들기는 직접 하세요. 이슈는 사람들에게 알림을 보내고, 정리하는 데 손이 갑니다.

### Notion이나 Google Docs 노트에서도 되나요?

네. 읽기 단계를 `co notion page`나 `co gdrive get`으로 바꾸세요.

### Jira나 Asana를 쓸 수 있나요?

이 작업에는 안 됩니다. `co jira`는 읽기만 하고, `co asana`는 작업을 업데이트할 뿐 만들지는 않습니다.

### 다음 주에 중복을 피하려면 어떻게 하나요?

에이전트에게 `co obsidian append`로 노트 끝에 새 이슈 이름을 추가해 달라고 하세요. 그러면 이미 등록한 것을 볼 수 있습니다.

## 관련 문서

- [MCP 서버 없이 Claude Code·Codex Linear 연동하기](/guides/claude-code-linear)
- [Claude Code·Codex Granola 연동](/guides/claude-code-granola)
- [Claude Code·Codex Obsidian 연동](/guides/claude-code-obsidian)

2026-12-23 업데이트. Obsidian 단계와 Linear 연결 확인은 ConnectOnion 1.9.9a5로 실행했습니다. 이슈는 만들지 않았으며, 그 명령은 도움말과 대조해 확인했습니다.
