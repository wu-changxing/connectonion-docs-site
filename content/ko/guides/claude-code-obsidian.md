---
title: "Claude Code·Codex Obsidian 연동 방법 | ConnectOnion"
description: "Claude Code나 Codex가 명령줄에서 옵시디언(Obsidian) 노트를 검색하고, 읽고, 내용을 추가하게 하세요. 플러그인이 필요 없고, 오프라인에서도 되며, 지정한 폴더에서만 동작합니다."
heading: "Claude Code나 Codex를 Obsidian에 연결하는 방법"
lead: "Claude Code나 Codex가 명령줄에서 Obsidian 노트를 검색하고, 읽고, 내용을 추가하게 하세요. 플러그인이 필요 없고, 오프라인에서도 되며, 지정한 폴더에서만 동작합니다."
source: "25cac606a6ef"
anchors: ["install-co","find-your-vault","search-the-folders-you-choose","preview-a-change-then-save-it","ask-your-agent","faq","claude-code-can-already-read-files-why-use-co-obsidian","does-it-work-with-icloud-or-obsidian-sync","can-it-edit-or-delete-existing-text","are-my-notes-uploaded","do-i-need-a-obsidian-mcp-server","is-there-a-skill-for-obsidian","related"]
---

ConnectOnion을 설치하고 `co obsidian`을 실행하세요. Obsidian이 알고 있는 보관함을 찾아 주므로 플러그인, API 키, 로그인이 필요 없습니다. 그러면 Claude Code나 Codex가 노트를 나열하고, 제목·본문·태그·링크를 검색하고, 노트를 읽을 수 있습니다. 노트에 내용을 추가하는 것은 두 단계입니다. 먼저 미리보기를 보고, 그 미리보기에 나온 코드로 두 번째 명령을 실행합니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. co 설치

Obsidian을 열어 둘 필요가 없습니다.

```bash
pip install connectonion
co init
co skills link
```

## 2. 보관함 찾기

첫 번째 명령은 보관함을 나열하고, 두 번째 명령은 한 보관함의 폴더를 나열합니다. 보관함 이름 대신 폴더 경로를 써도 됩니다.

```bash
co obsidian
co obsidian ls --vault Studio
```

## 3. 고른 폴더 검색하기

`--folder`는 필수이므로 요청한 범위를 넘어 검색하는 일이 없습니다. 보관함 전체를 검색하려면 `--folder .`를 쓰세요.

```bash
co obsidian search "launch" --vault Studio --folder Projects
co obsidian read 1
```

![launch가 언급된 노트 두 개를 찾는 co obsidian search와 체크되지 않은 항목이 있는 노트를 출력하는 read](/guides-img/obsidian.png)

## 4. 변경을 미리 보고 저장하기

미리보기는 저장에 쓸 정확한 명령을 `--expect` 코드와 함께 출력합니다. 그사이에 노트가 바뀌면 코드가 더 이상 동작하지 않으므로 다시 미리보기를 해야 합니다.

```bash
co obsidian append "Projects/Lantern launch.md" --vault Studio --folder Projects --content "- [ ] Move the demo to 14 January"
```

## 5. 에이전트에게 요청하기

이렇게 하면 Claude Code가 나열, 검색, 읽기는 할 수 있지만 쓰기는 할 수 없습니다. 테스트 보관함에서는 끝내지 않은 할 일 두 개를 모두 찾고 어느 노트에 있는지도 알려 주었습니다.

```bash
claude -p "Use co obsidian with the vault Studio to find every open checkbox in the Projects folder. One line per task." --allowedTools "Bash(co obsidian ls *)" "Bash(co obsidian search *)" "Bash(co obsidian read *)"
```

## 자주 묻는 질문

### Claude Code는 이미 파일을 읽을 수 있는데 왜 co obsidian을 쓰나요?

보관함이 프로젝트 폴더 안에 있다면 Claude Code만으로 충분할 수 있습니다. `co obsidian`은 태그, 속성, 링크 검색을 더해 주고, 검색을 지정한 폴더로 제한하며, 쓰기 전에 미리보기를 보여 줍니다.

### iCloud나 Obsidian Sync와 함께 써도 되나요?

내 컴퓨터에 있는 파일을 읽습니다. 변경을 저장할 때는 동기화나 다른 편집기를 잠시 멈추세요. 두 프로그램이 같은 노트에 쓰면 변경 내용이 사라질 수 있습니다.

### 기존 텍스트를 수정하거나 삭제할 수 있나요?

아니요. 새 노트를 만들거나 노트 끝에 내용을 추가할 수만 있습니다.

### 내 노트가 업로드되나요?

`co obsidian`은 오프라인에서 동작합니다. 에이전트가 읽은 텍스트는 그 에이전트가 쓰는 AI 모델로 전송됩니다.

### Obsidian MCP 서버가 필요한가요?

아니요. `co obsidian`은 평범한 명령어입니다. 사용법은 `co obsidian --help`에 나오고, 셸이 있는 에이전트라면 무엇이든 실행할 수 있습니다. 이미 MCP 서버를 쓰고 있다면 그대로 써도 됩니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### Obsidian용 스킬이 있나요?

네, `co-obsidian`입니다. `co skills link`를 실행하면 이 스킬이 Claude Code와 Codex에 추가되어, 두 에이전트가 `co obsidian`을 언제 써야 하는지 알게 됩니다. 선택 사항입니다. 스킬이 없어도 요청하면 에이전트가 이 명령어를 실행할 수 있습니다.

## 관련 문서

- [co obsidian 레퍼런스](/cli/obsidian)
- [MCP 서버 없이 Claude Code·Codex Notion 연동하기](/guides/claude-code-notion)
- [회의록을 Linear 이슈로 바꾸기](/guides/meeting-notes-to-linear-issues)

2026-12-23 업데이트. list, search, read, append 미리보기와 Claude Code 요청을 ConnectOnion 1.9.9a5로 테스트 보관함에서 실행했습니다.
