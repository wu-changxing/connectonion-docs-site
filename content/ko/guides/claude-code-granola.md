---
title: "Claude Code·Codex Granola 회의록 연동 방법 | ConnectOnion"
description: "Claude Code나 Codex가 터미널에서 Granola 회의 요약을 읽게 하세요. 읽기 전용이고 개인 폴더만 지원하며, 녹취록과 참석자 이메일은 제공하지 않습니다."
heading: "Claude Code나 Codex를 Granola에 연결하는 방법"
lead: "Claude Code나 Codex가 터미널에서 Granola 회의 요약을 읽게 하세요. 읽기 전용이고 개인 폴더만 지원하며, 녹취록과 참석자 이메일은 제공하지 않습니다."
source: "1daa4ea4d58e"
anchors: ["install-co","save-your-api-key","find-a-folder-and-its-notes","read-one-summary","ask-your-agent","faq","can-it-read-the-full-transcript","why-is-a-folder-missing","can-it-get-only-new-notes","can-it-write-back-to-granola","do-i-need-a-granola-mcp-server","is-there-a-skill-for-granola","related"]
---

Granola 설정에서 개인 API 키를 만들고 `co env set GRANOLA_API_KEY`로 저장하세요. 그러면 Claude Code나 Codex가 `co granola`로 개인 폴더를 나열하고 회의 요약을 읽을 수 있습니다. 읽기 전용입니다. 녹취록, 비공개 메모장, 참석자 이메일, 공유 스페이스의 폴더는 절대 반환하지 않습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co 설치

노트는 Granola 서비스에서 가져오므로 앱을 열어 둘 필요가 없습니다.

```bash
pip install connectonion
co init
co skills link
```

## 2. API 키 저장하기

`--secret`은 키를 암호화해 저장합니다.

```bash
co env set GRANOLA_API_KEY grn_... --secret
co granola check
```

## 3. 폴더와 노트 찾기

첫 번째 목록의 폴더 ID를 두 번째 명령에 넣으세요.

```bash
co granola folders
co granola notes <folder-id> --limit 10
```

![녹취록, 참석자 이메일, 공유 스페이스 폴더는 읽거나 반환하지 않는다고 안내하는 co granola --help](/guides-img/granola.png)

## 4. 요약 하나 읽기

목록에 나온 노트 ID를 쓰세요.

```bash
co granola show <note-id>
```

## 5. 에이전트에게 요청하기

예를 들면 이렇게 말하세요. "내 Customers 폴더에서 이번 주 노트를 읽고, 우리가 한 약속을 모두 어느 회의에서 나왔는지와 함께 나열해 줘."

## 자주 묻는 질문

### 전체 녹취록을 읽을 수 있나요?

아니요. 회의 요약을 읽습니다.

### 폴더가 왜 안 보이나요?

공유 스페이스의 폴더는 건너뜁니다. 노트를 개인 폴더로 옮기거나 복사하세요.

### 새 노트만 가져올 수 있나요?

네. `co granola changes --since 2026-12-21T00:00:00Z --folder <folder-id>`는 그 시각 이후에 업데이트된 것을 나열합니다.

### Granola에 다시 쓸 수 있나요?

아니요. 결과는 [Linear](/guides/meeting-notes-to-linear-issues)나 [Obsidian](/guides/claude-code-obsidian) 같은 다른 곳으로 보내세요.

### Granola MCP 서버가 필요한가요?

아니요. `co granola`는 평범한 명령어입니다. 사용법은 `co granola --help`에 나오고, 셸이 있는 에이전트라면 무엇이든 실행할 수 있습니다. 이미 MCP 서버를 쓰고 있다면 그대로 써도 됩니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### Granola용 스킬이 있나요?

네, `co-granola`입니다. `co skills link`를 실행하면 이 스킬이 Claude Code와 Codex에 추가되어, 두 에이전트가 `co granola`를 언제 써야 하는지 알게 됩니다. 선택 사항입니다. 스킬이 없어도 요청하면 에이전트가 이 명령어를 실행할 수 있습니다.

## 관련 문서

- [co granola 레퍼런스](/cli/granola)
- [회의록을 Linear 이슈로 바꾸기](/guides/meeting-notes-to-linear-issues)
- [MCP 서버 없이 Claude Code·Codex Notion 연동하기](/guides/claude-code-notion)

2026-12-23 업데이트. 모든 명령어를 ConnectOnion 1.9.8과 1.9.9a5의 도움말과 대조해 확인했습니다. 실제 계정으로 이 페이지를 따라 해 보지는 않았습니다.
