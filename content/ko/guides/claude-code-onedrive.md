---
title: "Claude Code·Codex OneDrive·SharePoint 연동 | ConnectOnion"
description: "Claude Code나 Codex에 OneDrive 또는 SharePoint 공유 링크를 주세요. 터미널에서 폴더를 나열하고, 파일을 다운로드하고, 결과를 업로드할 수 있습니다."
heading: "Claude Code나 Codex를 OneDrive와 SharePoint에 연결하는 방법"
lead: "Claude Code나 Codex에 OneDrive 또는 SharePoint 공유 링크를 주세요. 터미널에서 폴더를 나열하고, 파일을 다운로드하고, 결과를 업로드할 수 있습니다."
source: "5acaa7428b84"
anchors: ["install-the-preview-and-sign-in","copy-a-sharing-link","list-and-download","upload-a-file","ask-your-agent","faq","does-a-personal-microsoft-account-work","why-do-i-get-a-404-or-403-error","can-it-delete-files","can-it-search-my-whole-onedrive","do-i-need-a-onedrive-mcp-server","is-there-a-skill-for-onedrive","related"]
---

`co auth microsoft`를 실행한 다음 공유 링크를 `co onedrive`에 넘기세요. Claude Code나 Codex가 폴더 내용을 나열하고, 파일을 다운로드하고, 새 파일을 업로드할 수 있습니다. 링크를 기준으로 동작하므로 공유된 폴더에만 접근하고 드라이브 전체를 둘러보지는 않습니다. `co onedrive`는 1.9.9 프리뷰에 있으며 아직 안정 버전에는 없습니다.

Python 3.11 이상이 필요합니다. 설치된 버전은 `python3 --version`으로 확인하세요.

## 1. 프리뷰를 설치하고 로그인하기

전체 로그인을 쓰세요. `--core`에는 OneDrive가 빠져 있습니다.

```bash
pip install --pre connectonion
co init
co skills link
co auth microsoft
```

## 2. 공유 링크 복사하기

OneDrive나 SharePoint에서 폴더를 공유하고 링크를 복사하세요. 나열과 다운로드에는 보기만 허용하는 링크로 충분합니다.

## 3. 나열하고 다운로드하기

이런 링크에는 셸이 특수 문자로 처리하는 문자가 들어 있을 수 있으니 따옴표를 빼지 마세요. 이미 있는 로컬 파일은 절대 덮어쓰지 않습니다.

```bash
co onedrive ls "<share-link>"
co onedrive get "<share-link>" report.pdf --to ~/Downloads
```

![ls와 get은 읽기 전용, put은 공유 폴더에 쓴다고 안내하는 co onedrive --help](/guides-img/onedrive.png)

## 4. 파일 업로드하기

링크가 편집을 허용해야 합니다. 같은 이름의 파일이 이미 있으면 `--replace`를 붙이지 않는 한 아무것도 업로드하지 않습니다.

```bash
co onedrive put summary.pdf --to "<share-link>"
```

## 5. 에이전트에게 요청하기

예를 들면 이렇게 말하세요. "이 OneDrive 링크에서 최신 보고서 세 개를 다운로드해 합계를 비교하고, 요약을 여기에 저장해 줘. 아무것도 업로드하지 마."

## 자주 묻는 질문

### 개인 Microsoft 계정도 되나요?

네, 링크가 그 계정에 접근을 허용한다면 됩니다. 회사나 학교 계정이 필요한 Teams와는 다릅니다.

### 404나 403 오류가 왜 나나요?

404는 대개 링크가 다른 사람의 계정에 공유되었다는 뜻입니다. 업로드할 때의 403은 링크가 보기만 허용한다는 뜻입니다.

### 파일을 삭제할 수 있나요?

아니요. 업로드를 되돌리려면 OneDrive나 SharePoint에서 파일을 삭제하세요.

### 내 OneDrive 전체를 검색할 수 있나요?

아니요. 링크가 가리키는 폴더나 파일에서만 동작합니다.

### OneDrive MCP 서버가 필요한가요?

아니요. `co onedrive`는 평범한 명령어입니다. 사용법은 `co onedrive --help`에 나오고, 셸이 있는 에이전트라면 무엇이든 실행할 수 있습니다. 이미 MCP 서버를 쓰고 있다면 그대로 써도 됩니다. [CLI와 MCP 비교](/guides/cli-vs-mcp)를 참고하세요.

### OneDrive용 스킬이 있나요?

아직 없습니다. 에이전트에게 `co onedrive --help`를 읽으라고 하세요. 모든 옵션이 설명되어 있습니다.

## 관련 문서

- [co onedrive 레퍼런스](/cli/onedrive)
- [Claude Code·Codex Google Drive 연동](/guides/claude-code-google-drive)
- [Claude Code·Codex Microsoft Teams 연동](/guides/claude-code-microsoft-teams)

2026-12-23 업데이트. 모든 명령어를 ConnectOnion 1.9.9a5의 도움말과 대조해 확인했습니다. 실제 링크로 이 페이지를 따라 해 보지는 않았습니다.
