---
title: "Claude Code·Codex로 Synology NAS 파일 검색·다운로드·업로드 | ConnectOnion"
description: "co syno를 쓰면 Claude Code나 Codex가 HTTPS나 QuickConnect로 시놀로지(Synology) NAS 파일을 검색하고, 다운로드하고, 업로드할 수 있습니다. 내 컴퓨터에서 NAS 파일에 접근하는 방법이며, NAS에 Claude Code를 설치하는 것이 아닙니다."
heading: "Claude Code나 Codex로 Synology NAS 파일을 검색, 다운로드, 업로드하기"
lead: "co syno를 쓰면 Claude Code나 Codex가 HTTPS나 QuickConnect로 Synology NAS 파일을 검색하고, 다운로드하고, 업로드할 수 있습니다. 내 컴퓨터에서 NAS 파일에 접근하는 방법이며, NAS에 Claude Code를 설치하는 것이 아닙니다."
source: "c7cd32235f6a"
anchors: ["install-connectonion-with-the-synology-extra","make-a-dsm-user-for-the-agent","sign-in","list-and-search","copy-files-in-both-directions","ask-your-agent","create-a-share-link-that-expires","faq","does-it-work-away-from-home","my-nas-uses-its-own-certificate-can-i-skip-the-check","can-the-agent-see-disk-health-and-storage","do-my-files-pass-through-openonion","can-i-run-claude-code-on-a-synology-nas","do-i-need-a-synology-nas-mcp-server","is-there-a-skill-for-synology-nas","related"]
---

NAS 주소나 QuickConnect ID, 그리고 DSM 계정으로 `co syno login`을 실행하세요. 그러면 Claude Code나 Codex가 `co syno`로 폴더를 나열하고, 파일 이름으로 검색하고, 다운로드와 업로드를 하고, 만료되는 공유 링크를 만들 수 있습니다. NAS에는 아무것도 설치하지 않으며 SSH도 필요 없습니다. 이 페이지는 내 컴퓨터의 Claude Code나 Codex에서 NAS 파일에 접근하는 방법을 다룹니다. Synology 자체에 Claude Code를 설치하거나 실행하지는 않습니다. 에이전트에 필요한 폴더만 열 수 있는 별도의 DSM 사용자를 만드세요.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. Synology 추가 패키지와 함께 ConnectOnion 설치

파일 명령은 추가 패키지 없이도 동작합니다. 추가 패키지는 시스템 키링과 선택 사항인 모니터링 어댑터를 더해 줍니다.

```bash
pip install 'connectonion[synology]'
```

## 2. 에이전트용 DSM 사용자 만들기

DSM에서 제어판 → 사용자 및 그룹을 여세요. 새 사용자에게 File Station과 직접 고른 공유 폴더에만 접근 권한을 주세요. 에이전트는 이 사용자가 접근할 수 있는 범위를 절대 넘을 수 없습니다.

## 3. 로그인하기

HTTPS 주소나 QuickConnect ID를 쓰세요. 비밀번호는 프롬프트에서 입력합니다. 사용자에게 2단계 인증이 설정되어 있으면 코드도 입력해야 합니다.

```bash
co syno login --name home --url https://nas.example:5001 --username agent
# or
co syno login --name home --quickconnect YOUR_ID --username agent
```

## 4. 나열하고 검색하기

경로는 공유 폴더에서 시작합니다. 검색은 내용이 아니라 파일 이름을 대상으로 하며 하위 폴더도 포함합니다.

```bash
co syno ls
co syno search invoice --in /home/docs --type file
```

## 5. 양방향으로 파일 복사하기

로컬 폴더가 미리 있어야 합니다. `--overwrite`를 붙이지 않으면 기존 파일은 그대로 둡니다. `--dry-run`은 아무것도 복사하지 않고 업로드될 내용만 보여 줍니다.

```bash
co syno download /home/docs/invoice.pdf --to ./Downloads/
co syno upload ./report.pdf /home/docs/ --dry-run
co syno upload ./report.pdf /home/docs/
```

## 6. 에이전트에게 요청하기

스킬을 링크한 다음 Claude Code나 Codex에 "NAS에서 올해 청구서를 찾아 합계를 나열해 줘" 같은 일을 맡기세요.

```bash
co skills link
```

## 7. 만료되는 공유 링크 만들기

`--password`를 붙이지 않으면 링크를 가진 사람은 누구나 그 날짜까지 파일을 열 수 있습니다.

```bash
co syno share create /home/docs/report.pdf --expires 2027-01-31
```

## 자주 묻는 질문

### 집 밖에서도 되나요?

네, QuickConnect나 외부에서 접근할 수 있는 HTTPS 주소를 쓰면 됩니다. 홈 네트워크 안의 주소는 집을 벗어나면 동작하지 않습니다.

### NAS가 자체 인증서를 씁니다. 확인을 건너뛸 수 있나요?

아니요. 인증서는 항상 검증합니다. 사설 인증 기관을 쓴다면 `--ca-cert`로 해당 파일을 넘기세요.

### 에이전트가 디스크 상태와 저장 공간을 볼 수 있나요?

네, 모니터링을 설정하면 됩니다. `co syno storage`와 `co syno network`에는 SNMP가, `co syno service list`에는 SSH가 필요합니다. 둘 다 선택 사항이며 자동으로 켜지지 않습니다.

### 내 파일이 OpenOnion을 거치나요?

아니요. 내 컴퓨터가 NAS와 직접 통신하거나, QuickConnect를 쓸 때는 Synology의 릴레이를 거칩니다. 에이전트가 읽은 내용은 함께 쓰는 AI 모델로 전송됩니다.

### Synology NAS에서 Claude Code를 실행할 수 있나요?

이 가이드에서는 다루지 않습니다. `co syno`는 내 컴퓨터의 Claude Code나 Codex가 NAS에 있는 파일을 검색하고, 다운로드하고, 업로드하게 해 줍니다. NAS에는 아무것도 설치하지 않습니다.

### Synology NAS MCP 서버가 필요한가요?

아니요. `co syno`는 평범한 명령어입니다. 사용법은 `co syno --help`에 나오고, 셸이 있는 에이전트라면 무엇이든 실행할 수 있습니다. 이미 MCP 서버를 쓰고 있다면 그대로 써도 됩니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### Synology NAS용 스킬이 있나요?

네, `co-synology`입니다. `co skills link`를 실행하면 이 스킬이 Claude Code와 Codex에 추가되어, 두 에이전트가 `co syno`를 언제 써야 하는지 알게 됩니다. 선택 사항입니다. 스킬이 없어도 요청하면 에이전트가 이 명령어를 실행할 수 있습니다.

## 관련 문서

- [Synology MCP 서버와 CLI 중 무엇을 쓸까?](/guides/synology-mcp)
- [SSH 없이 Synology NAS 파일 검색하고 전송하기](/guides/synology-without-ssh)
- [Synology QuickConnect CLI 로그인과 연결 문제 해결](/guides/synology-quickconnect-cli)
- [Codex로 Synology NAS의 교정본 검토하기](/guides/codex-synology)
- [Synology NAS CLI](/cli/synology)
- [Claude Code·Codex Google Drive 연동](/guides/claude-code-google-drive)
- [AI 에이전트에 로그인된 브라우저 연결하기](/guides/ai-agent-browser)

2026-12-22 업데이트. 명령어는 ConnectOnion 1.9.8의 도움말과 대조해 확인했습니다.
